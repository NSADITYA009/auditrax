import React from "react";

export function AuthBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_12%,rgba(37,99,235,0.18),transparent_30%),radial-gradient(circle_at_20%_74%,rgba(34,211,238,0.12),transparent_28%),linear-gradient(180deg,#05060F_0%,#06111F_58%,#05060F_100%)]" />

      <div
        className="absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage: "radial-gradient(rgba(148,163,184,0.75) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "radial-gradient(ellipse at 50% 50%, black 38%, transparent 100%)",
        }}
      />

      <div
        className="absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-[54%] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.09)_0%,transparent_70%)] blur-[110px]"
      />

      <div
        className="absolute bottom-[14%] right-[18%] h-[320px] w-[320px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.16)_0%,transparent_70%)] blur-[110px]"
      />

      <div
        className="absolute -bottom-32 left-[-10%] h-[420px] w-[140%] opacity-[0.08]"
        style={{
          backgroundImage: "repeating-radial-gradient(circle at 50% 100%, rgba(34,211,238,0.32) 0 1.5px, transparent 1.5px 42px)",
        }}
      />
    </div>
  );
}

