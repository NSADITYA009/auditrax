// Loads .env into process.env and exposes a typed config object.
// This is the ONE place env vars are read. Everywhere else imports from here.
// If a required var is missing, the server fails fast at startup — not later
// at request time when it's harder to debug.

import 'dotenv/config';

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function optional(name, fallback) {
  return process.env[name] ?? fallback;
}

export const env = {
  nodeEnv: optional('NODE_ENV', 'development'),
  port: parseInt(optional('PORT', '4000'), 10),
  mongoUri: required('MONGODB_URI'),
  // Used to verify JWTs issued by NextAuth. MUST match NEXTAUTH_SECRET in the frontend.
  jwtSecret: optional('NEXTAUTH_SECRET', 'dev-secret-change-me'),
  // Frontend origin for CORS. Default is local Next.js dev server.
  corsOrigin: optional('CORS_ORIGIN', 'http://localhost:3000'),
};
