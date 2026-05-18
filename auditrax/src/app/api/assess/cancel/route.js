import { NextResponse } from "next/server";

import ensureDb from "@/lib/db.js";
import { requireApiUser } from "@/lib/requireApiUser";
import { Assessment, Job } from "@/lib/models.js";

export async function POST(req) {
  try {
    const { user, error } = await requireApiUser(req);
    if (error) return error;

    const body = await req.json().catch(() => ({}));
    const jobId = body?.jobId;
    if (!jobId) {
      return NextResponse.json({ error: "jobId is required" }, { status: 400 });
    }

    await ensureDb();

    const job = await Job.findOne({ jobId, org_id: user.org_id });
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (job.status !== "running") {
      return NextResponse.json({ error: "Only running jobs can be canceled" }, { status: 409 });
    }

    job.status = "canceled";
    job.error = "Canceled by user";
    job.completedAt = new Date();
    await job.save();

    await Assessment.updateOne(
      { _id: job.assessment_id, org_id: user.org_id },
      {
        $set: {
          status: "failed",
          completed_at: new Date(),
        },
      }
    );

    return NextResponse.json({
      ok: true,
      jobId,
      status: "canceled",
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
