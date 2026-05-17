import ensureDb from '@/lib/db.js';
import { isDatabaseConnected } from '@/lib/database.js';

export async function GET() {
  try {
    await ensureDb();
    const dbOk = isDatabaseConnected();
    return Response.json(
      {
        status: dbOk ? 'ok' : 'degraded',
        db: dbOk ? 'connected' : 'disconnected',
        uptime_seconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
      },
      { status: dbOk ? 200 : 503 }
    );
  } catch (err) {
    return Response.json({ error: { message: err.message } }, { status: 500 });
  }
}
