/**
 * AuditTrax — Dashboard.jsx
 * ─────────────────────────────────────────────────────
 * Dependencies:  npm install framer-motion
 * Drop this next to LandingPage.jsx and import Dashboard.css
 */
'use client'
import React, { useState, useRef, useCallback, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { CircleUserRound } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './dashboard.css'
import { getSessionUser } from '@/lib/session-state'

/* ═══════════════════════════════════════════════════════
   MOCK ANALYSIS ENGINE
   Deterministic, hash-based — same file = same results
═══════════════════════════════════════════════════════ */

function hashStr(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

function seededRand(seed, index) {
  const x = Math.sin(seed + index) * 43758.5453123
  return x - Math.floor(x)
}

function detectFileType(file) {
  const ext = file.name.split('.').pop()?.toLowerCase()
  const map = {
    pdf:  'Policy Document',   docx: 'Procedure Document',
    doc:  'Procedure Document', xlsx: 'Risk Register',
    xls:  'Risk Register',     pptx: 'Training Material',
    ppt:  'Training Material', txt:  'Text Record',
    png:  'Screenshot / Evidence', jpg: 'Screenshot / Evidence',
    jpeg: 'Screenshot / Evidence', csv: 'Data Export',
    json: 'Configuration File', xml: 'Configuration File',
    zip:  'Archive / Bundle',  rar:  'Archive / Bundle',
  }
  return map[ext] || 'General Document'
}

const ISO_GAPS = [
  { id: 'A.5.1',  domain: 'A.5', label: 'Information security policies not formalised',        sev: 'critical' },
  { id: 'A.5.23', domain: 'A.5', label: 'Cloud service security policy missing',                sev: 'critical' },
  { id: 'A.5.10', domain: 'A.5', label: 'Acceptable use policy incomplete',                     sev: 'high'     },
  { id: 'A.5.15', domain: 'A.5', label: 'Access control policy not reviewed this year',         sev: 'medium'   },
  { id: 'A.6.1',  domain: 'A.6', label: 'Security roles and responsibilities undefined',        sev: 'high'     },
  { id: 'A.6.3',  domain: 'A.6', label: 'Security awareness training undocumented',             sev: 'medium'   },
  { id: 'A.6.8',  domain: 'A.6', label: 'Incident reporting procedure outdated',                sev: 'high'     },
  { id: 'A.7.1',  domain: 'A.7', label: 'Physical perimeter controls not evidenced',            sev: 'medium'   },
  { id: 'A.7.4',  domain: 'A.7', label: 'Physical security monitoring logs missing',            sev: 'low'      },
  { id: 'A.8.2',  domain: 'A.8', label: 'Privileged access rights not reviewed',                sev: 'critical' },
  { id: 'A.8.7',  domain: 'A.8', label: 'Malware protection policy absent',                     sev: 'high'     },
  { id: 'A.8.12', domain: 'A.8', label: 'Data leakage prevention controls incomplete',          sev: 'high'     },
  { id: 'A.8.16', domain: 'A.8', label: 'Monitoring activities not formally documented',        sev: 'medium'   },
  { id: 'A.8.24', domain: 'A.8', label: 'Cryptography policy not aligned to 2022 standard',    sev: 'medium'   },
  { id: 'A.8.28', domain: 'A.8', label: 'Secure coding guidelines not in place',               sev: 'low'      },
]

const RECOMMENDATIONS = [
  'Formalise an information security policy approved by senior management and reviewed annually.',
  'Implement a cloud service risk assessment process aligned to A.5.23 of the 2022 standard.',
  'Establish a privileged access review cadence — minimum quarterly for admin accounts.',
  'Document security awareness training completion records per employee.',
  'Create an incident response playbook covering detection, containment, and post-incident review.',
  'Conduct a cryptographic algorithm audit and align to current NIST recommendations.',
  'Implement DLP tooling or document manual controls compensating for A.8.12.',
  'Define acceptable use policy scope to include cloud storage and personal devices.',
  'Schedule a physical security walkthrough and produce photographic evidence for A.7.',
  'Establish a vulnerability management SLA — critical: 24h, high: 7 days, medium: 30 days.',
]

function generateAnalysis(file) {
  const seed = hashStr(file.name + file.size)
  const r = (i, min, max) => Math.floor(min + seededRand(seed, i) * (max - min))

  const score = r(0, 42, 92)
  const controls = {
    'A.5 Organisational': r(1, 44, 96),
    'A.6 People':          r(2, 38, 92),
    'A.7 Physical':        r(3, 55, 98),
    'A.8 Technological':   r(4, 40, 90),
  }
  const avgCtrl = Math.round(Object.values(controls).reduce((a,b)=>a+b,0)/4)

  // Pick 3–6 random gaps deterministically
  const gapCount = r(5, 3, 7)
  const shuffled = [...ISO_GAPS].sort((a,b) => seededRand(seed+1, a.id.length) - seededRand(seed+1, b.id.length))
  const gaps = shuffled.slice(0, gapCount)

  const recs = [...RECOMMENDATIONS]
    .sort((a,b) => seededRand(seed+2, a.length) - seededRand(seed+2, b.length))
    .slice(0, r(6, 3, 6))

  return {
    score,
    grade:    score >= 85 ? 'A' : score >= 70 ? 'B' : score >= 55 ? 'C' : 'D',
    status:   score >= 70 ? 'Compliant' : score >= 50 ? 'Partially Compliant' : 'Non-Compliant',
    controls,
    controlsMapped: r(7, 38, 90),
    evidenceItems:  r(8, 4,  42),
    gaps,
    risks: {
      critical: Math.max(0, gaps.filter(g=>g.sev==='critical').length),
      high:     Math.max(0, gaps.filter(g=>g.sev==='high').length),
      medium:   Math.max(0, gaps.filter(g=>g.sev==='medium').length) + r(9, 0, 3),
      low:      Math.max(0, gaps.filter(g=>g.sev==='low').length) + r(10, 0, 5),
    },
    recommendations: recs,
    fileType: detectFileType(file),
    analysedAt: new Date().toLocaleString('en-AU', { dateStyle:'medium', timeStyle:'short' }),
  }
}

const ANALYSIS_STEPS = [
  'Reading document structure…',
  'Extracting policy statements…',
  'Mapping to ISO 27001:2022 controls…',
  'Identifying compliance gaps…',
  'Calculating risk score…',
  'Generating compliance report…',
]

/* ═══════════════════════════════════════════════════════
   SIDEBAR
═══════════════════════════════════════════════════════ */
function Sidebar({ files, activeId, setActiveId, onUploadTrigger }) {
  const navItems = [
    { icon: '⬡', label: 'Overview', id: 'overview' },
    { icon: '⬡', label: 'My Files',  id: 'files'    },
    { icon: '⬡', label: 'Reports',   id: 'reports'  },
    { icon: '⬡', label: 'Settings',  id: 'settings' },
  ]
  const [activeNav, setActiveNav] = useState('overview')

  const sevColor = { critical:'#F87171', high:'#FBBF24', medium:'#A78BFA', done:'#4ADE80' }

  return (
    <aside className="sidebar">
      {/* Logo */}
      <Link href="/" className="sidebar-logo">
        <div className="logo-mark">
          <svg width="14" height="16" viewBox="0 0 80 88" fill="none">
            <path d="M40 5 L68 16 L68 43 C68 61 55 74 40 81 C25 74 12 61 12 43 L12 16 Z"
              stroke="#22D3EE" strokeWidth="5" strokeLinejoin="round" fill="rgba(34,211,238,0.12)"/>
            <path d="M29 43 L37 51 L52 33" stroke="#22D3EE" strokeWidth="6"
              strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          </svg>
        </div>
        AuditTrax
      </Link>

      {/* Nav */}
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <button
            key={item.id}
            className={`sidebar-nav-item${activeNav === item.id ? ' active' : ''}`}
            onClick={() => setActiveNav(item.id)}
          >
            <span className="nav-icon">
              {item.id === 'overview' ? <IconGrid/> :
               item.id === 'files'    ? <IconFiles/> :
               item.id === 'reports'  ? <IconReport/> : <IconSettings/>}
            </span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* Upload trigger */}
      <button className="sidebar-upload-btn" onClick={onUploadTrigger}>
        <span>+</span> Upload File
      </button>

      {/* File list */}
      {files.length > 0 && (
        <div className="sidebar-files">
          <div className="sidebar-files-label">Uploaded files</div>
          {files.map(f => (
            <motion.button
              key={f.id}
              className={`sidebar-file-item${activeId === f.id ? ' active' : ''}`}
              onClick={() => setActiveId(f.id)}
              initial={{ opacity:0, x:-12 }}
              animate={{ opacity:1, x:0 }}
              transition={{ duration:0.3 }}
            >
              <span className="file-item-icon">{fileIcon(f.file)}</span>
              <div className="file-item-meta">
                <span className="file-item-name">{f.file.name}</span>
                <span className="file-item-size">{fmtSize(f.file.size)}</span>
              </div>
              <span
                className="file-item-status"
                style={{ background: f.status === 'done'
                  ? 'rgba(74,222,128,0.15)' : 'rgba(251,191,36,0.15)',
                  color: f.status === 'done' ? '#4ADE80' : '#FBBF24' }}
              >
                {f.status === 'done' ? '✓' : '…'}
              </span>
            </motion.button>
          ))}
        </div>
      )}

      {/* Bottom status */}
      <div className="sidebar-bottom">
        <span className="status-dot"/>
        <span className="status-text">ISO 27001:2022 Engine Active</span>
      </div>
    </aside>
  )
}

/* ═══════════════════════════════════════════════════════
   TOP BAR
═══════════════════════════════════════════════════════ */
function TopBar({ fileCount, userImage, userName }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <span className="topbar-title">Compliance Dashboard</span>
        {fileCount > 0 && (
          <span className="topbar-badge">{fileCount} file{fileCount !== 1 ? 's' : ''} analysed</span>
        )}
      </div>
      <div className="topbar-right">
        <div className="topbar-search">
          <IconSearch/>
          <input type="text" placeholder="Search controls, gaps…" />
        </div>
        <button className="topbar-icon-btn" title="Notifications"><IconBell/></button>
        <div className="topbar-avatar">
          {userImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={userImage} alt={userName} style={{ height: '100%', width: '100%', objectFit: 'cover', borderRadius: 'inherit' }} />
          ) : (
            <CircleUserRound size={18} aria-hidden="true" />
          )}
        </div>
      </div>
    </header>
  )
}

