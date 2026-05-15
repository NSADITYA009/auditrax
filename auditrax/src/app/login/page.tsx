"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";

import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";
import {
  hasCompletedOnboarding,
  isAuthenticated,
  SESSION_KEYS,
  setSessionValue,
  signInSession,
} from "@/lib/session-state";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const nextPath = useMemo(
    () => searchParams.get("next") || "/app/dashboard",
    [searchParams]
  );
  const notice = useMemo(
    () =>
      searchParams.get("reason") === "dashboard"
        ? "Please log in or create an account to access your dashboard."
        : "",
    [searchParams]
  );

  function resolvePostLoginPath() {
    if (!hasCompletedOnboarding()) return "/onboarding";
    return nextPath || "/app/dashboard";
  }

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace(resolvePostLoginPath());
      return;
    }
    setSessionValue(SESSION_KEYS.loginRedirect, nextPath);
  }, [nextPath, router]);

  async function handleAuthSuccess() {
    signInSession();
    router.push(resolvePostLoginPath());
  }

  return (
    <AuthLayout>
      <LoginForm
        onSubmit={handleAuthSuccess}
        onGoogleAuth={handleAuthSuccess}
        notice={notice}
      />
    </AuthLayout>
  );
}

