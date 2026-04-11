import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 font-sans">
      {/* NAVBAR */}
      <nav className="flex items-center justify-between max-w-6xl mx-auto px-6 py-6">
        <h1 className="text-xl font-semibold tracking-tight">Auditrax</h1>
        <div className="flex gap-6 text-sm">
          <a href="#features" className="hover:opacity-70">Features</a>
          <a href="#how" className="hover:opacity-70">How it works</a>
          <a href="#cta" className="hover:opacity-70">Get Started</a>
        </div>
      </nav>

      {/* HERO */}
      <section className="max-w-6xl mx-auto px-6 py-24 flex flex-col items-center text-center">
        <h2 className="text-5xl font-semibold tracking-tight leading-tight max-w-3xl">
          ISO 27001 Compliance.
          <br />
          <span className="text-zinc-500">
            Automated in Minutes.
          </span>
        </h2>

        <p className="mt-6 text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl">
          Auditrax helps B2B SaaS companies instantly assess ISO/IEC 27001:2022
          compliance using AI. Upload your documents, map controls, and get
          audit-ready insights—without consultants.
        </p>

        <div className="mt-10 flex gap-4">
          <button className="px-6 py-3 rounded-full bg-black text-white dark:bg-white dark:text-black font-medium hover:opacity-90">
            Start Free Assessment
          </button>
          <button className="px-6 py-3 rounded-full border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-900">
            Book Demo
          </button>
        </div>
      </section>

      {/* PROBLEM */}
      <section className="max-w-5xl mx-auto px-6 py-16 text-center">
        <h3 className="text-2xl font-semibold">Why Auditrax?</h3>
        <p className="mt-4 text-zinc-600 dark:text-zinc-400">
          ISO 27001 compliance is fragmented, manual, and expensive. Teams
          struggle to map policies to controls, gather evidence, and identify
          gaps early—leading to delays and failed audits.
        </p>
      </section>

      {/* FEATURES */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-8">
        {[
          {
            title: "AI Compliance Assessment",
            desc: "Automatically evaluates your documents against ISO 27001 requirements."
          },
          {
            title: "Control Checklist Engine",
            desc: "Structured checklist generated from ISO/IEC 27001:2022 controls."
          },
          {
            title: "Evidence Traceability",
            desc: "See exactly where compliance evidence comes from in your documents."
          },
          {
            title: "Document Ingestion (RAG)",
            desc: "Upload internal docs to build a searchable compliance knowledge base."
          },
          {
            title: "Continuous Monitoring",
            desc: "Track compliance status in real-time as your organization evolves."
          },
          {
            title: "Compliance Dashboard",
            desc: "Clear overview of compliant, partial, and missing requirements."
          }
        ].map((feature, i) => (
          <div
            key={i}
            className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
          >
            <h4 className="font-semibold text-lg">{feature.title}</h4>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              {feature.desc}
            </p>
          </div>
        ))}
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="max-w-5xl mx-auto px-6 py-20 text-center">
        <h3 className="text-2xl font-semibold">How it works</h3>

        <div className="mt-10 grid md:grid-cols-3 gap-8 text-left">
          {[
            {
              step: "1. Upload Documents",
              desc: "Policies, procedures, and internal documentation."
            },
            {
              step: "2. AI Analysis",
              desc: "System maps evidence against ISO 27001 controls."
            },
            {
              step: "3. Get Results",
              desc: "Instant compliance report with actionable gaps."
            }
          ].map((item, i) => (
            <div key={i}>
              <h4 className="font-medium">{item.step}</h4>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section id="cta" className="max-w-4xl mx-auto px-6 py-24 text-center">
        <h3 className="text-3xl font-semibold">
          Audit readiness shouldn’t take months.
        </h3>
        <p className="mt-4 text-zinc-600 dark:text-zinc-400">
          Start your AI-powered ISO 27001 compliance journey today.
        </p>

        <button className="mt-8 px-8 py-4 rounded-full bg-black text-white dark:bg-white dark:text-black font-medium hover:opacity-90">
          Try Auditrax
        </button>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-zinc-200 dark:border-zinc-800 py-8 text-center text-sm text-zinc-500">
        © {new Date().getFullYear()} Auditrax. All rights reserved.
      </footer>
    </div>
  );
}