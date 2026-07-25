import { useState } from 'react'
import {
  Briefcase, Search, CheckCircle2, Globe, Clock, ShieldCheck,
  ChevronRight, Filter, Sparkles, Building2, MapPin, DollarSign, X, RefreshCw
} from 'lucide-react'

const TURING_ROLES = [
  {
    id: 'turing-1',
    title: 'Lead GenAI & LLM Systems Engineer',
    company: 'TalentForge Enterprise Core',
    location: 'Bangalore, India (Hybrid)',
    rate: '₹32,00,000 / yr (₹32 LPA)',
    match: '96.4% AI Match',
    skills: ['Python', 'PyTorch', 'FastAPI', 'Ray', 'Triton'],
    desc: 'Architect high-throughput LLM serving infrastructure, vLLM acceleration, and synthetic dataset schematics.'
  },
  {
    id: 'turing-2',
    title: 'Senior Full Stack Engineer (React + Node.js)',
    company: 'FinTech AI Labs',
    location: 'Mumbai, India (Remote)',
    rate: '₹28,00,000 / yr (₹28 LPA)',
    match: '94.2% AI Match',
    skills: ['React 19', 'Node.js', 'TailwindCSS', 'TypeScript', 'PostgreSQL'],
    desc: 'Build high-performance web applications with glassmorphic design, real-time WebSocket telemetry, and REST microservices.'
  },
  {
    id: 'turing-3',
    title: 'Backend Engineer (Python / FastAPI / Kafka)',
    company: 'CloudScale Infrastructure',
    location: 'Pune, India (Hybrid)',
    rate: '₹22,00,000 / yr (₹22 LPA)',
    match: '92.8% AI Match',
    skills: ['Python', 'FastAPI', 'Apache Kafka', 'Redis', 'Docker'],
    desc: 'Develop asynchronous event-driven microservices, Kafka stream producers, and distributed Redis caches.'
  },
  {
    id: 'turing-4',
    title: 'DevOps & Kubernetes Cloud Specialist',
    company: 'TalentForge Global Compute',
    location: 'Hyderabad, India (Remote)',
    rate: '₹26,00,000 / yr (₹26 LPA)',
    match: '90.5% AI Match',
    skills: ['Kubernetes', 'Terraform', 'AWS', 'Docker', 'Prometheus'],
    desc: 'Manage auto-scaling EKS Kubernetes clusters, Terraform IaC infrastructure manifests, and CI/CD pipelines.'
  }
]

