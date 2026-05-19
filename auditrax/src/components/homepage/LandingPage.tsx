"use client";

import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import { CircleDollarSign, FolderOpen, Search, ShieldAlert } from "lucide-react";

import { PublicNavbar } from "@/components/homepage/PublicNavbar";
import { Footer } from "@/components/ui/footer-section";

import "./LandingPage.css";

function useCounter(target: number, duration = 1400, active = false) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;

    let start: number | null = null;

    const tick = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(tick);
      else setValue(target);
    };

    requestAnimationFrame(tick);
  }, [active, duration, target]);

  return value;
}

function ShieldMark() {
  return (
    <div className="shield-wrap" aria-hidden="true">
      {[1, 2].map((ring) => (
        <motion.div
          key={ring}
          className="pulse-ring"
          animate={{ scale: [1, 1.6 + ring * 0.2], opacity: [0.35, 0] }}
          transition={{ duration: 2.4, ease: "easeOut", repeat: Infinity, repeatDelay: 1.2, delay: ring * 0.7 }}
        />
      ))}
      <motion.svg
        className="shield-svg"
        viewBox="0 0 80 88"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        initial={{ opacity: 0, scale: 0.75 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      >
        <motion.path
          d="M40 5 L68 16 L68 43 C68 61 55 74 40 81 C25 74 12 61 12 43 L12 16 Z"
          fill="rgba(34,211,238,0.06)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.4 }}
        />
        <motion.path
          d="M40 5 L68 16 L68 43 C68 61 55 74 40 81 C25 74 12 61 12 43 L12 16 Z"
          stroke="#22D3EE"
          strokeWidth="1.8"
          strokeLinejoin="round"
          fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease: "easeInOut", delay: 0.25 }}
        />
        <motion.path
          d="M40 18 L54 25 L54 41 C54 51 47 58 40 61 C33 58 26 51 26 41 L26 25 Z"
          stroke="rgba(34,211,238,0.28)"
          strokeWidth="1"
          fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: "easeInOut", delay: 1.0 }}
        />
        <motion.path
          d="M29 43 L37 51 L52 33"
          stroke="#22D3EE"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 1.45 }}
        />
      </motion.svg>
    </div>
  );
}

function HeroBrand() {
  const letters = "Auditrax".split("");

  return (
    <div className="hero-brand" aria-label="Auditrax">
      {letters.map((char, index) => (
        <motion.span
          key={`${char}-${index}`}
          className="brand-letter"
          initial={{ y: 48, opacity: 0, filter: "blur(10px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 1.9 + index * 0.065 }}
        >
          {char}
        </motion.span>
      ))}
    </div>
  );
}

function Typewriter({ text, startDelay = 2.85 }: { text: string; startDelay?: number }) {
  const [visible, setVisible] = useState(false);
  const [chars, setChars] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), startDelay * 1000);
    return () => clearTimeout(timer);
  }, [startDelay]);

  useEffect(() => {
    if (!visible || chars >= text.length) return;
    const timer = setTimeout(() => setChars((count) => count + 1), 26);
    return () => clearTimeout(timer);
  }, [visible, chars, text]);

  return (
    <span className="typewriter">
      {text.slice(0, chars)}
      {chars < text.length && <span className="tw-cursor">|</span>}
    </span>
  );
}

function StatItem({
  value,
  prefix = "",
  target,
  suffix = "",
  label,
  delay = 0,
  active,
}: {
  value?: string;
  prefix?: string;
  target: number;
  suffix?: string;
  label: string;
  delay?: number;
  active: boolean;
}) {
  const count = useCounter(target, 1300, active);
  const displayValue = value ?? `${prefix}${count}${suffix}`;

  return (
    <motion.div
      className="stat-item"
      initial={{ opacity: 0, y: 18 }}
      animate={active ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay }}
    >
      <div className="stat-num">{displayValue}</div>
      <div className="stat-label">{label}</div>
    </motion.div>
  );
}

