import { useState, useMemo, useRef, useEffect } from 'react'
import { apiUrl } from '../lib/api'
import { ACTIVE_UID, useProfile } from '../context/ProfileContext'
import {
  Search, ArrowRight, CheckCircle2, X, Briefcase, FileText,
  MapPin, Clock, ChevronRight, Upload, RefreshCw, Filter
} from 'lucide-react'

const CATEGORIES = ['All', 'Software', 'ML, Data & AI', 'DevOps', 'Backend', 'Full Stack', 'Cloud']

const ROLES = [
  {
    id: 'r1', hot: true, category: 'ML, Data & AI',
    title: 'Lead GenAI & LLM Systems Engineer',
    company: 'TalentIQ Core Lab',
    desc: 'Build distributed PyTorch training pipelines, Ray cluster scaling, synthetic dataset schema generation, and FastAPI inference microservices.',
    salary: '₹32 LPA', salaryFull: '₹32,00,000 / yr',
    location: 'Bangalore', mode: 'Hybrid',
    exp: '4+ yrs · PyTorch, LLM Fine-Tuning & MLOps',
    steps: [
      { name: 'FraudGuard Identity Screen' },
      { name: 'TruGen AI Video Interview', core: true },
      { name: 'Judge0 Pytest Coding Assessment' },
      { name: 'Manager Technical Interview' },
    ],
    tags: ['PyTorch', 'FastAPI', 'MLOps', 'Ray'],
  },
  {
    id: 'r2', hot: true, category: 'Full Stack',
    title: 'Senior Full Stack Engineer (React + Node.js)',
    company: 'FinTech AI Systems India',
    desc: 'Architect high-frequency financial dashboards using Vite, React 19, TailwindCSS, WebSocket streams, and PostgreSQL database nodes.',
    salary: '₹28 LPA', salaryFull: '₹28,00,000 / yr',
    location: 'Mumbai', mode: 'Remote',
    exp: '3+ yrs · React, Node.js & System Architecture',
    steps: [
      { name: 'Identity & Resume Verification' },
      { name: 'TruGen AI Video Interview', core: true },
      { name: 'Live Code Sandbox Evaluation' },
    ],
    tags: ['React 19', 'Node.js', 'PostgreSQL', 'WebSocket'],
  },
  {
    id: 'r3', hot: false, category: 'Backend',
    title: 'Backend Engineer (Python / FastAPI / Kafka)',
    company: 'CloudScale Infrastructure',
    desc: 'Develop asynchronous event-driven microservices using Python FastAPI, Apache Kafka message brokers, and Redis distributed caching.',
    salary: '₹22 LPA', salaryFull: '₹22,00,000 / yr',
    location: 'Pune', mode: 'Hybrid',
    exp: '3+ yrs · Python, AsyncIO & Distributed Queues',
    steps: [
      { name: 'GitHub Code Velocity Review' },
      { name: 'Judge0 Pytest Sandbox Test', core: true },
      { name: 'TruGen AI Technical Intake' },
    ],
    tags: ['Python', 'FastAPI', 'Kafka', 'Redis'],
  },
  {
    id: 'r4', hot: false, category: 'DevOps',
    title: 'DevOps & Kubernetes Cloud Specialist',
    company: 'TalentIQ Global Compute',
    desc: 'Manage AWS/GCP Kubernetes clusters, Terraform IaC deployment manifests, CI/CD GitHub Actions pipelines, and Prometheus monitoring.',
    salary: '₹26 LPA', salaryFull: '₹26,00,000 / yr',
    location: 'Hyderabad', mode: 'Remote',
    exp: '4+ yrs · Kubernetes, Terraform & AWS',
    steps: [
      { name: 'Resume & LinkedIn Screening' },
      { name: 'Infrastructure Code Test', core: true },
      { name: 'System Architecture Review' },
    ],
    tags: ['Kubernetes', 'Terraform', 'AWS', 'CI/CD'],
  },
  {
    id: 'r5', hot: true, category: 'ML, Data & AI',
    title: 'Data Engineer (PySpark & Airflow)',
    company: 'Enterprise Data Network',
    desc: 'Design petabyte-scale ETL data lakehouse pipelines using Apache Spark, Airflow DAG orchestrators, and Snowflake data warehouses.',
    salary: '₹24 LPA', salaryFull: '₹24,00,000 / yr',
    location: 'Delhi NCR', mode: 'Hybrid',
    exp: '3+ yrs · PySpark & Data Pipelines',
    steps: [
      { name: 'Dataset Quality Audit' },
      { name: 'TruGen AI Technical Intake', core: true },
      { name: 'System Design Discussion' },
    ],
    tags: ['PySpark', 'Airflow', 'Snowflake', 'ETL'],
  },
  {
    id: 'r6', hot: false, category: 'Cloud',
    title: 'Cloud Solutions Architect (AWS / Azure)',
    company: 'InfraTech Solutions',
    desc: 'Design and implement multi-cloud architectures, serverless solutions, and security-first infrastructure for enterprise fintech clients.',
    salary: '₹35 LPA', salaryFull: '₹35,00,000 / yr',
    location: 'Bengaluru', mode: 'Remote',
    exp: '5+ yrs · AWS, Azure & Serverless',
    steps: [
      { name: 'Identity & Certificate Verification' },
      { name: 'TruGen AI Video Intake', core: true },
      { name: 'Cloud Architecture Design Test' },
    ],
    tags: ['AWS', 'Azure', 'Serverless', 'Terraform'],
  },
]

