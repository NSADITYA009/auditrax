import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get("jobId");

    if (!jobId) return NextResponse.json({ error: "jobId is required" }, { status: 400 });

    const db = await getDb();
    const job = await db.collection("jobs").findOne({ jobId });

    if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });

    const response = {
      jobId: job.jobId,
      status: job.status,
      progress: job.progress,
      total: job.total,
    };

    // If completed, attach results
    if (job.status === "completed") {
      const assessment = await db.collection("assessments").findOne({ jobId });
      response.results = assessment?.results || [];
    }

    return NextResponse.json(response);

  } catch (err) {
    console.error("Status error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}