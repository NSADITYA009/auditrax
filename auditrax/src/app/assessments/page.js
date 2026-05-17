import { redirect } from "next/navigation";

export default function AssessmentsRedirectPage() {
  redirect("/app/assessments");
}

import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "../../lib/auth";

export default async function Assessments() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  return <div>Assessments</div>
}