export default function MercorExploreView({ darkMode, onEnter }) {
  const { activeCandidate } = useProfile()
  const [roles, setRoles]       = useState([])
  const [category, setCategory] = useState('All')
  const [query, setQuery]       = useState('')
  const [active, setActive]     = useState(null)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    fetch(apiUrl('/api/jobs'))
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (Array.isArray(data?.jobs) && data.jobs.length > 0) {
          const mapped = data.jobs.map(j => ({
            id: j.id,
            title: j.title,
            company: j.company,
            salary: j.salary,
            location: j.location,
            mode: j.mode,
            category: j.category || 'Software',
            tags: j.skills || [],
            desc: '',
            steps: [],
            exp: '',
          }))
          setRoles(mapped)
          setActive(mapped[0])
        } else {
          setLoadError('No jobs are available right now.')
        }
      })
      .catch(() => setLoadError('Jobs are unavailable. Please try again later.'))
  }, [])
  const [showModal, setShowModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [applied, setApplied]   = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState('')

  // Apply form
  const [name,  setName]   = useState(activeCandidate.name || '')
  const [email, setEmail]  = useState('')
  const [phone, setPhone]  = useState('')
  const [yoe,   setYoe]    = useState('4')
  const [resumeFile, setResumeFile] = useState(null)
  const fileRef = useRef(null)

  const filtered = useMemo(() =>
    roles.map(role => {
      const skills = new Set(activeCandidate.skills.map(skill => skill.toLowerCase().trim()))
      const matched = role.tags.filter(skill => skills.has(skill.toLowerCase().trim()))
      return { ...role, matched, matchPercent: skills.size && role.tags.length ? Math.round(100 * matched.length / role.tags.length) : null }
    }).filter(r => {
      const matchCat = category === 'All' || r.category === category
      const matchQ   = !query || [r.title, r.company, r.desc].some(f => f.toLowerCase().includes(query.toLowerCase()))
      return matchCat && matchQ
    }).sort((a, b) => (b.matchPercent ?? -1) - (a.matchPercent ?? -1)), [roles, category, query, activeCandidate.skills])

  const openApply = (role) => {
    setActive(role)
    setSubmitted(false)
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setSubmitError('')
    try {
      const response = await fetch(apiUrl('/api/jobs/apply'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job_id: active.id,
          role_title: active.title,
          company: active.company,
          salary: active.salary,
          location: active.location,
          candidate_name: name,
          email,
          user_id: ACTIVE_UID,
        }),
      })
      if (!response.ok || !(await response.json()).success) throw new Error('Application could not be saved')
      setSubmitted(true)
      setApplied(p => ({ ...p, [active.id]: true }))
    } catch {
      setSubmitError('Application could not be saved. Please retry.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="view-enter space-y-5">

      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="badge-indigo"><Briefcase className="h-3 w-3" /> TalentIQ Job Board</span>
              <span className="badge-emerald">Live · {ROLES.length} open roles</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900">Explore Engineering Roles in India</h1>
            <p className="text-[13px] text-slate-500 font-medium mt-0.5">
              AI-screened roles · Verified INR salary · Fast 24h hiring pipeline
            </p>
          </div>
          <button
            onClick={() => onEnter?.('tracker')}
            className="btn-indigo px-5 py-2.5 text-[13px] font-bold flex items-center gap-2 shrink-0"
          >
            <FileText className="h-4 w-4" /> My Applications
          </button>
        </div>

        {/* Search + Filter bar */}
        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by title, company, or skill…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="input-light pl-10"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-3.5 py-2 text-[12px] font-bold whitespace-nowrap transition-all ${
                  category === cat
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Split Panel */}
      <div className="grid gap-5 lg:grid-cols-12">

        {/* Left: Role cards */}
        <div className="lg:col-span-7 space-y-3">
          {filtered.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-sm text-slate-500 font-medium">{loadError || 'No roles match your search.'}</p>
            </div>
          )}
          {filtered.map(role => {
            const isSelected = active?.id === role.id
            const isApplied  = applied[role.id]

            return (
              <div
                key={role.id}
                onClick={() => setActive(role)}
                className={`rounded-2xl border p-5 cursor-pointer transition-all ${
                  isSelected
                    ? 'border-indigo-400 bg-indigo-50 shadow-md shadow-indigo-500/10'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      {role.hot && (
                        <span className="badge-amber">🔥 High Demand</span>
                      )}
                      <span className="text-[12px] font-bold text-indigo-600">{role.company}</span>
                    </div>
                    <h3 className="text-[16px] font-extrabold text-slate-900 truncate">{role.title}</h3>
                    <p className="mt-1 text-[12px] text-slate-500 font-medium line-clamp-2">{role.desc}</p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {role.matchPercent !== null && <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">{role.matchPercent}% skills matched</span>}
                      {role.tags.map(t => (
                        <span key={t} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">{t}</span>
                      ))}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-[15px] font-black text-emerald-600">{role.salary}</div>
                    <div className="flex items-center gap-1 mt-1 text-[11px] font-semibold text-slate-500 justify-end">
                      <MapPin className="h-3 w-3" /> {role.location}
                    </div>
                    <span className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      role.mode === 'Remote' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}>
                      {role.mode}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="text-[12px] text-slate-500 font-medium">{role.exp}</span>
                  <button
                    onClick={e => { e.stopPropagation(); openApply(role) }}
                    className={`px-4 py-2 rounded-lg text-[12px] font-bold transition-all ${
                      isApplied
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'btn-indigo'
                    }`}
                  >
                    {isApplied ? '✓ Applied' : 'Apply Now →'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {/* Right: Role detail drawer */}
        {active && (
          <div className="lg:col-span-5">
            <div className="sticky top-[72px] rounded-2xl border border-slate-200 bg-white shadow-md overflow-hidden split-drawer-enter">
              {/* Role header */}
              <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 p-5 text-white">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-200">{active.category}</span>
                <h2 className="text-[17px] font-black mt-0.5 leading-tight">{active.title}</h2>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[13px] text-indigo-200 font-medium">🏢 {active.company}</span>
                  <span className="text-lg font-black text-white">{active.salary}</span>
                </div>
              </div>

              <div className="p-5 space-y-4">
                {/* Info row */}
                <div className="flex flex-wrap gap-3 text-[12px] font-semibold">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" /> {active.location}, India · {active.mode}
                  </span>
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-slate-400" /> {active.exp}
                  </span>
                </div>

                <div>
                  <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">Role Description</h4>
                  <p className="text-[13px] text-slate-700 font-medium leading-relaxed">{active.desc}</p>
                </div>

                <div>
                  <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">Hiring Pipeline</h4>
                  <div className="space-y-2">
                    {active.steps.map((step, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 text-[12px]">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span className="font-medium text-slate-700">{step.name}</span>
                        {step.core && (
                          <span className="rounded bg-indigo-100 text-indigo-600 text-[9px] px-1.5 py-0.5 font-extrabold">CORE</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {active.tags.map(t => (
                    <span key={t} className="badge-indigo">{t}</span>
                  ))}
                </div>

                <button
                  onClick={() => openApply(active)}
                  className={`btn-indigo w-full py-3 text-[13px] font-bold mt-2 flex items-center justify-center gap-2 ${
                    applied[active.id] ? '!bg-emerald-600' : ''
                  }`}
                >
                  {applied[active.id] ? '✓ Application Submitted' : 'Apply for this Role →'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── APPLICATION MODAL ── */}
      {showModal && active && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setShowModal(false)}>
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden my-8"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="bg-indigo-600 px-6 py-4 text-white flex items-start justify-between">
              <div>
                <p className="text-[11px] font-bold text-indigo-200 uppercase tracking-wider">Apply · TalentIQ</p>
                <h3 className="text-[16px] font-black mt-0.5">{active.title}</h3>
                <p className="text-[12px] text-indigo-200 mt-0.5">{active.salary} · {active.location}, India · {active.mode}</p>
              </div>
              <button onClick={() => setShowModal(false)} className="text-white/70 hover:text-white mt-0.5">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {submitted ? (
                <div className="py-8 text-center space-y-4 view-enter">
                  <div className="mx-auto h-14 w-14 rounded-full bg-emerald-100 border-2 border-emerald-400 flex items-center justify-center text-2xl">✓</div>
                  <h4 className="text-xl font-black text-slate-900">Application Submitted!</h4>
                  <p className="text-[13px] text-slate-600 font-medium max-w-xs mx-auto">
                    Your application for <strong>{active.title}</strong> is now in the TalentIQ pipeline.
                  </p>
                  <div className="flex gap-3 pt-2 max-w-xs mx-auto">
                    <button
                      onClick={() => { setShowModal(false); onEnter?.('tracker') }}
                      className="btn-indigo flex-1 py-2.5 text-[13px] font-bold"
                    >
                      Track Application →
                    </button>
                    <button onClick={() => setShowModal(false)} className="btn-slate px-4 py-2.5 text-[13px] font-bold">
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {submitError && <p role="alert" className="text-sm text-red-600">{submitError}</p>}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[12px] font-bold text-slate-600 mb-1">Full Name *</label>
                      <input required value={name} onChange={e => setName(e.target.value)} className="input-light" placeholder="Rohan Sharma" />
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-slate-600 mb-1">Email *</label>
                      <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-light" />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[12px] font-bold text-slate-600 mb-1">Phone</label>
                      <input value={phone} onChange={e => setPhone(e.target.value)} className="input-light" />
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-slate-600 mb-1">Years of Experience</label>
                      <input type="number" value={yoe} onChange={e => setYoe(e.target.value)} className="input-light" min="0" max="40" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12px] font-bold text-slate-600 mb-1">Resume (PDF / DOCX)</label>
                    <input
                      ref={fileRef}
                      type="file"
                      accept=".pdf,.docx,.doc"
                      onChange={e => setResumeFile(e.target.files?.[0] || null)}
                      className="input-light file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-[11px] file:font-bold file:bg-indigo-600 file:text-white cursor-pointer"
                    />
                    {resumeFile && (
                      <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                        ✓ {resumeFile.name} ({(resumeFile.size / 1024).toFixed(0)} KB) ready to upload
                      </p>
                    )}
                  </div>
                  <button type="submit" disabled={submitting} className="btn-indigo w-full py-3 text-[13px] font-bold flex items-center justify-center gap-2">
                    {submitting ? (
                      <><RefreshCw className="h-4 w-4 animate-spin" /> Submitting…</>
                    ) : (
                      <><CheckCircle2 className="h-4 w-4" /> Submit Application</>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
