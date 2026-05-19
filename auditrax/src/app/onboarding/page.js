"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ProgressBar } from "@/components/ui/progress";
import {
  completeOnboardingSession,
  getSessionUser,
  getSessionValue,
  SESSION_KEYS,
  setSessionUser,
  setSessionValue,
} from "@/lib/session-state";

const steps = [
  "Create or Join Organisation",
  "Select Standard",
  "Connect Evidence",
  "Start AI Audit",
];
const standardOptions = [
  "ISO/IEC 27001:2022",
  "SOC 2",
  "GDPR",
  "Custom Standard",
]; // display list; only ISO is selectable

const selectableStandardOptions = ["ISO/IEC 27001:2022"];

export default function OnboardingPage() {
  const router = useRouter();
  const { data: nextAuthSession, status } = useSession();
  const storedUser = getSessionUser();
  const sessionUser = nextAuthSession?.user
    ? {
        id: nextAuthSession.user.id,
        name: nextAuthSession.user.name,
        email: nextAuthSession.user.email,
        avatarUrl: nextAuthSession.user.image,
        role: nextAuthSession.user.role,
        org_id: nextAuthSession.user.org_id,
        onboardingComplete: nextAuthSession.user.onboardingComplete,
      }
    : storedUser;
  const authed = status === "authenticated";
  const userRole =
    String(sessionUser?.role ?? "")
      .trim()
      .toLowerCase() || "owner";
  const userOrgId = sessionUser?.org_id;
  const onboardingComplete = Boolean(sessionUser?.onboardingComplete);
  const isOwnerLike = userRole === "owner" || userRole === "admin";
  const hasOrg = Boolean(userOrgId);
  // If user has org and completed onboarding, redirect to dashboard
  // If user has no org, they MUST complete step 1 to create/join org
  const canAccessOnboarding = authed && isOwnerLike;

  const [step, setStep] = useState(
    () => Number(getSessionValue(SESSION_KEYS.onboardingStep, "1")) || 1,
  );
  const [mode, setMode] = useState("create");
  const [org, setOrg] = useState({ name: "" });
  const [inviteCode, setInviteCode] = useState("");
  const [standard, setStandard] = useState("ISO/IEC 27001:2022");
  const [customStandard, setCustomStandard] = useState("");
  const [evidenceSource, setEvidenceSource] = useState(
    "Google Drive + Manual Uploads",
  );
  const [error, setError] = useState("");
  const [isStartingAudit, setIsStartingAudit] = useState(false);
  const [selectedPlan] = useState(() =>
    getSessionValue(SESSION_KEYS.selectedPlan),
  );

  useEffect(() => {
    if (status === "loading") return;

    if (!authed) {
      router.replace("/login?redirect=/onboarding");
      return;
    }

    if (!isOwnerLike) {
      router.replace("/app/dashboard");
      return;
    }

    // If user has org and completed onboarding, go to dashboard
    if (hasOrg) {
      router.replace("/app/dashboard");
      return;
    }

    // If user has org but onboarding not complete, allow them to continue/skip
    // If user has no org, they MUST stay on onboarding to create/join org
  }, [authed, isOwnerLike, hasOrg, onboardingComplete, router, status]);

  useEffect(() => {
    setSessionValue(SESSION_KEYS.onboardingStep, String(step));
  }, [step]);
  const progress = useMemo(
    () => Math.round((step / steps.length) * 100),
    [step],
  );

  function handleBack() {
    setError("");
    if (step === 1) router.push("/");
    else setStep((current) => current - 1);
  }

  async function createOrganisationHandler() {
    if (!org.name) {
      setError("Please complete the organisation fields.");
      return;
    }

    try {
      const response = await fetch("/api/organisations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: org.name,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error?.message || "Failed to create organisation");
        return;
      }

      setSessionValue("auditrax.orgId", data.organisation.id);
      setSessionValue("auditrax.inviteCode", data.organisation.invite_code);
      setSessionValue("auditrax.organisationName", data.organisation.name);

      setStep(2);
    } catch (err) {
      console.error("Create organisation error:", err);
      setError("Failed to create organisation: " + err.message);
    }
  }

  async function joinOrganisationHandler() {
    if (!inviteCode) {
      setError("Please provide an invite code.");
      return;
    }

    try {
      const response = await fetch("/api/organisations/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invite_code: inviteCode }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error?.message || "Invalid invite code");
        return;
      }

      setSessionValue("auditrax.orgId", data.organisation.id);
      setSessionValue("auditrax.organisationName", data.organisation.name);
      setSessionValue(
        "auditrax.organisationProfile",
        JSON.stringify({
          mode: "join",
          organisation: data.organisation,
        }),
      );

      setStep(2);
    } catch (err) {
      console.error("Join organisation error:", err);
      setError("Failed to join organisation: " + err.message);
    }
  }

  async function startAuditHandler() {
    setIsStartingAudit(true);
    try {
      const orgId = getSessionValue("auditrax.orgId");
      if (!orgId) {
        setError("Organisation not found. Please complete the previous steps.");
        setIsStartingAudit(false);
        return;
      }

      const response = await fetch("/api/assess/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orgId }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error?.message || "Failed to start audit");
        setIsStartingAudit(false);
        return;
      }

      setSessionValue("auditrax.jobId", data.jobId);
      setSessionValue("auditrax.assessmentId", data.assessmentId);
      setSessionValue(
        "auditrax.selectedStandardName",
        standard === "Custom Standard" ? customStandard.trim() : standard,
      );
      setSessionValue("auditrax.connectedEvidenceSource", evidenceSource);

      window.setTimeout(() => {
        setSessionUser({
          ...(sessionUser || {}),
          role: userRole || "owner",
          onboardingComplete: true,
        });
        completeOnboardingSession();
        router.push("/app/dashboard");
      }, 850);
    } catch (err) {
      console.error("Start audit error:", err);
      setError("Failed to start audit: " + err.message);
      setIsStartingAudit(false);
    }
  }

  function handleNext() {
    setError("");

    if (step === 1) {
      if (mode === "create") {
        createOrganisationHandler();
      } else {
        joinOrganisationHandler();
      }
      return;
    }

    if (
      step === 2 &&
      standard === "Custom Standard" &&
      !customStandard.trim()
    ) {
      setError("Please name your custom standard.");
      return;
    }

    if (step === 4) {
      router.refresh();
      router.push("/dashboard");
      return;
    }

    setStep((current) => current + 1);
  }

  if (status === "loading" || !canAccessOnboarding) return null;

  return (
    <div className="app-shell-landing-bg min-h-screen">
      <div className="app-page-content min-h-screen px-4 py-10">
        <div className="app-container max-w-5xl">
          <Card>
            <CardHeader>
              <div className="mb-4 flex items-center justify-between gap-4">
                <button
                  className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-foreground)]"
                  type="button"
                  onClick={handleBack}
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Back
                </button>
                <Badge variant="neutral">Step {step} of 4</Badge>
              </div>
              <CardTitle>Onboarding</CardTitle>
              <CardDescription>
                Set up your organisation, selected standard, evidence source,
                and first AI audit.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedPlan ? (
                <p className="mb-4 rounded-[var(--radius-sm)] border border-[rgba(37,99,235,0.22)] bg-white/64 px-3 py-2 text-sm text-[var(--color-accent)] shadow-sm backdrop-blur-xl">
                  Selected plan: {selectedPlan}
                </p>
              ) : null}
              <ProgressBar value={progress} />
              <div className="mt-5 grid gap-2 md:grid-cols-4">
                {steps.map((label, index) => (
                  <div
                    key={label}
                    className={`rounded-[var(--radius-sm)] border px-3 py-2 text-sm ${step === index + 1 ? "border-[rgba(37,99,235,0.28)] bg-white/70 backdrop-blur-xl text-[var(--color-accent)] shadow-sm" : "border-[var(--color-border)] text-[var(--color-muted)]"}`}
                  >
                    {label}
                  </div>
                ))}
              </div>

              {step === 1 ? (
                <section className="mt-7 space-y-4">
                  <h2 className="text-lg font-semibold">
                    Create or Join Organisation
                  </h2>
                  <div className="flex gap-2">
                    <Button
                      variant={mode === "create" ? "primary" : "secondary"}
                      onClick={() => setMode("create")}
                    >
                      Create Organisation
                    </Button>
                    <Button
                      variant={mode === "join" ? "primary" : "secondary"}
                      onClick={() => setMode("join")}
                    >
                      Join Organisation
                    </Button>
                  </div>
                  {mode === "create" ? (
                    <div className="grid gap-3 md:grid-cols-2">
                      <Input
                        value={org.name}
                        onChange={(event) =>
                          setOrg((current) => ({
                            ...current,
                            name: event.target.value,
                          }))
                        }
                        placeholder="Organisation name"
                      />
                    </div>
                  ) : (
                    <Input
                      value={inviteCode}
                      onChange={(event) => setInviteCode(event.target.value)}
                      placeholder="Invite code"
                    />
                  )}
                </section>
              ) : null}

              {step === 2 ? (
                <section className="mt-7 space-y-4">
                  <h2 className="text-lg font-semibold">Select Standard</h2>
                  <div className="grid gap-3 md:grid-cols-2">
                    {standardOptions.map((option) => {
                      const isSelectable =
                        selectableStandardOptions.includes(option);
                      const isSelected = standard === option;

                      if (!isSelectable) {
                        return (
                          <button
                            key={option}
                            type="button"
                            disabled
                            aria-disabled="true"
                            className="cursor-not-allowed rounded-[var(--radius-md)] border border-[rgba(148,163,184,0.45)] bg-[rgba(248,250,252,0.55)] p-4 text-left transition opacity-75"
                          >
                            <span className="text-sm font-semibold">
                              {option}
                            </span>
                            <span className="mt-1 block text-xs text-[var(--color-muted)]">
                              Coming soon
                            </span>
                            <span className="mt-2 inline-flex items-center gap-2 text-[10px] font-semibold text-[#94a3b8]">
                              <span
                                className="inline-flex h-2 w-2 rounded-full bg-[rgba(148,163,184,0.7)]"
                                aria-hidden="true"
                              />
                              Not available in onboarding
                            </span>
                          </button>
                        );
                      }

                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setStandard(option)}
                          className={`rounded-[var(--radius-md)] border p-4 text-left transition ${
                            isSelected
                              ? "border-[rgba(37,99,235,0.58)] bg-[rgba(37,99,235,0.08)] shadow-md ring-2 ring-[rgba(37,99,235,0.3)]"
                              : "border-[var(--color-border)] bg-white/62 backdrop-blur-xl hover:bg-white/78"
                          }`}
                        >
                          <span className="text-sm font-semibold">
                            {option}
                          </span>
                          <span className="mt-1 block text-xs text-[var(--color-muted)]">
                            Use Auditrax built-in mappings.
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {standard === "Custom Standard" && false ? (
                    <Input
                      value={customStandard}
                      onChange={(event) =>
                        setCustomStandard(event.target.value)
                      }
                      placeholder="Custom standard name"
                      disabled
                    />
                  ) : null}
                </section>
              ) : null}

              {step === 3 ? (
                <section className="mt-7 space-y-4">
                  <h2 className="text-lg font-semibold">Connect Evidence</h2>
                  <div className="grid gap-3 md:grid-cols-3">
                    {["Manual Uploads", "Google Drive", "Skip for now"].map(
                      (option) => {
                        const selectable = [
                          "Manual Uploads",
                          "Skip for now",
                        ].includes(option);
                        const isSelected = evidenceSource === option;

                        if (!selectable) {
                          return (
                            <button
                              key={option}
                              type="button"
                              disabled
                              aria-disabled="true"
                              className="cursor-not-allowed rounded-[var(--radius-md)] border border-[rgba(148,163,184,0.45)] bg-[rgba(248,250,252,0.55)] p-4 text-left transition opacity-75"
                            >
                              <span className="text-sm font-semibold">
                                {option}
                              </span>
                              <span className="mt-1 block text-xs text-[var(--color-muted)]">
                                Coming soon
                              </span>
                              <span className="mt-2 inline-flex items-center gap-2 text-[10px] font-semibold text-[#94a3b8]">
                                <span
                                  className="inline-flex h-2 w-2 rounded-full bg-[rgba(148,163,184,0.7)]"
                                  aria-hidden="true"
                                />
                                Not available in onboarding
                              </span>
                            </button>
                          );
                        }

                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setEvidenceSource(option)}
                            className={`rounded-[var(--radius-md)] border p-4 text-left transition ${
                              isSelected
                                ? "border-[rgba(37,99,235,0.58)] bg-[rgba(37,99,235,0.08)] shadow-md ring-2 ring-[rgba(37,99,235,0.3)]"
                                : "border-[var(--color-border)] bg-white/62 backdrop-blur-xl hover:bg-white/78"
                            }`}
                          >
                            <span className="text-sm font-semibold">
                              {option}
                            </span>
                            <span className="mt-1 block text-xs text-[var(--color-muted)]">
                              {option === "Skip for now"
                                ? "Start with empty states."
                                : "Prepare evidence for indexing."}
                            </span>
                          </button>
                        );
                      },
                    )}
                  </div>
                </section>
              ) : null}

              {step === 4 ? (
                <section className="mt-7 space-y-4">
                  <h2 className="text-lg font-semibold">
                    Review and Start AI Audit
                  </h2>
                  <div className="grid gap-3 md:grid-cols-2">
                    <Summary
                      label="Organisation"
                      value={mode === "create" ? org.name : "Joined via invite"}
                    />
                    <Summary
                      label="Selected standard"
                      value={
                        standard === "Custom Standard"
                          ? customStandard
                          : standard
                      }
                    />
                    <Summary label="Evidence source" value={evidenceSource} />
                    <Summary
                      label="Estimated controls"
                      value={
                        standard.includes("27001")
                          ? "93 controls"
                          : "MVP control set"
                      }
                    />
                  </div>
                  <Badge variant="active">Audit setup ready</Badge>
                </section>
              ) : null}

              {error ? (
                <p className="mt-4 text-sm text-[var(--color-danger)]">
                  {error}
                </p>
              ) : null}
              <div className="mt-7 flex flex-wrap justify-between gap-2">
                <Button variant="secondary" onClick={handleBack}>
                  Back
                </Button>
                <Button onClick={handleNext} disabled={isStartingAudit}>
                  {isStartingAudit
                    ? "Starting AI Audit..."
                    : step === 4
                      ? "Start AI Audit"
                      : "Continue"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
function Summary({ label, value }) {
  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white/62 backdrop-blur-xl p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}