/* ═══════════════════════════════════════════════════════
   UPLOAD ZONE  (empty state)
═══════════════════════════════════════════════════════ */
function UploadZone({ onFiles, dragging, setDragging }) {
  const inputRef = useRef(null)

  const handleDrop = useCallback(e => {
    e.preventDefault()
    setDragging(false)
    const files = Array.from(e.dataTransfer.files)
    if (files.length) onFiles(files)
  }, [onFiles, setDragging])

  const handleChange = e => {
    const files = Array.from(e.target.files)
    if (files.length) onFiles(files)
    e.target.value = ''
  }

  return (
    <div className="upload-outer">
      {/* Teaser stat cards */}
      <div className="upload-stats-teaser">
        {[
          { num: '93',  label: 'Controls checked' },
          { num: '4',   label: 'Control domains'  },
          { num: '< 15s', label: 'Avg. analysis time' },
        ].map((s,i) => (
          <motion.div key={i} className="teaser-card"
            initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }}
            transition={{ duration:0.45, delay: 0.1 * i }}
          >
            <div className="teaser-num">{s.num}</div>
            <div className="teaser-label">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <motion.div
        className={`upload-zone${dragging ? ' dragging' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        initial={{ opacity:0, scale:0.97 }}
        animate={{ opacity:1, scale:1 }}
        transition={{ duration:0.5, ease:[0.22,1,0.36,1] }}
        whileHover={{ scale:1.005 }}
      >
        <input ref={inputRef} type="file" multiple hidden onChange={handleChange} />

        {/* Animated corner accents */}
        <span className="corner corner--tl"/><span className="corner corner--tr"/>
        <span className="corner corner--bl"/><span className="corner corner--br"/>

        <motion.div
          className="upload-icon-wrap"
          animate={{ y: dragging ? -8 : 0, scale: dragging ? 1.08 : 1 }}
          transition={{ type:'spring', stiffness:300, damping:20 }}
        >
          <IconUpload/>
        </motion.div>

        <h2 className="upload-title">
          {dragging ? 'Drop to analyse' : 'Upload any file for ISO 27001 analysis'}
        </h2>
        <p className="upload-sub">
          Drag &amp; drop or click — any file type, any size accepted.<br/>
          Policies · Procedures · Risk registers · Evidence packs · Anything.
        </p>

        <div className="upload-types">
          {['PDF','DOCX','XLSX','PPTX','CSV','JSON','ZIP','PNG','Any'].map(t => (
            <span key={t} className={`type-pill${t==='Any' ? ' any' : ''}`}>{t}</span>
          ))}
        </div>

        <div className="upload-cta">Click to browse or drag files here</div>
      </motion.div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   ANALYSIS ANIMATION
═══════════════════════════════════════════════════════ */
function AnalysisScreen({ file }) {
  const [step, setStep] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const stepDuration = 420
    let current = 0
    const interval = setInterval(() => {
      current++
      setStep(s => Math.min(s+1, ANALYSIS_STEPS.length-1))
      setProgress(Math.min(100, Math.round((current / ANALYSIS_STEPS.length) * 100)))
      if (current >= ANALYSIS_STEPS.length) clearInterval(interval)
    }, stepDuration)
    return () => clearInterval(interval)
  }, [])

  return (
    <motion.div className="analysis-screen"
      initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
      transition={{ duration:0.4 }}
    >
      {/* Scan lines */}
      <div className="analysis-grid"/>
      <motion.div className="analysis-scan"
        animate={{ top: ['-4%', '104%'] }}
        transition={{ duration:2.2, ease:'linear', repeat:Infinity, repeatDelay:0.3 }}
      />

      <div className="analysis-inner">
        {/* Animated shield */}
        <div className="analysis-shield">
          <motion.svg viewBox="0 0 80 88" fill="none" className="as-svg"
            animate={{ filter: ['drop-shadow(0 0 12px #22D3EE44)', 'drop-shadow(0 0 28px #22D3EEaa)', 'drop-shadow(0 0 12px #22D3EE44)'] }}
            transition={{ duration:1.8, repeat:Infinity }}
          >
            <path d="M40 5 L68 16 L68 43 C68 61 55 74 40 81 C25 74 12 61 12 43 L12 16 Z"
              stroke="#22D3EE" strokeWidth="1.8" strokeLinejoin="round" fill="rgba(34,211,238,0.06)"/>
            <motion.path d="M40 5 L68 16 L68 43 C68 61 55 74 40 81 C25 74 12 61 12 43 L12 16 Z"
              stroke="#22D3EE" strokeWidth="1.8" strokeLinejoin="round" fill="none"
              animate={{ pathLength:[0,1,0] }} transition={{ duration:2.4, repeat:Infinity, ease:'easeInOut' }}
            />
            <path d="M29 43 L37 51 L52 33" stroke="#22D3EE" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          </motion.svg>
          {[0,1,2].map(i => (
            <motion.div key={i} className="as-ring"
              animate={{ scale:[1,1.5+i*0.2], opacity:[0.4,0] }}
              transition={{ duration:1.8+i*0.3, repeat:Infinity, delay:i*0.5 }}
            />
          ))}
        </div>

        <div className="analysis-file-name">{file.name}</div>
        <div className="analysis-file-meta">{fmtSize(file.size)} · {detectFileType(file)}</div>

        {/* Step */}
        <AnimatePresence mode="wait">
          <motion.div key={step} className="analysis-step"
            initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }}
            transition={{ duration:0.28 }}
          >
            {ANALYSIS_STEPS[step]}
          </motion.div>
        </AnimatePresence>

        {/* Progress bar */}
        <div className="analysis-bar-track">
          <motion.div className="analysis-bar-fill"
            animate={{ width: `${progress}%` }}
            transition={{ duration:0.4, ease:'easeOut' }}
          />
        </div>
        <div className="analysis-pct">{progress}%</div>

        {/* Steps checklist */}
        <div className="analysis-steps-list">
          {ANALYSIS_STEPS.map((s,i) => (
            <div key={i} className={`analysis-step-row${i <= step ? ' done' : ''}`}>
              <span className="ast-check">{i < step ? '✓' : i === step ? '›' : '·'}</span>
              <span>{s}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

/* ═══════════════════════════════════════════════════════
   DASHBOARD CARDS
═══════════════════════════════════════════════════════ */

/** Circular score gauge */
function ScoreCard({ analysis }) {
  const r = 54
  const circ = 2 * Math.PI * r
  const offset = circ - (analysis.score / 100) * circ
  const scoreColor = analysis.score >= 70 ? '#4ADE80' : analysis.score >= 50 ? '#FBBF24' : '#F87171'

  return (
    <motion.div className="card card--score"
      initial={{ opacity:0, scale:0.94 }} animate={{ opacity:1, scale:1 }}
      transition={{ duration:0.55, ease:[0.22,1,0.36,1] }}
    >
      <div className="card-label">Compliance Score</div>
      <div className="score-gauge-wrap">
        <svg viewBox="0 0 124 124" className="score-svg">
          {/* Track */}
          <circle cx="62" cy="62" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10"/>
          {/* Fill */}
          <motion.circle
            cx="62" cy="62" r={r} fill="none"
            stroke={scoreColor} strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration:1.4, ease:[0.22,1,0.36,1], delay:0.3 }}
            transform="rotate(-90 62 62)"
            style={{ filter: `drop-shadow(0 0 10px ${scoreColor}66)` }}
          />
        </svg>
        <div className="score-center">
          <motion.span className="score-num" style={{ color: scoreColor }}
            initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.5 }}
          >
            {analysis.score}
          </motion.span>
          <span className="score-max">/100</span>
          <span className="score-grade" style={{ color: scoreColor }}>{analysis.grade}</span>
        </div>
      </div>
      <div className="score-status" style={{ color: scoreColor, background: `${scoreColor}14`, border: `1px solid ${scoreColor}33` }}>
        {analysis.status}
      </div>
      <div className="score-meta-row">
        <div className="score-meta-item">
          <span className="smi-num">{analysis.controlsMapped}</span>
          <span className="smi-label">Controls mapped</span>
        </div>
        <div className="score-meta-divider"/>
        <div className="score-meta-item">
          <span className="smi-num">{analysis.evidenceItems}</span>
          <span className="smi-label">Evidence items</span>
        </div>
      </div>
    </motion.div>
  )
}

/** Control domain coverage bars */
function ControlsCard({ analysis }) {
  const colorOf = v => v >= 75 ? '#4ADE80' : v >= 55 ? '#FBBF24' : '#F87171'
  return (
    <motion.div className="card card--controls"
      initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }}
      transition={{ duration:0.55, ease:[0.22,1,0.36,1], delay:0.1 }}
    >
      <div className="card-label">Control Domain Coverage</div>
      <div className="ctrl-list">
        {Object.entries(analysis.controls).map(([domain, pct], i) => (
          <div key={domain} className="ctrl-item">
            <div className="ctrl-top">
              <span className="ctrl-domain">{domain}</span>
              <span className="ctrl-pct" style={{ color: colorOf(pct) }}>{pct}%</span>
            </div>
            <div className="ctrl-track">
              <motion.div className="ctrl-fill"
                style={{ background: `linear-gradient(90deg, ${colorOf(pct)}66, ${colorOf(pct)})` }}
                initial={{ width:0 }}
                animate={{ width:`${pct}%` }}
                transition={{ duration:1.1, ease:[0.22,1,0.36,1], delay:0.4 + i*0.1 }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="controls-footer">
        <span>93 controls across 4 Annex A domains</span>
      </div>
    </motion.div>
  )
}

/** Gaps detected list */
function GapsCard({ analysis }) {
  const sevColor = { critical:'#F87171', high:'#FBBF24', medium:'#A78BFA', low:'#94A3B8' }
  const sevBg    = { critical:'rgba(248,113,113,0.1)', high:'rgba(251,191,36,0.1)', medium:'rgba(167,139,250,0.1)', low:'rgba(148,163,184,0.1)' }

  return (
    <motion.div className="card card--gaps"
      initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }}
      transition={{ duration:0.55, ease:[0.22,1,0.36,1], delay:0.2 }}
    >
      <div className="card-header-row">
        <div className="card-label">Gaps Detected</div>
        <span className="gaps-count">{analysis.gaps.length} found</span>
      </div>
      <div className="gaps-list">
        {analysis.gaps.map((gap, i) => (
          <motion.div key={gap.id} className="gap-item"
            initial={{ opacity:0, x:12 }} animate={{ opacity:1, x:0 }}
            transition={{ duration:0.35, delay: 0.5 + i*0.07 }}
          >
            <span className="gap-dot" style={{ background: sevColor[gap.sev], boxShadow:`0 0 6px ${sevColor[gap.sev]}88` }}/>
            <div className="gap-text-wrap">
              <span className="gap-id">{gap.id}</span>
              <span className="gap-label">{gap.label}</span>
            </div>
            <span className="gap-sev-pill"
              style={{ color: sevColor[gap.sev], background: sevBg[gap.sev], border:`1px solid ${sevColor[gap.sev]}33` }}
            >
              {gap.sev}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

/** Risk breakdown */
function RiskCard({ analysis }) {
  const { risks } = analysis
  const total = Object.values(risks).reduce((a,b)=>a+b,0) || 1
  const bars = [
    { key:'critical', label:'Critical', color:'#F87171' },
    { key:'high',     label:'High',     color:'#FBBF24' },
    { key:'medium',   label:'Medium',   color:'#A78BFA' },
    { key:'low',      label:'Low',      color:'#4ADE80' },
  ]

  return (
    <motion.div className="card card--risk"
      initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }}
      transition={{ duration:0.55, ease:[0.22,1,0.36,1], delay:0.15 }}
    >
      <div className="card-label">Risk Breakdown</div>
      <div className="risk-total">{total} <span>total risks</span></div>

      <div className="risk-stack">
        {bars.map((b, i) => (
          <div key={b.key} className="risk-bar-row">
            <div className="risk-bar-meta">
              <span className="risk-dot" style={{ background: b.color }}/>
              <span className="risk-bar-label">{b.label}</span>
              <span className="risk-bar-num" style={{ color: b.color }}>{risks[b.key]}</span>
            </div>
            <div className="risk-track">
              <motion.div className="risk-fill"
                style={{ background: b.color, opacity:0.8 }}
                initial={{ width:0 }}
                animate={{ width:`${(risks[b.key]/total)*100}%` }}
                transition={{ duration:1.0, ease:[0.22,1,0.36,1], delay:0.5 + i*0.08 }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="risk-hint">
        Addressing critical and high severity gaps first will have the highest impact on your compliance score.
      </div>
    </motion.div>
  )
}

/** File info card */
function FileInfoCard({ fileObj }) {
  const { file, analysis } = fileObj
  return (
    <motion.div className="card card--fileinfo"
      initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }}
      transition={{ duration:0.55, ease:[0.22,1,0.36,1], delay:0.05 }}
    >
      <div className="card-label">Document Details</div>
      <div className="fileinfo-icon">{fileIcon(file)}</div>
      <div className="fileinfo-name">{file.name}</div>
      <div className="fileinfo-rows">
        {[
          { label:'Type',        val: analysis.fileType },
          { label:'Size',        val: fmtSize(file.size) },
          { label:'Analysed at', val: analysis.analysedAt },
          { label:'Standard',    val: 'ISO/IEC 27001:2022' },
        ].map(row => (
          <div key={row.label} className="fileinfo-row">
            <span className="fi-label">{row.label}</span>
            <span className="fi-val">{row.val}</span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

/** Recommendations card */
function RecsCard({ analysis }) {
  return (
    <motion.div className="card card--recs"
      initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }}
      transition={{ duration:0.55, ease:[0.22,1,0.36,1], delay:0.25 }}
    >
      <div className="card-header-row">
        <div className="card-label">Recommendations</div>
        <span className="gaps-count">{analysis.recommendations.length} actions</span>
      </div>
      <ol className="recs-list">
        {analysis.recommendations.map((rec, i) => (
          <motion.li key={i} className="rec-item"
            initial={{ opacity:0, x:10 }} animate={{ opacity:1, x:0 }}
            transition={{ duration:0.35, delay:0.55 + i*0.07 }}
          >
            <span className="rec-num">{String(i+1).padStart(2,'0')}</span>
            <span>{rec}</span>
          </motion.li>
        ))}
      </ol>
    </motion.div>
  )
}

/** Full results grid */
function ResultsGrid({ fileObj }) {
  return (
    <div className="results-grid">
      <FileInfoCard fileObj={fileObj}/>
      <ScoreCard    analysis={fileObj.analysis}/>
      <ControlsCard analysis={fileObj.analysis}/>
      <RiskCard     analysis={fileObj.analysis}/>
      <GapsCard     analysis={fileObj.analysis}/>
      <RecsCard     analysis={fileObj.analysis}/>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   MAIN DASHBOARD
═══════════════════════════════════════════════════════ */
function Dashboard() {
  const { data: session } = useSession()
  const storedUser = getSessionUser()
  const profileName = session?.user?.name || storedUser?.name || 'Auditrax User'
  const profileEmail = session?.user?.email || storedUser?.email || ''
  const profileImage = session?.user?.image || storedUser?.avatarUrl || ''
  const [files, setFiles] = useState([])    // [{id, file, status:'uploading'|'analyzing'|'done', analysis:null}]
  const [activeId, setActiveId] = useState(null)
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef(null)

  // Process incoming files
  const handleFiles = useCallback((rawFiles) => {
    rawFiles.forEach((file) => {
      const id = `${Date.now()}-${Math.random()}`
      const entry = { id, file, status: 'uploading', analysis: null }

      setFiles(prev => [...prev, entry])

      // Fake upload delay → then analyze
      setTimeout(() => {
        setFiles(prev => prev.map(f => f.id === id ? { ...f, status:'analyzing' } : f))
        setTimeout(() => {
          const analysis = generateAnalysis(file)
          setFiles(prev => prev.map(f => f.id === id ? { ...f, status:'done', analysis } : f))
          setActiveId(id)
        }, ANALYSIS_STEPS.length * 420 + 200)
      }, 800)
    })
  }, [])

  const activeFile = files.find(f => f.id === activeId)
  const doneCount  = files.filter(f => f.status === 'done').length

  // Global drag-over detection
  useEffect(() => {
    const onDragOver = e => { e.preventDefault(); setDragging(true) }
    const onDragLeave = () => setDragging(false)
    window.addEventListener('dragover', onDragOver)
    window.addEventListener('dragleave', onDragLeave)
    window.addEventListener('drop', e => { e.preventDefault(); setDragging(false) })
    return () => {
      window.removeEventListener('dragover', onDragOver)
      window.removeEventListener('dragleave', onDragLeave)
    }
  }, [])

  return (
    <div className="dash">
      <Sidebar
        files={files}
        activeId={activeId}
        setActiveId={setActiveId}
        onUploadTrigger={() => fileInputRef.current?.click()}
      />

      <div className="dash-main">
        <TopBar fileCount={doneCount} userImage={profileImage} userName={profileName}/>

        <div className="dash-content">
          <AnimatePresence mode="wait">
            {/* Empty state */}
            {files.length === 0 && (
              <motion.div key="empty" className="dash-panel"
                initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              >
                <UploadZone onFiles={handleFiles} dragging={dragging} setDragging={setDragging}/>
              </motion.div>
            )}

            {/* Active file: uploading */}
            {activeFile?.status === 'uploading' && (
              <motion.div key="uploading" className="dash-panel dash-panel--center"
                initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              >
                <div className="upload-progress-wrap">
                  <div className="upload-progress-icon">{fileIcon(activeFile.file)}</div>
                  <div className="upload-progress-name">{activeFile.file.name}</div>
                  <div className="upload-progress-sub">Uploading {fmtSize(activeFile.file.size)}…</div>
                  <motion.div className="upload-progress-track">
                    <motion.div className="upload-progress-fill"
                      animate={{ width:['0%','100%'] }}
                      transition={{ duration:0.75, ease:'easeInOut' }}
                    />
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* Active file: analyzing */}
            {activeFile?.status === 'analyzing' && (
              <motion.div key="analyzing" className="dash-panel"
                initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              >
                <AnalysisScreen file={activeFile.file}/>
              </motion.div>
            )}

            {/* Active file: results */}
            {activeFile?.status === 'done' && (
              <motion.div key={`results-${activeFile.id}`} className="dash-panel"
                initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
                transition={{ duration:0.4 }}
              >
                {/* Results header */}
                <div className="results-header">
                  <div>
                    <h1 className="results-title">Analysis Complete</h1>
                    <p className="results-sub">
                      ISO 27001:2022 compliance report for <strong>{activeFile.file.name}</strong>
                    </p>
                  </div>
                  <button className="btn-export" onClick={() => fileInputRef.current?.click()}>
                    + Analyse another file
                  </button>
                </div>
                <ResultsGrid fileObj={activeFile}/>
              </motion.div>
            )}

            {/* Files exist but none active */}
            {files.length > 0 && !activeFile && (
              <motion.div key="pick" className="dash-panel dash-panel--center"
                initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              >
                <div className="pick-prompt">
                  <div className="pick-icon"><IconFiles/></div>
                  <p>Select a file from the sidebar to view its compliance report</p>
                  <button className="btn-ghost-sm" onClick={() => fileInputRef.current?.click()}>
                    + Upload another file
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Hidden global file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        hidden
        onChange={e => {
          const files = Array.from(e.target.files)
          if (files.length) handleFiles(files)
          e.target.value = ''
        }}
      />
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   UTILS
═══════════════════════════════════════════════════════ */
function fmtSize(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024, sizes = ['B','KB','MB','GB','TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

function fileIcon(file) {
  const ext = file.name.split('.').pop()?.toLowerCase()
  const icons = {
    pdf:'📄', docx:'📝', doc:'📝', xlsx:'📊', xls:'📊',
    pptx:'📋', ppt:'📋', csv:'📊', json:'⚙️', xml:'⚙️',
    zip:'📦', rar:'📦', png:'🖼', jpg:'🖼', jpeg:'🖼',
    txt:'📃', mp4:'🎬', mp3:'🎵',
  }
  return icons[ext] || '📁'
}

/* ═══════════════════════════════════════════════════════
   ICONS  (inline SVG — no extra dep needed)
═══════════════════════════════════════════════════════ */
const IconGrid     = () => <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><rect x="1" y="1" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.2"/><rect x="9" y="1" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.2"/><rect x="1" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.2"/><rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.2"/></svg>
const IconFiles    = () => <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M3 2h6l3 3v8a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.2"/><path d="M9 2v3h3" stroke="currentColor" strokeWidth="1.2"/></svg>
const IconReport   = () => <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><rect x="2" y="1" width="11" height="13" rx="1" stroke="currentColor" strokeWidth="1.2"/><path d="M5 5h5M5 8h5M5 11h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
const IconSettings = () => <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><circle cx="7.5" cy="7.5" r="2" stroke="currentColor" strokeWidth="1.2"/><path d="M7.5 1v2M7.5 12v2M1 7.5h2M12 7.5h2M2.9 2.9l1.4 1.4M10.7 10.7l1.4 1.4M2.9 12.1l1.4-1.4M10.7 4.3l1.4-1.4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
const IconSearch   = () => <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.2"/><path d="M9.5 9.5L13 13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
const IconBell     = () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2a4 4 0 00-4 4v3l-1 1v1h10v-1l-1-1V6a4 4 0 00-4-4z" stroke="currentColor" strokeWidth="1.2"/><path d="M6.5 13a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.2"/></svg>
const IconUpload   = () => (
  <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
    <rect x="1" y="1" width="42" height="42" rx="12" stroke="#22D3EE" strokeWidth="1.2" strokeDasharray="4 2"/>
    <path d="M22 28V16M22 16l-5 5M22 16l5 5" stroke="#22D3EE" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M13 32h18" stroke="#22D3EE" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
  </svg>
)
export default Dashboard
