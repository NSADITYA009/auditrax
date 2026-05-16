import Link from "next/link";

import { SupportedStandards } from "@/components/homepage/SupportedStandards";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";

export default function PublicStandardsPage() {
  return (
    <PublicLayout
      activePage="standards"
      contentClassName="pt-0"
      className="bg-[radial-gradient(circle_at_50%_12%,rgba(37,99,235,0.14),transparent_32%),radial-gradient(circle_at_80%_40%,rgba(34,211,238,0.08),transparent_28%),linear-gradient(180deg,#05060f_0%,#06111f_52%,#05060f_100%)] text-[#f8fafc]"
    >
        <section className="px-4 pb-8 pt-6">
          <div className="app-container rounded-[28px] border border-[rgba(186,215,247,0.14)] bg-[linear-gradient(135deg,rgba(15,23,42,0.48),rgba(6,17,31,0.38))] px-6 py-12 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),inset_0_24px_48px_rgba(168,216,245,0.035),0_24px_48px_rgba(0,0,0,0.24)] backdrop-blur-[24px] sm:px-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#22d3ee]">
              Standards
            </p>
            <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-[-0.04em] text-white sm:text-5xl">
              Built for global compliance frameworks.
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-8 text-[rgba(216,236,248,0.74)]">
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
