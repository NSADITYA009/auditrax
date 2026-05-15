"use client";

import Link from "next/link";
import { ArrowRight, CirclePlay, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { HeroArc } from "@/components/homepage/HeroArc";
import { HeroStats } from "@/components/homepage/HeroStats";

export function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const [introComplete, setIntroComplete] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const markComplete = () => setIntroComplete(true);

    if (window.__auditraxStartupComplete) {
      markComplete();
      return;
    }

    const fallbackTimer = window.setTimeout(markComplete, 2600);
    window.addEventListener("auditrax:startup-complete", markComplete, { once: true });

    return () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener("auditrax:startup-complete", markComplete);
    };
  }, []);

  const lineReveal = useMemo(
    () => ({
      hidden: prefersReducedMotion
        ? { opacity: 0 }
        : { opacity: 0, y: 26, scale: 0.985, filter: "blur(10px)" },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
        transition: {
          duration: 0.7,
          ease: [0.22, 1, 0.36, 1],
        },
      },
    }),
    [prefersReducedMotion]
  );

  const headlineContainer = useMemo(
    () => ({
      hidden: {},
      visible: {
        transition: {
          staggerChildren: 0.12,
          delayChildren: 0.26,
        },
      },
    }),
    []
  );

  function scrollToHowItWorks() {
    const section = document.getElementById("how-it-works");
    section?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section
      className="home-hero relative min-h-screen w-full overflow-hidden text-white"
      style={{
        background:
          "radial-gradient(circle at 78% 55%, rgba(37, 99, 235, 0.18), transparent 34%), radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.10), transparent 30%), linear-gradient(180deg, #05060f 0%, #06111f 54%, #05060f 100%)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(186, 215, 247, 0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(186, 215, 247, 0.12) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
        aria-hidden="true"
      />

      <div className="hero-container home-hero-inner relative flex min-h-screen items-center py-24 sm:py-28">
        <div className="relative z-10 w-full max-w-[660px]">
          <motion.span
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, filter: "blur(6px)" }}
            animate={introComplete ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.15 : 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.16 }}
            className="inline-flex items-center gap-2 rounded-full border border-[rgba(186,215,247,0.16)] bg-[rgba(186,214,247,0.06)] px-[14px] py-2 text-[13px] font-semibold text-[#d8ecf8] shadow-[inset_0_0_0_1px_rgba(186,214,247,0.06)] backdrop-blur-[16px]"
          >
            <Sparkles className="size-3.5 text-[#93c5fd]" aria-hidden="true" />
            AI-Powered Compliance
          </motion.span>

          <motion.h1
            variants={headlineContainer}
            initial="hidden"
            animate={introComplete ? "visible" : "hidden"}
            className="hero-title"
          >
            <motion.span variants={lineReveal} className="hero-title-line">
              Compliance in
            </motion.span>
            <motion.span variants={lineReveal} className="hero-title-line hero-title-blue">
              minutes,
            </motion.span>
            <motion.span variants={lineReveal} className="hero-title-line">
              not months.
            </motion.span>
          </motion.h1>

          <motion.p
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, filter: "blur(6px)" }}
            animate={introComplete ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.15 : 0.58, ease: [0.22, 1, 0.36, 1], delay: 0.62 }}
            className="hero-subtitle"
          >
            Auditrax maps evidence, evaluates controls, and generates compliance insights across ISO 27001, SOC 2, GDPR, and custom frameworks.
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, filter: "blur(5px)" }}
            animate={introComplete ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.15 : 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.78 }}
            className="mt-9 flex flex-wrap gap-4"
          >
            <Link href="/contact">
              <Button className="h-14 rounded-full px-7 text-base shadow-[0_16px_34px_rgba(37,99,235,0.28),inset_0_1px_0_rgba(255,255,255,0.18)]">
                Enquire for Demo
                <ArrowRight className="size-4" />
              </Button>
            </Link>

            <Button
              variant="ghost"
              className="h-14 rounded-full border border-[rgba(186,215,247,0.16)] bg-[rgba(186,214,247,0.06)] px-7 text-base text-[#d8ecf8] backdrop-blur-[16px] hover:bg-[rgba(186,214,247,0.12)]"
              onClick={scrollToHowItWorks}
            >
              <CirclePlay className="size-4" />
              Watch how it works
            </Button>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, filter: "blur(4px)" }}
            animate={introComplete ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.92 }}
          >
            <HeroStats />
          </motion.div>
        </div>
      </div>

      <HeroArc introComplete={introComplete} />
    </section>
  );
}
