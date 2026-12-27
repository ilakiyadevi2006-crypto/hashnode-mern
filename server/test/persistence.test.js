import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdtemp} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import mongoose from 'mongoose';
import request from 'supertest';
import {MongoMemoryServer} from 'mongodb-memory-server-core';
import {createApp} from '../app.js';
import {connectDB} from '../config/db.js';

test('disk database survives MongoDB shutdown and Express restart', async () => {
  const dbPath = await mkdtemp(join(tmpdir(),'hashnode-persistence-'));
  const secret = randomBytes(40).toString('hex');
  const credentials = {email:'persist@example.org',password:randomBytes(32).toString('hex')};
  let db;
  async function start(){
    db = await MongoMemoryServer.create({instance:{dbPath,storageEngine:'wiredTiger'}});
    await connectDB(db.getUri('restart'));
    return request(createApp(secret));
  }
  try {
    const first = await start();
    await first.post('/api/auth/register').send({...credentials,name:'Restart'}).expect(201);
    const login = await first.post('/api/auth/login').send(credentials).expect(200);
    const saved = await first.post('/api/posts').set('Authorization','Bearer '+login.body.token)
      .send({title:'Persistence',content:'Stored on disk',tags:['disk'],status:'published'}).expect(201);
    await mongoose.disconnect();
    await db.stop({doCleanup:false});
    const second = await start();
    await second.post('/api/auth/login').send(credentials).expect(200);
    const read = await second.get('/api/posts/persistence').expect(200);
    assert.equal(read.body.post._id,saved.body.post._id);
    assert.equal(read.body.post.tags[0].name,'disk');
  } finally {
    await mongoose.disconnect();
    await db?.stop({doCleanup:true,force:true});
  }
});

