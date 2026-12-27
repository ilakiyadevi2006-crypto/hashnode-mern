import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import mongoose from 'mongoose';

if (process.env.NODE_ENV === 'production') throw new Error('Use npm start in production');
const dbPath = resolve('../.local/data');
await mkdir(dbPath, { recursive: true });
const db = await MongoMemoryServer.create({ instance: { dbPath, ip: '127.0.0.1' } });
process.env.MONGODB_URI = db.getUri('hashnode');

async function shutdown() {
  await mongoose.disconnect();
  await db.stop({ doCleanup: false });
  process.exit(0);
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
await import('../server.js');
