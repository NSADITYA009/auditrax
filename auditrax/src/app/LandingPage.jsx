'use client'
/**
 * AuditTrax — Landing Page
 * ─────────────────────────
 * Dependencies:  npm install framer-motion
 * Fonts loaded via LandingPage.css (@import Google Fonts)
 */

import React, { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import './LandingPage.css'


/* ═══════════════════════════════════════════
   HOOKS
═══════════════════════════════════════════ */

function useCounter(target, duration = 1400, active = false) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!active) return
    let start = null
    const tick = (ts) => {
      if (!start) start = ts
      const p = Math.min((ts - start) / duration, 1)
      const e = 1 - Math.pow(1 - p, 3)
      setVal(Math.floor(e * target))
      if (p < 1) requestAnimationFrame(tick)
      else setVal(target)
    }
    requestAnimationFrame(tick)
  }, [active, target, duration])
  return val
}

/* ═══════════════════════════════════════════
   HERO SUB-COMPONENTS
═══════════════════════════════════════════ */

/** Animated SVG shield — draws stroke-by-stroke, then checkmark, then glow */
function ShieldMark() {
  return (
    <div className="shield-wrap">
      {/* outer pulse rings */}
      {[1, 2].map(i => (
        <motion.div
          key={i}
          className="pulse-ring"
          animate={{ scale: [1, 1.6 + i * 0.2], opacity: [0.35, 0] }}
          transition={{
            duration: 2.4,
            ease: 'easeOut',
            repeat: Infinity,
            repeatDelay: 1.2,
            delay: i * 0.7,
          }}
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
        {/* Shield body fill — fades in after outline */}
        <motion.path
          d="M40 5 L68 16 L68 43 C68 61 55 74 40 81 C25 74 12 61 12 43 L12 16 Z"
          fill="rgba(34,211,238,0.06)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.4 }}
        />
        {/* Shield outline — strokes in */}
        <motion.path
          d="M40 5 L68 16 L68 43 C68 61 55 74 40 81 C25 74 12 61 12 43 L12 16 Z"
          stroke="#22D3EE"
          strokeWidth="1.8"
          strokeLinejoin="round"
          fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease: 'easeInOut', delay: 0.25 }}
        />
        {/* Inner hex accent */}
        <motion.path
          d="M40 18 L54 25 L54 41 C54 51 47 58 40 61 C33 58 26 51 26 41 L26 25 Z"
          stroke="rgba(34,211,238,0.28)"
          strokeWidth="1"
          fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: 'easeInOut', delay: 1.0 }}
        />
        {/* Checkmark */}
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
  )
}

/** Brand name — each letter drops in with blur-clear effect */
function HeroBrand() {
  const letters = 'AuditTrax'.split('')
  return (
    <div className="hero-brand" aria-label="AuditTrax">
      {letters.map((ch, i) => (
        <motion.span
          key={i}
          className="brand-letter"
          initial={{ y: 48, opacity: 0, filter: 'blur(10px)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          transition={{
            duration: 0.55,
            ease: [0.22, 1, 0.36, 1],
            delay: 1.9 + i * 0.065,
          }}
        >
          {ch}
        </motion.span>
      ))}
    </div>
  )
}

/** Typewriter in monospace — starts after brand finishes */
function Typewriter({ text, startDelay = 2.85 }) {
  const [visible, setVisible] = useState(false)
  const [chars, setChars] = useState(0)

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), startDelay * 1000)
    return () => clearTimeout(t)
  }, [startDelay])

  useEffect(() => {
    if (!visible) return
    if (chars >= text.length) return
    const t = setTimeout(() => setChars(c => c + 1), 26)
    return () => clearTimeout(t)
  }, [visible, chars, text])

  return (
    <span className="typewriter">
      {text.slice(0, chars)}
      {chars < text.length && <span className="tw-cursor">▋</span>}
    </span>
  )
}

/** Single animated stat — counter fires when parent enters view */
function StatItem({ prefix = '', target, suffix = '', label, delay = 0, active }) {
  const count = useCounter(target, 1300, active)
  return (
    <motion.div
      className="stat-item"
      initial={{ opacity: 0, y: 18 }}
      animate={active ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay }}
    >
      <div className="stat-num">{prefix}{count}{suffix}</div>
      <div className="stat-label">{label}</div>
    </motion.div>
  )
}

/* ═══════════════════════════════════════════
   SECTION COMPONENTS
═══════════════════════════════════════════ */

function SectionEyebrow({ text }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  return (
    <motion.span
      ref={ref}
      className="eyebrow"
      initial={{ opacity: 0, y: 10 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.45 }}
    >
      {text}
    </motion.span>
  )
}

