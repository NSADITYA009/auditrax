import { redirect } from "next/navigation";

export default async function LegacyEvidenceRedirectPage({ params }) {
  const { controlId } = await params;
  redirect(`/app/assessments/${controlId}`);
}


