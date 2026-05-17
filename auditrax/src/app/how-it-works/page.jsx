'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'

export default function HowItWorks() {
  const steps = [
    { num: '1', title: 'Upload your documents', desc: 'Drag and drop your ISO 27001 policies, procedures, risk registers, and evidence files. PDF format, no file size limit.' },
    { num: '2', title: 'AI analyses compliance', desc: 'Our AI engine reads every document and maps content to all 93 Annex A controls from ISO 27001:2022.' },
    { num: '3', title: 'Review your gaps', desc: 'See exactly which controls are covered, partially covered, or missing — with priority rankings and fix guidance.' },
    { num: '4', title: 'Export audit pack', desc: 'Download your Statement of Applicability, gap analysis, risk register, and full compliance report in auditor-ready format.' },
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#030B18', color: '#EDF4FF', fontFamily: 'Manrope, sans-serif' }}>
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 40px', borderBottom: '1px solid rgba(34,211,238,0.07)' }}>
        <Link href="/" style={{ color: '#EDF4FF', textDecoration: 'none', fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '17px' }}>AuditTrax</Link>
        <Link href="/dashboard" style={{ background: '#22D3EE', color: '#030B18', padding: '9px 20px', borderRadius: '8px', textDecoration: 'none', fontWeight: 700, fontSize: '13.5px' }}>Get started →</Link>
      </nav>

      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '80px 24px' }}>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ fontFamily: 'Syne, sans-serif', fontSize: '40px', fontWeight: 800, marginBottom: '16px', letterSpacing: '-0.03em' }}>
          How AuditTrax works
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ color: '#7A9BBE', fontSize: '16px', lineHeight: 1.7, marginBottom: '56px' }}>
          AuditTrax uses AI to check your documents against ISO 27001:2022 requirements. Upload your policies and evidence, get a compliance score and gap report in minutes — not months.
        </motion.p>

        {steps.map((step, i) => (
          <motion.div key={step.num} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.1 }}
            style={{ display: 'flex', gap: '20px', marginBottom: '36px', padding: '24px', background: '#060F1E', border: '1px solid rgba(34,211,238,0.07)', borderRadius: '14px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'linear-gradient(135deg, #0E7490, #22D3EE)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '16px', color: '#030B18', flexShrink: 0 }}>{step.num}</div>
            <div>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>{step.title}</h3>
              <p style={{ fontSize: '14px', color: '#7A9BBE', lineHeight: 1.65 }}>{step.desc}</p>
            </div>
          </motion.div>
        ))}

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} style={{ textAlign: 'center', marginTop: '48px' }}>
          <Link href="/dashboard" style={{ display: 'inline-block', background: '#22D3EE', color: '#030B18', padding: '14px 28px', borderRadius: '10px', textDecoration: 'none', fontWeight: 700, fontSize: '15px' }}>
            Start your free audit →
          </Link>
        </motion.div>
      </div>
    </div>
  )
}