function SectionEyebrow({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });

  return (
    <motion.span
      ref={ref}
      className="eyebrow"
      initial={{ opacity: 0, y: 10 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {text}
    </motion.span>
  );
}

function SectionTitle({ children, center = false }: { children: ReactNode; center?: boolean }) {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  return (
    <motion.h2
      ref={ref}
      className={`section-h${center ? " center" : ""}`}
      initial={{ opacity: 0, y: 18 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.h2>
  );
}

function SectionSub({ children, center = false }: { children: ReactNode; center?: boolean }) {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  return (
    <motion.p
      ref={ref}
      className={`section-sub${center ? " center" : ""}`}
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.p>
  );
}

function ProblemCard({ icon: Icon, title, desc, index }: { icon: ElementType; title: string; desc: string; index: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });

  return (
    <motion.article
      ref={ref}
      className="pain-card glass-card"
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: index * 0.09 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
    >
      <div className="pain-icon" aria-hidden="true">
        <Icon className="size-5" />
      </div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </motion.article>
  );
}

function FeatureItem({ num, title, desc, index }: { num: string; title: string; desc: string; index: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  return (
    <motion.article
      ref={ref}
      className="feat-item glass-card"
      initial={{ opacity: 0, x: -22 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: index * 0.1 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
    >
      <div className="feat-num">{num}</div>
      <div>
        <h3>{title}</h3>
        <p>{desc}</p>
      </div>
    </motion.article>
  );
}

function ComplianceMockup() {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });

  const bars = [
    { label: "Organisational controls (A.5)", pct: 87, cls: "bar-cyan", color: "#22D3EE" },
    { label: "People controls (A.6)", pct: 61, cls: "bar-amber", color: "#FBBF24" },
    { label: "Physical controls (A.7)", pct: 94, cls: "bar-green", color: "#4ADE80" },
    { label: "Technological controls (A.8)", pct: 72, cls: "bar-cyan", color: "#22D3EE" },
  ];

  const gaps = [
    { color: "#F87171", text: "A.5.23 - Cloud service security policy missing" },
    { color: "#FBBF24", text: "A.6.8 - Incident reporting procedure outdated" },
    { color: "#4ADE80", text: "A.7.1 - Physical perimeter evidence uploaded" },
  ];

  return (
    <motion.div
      ref={ref}
      className="mockup glass-card"
      initial={{ opacity: 0, y: 28, rotateX: 4 }}
      animate={inView ? { opacity: 1, y: 0, rotateX: 0 } : {}}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
      style={{ transformPerspective: 900 }}
    >
      <div className="mock-topbar">
        <span className="wdot wd-r" />
        <span className="wdot wd-y" />
        <span className="wdot wd-g" />
        <span className="mock-url">auditrax.io - compliance overview</span>
      </div>

      <div className="mock-body">
        <div className="mock-header-row">
          <span className="mock-title">ISO 27001:2022 - readiness overview</span>
          <span className="mock-badge">On track</span>
        </div>

        {bars.map((bar, index) => (
          <div key={bar.label} className="ctrl-row">
            <div className="ctrl-meta">
              <span className="ctrl-label">{bar.label}</span>
              <span className="ctrl-pct" style={{ color: bar.color }}>{bar.pct}%</span>
            </div>
            <div className="ctrl-track">
              <motion.div
                className={`ctrl-fill ${bar.cls}`}
                initial={{ width: 0 }}
                animate={inView ? { width: `${bar.pct}%` } : {}}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.35 + index * 0.11 }}
              />
            </div>
          </div>
        ))}

        <div className="gaps-head">Active gaps</div>
        <div className="gaps-list">
          {gaps.map((gap, index) => (
            <motion.div
              key={gap.text}
              className="gap-row"
              initial={{ opacity: 0, x: 10 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.38, delay: 0.85 + index * 0.1 }}
            >
              <span className="gap-dot" style={{ background: gap.color, boxShadow: `0 0 7px ${gap.color}88` }} />
              {gap.text}
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function StepCard({ num, title, desc, index }: { num: string; title: string; desc: string; index: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });

  return (
    <motion.article
      ref={ref}
      className="step-card glass-card"
      initial={{ opacity: 0, y: 26 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: index * 0.1 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
    >
      <div className="step-num">{num}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </motion.article>
  );
}

function CertBadges() {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      className="certs"
      initial={{ opacity: 0, y: 14 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      {[
        "ISO/IEC 27001:2022",
        "SOC 2 Type II crosswalk",
        "GDPR Article 32",
        "NIST CSF mapping",
      ].map((item) => (
        <div key={item} className="cert-badge">
          <span className="cert-check">OK</span>
          {item}
        </div>
      ))}
    </motion.div>
  );
}

function CTABox() {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <motion.div
      ref={ref}
      className="cta-box glass-card"
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="cta-glow" />
      <h2>
        Stop losing enterprise deals
        <br />
        to compliance delays
      </h2>
      <div className="cta-btns">
        <Link href="/app/dashboard" className="btn btn-primary">Run readiness check</Link>
        <Link href="/app/contact" className="btn btn-ghost">Book a demo</Link>
      </div>
    </motion.div>
  );
}

export default function HomeLandingPage() {
  const [statsActive, setStatsActive] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setStatsActive(true), 3700);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="landing">
      <PublicNavbar activePage="home" />

      <section className="hero" id="hero">
        <div className="hero-grid" />
        <motion.div className="glow-blob glow-blob--1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.6, delay: 0.1 }} />
        <motion.div className="glow-blob glow-blob--2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.6, delay: 0.4 }} />
        <motion.div
          className="scan-line"
          initial={{ top: "-4%", opacity: 0 }}
          animate={{ top: ["-4%", "106%"], opacity: [0, 0.7, 0.7, 0] }}
          transition={{ duration: 3.2, ease: "linear", repeat: Infinity, repeatDelay: 3.0, delay: 4.5 }}
        />

        <div className="hero-inner">
          <ShieldMark />
          <HeroBrand />
          <motion.div className="hero-tagline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.01, delay: 2.7 }}>
            <Typewriter text="ISO 27001 readiness, automated. Evidence mapped faster, gaps surfaced earlier." startDelay={2.75} />
          </motion.div>
          <motion.p
            className="hero-sub"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 3.55 }}
          >
            Connect your tools, centralise your evidence, map it to ISO 27001 controls, and identify compliance gaps before the audit stage.
          </motion.p>
          <motion.div
            className="hero-btns"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 3.85 }}
          >
            <Link href="/app/dashboard" className="btn btn-primary btn-lg">Run readiness check</Link>
            <a href="#steps" className="btn btn-ghost btn-lg">View workflow</a>
          </motion.div>
          <motion.div className="stats-row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 4.0 }}>
            <StatItem target={93} label="ISO controls supported" delay={0} active={statsActive} />
            <div className="stat-sep" />
            <StatItem value="Centralised" target={0} label="Evidence hub" delay={0.1} active={statsActive} />
            <div className="stat-sep" />
            <StatItem value="AI-assisted" target={0} label="Gap analysis" delay={0.2} active={statsActive} />
            <div className="stat-sep" />
            <StatItem value="Traceable" target={0} label="Audit evidence" delay={0.3} active={statsActive} />
          </motion.div>
        </div>
      </section>

      <section className="section" id="problem">
        <div className="wrap">
          <SectionEyebrow text="THE PROBLEM" />
          <SectionTitle>ISO 27001 readiness is still too manual</SectionTitle>
          <SectionSub>
            B2B SaaS teams often manage policies, evidence, and control mapping across disconnected tools. Gaps are hard to detect until review time, when fixing them becomes slower and more expensive.
          </SectionSub>
          <div className="pain-grid">
            {[
              { icon: ShieldAlert, title: "Evidence is scattered", desc: "Policies, screenshots, tickets, and documents sit across Drive, Notion, Confluence, Jira, and internal folders." },
              { icon: Search, title: "Gaps surface late", desc: "Manual reviews make it difficult to spot missing evidence or weak controls before the audit preparation stage." },
              { icon: CircleDollarSign, title: "Consultant-heavy process", desc: "Teams often rely on external advisors for repetitive evidence collection, control mapping, and readiness reviews." },
              { icon: FolderOpen, title: "Evidence lacks traceability", desc: "Even when evidence exists, teams still need to prove which control it supports, where it came from, and whether it is current." },
            ].map((card, index) => (
              <ProblemCard key={card.title} index={index} {...card} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section--surface" id="features">
        <div className="wrap">
          <div className="feat-layout">
            <div className="feat-left">
              <SectionEyebrow text="THE SOLUTION" />
              <SectionTitle>Everything in one place. Nothing missed.</SectionTitle>
              <SectionSub>
                Connect your tools. Auditrax reads your documentation and maintains a living compliance program that updates as your systems change.
              </SectionSub>
              <div className="feat-list">
                {[
                  { num: "01", title: "AI control mapping", desc: "Reads your policies and maps them to all 93 ISO 27001:2022 Annex A controls automatically." },
                  { num: "02", title: "Continuous gap detection", desc: "Real-time monitoring surfaces missing controls with a prioritised, actionable remediation backlog." },
                  { num: "03", title: "Evidence vault", desc: "One organised repository mapped to control domains. Ready to hand directly to your auditor." },
                  { num: "04", title: "One-click audit pack", desc: "Generates your SoA, risk register, and evidence folder in the exact format your certifier requires." },
                ].map((feature, index) => (
                  <FeatureItem key={feature.title} index={index} {...feature} />
                ))}
              </div>
            </div>
            <ComplianceMockup />
          </div>
        </div>
      </section>

      <section className="section" id="steps">
        <div className="wrap">
          <SectionEyebrow text="HOW IT WORKS" />
          <SectionTitle center>From messy docs to readiness in 4 steps</SectionTitle>
          <SectionSub center>No rip-and-replace required. Works with the tools your team already uses.</SectionSub>
          <div className="steps-grid">
            {[
              { num: "1", title: "Connect your stack", desc: "Integrates with Confluence, Notion, Google Drive, GitHub, and Jira. Reads existing policies instantly." },
              { num: "2", title: "AI maps your controls", desc: "Maps documentation to all 93 Annex A controls. Full coverage picture in minutes, not weeks." },
              { num: "3", title: "Fix your gaps", desc: "Prioritised, actionable remediation backlog. Know exactly what to fix and in what order." },
              { num: "4", title: "Export your audit pack", desc: "One-click export of SoA, risk register, and evidence folder in the format your certifier expects." },
            ].map((step, index) => (
              <StepCard key={step.title} index={index} {...step} />
            ))}
          </div>
          <CertBadges />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <CTABox />
        </div>
      </section>

      <footer className="footer">
        <Link href="/" className="footer-logo">
          <div className="logo-mark logo-mark--sm">
            <svg width="12" height="14" viewBox="0 0 80 88" fill="none" aria-hidden="true">
              <path d="M40 5 L68 16 L68 43 C68 61 55 74 40 81 C25 74 12 61 12 43 L12 16 Z" stroke="#22D3EE" strokeWidth="5" strokeLinejoin="round" fill="rgba(34,211,238,0.12)" />
              <path d="M29 43 L37 51 L52 33" stroke="#22D3EE" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </div>
          Auditrax
        </Link>
        <p className="footer-copy">(c) 2026 Auditrax.</p>
      </footer>
    </div>
  );
}
