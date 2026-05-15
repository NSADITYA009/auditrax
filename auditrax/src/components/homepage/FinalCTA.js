import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

export function FinalCTA() {
  return (
    <section className="bg-[#f8fafe] py-16">
      <div className="hero-container rounded-[24px] border border-[rgba(147,197,253,0.24)] bg-[linear-gradient(135deg,#06111F,#0B1B35)] px-8 py-9 shadow-[0_20px_52px_rgba(15,23,42,0.26)]">
        <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.045em] text-white md:text-4xl">
              Ready to simplify compliance?
            </h2>
            <p className="mt-3 text-sm text-[#CBD5E1] md:text-base">
              Book a demo and see how Auditrax can help your team move from evidence to audit-ready faster.
            </p>
          </div>

          <Link href="/contact">
            <Button className="h-12 rounded-[12px] px-7 text-base">
              Enquire for Demo
              <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
