import { useState, useEffect, useRef } from 'react'
import {
  Search, Sparkles, ArrowRight, CornerDownLeft, X,
  UserCheck, CheckCircle2, BarChart3, Shield, Video,
  Trophy, Bot, Briefcase, FileText, Brain, Presentation
} from 'lucide-react'
import { apiUrl } from '../lib/api'

const COMMAND_ITEMS = [
  { id: 'profile', label: 'AI Profile Builder', sub: 'Multi-source identity resolution', role: 'applicant', icon: UserCheck },
  { id: 'skills', label: 'Skill Verification Arena', sub: 'MCQs, GitHub originality & Python sandbox', role: 'applicant', icon: CheckCircle2 },
  { id: 'career', label: 'AI Career Guidance', sub: 'Skill-gap analysis & roadmap', role: 'applicant', icon: BarChart3 },
  { id: 'mercor', label: 'Job Marketplace', sub: 'Browse & apply to open roles', role: 'applicant', icon: Briefcase },
  { id: 'tracker', label: 'Application Tracker', sub: 'Live application timelines & hashes', role: 'applicant', icon: FileText },
  { id: 'recruiter', label: 'Recruiter Studio', sub: 'Candidate search & Kanban pipeline', role: 'recruiter', icon: Brain },
  { id: 'trugen', label: 'TruGen AI Video Interview', sub: 'WebRTC camera, FaceMesh & LLM scorer', role: 'recruiter', icon: Video },
  { id: 'fraud', label: 'FraudGuard Git-Forensics', sub: 'Commit velocity, GPG & Merkle verification', role: 'recruiter', icon: Shield },
  { id: 'hackathon', label: 'Hackathon Pipeline', sub: 'Leaderboard, PR charts & offer generator', role: 'recruiter', icon: Trophy },
  { id: 'pitch', label: 'AI PPT Pitch Analyzer', sub: 'Deck scorecard & drift detection', role: 'recruiter', icon: Presentation },
  { id: 'swarm', label: 'Multi-Agent AI Swarm', sub: '5-agent consensus evaluation console', role: 'recruiter', icon: Bot },
]

