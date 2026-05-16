import { cn } from "@/lib/cn";

export function Card({ className, ...props }) {
  return (
    <div
      className={cn(
        "app-card glass-panel rounded-[20px] ring-1 ring-white/35",
        className
      )}
      {...props}
    />
  );
}
export function CardHeader({ className, ...props }) {
  return <div className={cn("px-5 pt-5", className)} {...props} />;
}
export function CardTitle({ className, ...props }) {
  return <h3 className={cn("text-base font-semibold text-[var(--color-foreground)]", className)} {...props} />;
}
export function CardDescription({ className, ...props }) {
  return <p className={cn("mt-1 text-sm leading-6 text-[var(--color-muted)]", className)} {...props} />;
}
export function CardContent({ className, ...props }) {
  return <div className={cn("px-5 py-5", className)} {...props} />;
}
export function CardFooter({ className, ...props }) {
  return <div className={cn("px-5 pb-5 pt-1", className)} {...props} />;
}


