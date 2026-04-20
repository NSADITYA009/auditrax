import { serve } from "inngest/next";
import { inngest } from "../../../inngest/client";
import { runAssessment } from "../../../inngest/assessmentjob";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [runAssessment],
  signingKey: process.env.INNGEST_SIGNING_KEY,
});