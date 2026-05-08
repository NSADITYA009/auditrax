'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'

export default function ContactPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#030B18', color: '#EDF4FF', fontFamily: 'Manrope, sans-serif' }}>
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 40px', borderBottom: '1px solid rgba(34,211,238,0.07)' }}>
        <Link href="/" style={{ color: '#EDF4FF', textDecoration: 'none', fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '17px' }}>AuditTrax</Link>
        <Link href="/dashboard" style={{ background: '#22D3EE', color: '#030B18', padding: '9px 20px', borderRadius: '8px', textDecoration: 'none', fontWeight: 700, fontSize: '13.5px' }}>Get started →</Link>
      </nav>

      <div style={{ maxWidth: '520px', margin: '0 auto', padding: '80px 24px' }}>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ fontFamily: 'Syne, sans-serif', fontSize: '36px', fontWeight: 800, marginBottom: '12px', letterSpacing: '-0.03em' }}>
          Contact us
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ color: '#7A9BBE', fontSize: '15px', lineHeight: 1.7, marginBottom: '40px' }}>
          Questions about AuditTrax? Want a demo? Reach out and we will get back to you within 24 hours.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          style={{ background: '#060F1E', border: '1px solid rgba(34,211,238,0.07)', borderRadius: '14px', padding: '28px' }}>
          <p style={{ color: '#7A9BBE', fontSize: '14px', textAlign: 'center' }}>
            Email us at <a href="mailto:hello@auditrax.io" style={{ color: '#22D3EE', textDecoration: 'none' }}>hello@auditrax.io</a>
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} style={{ textAlign: 'center', marginTop: '40px' }}>
          <Link href="/" style={{ color: '#22D3EE', textDecoration: 'underline', fontSize: '14px' }}>← Back to home</Link>
        </motion.div>
      </div>
    </div>
  )
}