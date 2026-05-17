"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";

import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";
import {
  buildUserInitials,
  getSessionUser,
  isAuthenticated,
  SESSION_KEYS,
  setSessionUser,
  setSessionValue,
  signInSession,
} from "@/lib/session-state";

const OWNER_LIKE_ROLES = new Set(["owner", "admin"]);
const INVITED_ROLES = new Set(["auditor", "viewer", "member"]);

function normaliseRole(role: unknown) {
  const normalized = String(role ?? "").trim().toLowerCase();
  return normalized || "owner";
}

function sanitizeRedirectPath(path: string) {
  if (!path) return "";
  if (!path.startsWith("/")) return "";
  if (path.startsWith("//")) return "";
  return path;
}

function resolvePostLoginPath({
  role,
  onboardingComplete,
  redirectPath,
}: {
  role: string;
  onboardingComplete: boolean;
  redirectPath: string;
}) {
  const isInvitedUser = INVITED_ROLES.has(role);
  const isOwnerLike = OWNER_LIKE_ROLES.has(role);

  if (isInvitedUser) return "/app/dashboard";
  if (isOwnerLike && !onboardingComplete) return "/onboarding";

  const safeRedirect = sanitizeRedirectPath(redirectPath);
  if (safeRedirect && safeRedirect !== "/onboarding") return safeRedirect;

  return "/app/dashboard";
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const redirectPath = useMemo(
    () => searchParams.get("redirect") || searchParams.get("next") || "/app/dashboard",
    [searchParams]
  );
  const notice = useMemo(
    () =>
      searchParams.get("reason") === "dashboard" ||
      searchParams.get("redirect") === "/app/dashboard"
        ? "Please log in or create an account to access your dashboard."
        : "",
    [searchParams]
  );

  useEffect(() => {
    if (isAuthenticated()) {
      const existingUser = getSessionUser();
      const role = normaliseRole(existingUser?.role);
      const onboardingComplete = Boolean(existingUser?.onboardingComplete);
      router.replace(
        resolvePostLoginPath({
          role,
          onboardingComplete,
          redirectPath,
        })
      );
      return;
    }
    setSessionValue(SESSION_KEYS.loginRedirect, redirectPath);
  }, [redirectPath, router]);

  async function handleCredentialsSuccess(payload: {
    email?: string;
  }) {
    const existingUser = getSessionUser();
    const email = payload?.email?.trim() || existingUser?.email || "";
    const role = normaliseRole(existingUser?.role);
    const onboardingComplete = Boolean(existingUser?.onboardingComplete);
    const name = existingUser?.name || "Auditrax User";

    setSessionUser({
      id: existingUser?.id || "",
      name,
      email,
      avatarUrl: existingUser?.avatarUrl || "",
      role,
      onboardingComplete,
      initials: existingUser?.initials || buildUserInitials({ name, email }),
    });
    signInSession();
    router.push(
      resolvePostLoginPath({
        role,
        onboardingComplete,
        redirectPath,
      })
    );
  }

  async function handleGoogleAuthSuccess() {
    const existingUser = getSessionUser();
    const role = normaliseRole(existingUser?.role);
    const onboardingComplete = Boolean(existingUser?.onboardingComplete);
    const name = existingUser?.name || "Auditrax User";

    setSessionUser({
      id: existingUser?.id || "",
      name,
      email: existingUser?.email || "",
      avatarUrl: existingUser?.avatarUrl || "",
      role,
      onboardingComplete,
      initials: existingUser?.initials || buildUserInitials({ name, email: existingUser?.email || "" }),
    });
    signInSession();
    router.push(
      resolvePostLoginPath({
        role,
        onboardingComplete,
        redirectPath,
      })
    );
  }

  return (
    <AuthLayout>
      <LoginForm
        onSubmit={handleCredentialsSuccess}
        onGoogleAuth={handleGoogleAuthSuccess}
        notice={notice}
      />
    </AuthLayout>
  );
}

