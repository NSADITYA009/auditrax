"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight, CirclePlay, Shield, Zap } from "lucide-react";
import type { ElementType } from "react";

import { Button } from "@/components/ui/button";

export function HeroSection() {
  const reduceMotion = useReducedMotion();

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: reduceMotion ? { duration: 0 } : { staggerChildren: 0.12, delayChildren: 0.08 },
    },
  };

  const itemVariants: Variants = {
    hidden: reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.48, ease: "easeOut" } },
  };

  function goToContact() {
    window.location.href = "/contact";
  }

  function watchHowItWorks() {
    document.getElementById("how-it-works")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }

  return (
    <motion.div
      variants={containerVariants}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      className="flex flex-col items-center justify-center px-0 py-10 text-center lg:items-start lg:py-0 lg:text-left"
    >
      <motion.div variants={itemVariants} className="mb-5">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-4 py-1.5 text-sm font-semibold text-white/78 shadow-[0_18px_60px_rgba(37,99,235,0.12)] backdrop-blur-xl">
          <Zap className="size-4 text-blue-300" aria-hidden="true" />
          AI-Powered Compliance
        </span>
      </motion.div>

      <motion.h1
        variants={itemVariants}
        className="mb-6 max-w-[650px] text-[44px] font-bold leading-[1.02] tracking-[-0.055em] text-white sm:text-6xl md:text-[78px] md:leading-[0.95]"
      >
        Compliance in
        <br />
        <span className="text-blue-400">minutes,</span>
        <br />
        not months.
      </motion.h1>

      <motion.p
        variants={itemVariants}
        className="mb-8 max-w-[590px] text-base leading-7 text-slate-300/82 md:text-[18px] md:leading-[1.65]"
      >
        Auditrax maps evidence, evaluates controls, and generates compliance insights across ISO 27001, SOC 2, GDPR,
        and custom frameworks.
      </motion.p>

      <motion.div variants={itemVariants} className="flex flex-wrap justify-center gap-4 lg:justify-start">
        <Button
          size="lg"
          className="h-14 rounded-[14px] bg-[var(--color-accent)] px-7 text-white shadow-[0_18px_48px_rgba(37,99,235,0.3)] hover:bg-[var(--color-accent-strong)]"
          onClick={goToContact}
        >
          Enquire for Demo
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="h-14 rounded-[14px] border-white/18 bg-white/[0.045] px-7 text-white/92 shadow-none hover:bg-white/10 hover:text-white"
          onClick={watchHowItWorks}
        >
          <CirclePlay className="size-4" aria-hidden="true" />
          Watch how it works
        </Button>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="mt-10 flex flex-wrap items-center justify-center gap-5 text-xs text-slate-400 lg:justify-start"
      >
        <TrustStat icon={Shield} value="93" label="ISO controls" />
        <div className="hidden h-9 w-px bg-white/12 sm:block" />
        <TrustStat value="80%" label="Evidence coverage" />
        <div className="hidden h-9 w-px bg-white/12 sm:block" />
        <TrustStat icon={Zap} value="Live" label="AI evaluation" />
      </motion.div>
    </motion.div>
  );
}

function TrustStat({ icon: Icon, value, label }: { icon?: ElementType; value: string; label: string }) {
  return (
    <div className="flex min-w-28 items-center gap-3">
      {Icon ? (
        <span className="grid size-8 place-items-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      ) : null}
      <div>
        <div className="text-xl font-semibold tracking-[-0.035em] text-white">{value}</div>
        <div className="mt-1">{label}</div>
      </div>
    </div>
  );
}
