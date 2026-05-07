// MongoDB connection setup using Mongoose.
// Two things matter here that most tutorials skip:
//   1. We log connection events so you can see what's happening at startup.
//   2. We close the connection on SIGINT (Ctrl+C) so the server shuts down cleanly.
//      Without this, dev mode leaves zombie connections and Atlas hits its connection limit.

import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase() {
  mongoose.connection.on('connected', () => {
    console.log('[db] connected to MongoDB');
  });

  mongoose.connection.on('error', (err) => {
    console.error('[db] connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] disconnected');
  });

  // Graceful shutdown — close the DB connection when the process exits.
  process.on('SIGINT', async () => {
    await mongoose.connection.close();
    console.log('[db] connection closed (SIGINT)');
    process.exit(0);
  });

  await mongoose.connect(env.mongoUri, {
    // serverSelectionTimeoutMS: how long to wait for a server before failing.
    // Default is 30s — too long for dev. 5s gives faster feedback if Mongo is unreachable.
    serverSelectionTimeoutMS: 5000,
  });
}

export function isDatabaseConnected() {
  // Mongoose readyState: 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  return mongoose.connection.readyState === 1;
}
