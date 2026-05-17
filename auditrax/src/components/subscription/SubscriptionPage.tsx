"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Building2, Check, ShieldCheck, Sparkles } from "lucide-react";

import { PublicNavbar } from "@/components/homepage/PublicNavbar";

import styles from "./SubscriptionPage.module.css";

type BillingPeriod = "monthly" | "yearly";

type Plan = {
  name: "Standard" | "Pro" | "Enterprise";
  description: string;
  monthlyPrice: string;
  yearlyPrice: string;
  ctaLabel: string;
  ctaHref: string;
  recommended?: boolean;
  features: string[];
};

const plans: Plan[] = [
  {
    name: "Standard",
    description: "For early-stage SaaS teams starting ISO readiness.",
    monthlyPrice: "AUD 450",
    yearlyPrice: "AUD 5,000",
    ctaLabel: "Start Standard",
    ctaHref: "/signup?plan=Standard",
    features: [
      "1 active framework",
      "ISO/IEC 27001 readiness workspace",
      "Manual evidence upload",
      "Basic evidence mapping",
      "Control status overview",
      "AI-generated findings",
      "Basic compliance report",
      "Up to 5 users",
      "Standard support",
    ],
  },
  {
    name: "Pro",
    description: "For teams actively preparing for certification and managing evidence across systems.",
    monthlyPrice: "AUD 900",
    yearlyPrice: "AUD 11,000",
    ctaLabel: "Choose Pro",
    ctaHref: "/signup?plan=Pro",
    recommended: true,
    features: [
      "Up to 2 active frameworks",
      "ISO 27001 + SOC 2/GDPR support",
      "Manual upload + Google Drive connection",
      "AI evidence-to-control mapping",
      "Compliance dashboard",
      "Control-level findings and recommendations",
      "Re-evaluation workflow",
      "Full report generation",
      "Up to 15 users",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    description: "For larger organisations needing more frameworks, users, evidence volume, and expert support.",
    monthlyPrice: "AUD 1,700+",
    yearlyPrice: "AUD 20,000+",
    ctaLabel: "Contact Sales",
    ctaHref: "/contact",
    features: [
      "Up to 4 frameworks",
      "Custom framework support",
      "Advanced evidence sources",
      "Higher evidence volume",
      "Advanced reporting",
      "Organisation/team role management",
      "Priority onboarding",
      "Expert review support",
      "Custom user limits",
      "Premium support",
    ],
  },
];

const comparisonRows = [
  { feature: "Active frameworks", standard: "1", pro: "Up to 2", enterprise: "Up to 4" },
  { feature: "Evidence upload", standard: "Yes", pro: "Yes", enterprise: "Yes" },
  { feature: "Google Drive connection", standard: "No", pro: "Yes", enterprise: "Yes" },
  { feature: "AI control evaluation", standard: "Basic", pro: "Advanced", enterprise: "Advanced" },
  { feature: "Report generation", standard: "Basic", pro: "Full", enterprise: "Advanced" },
  { feature: "Custom frameworks", standard: "No", pro: "No", enterprise: "Yes" },
  { feature: "User limit", standard: "Up to 5", pro: "Up to 15", enterprise: "Custom" },
  { feature: "Support level", standard: "Standard", pro: "Priority", enterprise: "Premium" },
  { feature: "Expert review", standard: "No", pro: "Optional", enterprise: "Included" },
] as const;

const faqItems = [
  {
    question: "Can I change plans later?",
    answer: "Yes. You can upgrade or adjust your plan as your compliance program expands.",
  },
  {
    question: "Is expert review included?",
    answer: "Expert review is included with Enterprise and available as an add-on for Pro.",
  },
  {
    question: "Do you support custom frameworks?",
    answer: "Custom frameworks are available on Enterprise plans.",
  },
  {
    question: "Is yearly billing discounted?",
    answer: "Yes. Annual billing is priced lower than paying monthly across the year.",
  },
];

export function SubscriptionPage() {
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("monthly");

  const billingSuffix = billingPeriod === "monthly" ? "/month" : "/year";
  const showAnnualNote = billingPeriod === "yearly";

  const decoratedPlans = useMemo(
    () =>
      plans.map((plan) => ({
        ...plan,
        price: billingPeriod === "monthly" ? plan.monthlyPrice : plan.yearlyPrice,
      })),
    [billingPeriod]
  );

  return (
    <div className={styles.page}>
      <PublicNavbar activePage="subscription" />

      <main className={styles.main}>
        <section className={styles.heroSection}>
          <div className={styles.heroBadge}>Simple, transparent pricing</div>
          <h1 className={styles.heroTitle}>
            Choose the plan that fits your
            <span className={styles.gradientText}> compliance workflow</span>
          </h1>
          <p className={styles.heroSubtitle}>
            Start with essential ISO readiness, then scale into deeper automation, more frameworks,
            and priority support.
          </p>

          <div className={styles.billingRow}>
            <div className={styles.billingToggle} role="tablist" aria-label="Billing period">
              <button
                type="button"
                className={`${styles.billingOption} ${billingPeriod === "monthly" ? styles.billingOptionActive : ""}`}
                onClick={() => setBillingPeriod("monthly")}
              >
                Monthly
              </button>
              <button
                type="button"
                className={`${styles.billingOption} ${billingPeriod === "yearly" ? styles.billingOptionActive : ""}`}
                onClick={() => setBillingPeriod("yearly")}
              >
                Yearly
              </button>
            </div>
            <span className={styles.billingSave}>Save with annual billing</span>
          </div>
        </section>

        <section className={styles.pricingGrid}>
          {decoratedPlans.map((plan) => (
            <article
              key={plan.name}
              className={`${styles.pricingCard} ${plan.recommended ? styles.proCard : ""}`}
            >
              {plan.recommended ? <div className={styles.recommendedBadge}>Recommended</div> : null}

              <div className={styles.planHeader}>
                <span className={styles.planIcon} aria-hidden="true">
                  {plan.name === "Standard" ? (
                    <ShieldCheck className="size-5" />
                  ) : plan.name === "Pro" ? (
                    <Sparkles className="size-5" />
                  ) : (
                    <Building2 className="size-5" />
                  )}
                </span>
                <h2 className={styles.planName}>{plan.name}</h2>
                <p className={styles.planDescription}>{plan.description}</p>
              </div>

              <div className={styles.priceRow}>
                <span className={styles.priceValue}>{plan.price}</span>
                <span className={styles.priceSuffix}>{billingSuffix}</span>
              </div>
              {showAnnualNote ? <p className={styles.annualNote}>Billed annually</p> : null}

              <Link
                href={plan.ctaHref}
                className={`${styles.planButton} ${plan.recommended ? styles.pricingPrimaryButton : styles.pricingSecondaryButton}`}
              >
                {plan.ctaLabel}
              </Link>

              <div className={styles.divider} />

              <ul className={styles.featureList}>
                {plan.features.map((feature) => (
                  <li key={feature} className={styles.featureItem}>
                    <Check className={styles.checkIcon} aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section className={styles.comparisonTableCard}>
          <h3 className={styles.sectionTitle}>Compare plans</h3>
          <div className={styles.tableWrap}>
            <table className={styles.comparisonTable}>
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Standard</th>
                  <th>Pro</th>
                  <th>Enterprise</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.feature}>
                    <td>{row.feature}</td>
                    <td>{row.standard}</td>
                    <td>{row.pro}</td>
                    <td>{row.enterprise}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.faqSection}>
          <h3 className={styles.sectionTitle}>Pricing notes</h3>
          <div className={styles.faqGrid}>
            {faqItems.map((faq) => (
              <article key={faq.question} className={styles.faqCard}>
                <h4>{faq.question}</h4>
                <p>{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.contactCtaCard}>
          <div>
            <h3>Need a custom compliance setup?</h3>
            <p>
              Talk to Auditrax about enterprise frameworks, higher evidence volume, custom integrations,
              and expert review.
            </p>
          </div>
          <Link href="/contact" className={styles.pricingPrimaryButton}>
            Contact Sales
          </Link>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>© 2026 Auditrax. Built for security-first teams.</p>
      </footer>
    </div>
  );
}
