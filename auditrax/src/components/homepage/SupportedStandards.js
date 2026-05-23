import { BookCheck, Building2, Code2, ShieldCheck } from "lucide-react";

const standards = [
  {
    title: "ISO/IEC 27001",
    description: "Information Security Management",
    icon: BookCheck,
    tone: "text-[#93c5fd] bg-blue-500/12 border-blue-400/18",
    availabilityLabel: "Available",
  },
  {
    title: "SOC 2",
    description: "Security, Availability & Confidentiality",
    icon: ShieldCheck,
    tone: "text-[#86efac] bg-emerald-500/12 border-emerald-400/18",
    availabilityLabel: "Coming soon",
  },
  {
    title: "GDPR",
    description: "Data Protection & Privacy",
    icon: Building2,
    tone: "text-[#c4b5fd] bg-violet-500/12 border-violet-400/18",
    availabilityLabel: "Coming soon",
  },
  {
    title: "Custom Frameworks",
    description: "Build and manage your own frameworks",
    icon: Code2,
    tone: "text-[#fde68a] bg-amber-500/12 border-amber-400/18",
    availabilityLabel: "Coming soon",
  },
];


export function SupportedStandards() {
  return (
    <section id="supported-standards" className="py-24">
      <div className="app-container text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#22d3ee]">
          Supported Standards
        </p>
        <h2 className="mx-auto mt-3 max-w-4xl text-3xl font-semibold tracking-[-0.045em] text-white md:text-5xl">
          Auditrax supports the world&apos;s leading compliance frameworks.
        </h2>

        <div className="mt-11 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {standards.map((standard) => {
            const Icon = standard.icon;
            return (
              <article
                key={standard.title}
                className="rounded-[24px] border border-[rgba(186,215,247,0.12)] bg-[linear-gradient(135deg,rgba(15,23,42,0.42),rgba(6,17,31,0.34))] px-6 py-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),inset_0_24px_48px_rgba(168,216,245,0.035),0_24px_48px_rgba(0,0,0,0.22)] backdrop-blur-[22px]"
              >
                <span className={`mx-auto grid size-14 place-items-center rounded-2xl border ${standard.tone}`}>
                  <Icon className="size-7" aria-hidden="true" />
                </span>
                <p className="mt-5 text-base font-semibold text-white">{standard.title}</p>
                <p className="mt-2 text-sm text-[rgba(216,236,248,0.68)]">{standard.description}</p>

                <p
                  className={`mt-4 inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-[10px] ${
                    standard.availabilityLabel === "Available"
                      ? "border-[rgba(186,215,247,0.18)] bg-white/10 text-[#93c5fd]"
                      : "border-[rgba(253,230,138,0.22)] bg-amber-500/10 text-[#fbbf24]"
                  }`}
                >
                  {standard.availabilityLabel}
                </p>

              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
