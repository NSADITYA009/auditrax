import { redirect } from "next/navigation";

export default async function AppOnboardingNestedRoute({ params }) {
  const resolved = await params;
  const segments = Array.isArray(resolved?.slug) ? resolved.slug : [];
  const path = segments.length ? `/onboarding/${segments.join("/")}` : "/onboarding";
  redirect(path);
}

