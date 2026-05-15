import { BookCheck, Building2, Code2, ShieldCheck } from "lucide-react";

const standards = [
  {
    title: "ISO/IEC 27001",
    description: "Information Security Management",
    icon: BookCheck,
    tone: "text-blue-600 bg-blue-500/12",
  },
  {
    title: "SOC 2",
    description: "Security, Availability & Confidentiality",
    icon: ShieldCheck,
    tone: "text-emerald-600 bg-emerald-500/12",
  },
  {
    title: "GDPR",
    description: "Data Protection & Privacy",
    icon: Building2,
    tone: "text-violet-600 bg-violet-500/12",
  },
  {
    title: "Custom Frameworks",
    description: "Build and manage your own frameworks",
    icon: Code2,
    tone: "text-amber-600 bg-amber-500/12",
  },
];

export function SupportedStandards() {
  return (
    <section id="supported-standards" className="bg-[#f8fafc] py-24">
      <div className="hero-container text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#3B82F6]">
          Supported Standards
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.045em] text-[#0f172a] md:text-5xl">
          Auditrax supports the world&apos;s leading compliance frameworks.
        </h2>

        <div className="mt-11 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {standards.map((standard) => {
            const Icon = standard.icon;
            return (
              <article
                key={standard.title}
                className="rounded-[22px] border border-[rgba(148,163,184,0.22)] bg-white/82 px-6 py-7 shadow-[0_14px_32px_rgba(15,23,42,0.06)]"
              >
                <span className={`mx-auto grid size-14 place-items-center rounded-2xl ${standard.tone}`}>
                  <Icon className="size-7" aria-hidden="true" />
                </span>
                <p className="mt-5 text-base font-semibold text-[#0f172a]">{standard.title}</p>
                <p className="mt-2 text-sm text-[#64748b]">{standard.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
