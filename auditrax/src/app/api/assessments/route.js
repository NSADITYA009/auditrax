import { Assessment, Job } from '@/lib/models';
import { requireApiUser } from '@/lib/requireApiUser';
import { inngest } from '@/inngest/client';
import ensureDb from '@/lib/db';
import { randomUUID } from 'crypto';

export async function GET(request) {
  try {
    await ensureDb();
    const { user, error } = await requireApiUser(request);
    if (error) return error;

    const items = await Assessment.find({ org_id: user.org_id })
      .select('name status overall_score compliant_count partial_count non_compliant_count insufficient_count created_at completed_at')
      .sort({ created_at: -1 })
      .lean();
    
    return Response.json({ items, total: items.length });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await ensureDb();
    const { user, error } = await requireApiUser(request);
    if (error) return error;

    const body = await request.json().catch(() => ({}));
    const name = body?.standard_name || `AI Audit ${new Date().toISOString().slice(0, 10)}`;

    const assessment = await Assessment.create({
      org_id: user.org_id,
      created_by: user.user_id,
      name,
      status: 'running',
      compliant_count: 0,
      partial_count: 0,
      non_compliant_count: 0,
      insufficient_count: 0,
      overall_score: 0,
    });

    const jobId = randomUUID();

    await Job.create({
      jobId,
      org_id: user.org_id,
      assessment_id: assessment._id,
      status: 'running',
      progress: 0,
      total: 0,
    });

    await inngest.send({
      name: 'assessment/run',
      data: { jobId, assessmentId: assessment._id, orgId: user.org_id },
    });

    return Response.json(
      { assessment, jobId, assessmentId: assessment._id },
      { status: 201 }
    );
  } catch (err) {
    return Response.json({ error: { message: err.message } }, { status: 500 });
  }
}
