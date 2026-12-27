import { before, after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import request from 'supertest';
import { createApp } from '../app.js';
import { connectDB } from '../config/db.js';
import Post from '../models/Post.js';
import Tag from '../models/Tag.js';

const api = request(createApp(randomBytes(48).toString('hex')));
const posts = '/api/posts';
const tags = '/api/tags';
let db, alice, bob;
const draft = { title: 'Node.js Tips', content: '# Hello\n\nWorld', tags: [' JS ', 'js'] };
const auth = (req, token) => req.set('Authorization', 'Bearer ' + token);
const put = (id, data, token = alice) => auth(api.put(posts + '/' + id), token).send(data);
const del = (id, token = alice) => auth(api.delete(posts + '/' + id), token);
async function add(data = {}, token = alice) {
  const { body } = await auth(api.post(posts), token).send({ ...draft, ...data }).expect(201);
  return body.post;
}
async function account(name) {
  const credentials = { email: name + '@example.org', password: randomBytes(24).toString('hex') };
  await api.post('/api/auth/register').send({ name, ...credentials }).expect(201);
  return (await api.post('/api/auth/login').send(credentials).expect(200)).body.token;
}
async function ids(path, token) {
  const req = api.get(path);
  const { body } = await (token ? auth(req, token) : req).expect(200);
  return body.posts.map(p => p._id);
}
before(async () => {
  db = await MongoMemoryServer.create();
  await connectDB(db.getUri());
  alice = await account('Alice');
  bob = await account('Bob');
});
beforeEach(async () => {
  await Post.deleteMany({});
  await Tag.deleteMany({});
});
after(async () => {
  await mongoose.disconnect();
  await db?.stop();
});

test('all writes and mine require authentication', async () => {
  const p = await add();
  await api.get(posts + '/mine').expect(401);
  await api.post(posts).send(draft).expect(401);
  await api.put(posts + '/' + p._id).send(draft).expect(401);
  await api.delete(posts + '/' + p._id).expect(401);
});

test('other users cannot modify, publish or delete a post or create tags via edits', async () => {
  const p = await add();
  await put(p._id, { status: 'published', tags: ['attack'] }, bob).expect(403);
  await del(p._id, bob).expect(403);
  assert.equal((await Post.findById(p._id)).status, 'draft');
  assert.equal(await Tag.countDocuments(), 1);
  assert.deepEqual(await ids(posts + '/mine', bob), []);
});

test('draft privacy across detail, search, tag routes, counts and private lists', async () => {
  const p = await add();
  const pub = await add({ status: 'published', title: 'News' });
  await add({ tags: ['private'], title: 'Other' }, bob);
  await api.get(posts + '/' + p.slug).expect(404);
  await auth(api.get(posts + '/' + p.slug), alice).expect(404);
  assert.deepEqual(await ids(posts), [pub._id]);
  assert.deepEqual(await ids(posts + '?search=Node'), []);
  assert.deepEqual(await ids(posts + '?tag=js'), [pub._id]);
  assert.deepEqual(await ids(tags + '/js/posts'), [pub._id]);
  assert.deepEqual(await ids(tags + '/private/posts'), []);
  assert.deepEqual(await ids(posts + '/mine', alice), [pub._id, p._id]);
  const { body } = await api.get(tags).expect(200);
  assert.deepEqual(body.tags.map(t => [t.name, t.postCount]), [['js', 1], ['private', 0]]);
});

test('create, edit, publish, revert to draft and delete', async () => {
  const p = await add();
  assert.equal(p.status, 'draft');
  assert.equal(p.slug, 'node-js-tips');
  assert.equal(p.excerpt, '# Hello World');
  assert.equal(p.content, draft.content);
  assert.equal(p.tags.length, 1);
  assert.equal(p.author.name, 'Alice');
  const changes = { title: 'New title', content: 'z'.repeat(400), tags: ['React'], coverImage: 'https://example.org/img' };
  const edited = (await put(p._id, changes).expect(200)).body.post;
  assert.equal(edited.excerpt, 'z'.repeat(250));
  assert.equal(edited.tags[0].slug, 'react');
  assert.equal(edited.coverImage, changes.coverImage);
  await put(p._id, { status: 'published' }).expect(200);
  const detail = (await api.get(posts + '/' + p.slug).expect(200)).body.post;
  assert.equal(detail.title, changes.title);
  assert.equal(detail.content, changes.content);
  assert.ok(!('email' in detail.author || 'password' in detail.author));
  assert.deepEqual(await ids(tags + '/react/posts'), [p._id]);
  assert.deepEqual(await ids(tags + '/js/posts'), []);
  await put(p._id, { status: 'draft' }).expect(200);
  await api.get(posts + '/' + p.slug).expect(404);
  await del(p._id).expect(204);
  await del(p._id).expect(404);
  assert.deepEqual(await ids(posts + '/mine', alice), []);
});

test('newest first, literal case-insensitive title search and combined tag filtering', async () => {
  const status = 'published';
  const a = await add({ status, title: 'C++ basics', tags: ['cpp'] });
  const b = await add({ status, title: 'JS Basics', content: 'C++' }, bob);
  const c = await add({ status, title: 'More JS' });
  assert.deepEqual(await ids(posts), [c._id, b._id, a._id]);
  assert.deepEqual(await ids(posts + '?search=c%2B%2B'), [a._id]);
  assert.deepEqual(await ids(posts + '?search=.*'), []);
  assert.deepEqual(await ids(posts + '?search=BASIC&tag=js'), [b._id]);
  assert.deepEqual(await ids(posts + '?tag=unknown'), []);
  await api.get(tags + '/unknown/posts').expect(404);
});

test('concurrent duplicate titles, colliding tag slugs and reserved mine slug', async () => {
  const batch = await Promise.all(Array.from({ length: 5 }, () => add({ status: 'published', tags: ['C++', 'C#'] })));
  assert.equal(new Set(batch.map(p => p.slug)).size, 5);
  assert.equal(await Tag.countDocuments(), 2);
  assert.equal(new Set(batch[0].tags.map(t => t.slug)).size, 2);
  for (const p of batch) await api.get(posts + '/' + p.slug).expect(200);
  const reserved = await add({ title: 'Mine', status: 'published' });
  await api.get(posts + '/' + reserved.slug).expect(200);
});

test('invalid inputs, ID and server-managed fields rejected without writes', async () => {
  for (const data of [{ title: ' ' }, { content: {} }, { tags: [] }, { tags: [null] },
    { status: 'public' }, { author: 'bob' }, { slug: 'fake' }, { coverImage: 'javascript:void(0)' }]) {
    await auth(api.post(posts), alice).send({ ...draft, ...data }).expect(400);
  }
  assert.equal(await Tag.countDocuments(), 0);
  await put('invalid', draft).expect(400);
  await api.get(posts + '?tag=a&tag=b').expect(400);
  const p = await add();
  await put(p._id, { author: 'fake' }).expect(400);
  await put(p._id, {}).expect(400);
});

const settings = '/api/users/me';
test('profile validation and account isolation', async () => {
  await api.put(settings).send({ name: 'New' }).expect(401);
  for (const data of [{}, { name:' ' }, { email:'x' }, { password:'x' }, { avatarUrl:'javascript:void(0)' },
    { bio:'x'.repeat(201) }, { bio: { $ne:null } }]) {
    await auth(api.put(settings), alice).send(data).expect(400);
  }
  const result = await auth(api.put(settings), alice).send({name:'  Writer ',bio:'a'.repeat(200), avatarUrl:'https://example.org/p.png'}).expect(200);
  assert.equal(result.body.user.name,'Writer');
  assert.equal(result.body.user.bio.length,200);
  assert.equal(result.body.user.avatarUrl,'https://example.org/p.png');
  assert.deepEqual(Object.keys(result.body.user).sort(),['_id','avatarUrl','bio','name']);
  const me = await auth(api.get('/api/auth/me'), bob).expect(200);
  assert.equal(me.body.user.name,'Bob');
  await api.get('/api/users/invalid').expect(400);
  await api.get('/api/users/'+new mongoose.Types.ObjectId()).expect(404);
});

test('dashboard to profile lifecycle never exposes drafts or sensitive fields', async () => {
  const p = await add();
  await add({ status:'published' }, bob);
  const path = '/api/users/'+p.author._id;
  const profile = async () => (await api.get(path).expect(200)).body;
  assert.deepEqual((await profile()).posts, []);
  assert.deepEqual(await ids(posts+'/mine',alice),[p._id]);
  await put(p._id,{title:'Updated',status:'published'}).expect(200);
  await put(p._id,{title:'Not allowed'},bob).expect(403);
  await del(p._id,bob).expect(403);
  const data = await profile();
  assert.deepEqual(data.posts.map(item=>item.title),['Updated']);
  assert.doesNotMatch(JSON.stringify(data),/"(email|password)":/);
  await put(p._id,{status:'draft'}).expect(200);
  assert.deepEqual((await profile()).posts,[]);
  await del(p._id).expect(204);
  assert.deepEqual(await ids(posts+'/mine',alice),[]);
});

test('publication time drives feed order and survives edits', async () => {
  const draft = await add();
  const other = await add({status:'published'});
  const published = (await put(draft._id,{status:'published'}).expect(200)).body.post;
  assert.ok(published.publishedAt >= other.publishedAt);
  assert.deepEqual(await ids(posts),[draft._id,other._id]);
  const updated = (await put(draft._id,{title:'Edit',status:'published'}).expect(200)).body.post;
  assert.equal(updated.publishedAt,published.publishedAt);
});

test('health, no-store responses and exact CORS origin', async () => {
  await api.get('/health').expect(200,{ok:true});
  await api.get(posts).set('Origin','http://localhost:5173')
    .expect('Access-Control-Allow-Origin','http://localhost:5173').expect('Cache-Control','no-store');
  const denied = await api.get(posts).set('Origin','https://unrelated.example').expect(200);
  assert.equal(denied.headers['access-control-allow-origin'],undefined);
});
