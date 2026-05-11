import { NextResponse } from "next/server";
// import { getDb } from "@/lib/mongodb";
import { inngest } from "../../../../inngest/client";
import { randomUUID } from "crypto";

export async function POST(req) {
  try {
    const { orgId } = await req.json();
    if (!orgId) return NextResponse.json({ error: "orgId is required" }, { status: 400 });

    // const db = await getDb();
    const jobId = randomUUID();

    // Create job document Mongodb
    // await db.collection("jobs").insertOne({
    //   jobId,
    //   orgId,
    //   status: "pending",
    //   progress: 0,
    //   total: 93,
    //   createdAt: new Date(),
    // });

    // send an event instead
    await inngest.send({ name: "assessment/run", data: { jobId, orgId } })

    // useless
    // Trigger background processing (fire and forget)
    // const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    // fetch(`${baseUrl}/api/assess/run`, {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify({ jobId, orgId }),
    // }).catch(console.error); // fire and forget

    return NextResponse.json({ jobId, status: "pending" });

  } catch (err) {
    console.error("Start error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}