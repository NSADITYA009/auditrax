"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SESSION_KEYS, setSessionValue } from "@/lib/session-state";

const plans = [
  {
    name: "Standard",
    description: "For early-stage SaaS teams starting ISO readiness.",
    monthlyPrice: "AUD 450",
    yearlyPrice: "AUD 5,000",
    ctaLabel: "Start Standard",
    limits: [
      "1 active framework",
      "ISO/IEC 27001 readiness workspace",
      "Manual evidence upload",
      "Basic evidence mapping",
      "Up to 5 users",
      "Standard support",
    ],
  },
  {
    name: "Pro",
    description:
      "For teams actively preparing for certification with stronger automation.",
    monthlyPrice: "AUD 900",
    yearlyPrice: "AUD 11,000",
    ctaLabel: "Choose Pro",
    recommended: true,
    limits: [
      "Up to 2 active frameworks",
      "Manual upload + Google Drive",
      "AI evidence-to-control mapping",
      "Full report generation",
      "Up to 15 users",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    description:
      "For organisations with higher evidence volume, custom frameworks, and expert support.",
    monthlyPrice: "AUD 1,700+",
    yearlyPrice: "AUD 20,000+",
    ctaLabel: "Contact Sales",
    limits: [
      "Up to 4 frameworks + custom",
      "Advanced evidence sources",
      "Advanced reporting",
      "Priority onboarding",
      "Custom user limits",
      "Premium support",
    ],
  },
];

function SubscriptionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedPlan = searchParams.get("plan") ?? "";
  const [billingPeriod, setBillingPeriod] = useState("monthly");

  const isYearly = billingPeriod === "yearly";

  function selectPlan(planName) {
    if (planName === "Enterprise") {
      router.push("/contact");
      return;
    }
    setSessionValue(SESSION_KEYS.selectedPlan, planName);
    router.push(`/signup?plan=${encodeURIComponent(planName)}`);
  }

  return (
    <PublicLayout activePage="subscription" contentClassName="px-4 pb-10">
      <div className="app-container">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">
          Subscription
        </p>
        <h1 className="mt-4 text-5xl font-semibold tracking-[-0.05em]">Simple, transparent pricing</h1>
        <p className="mt-3 max-w-2xl text-[var(--color-muted)]">
          Choose the plan that fits your compliance workflow, evidence volume, and audit support needs.
        </p>

        <div className="mt-8 flex flex-col items-center gap-2">
          <div className="inline-flex items-center rounded-full border border-[rgba(186,215,247,0.14)] bg-[rgba(255,255,255,0.06)] p-1 backdrop-blur-[18px]">
            <button
              type="button"
              onClick={() => setBillingPeriod("monthly")}
              className={`h-10 rounded-full px-6 text-sm font-semibold transition-all ${
                !isYearly
                  ? "bg-[linear-gradient(135deg,#2563EB,#1D4ED8)] text-white shadow-[0_10px_24px_rgba(37,99,235,0.30),inset_0_1px_0_rgba(255,255,255,0.18)]"
                  : "text-[rgba(15,23,42,0.68)]"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingPeriod("yearly")}
              className={`h-10 rounded-full px-6 text-sm font-semibold transition-all ${
                isYearly
                  ? "bg-[linear-gradient(135deg,#2563EB,#1D4ED8)] text-white shadow-[0_10px_24px_rgba(37,99,235,0.30),inset_0_1px_0_rgba(255,255,255,0.18)]"
                  : "text-[rgba(15,23,42,0.68)]"
              }`}
            >
              Yearly
            </button>
          </div>
          <p className="text-xs font-semibold text-[var(--color-muted)]">Save with annual billing</p>
        </div>

        <section className="mt-7 grid gap-4 md:grid-cols-3">
          {plans.map((plan) => {
            const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
            const suffix = isYearly ? "/year" : "/month";
            const isSelected = selectedPlan === plan.name;

            return (
              <Card
                key={plan.name}
                className={
                  plan.recommended
                    ? "border-[rgba(37,99,235,0.55)] shadow-[0_24px_60px_rgba(37,99,235,0.14),0_18px_42px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.78)]"
                    : isSelected
                      ? "border-[rgba(37,99,235,0.36)] shadow-[0_18px_50px_rgba(37,99,235,0.12)]"
                      : ""
                }
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle>{plan.name}</CardTitle>
                    {plan.recommended ? (
                      <span className="rounded-full border border-[rgba(96,165,250,0.34)] bg-[rgba(37,99,235,0.16)] px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]">
                        Recommended
                      </span>
                    ) : null}
                  </div>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-semibold tracking-[-0.04em]">{price}</p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-muted)]">{suffix}</p>
                  {isYearly ? (
                    <p className="mt-1 text-xs text-[var(--color-muted)]">Billed annually</p>
                  ) : null}

                  <Button
                    className="mt-5 w-full"
                    variant={plan.recommended ? "default" : "secondary"}
                    onClick={() => selectPlan(plan.name)}
                  >
                    {plan.ctaLabel}
                  </Button>

                  <ul className="mt-5 space-y-2 text-sm text-[var(--color-muted)]">
                    {plan.limits.map((limit) => (
                      <li key={limit}>- {limit}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <div className="mt-6">
          <Link href="/">
            <Button variant="secondary" size="sm">Back Home</Button>
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}

export default function PublicSubscriptionPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[var(--color-muted)]">Loading plans...</p>}>
      <SubscriptionContent />
    </Suspense>
  );
}
