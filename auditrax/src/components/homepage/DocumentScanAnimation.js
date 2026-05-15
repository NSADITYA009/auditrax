"use client";

import { Check, Circle, ScanLine } from "lucide-react";
import { useEffect, useState } from "react";

const steps = [
  {
    title: "Scanning document",
    description: "Extracting content...",
  },
  {
    title: "Mapping controls",
    description: "Linking to ISO 27001...",
  },
  {
    title: "Evaluating evidence",
    description: "Assessing confidence...",
  },
  {
    title: "Complete",
    description: "Evidence ready",
  },
];

function toneForStep(stepIndex, activeStep) {
  if (stepIndex === 3) {
    return activeStep === 3 ? "complete" : "inactive";
  }
  if (stepIndex === activeStep) return "active";
  if (stepIndex < activeStep) return "past";
  return "inactive";
}

export function DocumentScanAnimation() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveStep((previous) => (previous + 1) % 4);
    }, 1050);

    return () => window.clearInterval(interval);
  }, []);

  const showSuccess = activeStep === 3;

  return (
    <div className="relative grid min-h-[480px] items-center lg:min-h-[560px]">
      <div className="absolute bottom-10 left-1/2 h-28 w-[70%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.38)_0%,rgba(59,130,246,0.06)_55%,transparent_78%)] blur-[12px]" />

      <div className="relative z-10 grid gap-6 lg:grid-cols-[1fr_240px] lg:items-center">
        <div className="relative mx-auto w-[min(420px,100%)]">
          <div className="absolute -inset-4 rounded-[34px] border border-blue-400/18 bg-blue-500/5 blur-[0.5px]" />

          <div className="hero-document relative h-[450px] overflow-hidden rounded-[30px] border border-white/20 bg-[linear-gradient(180deg,rgba(238,243,255,0.92)_0%,rgba(213,225,248,0.82)_100%)] p-8 shadow-[0_30px_80px_rgba(2,6,23,0.42)]">
            <div className="absolute right-0 top-0 h-20 w-20 rounded-bl-[18px] border-l border-b border-white/45 bg-[linear-gradient(145deg,rgba(255,255,255,0.86)_0%,rgba(215,225,245,0.82)_100%)]" />

            <p className="text-[37px] font-semibold leading-[1.15] tracking-[-0.03em] text-[#111a2e]">
              Information Security
              <br />
              Policy.pdf
            </p>

            <div className="mt-10 space-y-3">
              {Array.from({ length: 11 }).map((_, index) => (
                <span
                  key={index}
                  className="block h-2.5 rounded-full bg-[rgba(120,138,178,0.28)]"
                  style={{ width: `${index % 2 ? 80 : 88}%` }}
                />
              ))}
            </div>

            <div className="hero-scan-overlay" />
            <div className="hero-scan-line" />

            <span className="absolute bottom-4 left-8 text-[11px] font-semibold uppercase tracking-[0.17em] text-[#60719a]">
              AI evidence scan
            </span>

            <div
              className={`hero-success-tick absolute bottom-8 right-8 grid size-[82px] place-items-center rounded-full transition ${
                showSuccess ? "opacity-100 translate-y-0" : "pointer-events-none opacity-0 translate-y-2"
              }`}
            >
              <Check className="size-11 text-white" strokeWidth={3} />
            </div>
          </div>

          <div className="relative mx-auto mt-5 h-20 w-[84%] rounded-full border border-blue-300/25 bg-[linear-gradient(180deg,rgba(22,34,64,0.82)_0%,rgba(10,18,36,0.92)_100%)] shadow-[0_26px_50px_rgba(2,6,23,0.52)]">
            <div className="absolute inset-x-10 top-3 h-[2px] rounded-full bg-blue-300/40" />
            <div className="absolute inset-x-[22%] bottom-3 h-5 rounded-full bg-blue-500/20 blur-md" />
          </div>
        </div>

        <div className="relative pl-6">
          <div className="absolute left-[13px] top-3 bottom-6 border-l border-dashed border-blue-300/32" />

          <div className="space-y-6">
            {steps.map((step, index) => {
              const tone = toneForStep(index, activeStep);
              const isActive = tone === "active";
              const isComplete = tone === "complete";
              const isInactive = tone === "inactive";

              return (
                <article key={step.title} className="relative flex items-start gap-4">
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-full border ${
                      isComplete
                        ? "border-emerald-300/60 bg-emerald-500/28 text-emerald-100"
                        : isActive
                          ? "border-blue-300/60 bg-blue-500/26 text-blue-100"
                          : isInactive
                            ? "border-white/20 bg-white/7 text-[#94A3B8]"
                            : "border-blue-200/28 bg-blue-500/14 text-blue-200"
                    }`}
                  >
                    {isComplete ? (
                      <Check className="size-4" />
                    ) : isActive ? (
                      <ScanLine className="size-4" />
                    ) : (
                      <Circle className="size-3" />
                    )}
                  </span>

                  <div>
                    <p
                      className={`text-base font-semibold ${
                        isComplete
                          ? "text-emerald-300"
                          : isActive
                            ? "text-blue-300"
                            : "text-[#CBD5E1]"
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="mt-1 text-sm text-[#94A3B8]">{step.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
