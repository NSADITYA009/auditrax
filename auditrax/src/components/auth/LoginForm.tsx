"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";
import { ArrowRight, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";

import { AuthCard } from "@/components/auth/AuthCard";
import { AuthInput } from "@/components/auth/AuthInput";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

type LoginSubmitPayload = {
  email: string;
  password: string;
  rememberMe: boolean;
};

type LoginFormProps = {
  onSubmit: (payload: LoginSubmitPayload) => Promise<void>;
  onGoogleAuth: () => Promise<void>;
  notice?: string;
};

type LoginErrors = {
  email?: string;
  password?: string;
  form?: string;
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm({ onSubmit, onGoogleAuth, notice }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState<"credentials" | "google" | null>(null);
  const [errors, setErrors] = useState<LoginErrors>({});

  const isBusy = useMemo(() => isSubmitting !== null, [isSubmitting]);

  function validate() {
    const nextErrors: LoginErrors = {};
    if (!email.trim()) nextErrors.email = "Email is required.";
    else if (!emailRegex.test(email.trim())) nextErrors.email = "Please enter a valid email address.";

    if (!password) nextErrors.password = "Password is required.";
    else if (password.length < 6) nextErrors.password = "Password must be at least 6 characters.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;

    try {
      setIsSubmitting("credentials");
      setErrors({});
      await new Promise((resolve) => window.setTimeout(resolve, 450));
      await onSubmit({ email: email.trim(), password, rememberMe });
    } catch (error) {
      setErrors({ form: "Unable to sign in. Please try again." });
    } finally {
      setIsSubmitting(null);
    }
  }

  async function handleGoogleAuth() {
    try {
      setIsSubmitting("google");
      setErrors({});
      await new Promise((resolve) => window.setTimeout(resolve, 450));
      await onGoogleAuth();
    } catch (error) {
      setErrors({ form: "Google sign-in is unavailable right now." });
      setIsSubmitting(null);
    }
  }

  return (
    <AuthCard>
      <div className="mx-auto mb-8 grid size-24 place-items-center rounded-full border border-[rgba(34,211,238,0.24)] bg-[rgba(34,211,238,0.08)] text-[#67E8F9] shadow-[0_0_34px_rgba(34,211,238,0.18)]">
        <ShieldCheck className="size-10" aria-hidden="true" />
      </div>

      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-normal text-[#F8FAFC] md:text-5xl">
          Sign in to your account
        </h1>
        <p className="mt-3 text-lg text-[rgba(216,236,248,0.72)]">
          Welcome back. Please enter your details.
        </p>
      </div>

      {notice ? (
        <p className="mt-6 rounded-[16px] border border-[rgba(96,165,250,0.28)] bg-[rgba(37,99,235,0.16)] px-4 py-3 text-sm text-[#BFDBFE]">
          {notice}
        </p>
      ) : null}

      <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
        <fieldset disabled={isBusy} className="space-y-5">
          <AuthInput
            id="email"
            name="email"
            type="email"
            label="Email address"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            icon={Mail}
            error={errors.email}
            autoComplete="email"
            disabled={isBusy}
          />

          <AuthInput
            id="password"
            name="password"
            type="password"
            label="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            icon={Lock}
            error={errors.password}
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword((current) => !current)}
            autoComplete="current-password"
            disabled={isBusy}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-base text-[rgba(216,236,248,0.72)]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="size-4 rounded border border-[rgba(186,215,247,0.26)] bg-[rgba(255,255,255,0.06)] text-[#22D3EE] focus:ring-[#22D3EE]"
              />
              Remember me
            </label>

            <Link href="/forgot-password" className="text-base font-medium text-[#67E8F9] hover:text-[#A5F3FC]">
              Forgot password?
            </Link>
          </div>
        </fieldset>

        {errors.form ? <p className="text-sm text-[#DC2626]">{errors.form}</p> : null}

        <button
          type="submit"
          disabled={isBusy}
          className="flex h-[58px] w-full items-center justify-center gap-2 rounded-[16px] bg-[linear-gradient(135deg,#22D3EE,#2563EB)] px-6 text-lg font-bold text-[#020617] shadow-[0_16px_34px_rgba(34,211,238,0.22),inset_0_1px_0_rgba(255,255,255,0.22)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_42px_rgba(34,211,238,0.28)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting === "credentials" ? (
            <>
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="size-5" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <div className="my-7 flex items-center gap-4 text-sm text-[rgba(216,236,248,0.62)]">
        <span className="h-px flex-1 bg-[rgba(186,215,247,0.14)]" />
        <span>or continue with</span>
        <span className="h-px flex-1 bg-[rgba(186,215,247,0.14)]" />
      </div>

      <GoogleAuthButton
        label={isSubmitting === "google" ? "Signing in..." : "Continue with Google"}
        onClick={handleGoogleAuth}
        disabled={isBusy}
      />

      <p className="mt-7 text-center text-base text-[rgba(216,236,248,0.72)]">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-semibold text-[#67E8F9] hover:text-[#A5F3FC]">
          Sign up
        </Link>
      </p>
    </AuthCard>
  );
}

