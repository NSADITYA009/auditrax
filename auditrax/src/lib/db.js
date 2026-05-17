import { connectDatabase } from './database.js';

export async function ensureDb() {
  return connectDatabase();
}

export default ensureDb;
