"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";

import { AuthLayout } from "@/components/auth/AuthLayout";
import { SignupForm } from "@/components/auth/SignupForm";
import {
  buildUserInitials,
  getSessionUser,
  SESSION_KEYS,
  setSessionUser,
  setSessionValue,
  signInSession,
} from "@/lib/session-state";

export default function SignupPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const selectedPlan = useMemo(() => searchParams.get("plan") || "", [searchParams]);

  useEffect(() => {
    if (selectedPlan) {
      setSessionValue(SESSION_KEYS.selectedPlan, selectedPlan);
    }
  }, [selectedPlan]);

  async function handleSignupSuccess(payload: {
    fullName?: string;
    email?: string;
  }) {
    const existingUser = getSessionUser();
    const name = payload?.fullName?.trim() || existingUser?.name || "Auditrax User";
    const email = payload?.email?.trim() || existingUser?.email || "";
    const role = existingUser?.role || "owner";
    setSessionUser({
      id: existingUser?.id || "",
      name,
      email,
      avatarUrl: existingUser?.avatarUrl || "",
      role,
      onboardingComplete: false,
      initials: buildUserInitials({ name, email }),
    });
    signInSession();
    setSessionValue(SESSION_KEYS.hasCompletedOnboarding, "false");
    setSessionValue(SESSION_KEYS.onboardingStep, "1");
    router.push("/onboarding");
  }

  async function handleGoogleSignupSuccess() {
    const existingUser = getSessionUser();
    const name = existingUser?.name || "Auditrax User";
    const email = existingUser?.email || "";
    const role = existingUser?.role || "owner";
    setSessionUser({
      id: existingUser?.id || "",
      name,
      email,
      avatarUrl: existingUser?.avatarUrl || "",
      role,
      onboardingComplete: false,
      initials: existingUser?.initials || buildUserInitials({ name, email }),
    });
    signInSession();
    setSessionValue(SESSION_KEYS.hasCompletedOnboarding, "false");
    setSessionValue(SESSION_KEYS.onboardingStep, "1");
    router.push("/onboarding");
  }

  return (
    <AuthLayout>
      <SignupForm
        onSubmit={handleSignupSuccess}
        onGoogleAuth={handleGoogleSignupSuccess}
      />
    </AuthLayout>
  );
}

