import React from "react";
import { ShieldCheck } from "lucide-react";

export function AuthLogo() {
  return (
    <div className="mb-7 flex items-center justify-center gap-3 text-[#0F172A]">
      <span className="grid size-11 place-items-center rounded-2xl border border-[rgba(37,99,235,0.18)] bg-[rgba(37,99,235,0.08)] text-[#2563EB] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
        <ShieldCheck className="size-6" aria-hidden="true" />
      </span>
      <span className="text-[32px] font-bold tracking-[-0.03em]">Auditrax</span>
    </div>
  );
}

