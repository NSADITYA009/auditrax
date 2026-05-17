import React from "react";
import { ShieldCheck } from "lucide-react";

export function AuthLogo() {
  return (
    <div className="mb-7 flex items-center justify-center gap-3 text-white">
      <span className="grid size-11 place-items-center rounded-[14px] border border-[rgba(186,215,247,0.24)] bg-[linear-gradient(135deg,rgba(34,211,238,0.24),rgba(37,99,235,0.45))] text-[#D8ECF8] shadow-[0_10px_28px_rgba(37,99,235,0.24),inset_0_1px_0_rgba(255,255,255,0.2)]">
        <ShieldCheck className="size-6" aria-hidden="true" />
      </span>
      <span className="text-[32px] font-extrabold tracking-normal">Auditrax</span>
    </div>
  );
}

