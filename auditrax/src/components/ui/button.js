import { cn } from "@/lib/cn";

const variantStyles = {
  primary: "border-transparent bg-[linear-gradient(135deg,#2563eb,#1d4ed8)] text-white shadow-[0_10px_24px_rgba(37,99,235,0.25)] hover:shadow-[0_14px_30px_rgba(37,99,235,0.28)]",
  secondary: "border-[rgba(203,213,225,0.9)] bg-[rgba(255,255,255,0.62)] text-[var(--color-foreground)] shadow-sm backdrop-blur-[14px] hover:bg-[rgba(255,255,255,0.78)]",
  outline: "border-[rgba(203,213,225,0.9)] bg-[rgba(255,255,255,0.62)] text-[var(--color-foreground)] shadow-sm backdrop-blur-[14px] hover:bg-[rgba(255,255,255,0.78)]",
  ghost: "border-transparent bg-white/0 text-[var(--color-foreground)] hover:bg-white/42",
  dark: "border-white/10 bg-[#07111f]/88 text-white shadow-sm backdrop-blur-xl hover:bg-[#0b1a2d]",
  danger: "border-transparent bg-[var(--color-danger)] text-white hover:brightness-95",
  danger_outline: "border-[rgba(239,68,68,0.35)] bg-[rgba(254,242,242,0.8)] text-[var(--color-danger)] hover:bg-[rgba(254,242,242,0.95)]",
};

const sizeStyles = {
  sm: "h-9 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-sm",
};

export function Button({ className, variant = "primary", size = "md", type = "button", ...props }) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[var(--radius-sm)] border font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]/35 disabled:pointer-events-none disabled:opacity-55",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    />
  );
}


