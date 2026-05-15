"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";
import { ArrowRight, Building2, Loader2, Lock, Mail, ShieldCheck, User } from "lucide-react";

import { AuthCard } from "@/components/auth/AuthCard";
import { AuthInput } from "@/components/auth/AuthInput";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

type SignupSubmitPayload = {
  fullName: string;
  email: string;
  companyName: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
};

type SignupFormProps = {
  onSubmit: (payload: SignupSubmitPayload) => Promise<void>;
  onGoogleAuth: () => Promise<void>;
};

type SignupErrors = {
  fullName?: string;
  email?: string;
  companyName?: string;
  password?: string;
  confirmPassword?: string;
  acceptTerms?: string;
  form?: string;
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignupForm({ onSubmit, onGoogleAuth }: SignupFormProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState<"credentials" | "google" | null>(null);
  const [errors, setErrors] = useState<SignupErrors>({});

  const isBusy = useMemo(() => isSubmitting !== null, [isSubmitting]);

  function validate() {
    const nextErrors: SignupErrors = {};
    if (!fullName.trim()) nextErrors.fullName = "Full name is required.";
    if (!email.trim()) nextErrors.email = "Work email is required.";
    else if (!emailRegex.test(email.trim())) nextErrors.email = "Please enter a valid email address.";
    if (!companyName.trim()) nextErrors.companyName = "Company name is required.";
    if (!password) nextErrors.password = "Password is required.";
    else if (password.length < 6) nextErrors.password = "Password must be at least 6 characters.";
    if (!confirmPassword) nextErrors.confirmPassword = "Confirm password is required.";
    else if (confirmPassword !== password) nextErrors.confirmPassword = "Passwords must match.";
    if (!acceptTerms) nextErrors.acceptTerms = "You must accept the Terms of Service and Privacy Policy.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;

    try {
      setIsSubmitting("credentials");
      setErrors({});
      await new Promise((resolve) => window.setTimeout(resolve, 500));
      await onSubmit({
        fullName: fullName.trim(),
        email: email.trim(),
        companyName: companyName.trim(),
        password,
        confirmPassword,
        acceptTerms,
      });
    } catch (error) {
      setErrors({ form: "Unable to create account. Please try again." });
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
      setErrors({ form: "Google sign-up is unavailable right now." });
      setIsSubmitting(null);
    }
  }

  return (
    <AuthCard>
      <div className="mx-auto mb-8 grid size-24 place-items-center rounded-full border border-[rgba(37,99,235,0.16)] bg-[rgba(37,99,235,0.08)] text-[#2563EB]">
        <ShieldCheck className="size-10" aria-hidden="true" />
      </div>

      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-[-0.04em] text-[#0B173D] md:text-5xl">
          Create your account
        </h1>
        <p className="mt-3 text-lg text-[#64748B]">
          Enter your details to start your compliance workspace.
        </p>
      </div>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
        <fieldset disabled={isBusy} className="space-y-5">
          <AuthInput
            id="fullName"
            name="fullName"
            type="text"
            label="Full name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Enter your full name"
            icon={User}
            error={errors.fullName}
            autoComplete="name"
            disabled={isBusy}
          />

          <AuthInput
            id="email"
            name="email"
            type="email"
            label="Work email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            icon={Mail}
            error={errors.email}
            autoComplete="email"
            disabled={isBusy}
          />

          <AuthInput
            id="companyName"
            name="companyName"
            type="text"
            label="Company name"
            value={companyName}
            onChange={(event) => setCompanyName(event.target.value)}
            placeholder="Enter your company name"
            icon={Building2}
            error={errors.companyName}
            autoComplete="organization"
            disabled={isBusy}
          />

          <AuthInput
            id="password"
            name="password"
            type="password"
            label="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Create a password"
            icon={Lock}
            error={errors.password}
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword((current) => !current)}
            autoComplete="new-password"
            disabled={isBusy}
          />

          <AuthInput
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            label="Confirm password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Confirm your password"
            icon={Lock}
            error={errors.confirmPassword}
            showPassword={showConfirmPassword}
            onTogglePassword={() => setShowConfirmPassword((current) => !current)}
            autoComplete="new-password"
            disabled={isBusy}
          />

          <div className="space-y-1.5">
            <label className="inline-flex cursor-pointer items-start gap-2.5 text-sm text-[#475569]">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(event) => setAcceptTerms(event.target.checked)}
                className="mt-0.5 size-4 rounded border border-[rgba(148,163,184,0.42)] text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span>
                I agree to the{" "}
                <a href="#" className="font-medium text-[#2563EB] hover:text-[#1D4ED8]">
                  Terms of Service
                </a>{" "}
                and{" "}
                <a href="#" className="font-medium text-[#2563EB] hover:text-[#1D4ED8]">
                  Privacy Policy
                </a>
              </span>
            </label>
            {errors.acceptTerms ? <p className="text-sm text-[#DC2626]">{errors.acceptTerms}</p> : null}
          </div>
        </fieldset>

        {errors.form ? <p className="text-sm text-[#DC2626]">{errors.form}</p> : null}

        <button
          type="submit"
          disabled={isBusy}
          className="flex h-[58px] w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#2563EB,#1D4ED8)] px-6 text-lg font-semibold text-white shadow-[0_16px_34px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_42px_rgba(37,99,235,0.34)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting === "credentials" ? (
            <>
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              Creating account...
            </>
          ) : (
            <>
              Create account
              <ArrowRight className="size-5" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <div className="my-7 flex items-center gap-4 text-sm text-[#64748B]">
        <span className="h-px flex-1 bg-[rgba(148,163,184,0.35)]" />
        <span>or continue with</span>
        <span className="h-px flex-1 bg-[rgba(148,163,184,0.35)]" />
      </div>

      <GoogleAuthButton
        label={isSubmitting === "google" ? "Creating account..." : "Sign up with Google"}
        onClick={handleGoogleAuth}
        disabled={isBusy}
      />

      <p className="mt-7 text-center text-base text-[#64748B]">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#2563EB] hover:text-[#1D4ED8]">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}

