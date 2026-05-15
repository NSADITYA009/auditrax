import React from "react";

export function AuthBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(37,99,235,0.10),transparent_30%),radial-gradient(circle_at_15%_85%,rgba(99,102,241,0.08),transparent_32%),linear-gradient(180deg,#F8FAFC_0%,#EEF4FF_100%)]" />

      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: "radial-gradient(rgba(37,99,235,0.45) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage: "radial-gradient(circle at 50% 50%, black 38%, transparent 85%)",
        }}
      />

      <div
        className="absolute -bottom-28 left-[-10%] h-[420px] w-[140%] opacity-[0.07]"
        style={{
          backgroundImage:
            "repeating-radial-gradient(circle at 50% 100%, rgba(37,99,235,0.36) 0 1.5px, transparent 1.5px 42px)",
        }}
      />
    </div>
  );
}

