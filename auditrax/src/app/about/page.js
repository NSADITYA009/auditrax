import { PublicLayout } from "@/components/layout/PublicLayout";

export default function AboutPage() {
  return (
    <PublicLayout
      className="bg-[radial-gradient(circle_at_50%_12%,rgba(37,99,235,0.14),transparent_32%),radial-gradient(circle_at_80%_40%,rgba(34,211,238,0.08),transparent_28%),linear-gradient(180deg,#05060f_0%,#06111f_52%,#05060f_100%)] text-[#f8fafc]"
      contentClassName="px-4 pb-16"
    >
      <section className="app-container rounded-[28px] border border-[rgba(186,215,247,0.14)] bg-[linear-gradient(135deg,rgba(15,23,42,0.58),rgba(6,17,31,0.46))] p-6 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),inset_0_24px_48px_rgba(168,216,245,0.035),0_24px_48px_rgba(0,0,0,0.24)] backdrop-blur-[24px] md:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#22d3ee]">
          About Us
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-white sm:text-5xl">
          About Auditrax
        </h1>
        <p className="mt-4 max-w-4xl text-base leading-8 text-[rgba(216,236,248,0.74)]">
          Auditrax is a compliance workspace focused on helping B2B SaaS teams
          improve ISO 27001 readiness through evidence organization, control
          mapping, and AI-assisted gap analysis. The product is designed to
          reduce manual review effort, improve traceability, and give teams a
          clearer view of what to fix before formal audit preparation.
        </p>

        <div className="mt-8">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-white">
            Project Team
          </h2>
          <p className="mt-2 text-sm text-[rgba(216,236,248,0.7)]">
            Placeholder names below can be updated later.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {["Name 1", "Name 2", "Name 3", "Name 4"].map((name) => (
              <div
                key={name}
                className="rounded-[14px] border border-[rgba(186,215,247,0.16)] bg-white/[0.06] px-4 py-3 text-sm font-medium text-[#d8ecf8]"
              >
                {name}
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

