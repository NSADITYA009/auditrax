import { Job } from '@/lib/models';
import { requireApiUser } from '@/lib/requireApiUser';
import { NextResponse } from 'next/server';
import ensureDb from '@/lib/db.js';

export async function GET(request) {
  try {
    const { user, error } = await requireApiUser(request);
    if (error) return error;

    await ensureDb();

    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json(
        { error: 'jobId query parameter is required' },
        { status: 400 }
      );
    }

    const job = await Job.findOne({ jobId, org_id: user.org_id }).lean();

    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    const completionPercent = job.total > 0 ? (job.progress / job.total * 100) : 0;

    const response = {
      jobId: job.jobId,
      status: job.status,
      progress: job.progress,
      total: job.total,
      completionPercent: Math.round(completionPercent * 10) / 10,
      createdAt: job.created_at,
    };

    if (job.completedAt) {
      response.completedAt = job.completedAt;
    }

    if (job.error) {
      response.error = job.error;
    }

    return NextResponse.json(response);
  } catch (err) {
    console.error('Status endpoint error:', err);
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}