function SectionTitle({ children, center }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  return (
    <motion.h2
      ref={ref}
      className={`section-h${center ? ' center' : ''}`}
      initial={{ opacity: 0, y: 18 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.07 }}
    >
      {children}
    </motion.h2>
  )
}

function SectionSub({ children, center }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  return (
    <motion.p
      ref={ref}
      className={`section-sub${center ? ' center' : ''}`}
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.14 }}
    >
      {children}
    </motion.p>
  )
}

/** Problem grid card */
function ProblemCard({ icon, title, desc, index }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.25 })
  return (
    <motion.div
      ref={ref}
      className="pain-card"
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: index * 0.09 }}
      whileHover={{ y: -4, transition: { duration: 0.22 } }}
    >
      <div className="pain-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </motion.div>
  )
}

/** Feature row item */
function FeatureItem({ num, title, desc, index }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  return (
    <motion.div
      ref={ref}
      className="feat-item"
      initial={{ opacity: 0, x: -22 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: index * 0.1 }}
      whileHover={{ x: 4, transition: { duration: 0.2 } }}
    >
      <div className="feat-num">{num}</div>
      <div>
        <h3>{title}</h3>
        <p>{desc}</p>
      </div>
    </motion.div>
  )
}

/** Compliance dashboard mockup with animated bars */
function ComplianceMockup() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })

  const bars = [
    { label: 'Organisational controls (A.5)', pct: 87, cls: 'bar-cyan', clr: '#22D3EE' },
    { label: 'People controls (A.6)',          pct: 61, cls: 'bar-amber', clr: '#FBBF24' },
    { label: 'Physical controls (A.7)',         pct: 94, cls: 'bar-green', clr: '#4ADE80' },
    { label: 'Technological controls (A.8)',    pct: 72, cls: 'bar-cyan',  clr: '#22D3EE' },
  ]

  const gaps = [
    { clr: '#F87171', text: 'A.5.23 — Cloud service security policy missing' },
    { clr: '#FBBF24', text: 'A.6.8 — Incident reporting procedure outdated' },
    { clr: '#4ADE80', text: 'A.7.1 — Physical perimeter evidence uploaded ✓' },
  ]

  return (
    <motion.div
      ref={ref}
      className="mockup"
      initial={{ opacity: 0, y: 28, rotateX: 4 }}
      animate={inView ? { opacity: 1, y: 0, rotateX: 0 } : {}}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
      style={{ transformPerspective: 900 }}
    >
      {/* window chrome */}
      <div className="mock-topbar">
        <span className="wdot wd-r" />
        <span className="wdot wd-y" />
        <span className="wdot wd-g" />
        <span className="mock-url">auditrax.io — compliance overview</span>
      </div>

      <div className="mock-body">
        <div className="mock-header-row">
          <span className="mock-title">ISO 27001:2022 — 78% ready</span>
          <span className="mock-badge">On track</span>
        </div>

        {bars.map((b, i) => (
          <div key={i} className="ctrl-row">
            <div className="ctrl-meta">
              <span className="ctrl-label">{b.label}</span>
              <span className="ctrl-pct" style={{ color: b.clr }}>{b.pct}%</span>
            </div>
            <div className="ctrl-track">
              <motion.div
                className={`ctrl-fill ${b.cls}`}
                initial={{ width: 0 }}
                animate={inView ? { width: `${b.pct}%` } : {}}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.35 + i * 0.11 }}
              />
            </div>
          </div>
        ))}

        <div className="gaps-head">Active gaps</div>
        <div className="gaps-list">
          {gaps.map((g, i) => (
            <motion.div
              key={i}
              className="gap-row"
              initial={{ opacity: 0, x: 10 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.38, delay: 0.85 + i * 0.1 }}
            >
              <span
                className="gap-dot"
                style={{ background: g.clr, boxShadow: `0 0 7px ${g.clr}88` }}
              />
              {g.text}
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

/** How it works step card */
function StepCard({ num, title, desc, index }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.25 })
  return (
    <motion.div
      ref={ref}
      className="step-card"
      initial={{ opacity: 0, y: 26 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: index * 0.1 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
    >
      <div className="step-num">{num}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </motion.div>
  )
}

/** Certification badges row */
function CertBadges() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const certs = [
    'ISO/IEC 27001:2022',
    'SOC 2 Type II crosswalk',
    'GDPR Article 32',
    'NIST CSF mapping',
  ]
  return (
    <motion.div
      ref={ref}
      className="certs"
      initial={{ opacity: 0, y: 14 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      {certs.map((c, i) => (
        <div key={i} className="cert-badge">
          <span className="cert-check">✓</span>
          {c}
        </div>
      ))}
    </motion.div>
  )
}

/** CTA box */
function CTABox() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })
  return (
    <motion.div
      ref={ref}
      className="cta-box"
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="cta-glow" />
      <h2>Stop losing enterprise deals<br />to compliance delays</h2>
      <p>See your full ISO 27001 gap report in under 15 minutes. Free to start.</p>
      <div className="cta-btns">
        <a href="#" className="btn btn-primary">Start free audit →</a>
        <a href="#" className="btn btn-ghost">Book a demo</a>
      </div>
      <span className="cta-note">Free 14-day trial · No credit card · Setup in &lt;15 minutes</span>
    </motion.div>
  )
}

/* ═══════════════════════════════════════════
   MAIN EXPORT
═══════════════════════════════════════════ */

export default function LandingPage() {
  /* stats fire after the hero intro completes */
  const [statsActive, setStatsActive] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setStatsActive(true), 3700)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="landing">

      {/* ── NAVIGATION ─────────────────────── */}
      <motion.nav
        className="nav"
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
      >
        <a href="#" className="nav-logo">
          <div className="logo-mark">
            <svg width="14" height="16" viewBox="0 0 80 88" fill="none">
              <path
                d="M40 5 L68 16 L68 43 C68 61 55 74 40 81 C25 74 12 61 12 43 L12 16 Z"
                stroke="#22D3EE" strokeWidth="5" strokeLinejoin="round" fill="rgba(34,211,238,0.12)"
              />
              <path d="M29 43 L37 51 L52 33" stroke="#22D3EE" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </div>
          AuditTrax
        </a>
        <ul className="nav-links">
          <li><a href="#problem">Problem</a></li>
          <li><a href="#features">Features</a></li>
          <li><a href="#steps">How it works</a></li>
        </ul>
        <div className="nav-actions">
          <a href="/login" className="btn btn-ghost">Sign in</a>
          <a href="/login" className="btn btn-primary">Get started →</a>
        </div>
      </motion.nav>

      {/* ── HERO ───────────────────────────── */}
      <section className="hero" id="hero">

        {/* Background grid */}
        <div className="hero-grid" />

        {/* Ambient glow blobs */}
        <motion.div
          className="glow-blob glow-blob--1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6, delay: 0.1 }}
        />
        <motion.div
          className="glow-blob glow-blob--2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6, delay: 0.4 }}
        />

        {/* Repeating scan line — starts after intro */}
        <motion.div
          className="scan-line"
          initial={{ top: '-4%', opacity: 0 }}
          animate={{ top: ['−4%', '106%'], opacity: [0, 0.7, 0.7, 0] }}
          transition={{
            duration: 3.2,
            ease: 'linear',
            repeat: Infinity,
            repeatDelay: 3.0,
            delay: 4.5,
          }}
        />

        <div className="hero-inner">
          {/* Shield */}
          <ShieldMark />

          {/* Brand name */}
          <HeroBrand />

          {/* Mono tagline — typewriter */}
          <motion.div
            className="hero-tagline"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.01, delay: 2.7 }}
          >
            <Typewriter
              text="ISO 27001 compliance — automated. Audit-ready in days, not months."
              startDelay={2.75}
            />
          </motion.div>

          {/* Subtext */}
          <motion.p
            className="hero-sub"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 3.55 }}
          >
            Connect your tools, map your controls, close your gaps — and walk into
            your certification audit with every piece of evidence already organised.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            className="hero-btns"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 3.85 }}
          >
            <a href="#" className="btn btn-primary btn-lg">Start free audit →</a>
            <a href="#steps" className="btn btn-ghost btn-lg">See how it works</a>
          </motion.div>

          {/* Stats row */}
          <motion.div
            className="stats-row"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 4.0 }}
          >
            <StatItem target={78} suffix="%" label="Faster audit prep" delay={0}    active={statsActive} />
            <div className="stat-sep" />
            <StatItem target={93} suffix="" label="ISO controls mapped" delay={0.1} active={statsActive} />
            <div className="stat-sep" />
            <StatItem target={40} prefix="$" suffix="K+" label="Avg. consultant savings" delay={0.2} active={statsActive} />
            <div className="stat-sep" />
            <StatItem target={14} suffix=" days" label="To first certification" delay={0.3} active={statsActive} />
          </motion.div>
        </div>
      </section>

      {/* ── PROBLEM ────────────────────────── */}
      <section className="section" id="problem">
        <div className="wrap">
          <SectionEyebrow text="The problem" />
          <SectionTitle>Compliance is fragmented by design</SectionTitle>
          <SectionSub>
            B2B SaaS teams spend months mapping policies to 93 controls in spreadsheets.
            Critical gaps only surface when the auditor asks — and by then, the damage is done.
          </SectionSub>

          <div className="pain-grid">
            {[
              { icon: '⚠', title: 'No single source of truth',     desc: 'Controls scattered across Notion, Google Drive, Confluence, and Jira. Evidence lives everywhere and nowhere.' },
              { icon: '🔍', title: 'Gaps found too late',            desc: 'Manual gap analysis takes weeks. Missing controls only surface when the auditor is already in the room.' },
              { icon: '💸', title: 'Consultants cost $40–80K',       desc: 'External advisors charge enterprise rates for work that should be automated. Delays block sales cycles.' },
              { icon: '📁', title: "Evidence isn't audit-ready",      desc: 'Auditors need specific formats and traceability. Scrambling to compile evidence under pressure causes errors.' },
            ].map((c, i) => (
              <ProblemCard key={i} index={i} {...c} />
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ───────────────────────── */}
      <section className="section section--surface" id="features">
        <div className="wrap">
          <div className="feat-layout">

            <div className="feat-left">
              <SectionEyebrow text="The solution" />
              <SectionTitle>Everything in one place. Nothing missed.</SectionTitle>
              <SectionSub>
                Connect your tools. AuditTrax reads your documentation and maintains a living
                compliance program that updates as your systems change.
              </SectionSub>

              <div className="feat-list">
                {[
                  { num: '01', title: 'AI control mapping',       desc: 'Reads your policies and maps them to all 93 ISO 27001:2022 Annex A controls automatically.' },
                  { num: '02', title: 'Continuous gap detection', desc: 'Real-time monitoring surfaces missing controls with a prioritised, actionable remediation backlog.' },
                  { num: '03', title: 'Evidence vault',           desc: 'One organised repository mapped to control domains. Ready to hand directly to your auditor.' },
                  { num: '04', title: 'One-click audit pack',     desc: 'Generates your SoA, risk register, and evidence folder in the exact format your certifier requires.' },
                ].map((f, i) => (
                  <FeatureItem key={i} index={i} {...f} />
                ))}
              </div>
            </div>

            <ComplianceMockup />

          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ───────────────────── */}
      <section className="section" id="steps">
        <div className="wrap">
          <SectionEyebrow text="How it works" />
          <SectionTitle center>From messy docs to audit-ready in 4 steps</SectionTitle>
          <SectionSub center>
            No rip-and-replace required. Works with the tools your team already uses.
          </SectionSub>

          <div className="steps-grid">
            {[
              { num: '1', title: 'Connect your stack',   desc: 'Integrates with Confluence, Notion, Google Drive, GitHub, and Jira. Reads existing policies instantly.' },
              { num: '2', title: 'AI maps your controls', desc: 'Maps documentation to all 93 Annex A controls. Full coverage picture in minutes, not weeks.' },
              { num: '3', title: 'Fix your gaps',         desc: 'Prioritised, actionable remediation backlog. Know exactly what to fix and in what order.' },
              { num: '4', title: 'Export your audit pack',desc: 'One-click export of SoA, risk register, and evidence folder in the format your certifier expects.' },
            ].map((s, i) => (
              <StepCard key={i} index={i} {...s} />
            ))}
          </div>

          <CertBadges />
        </div>
      </section>

      {/* ── CTA ────────────────────────────── */}
      <section className="section">
        <div className="wrap">
          <CTABox />
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────── */}
      <footer className="footer">
        <a href="#" className="footer-logo">
          <div className="logo-mark logo-mark--sm">
            <svg width="12" height="14" viewBox="0 0 80 88" fill="none">
              <path d="M40 5 L68 16 L68 43 C68 61 55 74 40 81 C25 74 12 61 12 43 L12 16 Z" stroke="#22D3EE" strokeWidth="5" strokeLinejoin="round" fill="rgba(34,211,238,0.12)" />
              <path d="M29 43 L37 51 L52 33" stroke="#22D3EE" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </div>
          AuditTrax
        </a>
        <ul className="footer-links">
          <li><a href="#">Privacy</a></li>
          <li><a href="#">Terms</a></li>
          <li><a href="#">Security</a></li>
          <li><a href="#">Contact</a></li>
        </ul>
        <p className="footer-copy">© 2025 AuditTrax. Built for security-first teams.</p>
      </footer>

    </div>
  )
}
