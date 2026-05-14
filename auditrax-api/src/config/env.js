import "dotenv/config";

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
  nodeEnv: optional("NODE_ENV", "development"),
  port: parseInt(optional("PORT", "4000"), 10),
  mongoUri: required("MONGODB_URI"),
  jwtSecret: required("NEXTAUTH_SECRET"),
  corsOrigin: optional("CORS_ORIGIN", "http://localhost:3000"),
  frontendUrl: optional("FRONTEND_URL", "http://localhost:3000"),

  // Google OAuth (for Drive access)
  googleClientId: required("GOOGLE_CLIENT_ID"),
  googleClientSecret: required("GOOGLE_CLIENT_SECRET"),
  googleDriveCallbackUrl: optional(
    "GOOGLE_DRIVE_CALLBACK_URL",
    "http://localhost:4000/data-sources/google-drive/callback"
  ),
};