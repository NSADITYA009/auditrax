import { ShieldCheck, Sparkles, Zap } from "lucide-react";

const stats = [
  { value: "93", label: "ISO controls", icon: ShieldCheck },
  { value: "80%", label: "Evidence coverage", icon: Sparkles },
  { value: "Live", label: "AI evaluation", icon: Zap },
];

export function HeroStats() {
  return (
    <div className="mt-10 grid max-w-[560px] grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
      {stats.map((item, index) => {
        const Icon = item.icon;

        return (
          <article
            key={item.label}
            className={`flex items-center gap-3 sm:gap-3.5 ${index ? "sm:border-l sm:border-[rgba(186,215,247,0.16)] sm:pl-5" : ""}`}
          >
            <span className="grid size-10 place-items-center rounded-[14px] border border-[rgba(186,215,247,0.14)] bg-[rgba(186,214,247,0.06)] text-[#b6d9fc]">
              <Icon className="size-4" aria-hidden="true" />
            </span>

            <div>
              <p className="text-3xl font-bold leading-none tracking-[-0.04em] text-white">
                {item.value}
              </p>
              <p className="mt-1 text-[13px] text-[rgba(209,228,250,0.75)]">{item.label}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
