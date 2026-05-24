"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";

import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";
import {
  buildUserInitials,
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
  const { data: session, status } = useSession();

  const redirectPath = useMemo(
    () => searchParams.get("redirect") || searchParams.get("next") || "/app/dashboard",
    [searchParams]
  );
  const notice = useMemo(
    () => {
      if (searchParams.get("error") === "google_not_authorised") {
        return "This Google account is not authorised.";
      }

      return searchParams.get("reason") === "dashboard" ||
        searchParams.get("redirect") === "/app/dashboard"
        ? "Please log in or create an account to access your dashboard."
        : "";
    },
    [searchParams]
  );

  useEffect(() => {
    if (status === "authenticated") {
      const sessionUser = session?.user as {
        role?: string;
        onboardingComplete?: boolean;
      } | undefined;
      const role = normaliseRole(sessionUser?.role);
      const onboardingComplete = Boolean(sessionUser?.onboardingComplete);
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
  }, [redirectPath, router, session, status]);

  async function handleCredentialsSuccess(payload: {
    email?: string;
    password?: string;
  }) {
    const result = await signIn("credentials", {
      redirect: false,
      email: payload.email,
      password: payload.password,
    });

    if (!result?.ok) {
      throw new Error("Invalid email or password");
    }

    const response = await fetch("/api/auth/me");
    const body = response.ok ? await response.json() : null;
    const user = body?.user;
    const email = user?.email || payload?.email?.trim() || "";
    const name = user?.name || "Auditrax User";
    const role = normaliseRole(user?.role);
    const onboardingComplete = Boolean(user?.onboardingComplete);

    setSessionUser({
      id: user?.user_id || "",
      name,
      email,
      avatarUrl: user?.image || "",
      role,
      onboardingComplete,
      initials: buildUserInitials({ name, email }),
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
    await signIn("google", {
      callbackUrl: resolvePostLoginPath({
        role: "admin",
        onboardingComplete: true,
        redirectPath,
      }),
    });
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

