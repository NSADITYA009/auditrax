// Health check endpoint. Hit this first to confirm the server is alive and
// connected to MongoDB. This is also what load balancers and uptime monitors
// poll in production.
//
// Returns 200 when everything is OK, 503 when the DB is down.

import { Router } from 'express';
import { isDatabaseConnected } from '../config/database.js';

const router = Router();

router.get('/', (req, res) => {
  const dbOk = isDatabaseConnected();
  const status = dbOk ? 200 : 503;

  res.status(status).json({
    status: dbOk ? 'ok' : 'degraded',
    db: dbOk ? 'connected' : 'disconnected',
    uptime_seconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

export default router;
