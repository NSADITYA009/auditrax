// Server entry point.
// Connects to MongoDB FIRST, then starts the HTTP server.
// If the DB can't be reached, we exit immediately — better to fail loudly
// at startup than to start serving requests against a dead database.

import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/database.js";

async function start() {
  try {
    console.log("[boot] connecting to database...");
    await connectDatabase();

    const app = createApp();

    app.listen(env.port, () => {
      console.log(`[boot] auditrax-api listening on http://localhost:${env.port}`);
      console.log(`[boot] env: ${env.nodeEnv}`);
      console.log(`[boot] cors origin: ${env.corsOrigin}`);
    });
  } catch (err) {
    console.error("[boot] fatal startup error:", err.message);
    process.exit(1);
  }
}

start();