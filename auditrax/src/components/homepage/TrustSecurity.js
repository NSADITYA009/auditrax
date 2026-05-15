import { CheckCircle2, LockKeyhole } from "lucide-react";

const items = [
  "ISO 27001 aligned",
  "SOC 2 ready",
  "GDPR aware",
  "AES-256 encryption",
];

export function TrustSecurity() {
  return (
    <section className="bg-[linear-gradient(180deg,#fbfdff_0%,#f7fafe_100%)] py-24">
      <div className="hero-container text-center">
        <h2 className="text-3xl font-semibold tracking-[-0.045em] text-[#0f172a] md:text-5xl">
          Enterprise-grade security you can trust
        </h2>
        <p className="mx-auto mt-4 max-w-3xl text-base text-[#64748b]">
          Your data is protected with industry-leading security and compliance practices.
        </p>

        <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <article
              key={item}
              className="flex items-center justify-center gap-3 rounded-[16px] border border-[rgba(148,163,184,0.24)] bg-white/82 px-4 py-4"
            >
              <span className="grid size-9 place-items-center rounded-lg bg-blue-500/12 text-[#2563eb]">
                {item === "AES-256 encryption" ? (
                  <LockKeyhole className="size-5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="size-5" aria-hidden="true" />
                )}
              </span>
              <p className="text-sm font-semibold text-[#0f172a]">{item}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
