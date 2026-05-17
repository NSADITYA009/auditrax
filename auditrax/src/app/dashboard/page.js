import { redirect } from "next/navigation";

export default function DashboardRedirectPage() {
  redirect("/app/dashboard");
}

import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "../../lib/auth";

export default async function Dashboard() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  return <div>Dashboard</div>
}