export default function CommandPalette({ open, onClose, onNavigate }) {
  const [mode, setMode] = useState('search')
  const [query, setQuery] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiResult, setAiResult] = useState(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 30)
      setAiResult(null)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const filtered = COMMAND_ITEMS.filter(item => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return item.label.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q) || item.role.includes(q)
  })

  const handleAskAI = async () => {
    const q = query.trim()
    if (!q) return
    setAiLoading(true)
    setAiResult(null)
    try {
      const r = await fetch(apiUrl('/api/recruiter/candidates'))
      if (r.ok) {
        const data = await r.json()
        const ql = q.toLowerCase()
        const matches = (data.candidates || []).filter(c =>
          [c.name, c.role, c.location, ...(c.skills || [])].some(v => String(v).toLowerCase().includes(ql))
        )
        const shown = matches.length > 0 ? matches : (data.candidates || []).slice(0, 3)
        setAiResult({
          summary: matches.length > 0
            ? `Found ${matches.length} matching candidate(s) in the live recruiter pipeline.`
            : `No exact keyword match for "${q}" — showing top verified candidates from the live pipeline.`,
          candidates: shown,
        })
      } else {
        setAiResult({ summary: 'Backend returned an error. Ensure FastAPI is running on port 8000.', candidates: [] })
      }
    } catch {
      setAiResult({ summary: 'Could not reach the backend API. Start FastAPI (`python backend/main.py`) for live search.', candidates: [] })
    } finally {
      setAiLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/30 backdrop-blur-sm pt-[12vh] px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#e6e4df] bg-white shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Top Input Row */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#e6e4df]">
          {mode === 'search' ? (
            <Search className="h-4 w-4 text-[#5f5f5f] shrink-0" />
          ) : (
            <Sparkles className="h-4 w-4 text-[#085c3e] shrink-0" />
          )}
          <input
            ref={inputRef}
            id="cmd-palette-input"
            name="commandQuery"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                if (mode === 'ai') handleAskAI()
                else if (filtered[0]) {
                  onNavigate(filtered[0].id, filtered[0].role)
                  onClose()
                }
              }
            }}
            placeholder={mode === 'search' ? 'Search modules, views, workflows...' : 'Ask AI: find Python, PyTorch, or Bangalore engineers...'}
            className="flex-1 bg-transparent text-sm text-[#0f0f0f] placeholder:text-[#8c8a84] outline-none"
          />

          {/* Segmented Mode Toggle */}
          <div className="flex items-center rounded-lg bg-[#f6f4f0] p-0.5 border border-[#e6e4df] shrink-0">
            <button
              type="button"
              onClick={() => { setMode('search'); setAiResult(null) }}
              className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-all ${
                mode === 'search' ? 'bg-white text-[#0f0f0f] shadow-xs' : 'text-[#5f5f5f] hover:text-[#0f0f0f]'
              }`}
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setMode('ai')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition-all ${
                mode === 'ai' ? 'bg-white text-[#085c3e] shadow-xs' : 'text-[#5f5f5f] hover:text-[#0f0f0f]'
              }`}
            >
              <Sparkles className="h-3 w-3" /> Ask AI
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded-lg p-1 text-[#5f5f5f] hover:bg-[#f6f4f0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[55vh] overflow-y-auto p-2">
          {mode === 'search' ? (
            <>
              <button
                type="button"
                onClick={() => setMode('ai')}
                className="w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-[#f4f7e6] transition-colors mb-1"
              >
                <span className="flex items-center gap-2.5 text-xs font-bold text-[#085c3e]">
                  <Sparkles className="h-4 w-4" />
                  Ask AI Copilot
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#5f5f5f]">
                  Start live query <CornerDownLeft className="h-3 w-3" />
                </span>
              </button>

              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8c8a84]">
                Modules
              </div>
              {filtered.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs text-[#5f5f5f]">No matching modules found.</div>
              ) : (
                filtered.map(item => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => { onNavigate(item.id, item.role); onClose() }}
                      className="w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-[#f6f4f0] transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f6f4f0] text-[#0f0f0f] group-hover:bg-white border border-[#e6e4df]">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#0f0f0f] truncate">{item.label}</div>
                          <div className="text-[11px] text-[#5f5f5f] truncate">{item.sub}</div>
                        </div>
                      </div>
                      <span className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.role === 'applicant' ? 'bg-[#e3f5ec] text-[#085c3e]' : 'bg-[#fdeef6] text-[#e01e8c]'
                      }`}>
                        {item.role}
                      </span>
                    </button>
                  )
                })
              )}
            </>
          ) : (
            <div className="p-3 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {['Python', 'PyTorch', 'React', 'Bangalore'].map(chip => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setQuery(chip)}
                    className="rounded-full border border-[#e6e4df] bg-[#f6f4f0] px-2.5 py-1 text-[11px] font-semibold text-[#0f0f0f] hover:border-[#085c3e]"
                  >
                    {chip}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleAskAI}
                disabled={aiLoading || !query.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0f0f0f] px-4 py-2 text-xs font-bold text-white hover:bg-[#085c3e] transition-colors disabled:opacity-50"
              >
                {aiLoading ? 'Searching live pipeline...' : 'Run Live Query'} <ArrowRight className="h-3.5 w-3.5" />
              </button>

              {aiResult && (
                <div className="rounded-xl border border-[#e6e4df] bg-[#f6f4f0]/60 p-3 space-y-2">
                  <p className="text-xs font-semibold text-[#0f0f0f]">{aiResult.summary}</p>
                  {aiResult.candidates.map(c => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => { onNavigate('recruiter', 'recruiter'); onClose() }}
                      className="w-full flex items-center justify-between rounded-lg bg-white border border-[#e6e4df] p-2.5 text-left hover:border-[#085c3e]"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#0f0f0f]">{c.name}</div>
                        <div className="text-[11px] text-[#5f5f5f]">{c.role} · {c.location}</div>
                      </div>
                      <span className="rounded-full bg-[#e3f5ec] px-2 py-0.5 text-[10px] font-bold text-[#085c3e]">
                        {c.match}% match
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
