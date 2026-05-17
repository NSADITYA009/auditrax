import { BarChart3, BrainCircuit, FileText, FolderOpen } from "lucide-react";

const features = [
  {
    title: "Evidence Management",
    text: "Collect and organise evidence from all sources.",
    icon: FolderOpen,
  },
  {
    title: "Control Evaluation",
    text: "AI evaluates controls and maps evidence automatically.",
    icon: BrainCircuit,
  },
  {
    title: "Real-time Insights",
    text: "Track compliance progress with clear dashboards.",
    icon: BarChart3,
  },
  {
    title: "Audit-Ready Reports",
    text: "Generate audit-ready reports in minutes.",
    icon: FileText,
  },
];

export function FeatureOverview() {
  return (
    <section className="bg-white py-24">
      <div className="hero-container text-center">
        <h2 className="text-3xl font-semibold tracking-[-0.045em] text-[#0f172a] md:text-5xl">
          Everything you need to get audit-ready
        </h2>
        <p className="mx-auto mt-4 max-w-3xl text-base text-[#64748b]">
          Centralise evidence, evaluate controls, and generate reports from one clean workspace.
        </p>

        <div className="mt-12 grid gap-8 md:grid-cols-2 xl:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className={`px-2 text-center xl:px-6 ${index ? "xl:border-l xl:border-[rgba(148,163,184,0.28)]" : ""}`}
              >
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-blue-500/10 text-[#2563eb]">
                  <Icon className="size-7" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-[#0f172a]">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#64748b]">{feature.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
