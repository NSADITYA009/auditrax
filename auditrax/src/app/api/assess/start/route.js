import { NextResponse } from "next/server";
import { inngest } from "../../../../inngest/client";
import { randomUUID } from "crypto";

import ensureDb from "@/lib/db.js";
import { requireApiUser } from "@/lib/requireApiUser";
import { Assessment, Job } from "@/lib/models.js";

export async function POST(req) {
  try {
    const { user, error } = await requireApiUser(req);
    if (error) return error;

    const body = await req.json().catch(() => ({}));
    const orgId = body?.orgId || user?.org_id;
    if (!orgId) {
      return NextResponse.json({ error: "orgId is required" }, { status: 400 });
    }

    await ensureDb();

    const runningJob = await Job.findOne({ org_id: orgId, status: "running" }).lean();
    if (runningJob) {
      return NextResponse.json(
        {
          error: "An audit is already running",
          activeJob: {
            jobId: runningJob.jobId,
            status: runningJob.status,
            progress: runningJob.progress,
            total: runningJob.total,
          },
        },
        { status: 409 }
      );
    }

    // Create assessment + job so /api/assess/status can consistently read progress.
    const assessment = await Assessment.create({
      org_id: orgId,
      created_by: user.user_id,
      name: body?.standard_name || `AI Audit ${new Date().toISOString().slice(0, 10)}`,
      status: "running",
      total_controls: 0,
      compliant_count: 0,
      partial_count: 0,
      non_compliant_count: 0,
      insufficient_count: 0,
      overall_score: 0,
      evidence_coverage: 0,
      confidence_floor: 0,
      high_risk_gaps: 0,
    });

    const jobId = randomUUID();

    await Job.create({
      jobId,
      org_id: orgId,
      assessment_id: assessment._id,
      status: "running",
      progress: 0,
      total: 0,
    });

    // Trigger workflow
    await inngest.send({
      name: "assessment/run",
      data: { jobId, assessmentId: assessment._id, orgId },
    });

    return NextResponse.json({ jobId, status: "pending", assessmentId: assessment._id });
  } catch (err) {
    console.error("Start error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

