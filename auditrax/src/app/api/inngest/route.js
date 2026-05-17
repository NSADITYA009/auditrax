import { serve } from "inngest/next";
import { inngest } from "../../../inngest/client";
import { assessmentJob } from "../../../inngest/assessmentjob";
import { processDocument } from "../../../inngest/documentprocessing";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [assessmentJob, processDocument],
  signingKey: process.env.INNGEST_SIGNING_KEY,
});