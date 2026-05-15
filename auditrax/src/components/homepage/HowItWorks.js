import { BrainCircuit, CloudUpload, FileText, SearchCheck } from "lucide-react";

const steps = [
  {
    title: "Connect Evidence",
    text: "Upload files or connect Google Drive.",
    icon: CloudUpload,
  },
  {
    title: "AI Maps Controls",
    text: "Auditrax maps evidence to compliance controls.",
    icon: BrainCircuit,
  },
  {
    title: "Review Findings",
    text: "See gaps, risks, and recommendations.",
    icon: SearchCheck,
  },
  {
    title: "Generate Report",
    text: "Export an audit-ready summary and roadmap.",
    icon: FileText,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-[linear-gradient(180deg,#f8fbff_0%,#f5f8fd_100%)] py-24">
      <div className="hero-container text-center">
        <h2 className="text-3xl font-semibold tracking-[-0.045em] text-[#0f172a] md:text-5xl">
          From evidence to audit-ready in 4 simple steps
        </h2>

        <div className="relative mt-12 grid gap-8 md:grid-cols-2 xl:grid-cols-4">
          <div className="absolute left-[12%] right-[12%] top-8 hidden border-t border-dashed border-[rgba(96,165,250,0.55)] xl:block" />

          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <article key={step.title} className="relative text-center">
                <span className="relative z-10 mx-auto grid size-16 place-items-center rounded-full border border-[rgba(37,99,235,0.24)] bg-white text-[#2563eb] shadow-[0_12px_28px_rgba(15,23,42,0.08)]">
                  <Icon className="size-8" aria-hidden="true" />
                </span>

                <span className="mt-4 inline-grid size-6 place-items-center rounded-full bg-[#2563eb] text-xs font-semibold text-white">
                  {index + 1}
                </span>

                <h3 className="mt-3 text-lg font-semibold text-[#0f172a]">{step.title}</h3>
                <p className="mx-auto mt-2 max-w-56 text-sm leading-7 text-[#64748b]">{step.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
