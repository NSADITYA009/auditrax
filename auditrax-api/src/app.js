// Builds and returns the configured Express app.
// Kept separate from server.js so it can be imported by tests without
// actually starting the HTTP listener.

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { env } from './config/env.js';
import healthRouter from './routes/health.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  // ── Security & request logging ────────────────────────────────────────────
  app.use(helmet());                         // sets security headers
  app.use(morgan('dev'));                    // logs every request to console
  app.use(cors({
    origin: env.corsOrigin,                  // only allow our frontend
    credentials: true,                       // allow cookies / auth headers
  }));

  // ── Body parsing ──────────────────────────────────────────────────────────
  app.use(express.json({ limit: '1mb' }));   // parse JSON bodies up to 1 MB

  // ── Routes ────────────────────────────────────────────────────────────────
  app.use('/health', healthRouter);

  // Future routes will register here, e.g.:
  //   app.use('/auth', authRouter);
  //   app.use('/assessments', assessmentsRouter);

  // ── Error handlers (MUST be last) ─────────────────────────────────────────
  app.use(notFoundHandler);   // 404 for unmatched routes
  app.use(errorHandler);      // converts thrown errors to JSON

  return app;
}
