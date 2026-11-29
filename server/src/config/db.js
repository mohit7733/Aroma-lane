import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer;

export async function connectDb() {
  let uri = env.mongoUri;

  if (!uri) {
    const { MongoMemoryReplSet } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } });
    await memoryServer.waitUntilRunning();
    uri = memoryServer.getUri();
    console.log('[db] Using in-memory MongoDB replica set (set MONGO_URI for a persistent database)');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log('[db] Connected');
  return uri;
}

export async function disconnectDb() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
