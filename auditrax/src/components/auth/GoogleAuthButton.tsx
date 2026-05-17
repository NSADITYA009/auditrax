import React from "react";

import { cn } from "@/lib/cn";

type GoogleAuthButtonProps = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
};

function GoogleGIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#EA4335" d="M9 7.09v3.49h4.86c-.2 1.12-.86 2.08-1.84 2.73l2.98 2.3c1.74-1.6 2.74-3.96 2.74-6.74 0-.65-.06-1.28-.18-1.88H9Z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.98-2.3c-.83.56-1.89.9-2.98.9-2.29 0-4.24-1.54-4.94-3.61H.98v2.36A9 9 0 0 0 9 18Z" />
      <path fill="#FBBC05" d="M4.06 10.81A5.4 5.4 0 0 1 3.79 9c0-.63.1-1.24.27-1.81V4.83H.98A9 9 0 0 0 0 9c0 1.45.35 2.82.98 4.17l3.08-2.36Z" />
      <path fill="#4285F4" d="M9 3.58c1.32 0 2.5.45 3.42 1.34l2.56-2.56C13.46.95 11.42 0 9 0A9 9 0 0 0 .98 4.83l3.08 2.36C4.76 5.12 6.71 3.58 9 3.58Z" />
    </svg>
  );
}

export function GoogleAuthButton({ label, onClick, disabled }: GoogleAuthButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex h-14 w-full items-center justify-center gap-3 rounded-[16px] border border-[rgba(186,215,247,0.14)] bg-[rgba(255,255,255,0.045)] px-5 text-base font-semibold text-[#D8ECF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition hover:border-[rgba(186,215,247,0.24)] hover:bg-[rgba(255,255,255,0.08)] hover:text-white focus:outline-none focus:ring-4 focus:ring-[rgba(34,211,238,0.10)] disabled:cursor-not-allowed disabled:opacity-65"
      )}
      aria-label={label}
    >
      <GoogleGIcon />
      <span>{label}</span>
    </button>
  );
}

