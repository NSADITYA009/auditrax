"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";

import { AuthLayout } from "@/components/auth/AuthLayout";
import { SignupForm } from "@/components/auth/SignupForm";
import {
  SESSION_KEYS,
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

  async function handleSignupSuccess() {
    signInSession();
    setSessionValue(SESSION_KEYS.hasCompletedOnboarding, "false");
    setSessionValue(SESSION_KEYS.onboardingStep, "1");
    router.push("/onboarding");
  }

  return (
    <AuthLayout>
      <SignupForm
        onSubmit={handleSignupSuccess}
        onGoogleAuth={handleSignupSuccess}
      />
    </AuthLayout>
  );
}

