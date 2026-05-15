import Link from "next/link";

import { SupportedStandards } from "@/components/homepage/SupportedStandards";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";

export default function PublicStandardsPage() {
  return (
    <PublicLayout
      activePage="standards"
      contentClassName="pt-0"
      className="text-[var(--color-foreground)]"
    >
        <section className="px-4 pb-8 pt-6">
          <div className="hero-container rounded-[26px] border border-[rgba(148,163,184,0.24)] bg-[rgba(255,255,255,0.68)] px-6 py-10 shadow-[0_18px_44px_rgba(15,23,42,0.08)] backdrop-blur-[20px] sm:px-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2563eb]">
              Standards
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-[#0f172a] sm:text-5xl">
              Built for global compliance frameworks.
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-8 text-[#64748b]">
              Auditrax helps your team map evidence, evaluate controls, and generate audit-ready insights across recognised standards.
            </p>
            <div className="mt-7">
              <Link href="/contact">
                <Button className="h-11 rounded-[14px] px-6">Enquire for Demo</Button>
              </Link>
            </div>
          </div>
        </section>

        <SupportedStandards />
    </PublicLayout>
  );
}
