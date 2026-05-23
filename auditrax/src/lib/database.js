import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || process.env.NEXT_PUBLIC_MONGODB_URI;

const globalCache = globalThis;
if (!globalCache.__auditrax_mongoose__) {
  globalCache.__auditrax_mongoose__ = { conn: null, promise: null };
}

const cached = globalCache.__auditrax_mongoose__;

export async function connectDatabase() {
  if (cached.conn) return cached.conn;
  if (!MONGODB_URI) throw new Error('MONGODB_URI not set in environment');

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI).then((m) => m.connection);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export function isDatabaseConnected() {
  return !!(mongoose.connection && mongoose.connection.readyState === 1);
}

export default mongoose;
