import { randomBytes } from 'node:crypto';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import { createApp } from '../app.js';
import { connectDB } from '../config/db.js';

// No dotenv or persistent developer database in browser tests.
const db = await MongoMemoryServer.create();
await connectDB(db.getUri());
createApp(randomBytes(48).toString('hex'), 'http://127.0.0.1:5198')
  .listen(5098, '127.0.0.1');

