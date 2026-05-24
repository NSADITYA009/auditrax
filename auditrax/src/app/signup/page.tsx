"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";

import { AuthLayout } from "@/components/auth/AuthLayout";
import { SignupForm } from "@/components/auth/SignupForm";
import {
  buildUserInitials,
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
    password?: string;
    confirmPassword?: string;
  }) {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: payload.email,
        name: payload.fullName,
        password: payload.password,
        confirmPassword: payload.confirmPassword,
      }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new Error(body?.error || "Unable to create account");
    }

    const result = await signIn("credentials", {
      redirect: false,
      email: payload.email,
      password: payload.password,
    });

    if (!result?.ok) {
      throw new Error("Account created, but sign in failed");
    }

    const body = await response.json();
    const user = body?.user;
    const name = user?.name || payload?.fullName?.trim() || "Auditrax User";
    const email = user?.email || payload?.email?.trim() || "";
    const role = user?.role || "admin";
    setSessionUser({
      id: user?.id || "",
      name,
      email,
      avatarUrl: "",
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
    await signIn("google", { callbackUrl: "/onboarding" });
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

