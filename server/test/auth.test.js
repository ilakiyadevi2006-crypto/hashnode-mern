import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import { createApp } from '../app.js';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Tag from '../models/Tag.js';

const random = () => randomBytes(32).toString('hex');
const secret = random();
const api = request(createApp(secret));
const credentials = { email: 'ada@example.org', password: random() };
const register = data => api.post('/api/auth/register').send(data);
const login = data => api.post('/api/auth/login').send(data);
const me = token => api.get('/api/auth/me').set('Authorization', 'Bearer ' + token);
let db;

before(async () => {
  db = await MongoMemoryServer.create({ binary: { version: '8.0.12' } });
  await connectDB(db.getUri());
  await User.create({ ...credentials, name: 'Ada' });
});
after(async () => {
  await mongoose.disconnect();
  await db?.stop();
});

test('registration stores a hash, ignores profile overrides and returns safe JSON', async () => {
  const data = { name: '  Lin ', email: ' Lin@Example.org ', password: random(), bio: 'override' };
  const { body } = await register(data).expect(201);
  const saved = await User.findById(body.user._id).lean();
  assert.equal(saved.name, 'Lin');
  assert.equal(saved.email, 'lin@example.org');
  assert.equal(saved.bio, '');
  assert.ok(saved.createdAt && saved.updatedAt);
  assert.ok(await bcrypt.compare(data.password, saved.password));
  assert.equal(bcrypt.getRounds(saved.password), 12);
  assert.ok(!('password' in body.user));
  await login(data).expect(200);
});

test('unique email index rejects case variants', async () => {
  await register({ ...credentials, name: 'Ada', email: credentials.email.toUpperCase() }).expect(409);
});

test('login issues one-hour JWT and retrieves the matching profile', async () => {
  const { body } = await login(credentials).expect(200);
  const claims = jwt.verify(body.token, secret);
  assert.equal(claims.exp - claims.iat, 3600);
  assert.equal(claims.sub, body.user._id);
  assert.ok(!('password' in body.user));
  const profile = await me(body.token).expect(200).expect('Cache-Control', 'no-store');
  assert.deepEqual(profile.body.user, body.user);
});

test('wrong password and unknown email produce identical errors', async () => {
  const wrong = await login({ ...credentials, password: random() }).expect(401);
  const unknown = await login({ ...credentials, email: 'other@example.org' }).expect(401);
  assert.deepEqual(wrong.body, unknown.body);
});

test('missing, malformed, expired, wrongly signed and unsupported tokens fail', async () => {
  await api.get('/api/auth/me').expect(401);
  const sub = (await User.findOne({ email: credentials.email })).id;
  for (const token of ['invalid', jwt.sign({ sub }, secret, { expiresIn: -1 }),
    jwt.sign({ sub }, random(), { expiresIn: 60 }),
    jwt.sign({ sub }, secret, { algorithm: 'HS384', expiresIn: 60 }),
    jwt.sign({ sub }, secret), jwt.sign({ sub: 'bad' }, secret, { expiresIn: 60 }),
    jwt.sign({ sub: new mongoose.Types.ObjectId().toString() }, secret, { expiresIn: 60 })]) {
    await me(token).expect(401);
  }
});

test('invalid names, email, query operators and password lengths fail', async () => {
  for (const override of [{ name: ' ' }, { email: 'invalid' }, { password: random().slice(0, 7) },
    { password: '😀'.repeat(19) }, { password: {} }]) {
    await register({ ...credentials, name: 'Ada', ...override }).expect(400);
  }
  await login({ ...credentials, email: { $ne: null } }).expect(400);
  await login({ ...credentials, password: random().slice(0, 8) }).expect(401);
  await login({ ...credentials, password: random() + random().slice(0, 8) }).expect(401);
});

test('bad JSON and oversized bodies return sanitized errors', async () => {
  await api.post('/api/auth/login').type('json').send('{').expect(400, { message: 'Invalid request' });
  await login({ name: 'a'.repeat(17000) }).expect(413);
  await api.get('/unknown').expect(404);
});

test('auth attempts share an IP limit', async () => {
  const client = request(createApp(random()));
  for (let i = 0; i < 30; i++) await client.post('/api/auth/login').send({}).expect(400);
  await client.post('/api/auth/register').send({}).expect(429);
});

test('short or missing JWT secrets fail startup', () => {
  assert.throws(() => createApp());
  assert.throws(() => createApp(random().slice(0, 31)));
});

test('draft defaults and references persist in MongoDB', async () => {
  const author = await User.findOne();
  const tag = await Tag.create({ name: ' JS ', slug: 'js' });
  const post = await Post.create({ title: ' Test ', content: '# Markdown', slug: 'test', author, tags: [tag] });
  const saved = await Post.findById(post.id).populate('tags').populate('author');
  assert.equal(saved.status, 'draft');
  assert.equal(saved.tags[0].name, 'js');
  assert.equal(saved.author.id, author.id);
  saved.excerpt = 'a'.repeat(251);
  saved.status = 'other';
  await assert.rejects(saved.validate(), err => Boolean(err.errors.excerpt && err.errors.status));
});
