import React from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/cn";

type AuthInputProps = {
  id: string;
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  icon: LucideIcon;
  type?: "text" | "email" | "password";
  name?: string;
  error?: string;
  disabled?: boolean;
  showPassword?: boolean;
  onTogglePassword?: () => void;
  autoComplete?: string;
};

export function AuthInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  icon: Icon,
  type = "text",
  name,
  error,
  disabled,
  showPassword = false,
  onTogglePassword,
  autoComplete,
}: AuthInputProps) {
  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-[#E2E8F0]">
        {label}
      </label>

      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[rgba(216,236,248,0.64)]">
          <Icon className="size-5" aria-hidden="true" />
        </span>

        <input
          id={id}
          name={name}
          type={resolvedType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            "h-14 w-full rounded-[16px] border border-[rgba(186,215,247,0.16)] bg-[rgba(255,255,255,0.06)] pl-12 pr-12 text-base text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] outline-none transition placeholder:text-[rgba(216,236,248,0.48)] focus:border-[rgba(34,211,238,0.48)] focus:bg-[rgba(255,255,255,0.08)] focus:ring-4 focus:ring-[rgba(34,211,238,0.10)] disabled:cursor-not-allowed disabled:opacity-70",
            !isPassword ? "pr-4" : ""
          )}
        />

        {isPassword ? (
          <button
            type="button"
            onClick={onTogglePassword}
            aria-label={showPassword ? "Hide password" : "Show password"}
            disabled={disabled}
            className="absolute inset-y-0 right-4 flex items-center text-[rgba(216,236,248,0.64)] transition hover:text-white disabled:cursor-not-allowed"
          >
            {showPassword ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
          </button>
        ) : null}
      </div>

      {error ? (
        <p id={`${id}-error`} className="text-sm text-[#DC2626]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