export default function TuringJobCloud({ darkMode, onEnter }) {
  const [selectedRole, setSelectedRole] = useState(TURING_ROLES[0])
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [applied, setApplied] = useState(false)

  const G = darkMode

  const handleApplySubmit = (e) => {
    e.preventDefault()
    setSubmitting(true)
    setTimeout(() => {
      setSubmitting(false)
      setApplied(true)
    }, 1200)
  }

  return (
    <div className="view-enter space-y-6">

      {/* Header */}
      <div className={`p-6 rounded-2xl border transition-all ${
        G ? 'bg-[#0f172a] text-white border-white/10 shadow-xl' : 'bg-white text-slate-900 border-slate-200 shadow-md'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 px-3 py-1 text-xs font-bold text-indigo-400">
              <Globe className="h-3.5 w-3.5" /> TalentForge Developer Cloud
            </span>
            <h1 className="text-2xl font-black mt-2">Vetted Developer Cloud Jobs in India</h1>
            <p className={`text-xs mt-1 ${G ? 'text-slate-300' : 'text-slate-600 font-medium'}`}>
              Autonomous AI developer matching connecting top engineers with top enterprise software teams in India.
            </p>
          </div>

          <button
            onClick={() => onEnter && onEnter('tracker')}
            className="btn-indigo px-5 py-3 text-xs font-extrabold flex items-center gap-2 shrink-0 shadow-lg"
          >
            Track My Applications ↗
          </button>
        </div>
      </div>

      {/* Role Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {TURING_ROLES.map(role => (
          <div
            key={role.id}
            className={`p-6 rounded-2xl border transition-all ${
              G ? 'bg-[#0f172a] border-white/10 text-white hover:border-indigo-500/40' : 'bg-white border-slate-200 text-slate-900 shadow-md'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-400">
                  {role.match}
                </span>
                <h3 className="text-lg font-black mt-2">{role.title}</h3>
                <div className="flex items-center gap-3 text-xs text-slate-400 font-medium mt-1">
                  <span>🏢 {role.company}</span>
                  <span>📍 {role.location}</span>
                </div>
              </div>

              <div className="text-right">
                <div className="text-base font-black text-emerald-400">{role.rate}</div>
                <div className="text-[10px] text-slate-400 font-bold uppercase">Annual Package</div>
              </div>
            </div>

            <p className={`text-xs mt-3 ${G ? 'text-slate-300' : 'text-slate-600 font-medium'}`}>{role.desc}</p>

            <div className="flex flex-wrap gap-2 mt-4">
              {role.skills.map(s => (
                <span key={s} className="rounded-lg bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 text-[11px] font-extrabold text-indigo-400">
                  {s}
                </span>
              ))}
            </div>

            <div className="mt-5 pt-3 border-t border-slate-300/20 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-semibold">Stage 1–4 Vetting Complete</span>
              <button
                onClick={() => {
                  setSelectedRole(role)
                  setShowApplyModal(true)
                  setApplied(false)
                }}
                className="btn-indigo px-4 py-2 text-xs font-extrabold"
              >
                Apply Now ↗
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Apply Modal */}
      {showApplyModal && selectedRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4" onClick={() => setShowApplyModal(false)}>
          <div className={`w-full max-w-lg rounded-2xl border p-6 space-y-4 ${
            G ? 'bg-[#0f172a] border-white/20 text-white' : 'bg-white border-slate-300 text-slate-900'
          }`} onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b pb-3 border-slate-300/30">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-indigo-400">TalentForge AI Developer Cloud</span>
                <h3 className="text-lg font-black">{selectedRole.title}</h3>
                <p className="text-xs text-emerald-400 font-bold">{selectedRole.rate}</p>
              </div>
              <button onClick={() => setShowApplyModal(false)}><X className="h-5 w-5" /></button>
            </div>

            {applied ? (
              <div className="py-6 text-center space-y-3 view-enter">
                <CheckCircle2 className="h-12 w-12 text-emerald-400 mx-auto" />
                <h4 className="text-lg font-black text-emerald-400">Application Submitted!</h4>
                <p className="text-xs text-slate-300">Your candidate record has been submitted to {selectedRole.company}.</p>
                <button
                  onClick={() => {
                    setShowApplyModal(false)
                    onEnter && onEnter('tracker')
                  }}
                  className="btn-indigo w-full py-3 text-xs font-extrabold"
                >
                  View Status in Application Tracker ↗
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-slate-400 block mb-1">Full Name</label>
                  <input type="text" defaultValue="Rohan Sharma" required className={`w-full p-2.5 rounded-xl border outline-none ${G ? 'bg-[#080d18] border-white/15 text-white' : 'bg-slate-50 border-slate-300'}`} />
                </div>
                <div>
                  <label className="font-bold text-slate-400 block mb-1">Email</label>
                  <input type="email" defaultValue="rohan.sharma@example.in" required className={`w-full p-2.5 rounded-xl border outline-none ${G ? 'bg-[#080d18] border-white/15 text-white' : 'bg-slate-50 border-slate-300'}`} />
                </div>
                <div>
                  <label className="font-bold text-slate-400 block mb-1">Phone</label>
                  <input type="text" defaultValue="+91 98765 43210" required className={`w-full p-2.5 rounded-xl border outline-none ${G ? 'bg-[#080d18] border-white/15 text-white' : 'bg-slate-50 border-slate-300'}`} />
                </div>
                <button type="submit" disabled={submitting} className="btn-indigo w-full py-3 text-xs font-extrabold flex items-center justify-center gap-2">
                  {submitting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                  {submitting ? 'Submitting Application...' : 'Submit Application'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  )
}
