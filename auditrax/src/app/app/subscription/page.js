"use client";

import { CreditCard, Layers, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageActionBar } from "@/components/layout/PageActionBar";
import { PageStatsCard } from "@/components/layout/PageStatsCard";
import { PageTitleCard } from "@/components/layout/PageTitleCard";
import { getOrganisation, listPlans, selectPlan } from "@/lib/services";
import { SESSION_KEYS, setSessionValue } from "@/lib/session-state";

export default function AppSubscriptionPage() {
  const [plans, setPlans] = useState([]);
  const [organisation, setOrganisation] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([listPlans(), getOrganisation()]).then(([planResult, orgResult]) => {
      setPlans(planResult);
      setOrganisation(orgResult);
    });
  }, []);

  const selectedPlan = useMemo(
    () => plans.find((plan) => plan.name === organisation?.currentPlan),
    [plans, organisation]
  );

  async function managePlan(planName) {
    setSessionValue(SESSION_KEYS.selectedPlan, planName);
    const updated = await selectPlan(planName);
    setOrganisation(updated);
    setMessage(`${planName} plan selected. Checkout will connect in the backend pass.`);
  }

  return (
    <div>
      <PageTitleCard
        backHref="/app/dashboard"
        icon={<CreditCard className="size-7" aria-hidden="true" />}
        title="Subscription"
        subtitle="Manage your Auditrax plan, evidence limits, and billing path."
      />

      <PageStatsCard
        metrics={[
          { label: "Plans available", value: plans.length || 0, icon: Layers, variant: "blue" },
          { label: "Current plan", value: organisation?.currentPlan ?? "-", icon: ShieldCheck, variant: "green" },
          { label: "Billing cycle", value: "Monthly", icon: CreditCard, variant: "neutral" },
          { label: "User band", value: "6 / 10", icon: Users, variant: "blue" },
        ]}
        contextItems={[
          { label: "Workspace", value: organisation?.name ?? "Audit Sandbox" },
          { label: "Renewal date", value: "24 May 2026" },
          { label: "Support", value: "Priority via Contact Sales" },
        ]}
      />

      <PageActionBar
        leftActions={
          <>
            <Link href="/app/contact">
              <Button variant="secondary">Contact Sales</Button>
            </Link>
          </>
        }
      />

      {message ? (
        <p className="mb-4 rounded-[var(--radius-sm)] border border-[rgba(37,99,235,0.22)] bg-white/64 px-4 py-3 text-sm text-[var(--color-accent)] shadow-sm backdrop-blur-xl">
          {message}
        </p>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={
              organisation?.currentPlan === plan.name
                ? "border-[rgba(37,99,235,0.36)] shadow-[0_18px_50px_rgba(37,99,235,0.12)]"
                : ""
            }
          >
            <CardHeader>
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription>{plan.useCase}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold tracking-[-0.04em]">{plan.price}</p>
              <ul className="mt-4 space-y-2 text-sm text-[var(--color-muted)]">
                {plan.limits.map((limit) => (
                  <li key={limit}>- {limit}</li>
                ))}
              </ul>
              <Button className="mt-5 w-full" onClick={() => managePlan(plan.name)}>
                {organisation?.currentPlan === plan.name ? "Current Plan" : "Manage Plan"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </section>

      {selectedPlan ? (
        <p className="mt-4 text-sm text-[var(--color-muted)]">
          You are currently on <strong className="text-[var(--color-foreground)]">{selectedPlan.name}</strong>.
        </p>
      ) : null}
    </div>
  );
}
