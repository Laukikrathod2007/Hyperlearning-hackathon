import { useState, useEffect } from 'react'
import {
  ArrowRight, Search, Sparkles, CheckCircle2, Shield, Video,
  BarChart3, Trophy, Bot, UserCheck, Layers, GitBranch, Briefcase
} from 'lucide-react'
import { apiUrl } from '../lib/api'

const MODULES = [
  { num: 'MODULE 01', id: 'profile', role: 'applicant', title: 'Identity Resolution', desc: 'Fuse resume, LinkedIn, GitHub & certificates into one verified Master Talent Identity.' },
  { num: 'MODULE 02', id: 'skills', role: 'applicant', title: 'Skill Verification Arena', desc: 'Deterministic MCQs, GitHub originality checks & split-pane Python execution sandbox.' },
  { num: 'MODULE 03', id: 'career', role: 'applicant', title: 'AI Career Guidance', desc: 'Actionable skill-gap analysis and personalized role readiness roadmaps.' },
  { num: 'MODULE 04', id: 'mercor', role: 'applicant', title: 'Job Marketplace', desc: 'Browse verified engineering roles in India with transparent INR compensation bands.' },
  { num: 'MODULE 05', id: 'tracker', role: 'applicant', title: 'Application Tracker', desc: 'Real-time pipeline stages backed by SHA-256 verification receipts.' },
  { num: 'MODULE 06', id: 'trugen', role: 'recruiter', title: 'TruGen AI Interview', desc: 'WebRTC video interview with MediaPipe FaceMesh, STT/TTS & independent LLM scoring.' },
  { num: 'MODULE 07', id: 'fraud', role: 'recruiter', title: 'FraudGuard Forensics', desc: 'Commit velocity variance, GPG signature validation & Merkle root integrity.' },
  { num: 'MODULE 08', id: 'recruiter', role: 'recruiter', title: 'Recruiter Studio', desc: 'Vector-style candidate search and persistent 4-stage Kanban hiring pipeline.' },
  { num: 'MODULE 09', id: 'hackathon', role: 'recruiter', title: 'Hackathon Pipeline', desc: 'Live team leaderboard, PR contribution charts, salary predictor & offer generator.' },
  { num: 'MODULE 10', id: 'pitch', role: 'recruiter', title: 'AI PPT Pitch Analyzer', desc: 'Multimodal deck scorecard, architecture depth review & plagiarism risk check.' },
  { num: 'MODULE 11', id: 'swarm', role: 'recruiter', title: 'Multi-Agent AI Swarm', desc: '5 specialized evaluation agents deliberating toward a single consensus score.' },
  { num: 'MODULE 12', id: 'codility', role: 'applicant', title: 'Code Sandbox IDE', desc: 'Direct Python 3 test execution with structural quality and complexity notes.' },
]

const SHOWCASE_TABS = [
  { id: 'profile', label: 'Identity Resolution', role: 'applicant', tag: 'DATA LAYER', title: 'One verified identity from every source', desc: 'Uploads and GitHub OAuth data are parsed independently, cross-checked for discrepancies, and fused with confidence tags (verified, inferred, manual).' },
  { id: 'skills', label: 'Skill Verification', role: 'applicant', tag: 'ASSESSMENT', title: 'Proof of ability, not self-reported claims', desc: 'Deterministic MCQ banks, repository originality scoring, and a live split-pane Python 3 execution console.' },
  { id: 'career', label: 'Career Guidance', role: 'applicant', tag: 'GROWTH', title: 'Pinpoint gaps and chart your next role', desc: 'Transforms your fused talent profile into targeted skill upgrades and clear milestone roadmaps.' },
  { id: 'fraud', label: 'Fraud Prevention', role: 'recruiter', tag: 'TRUST', title: 'Verify commit cadence and GPG integrity', desc: 'Spots bulk code dumps, checks repository originality, and computes cryptographic Merkle fingerprints.' },
  { id: 'recruiter', label: 'Recruiter Studio', role: 'recruiter', tag: 'HIRING', title: 'Shortlist and advance candidates live', desc: 'Query real candidate profiles by skill and move applicants across Kanban stages backed by FastAPI.' },
  { id: 'trugen', label: 'AI Interview', role: 'recruiter', tag: 'SCREENING', title: 'Automated video interviews with rubric scoring', desc: 'Browser WebRTC capture paired with FaceMesh telemetry, speech I/O, and an independent evaluator prompt.' },
  { id: 'hackathon', label: 'Hackathon Pipeline', role: 'recruiter', tag: 'EXECUTION', title: 'Turn competition winners into hires', desc: 'Live leaderboard, PR velocity breakdown, campus heatmap, salary predictor, and instant offer drafts.' },
]

const PILLARS = [
  {
    eyebrow: 'DATA',
    bg: 'bg-[#edf5fd]',
    pillBg: 'bg-[#dbeafe] text-[#1d4ed8]',
    accent: 'text-[#2d7ff9]',
    btnBg: 'bg-[#2d7ff9] hover:bg-[#1e6ee0] text-white',
    headingStart: 'Fuse every source into one ',
    headingHighlight: 'Unified Talent Profile',
    ctaLabel: 'Build Your Profile',
    ctaView: 'profile',
    ctaRole: 'applicant',
    linkLabel: 'Explore profile fusion',
    stat: 'Cross-source verification with confidence scoring across resume, GitHub & certificates.',
    chips: ['Resume PDF', 'GitHub OAuth', 'LinkedIn Export', 'Certificates'],
    icon: Layers,
  },
  {
    eyebrow: 'AGENTS',
    bg: 'bg-[#fbf0e9]',
    pillBg: 'bg-[#fde2d2] text-[#c2410c]',
    accent: 'text-[#e05a2b]',
    btnBg: 'bg-[#e05a2b] hover:bg-[#c84d22] text-white',
    headingStart: 'Deploy agents that ',
    headingHighlight: 'verify skills, not claims',
    ctaLabel: 'Verify Skills',
    ctaView: 'skills',
    ctaRole: 'applicant',
    linkLabel: 'Try the coding arena',
    stat: 'Deterministic MCQs, live Python 3 execution, and TruGen AI interviews working in real time.',
    chips: ['MCQ Grader', 'GitHub Analyzer', 'Python Sandbox', 'TruGen Agent'],
    icon: Bot,
  },
  {
    eyebrow: 'ORCHESTRATION',
    bg: 'bg-[#f4f7e6]',
    pillBg: 'bg-[#e8f0b8] text-[#4d5d09]',
    accent: 'text-[#6c820f]',
    btnBg: 'bg-[#c4dc16] hover:bg-[#b5cb12] text-[#0f0f0f]',
    headingStart: 'Orchestrate 12 modules on ',
    headingHighlight: 'one shared API layer',
    ctaLabel: 'Open Recruiter Studio',
    ctaView: 'recruiter',
    ctaRole: 'recruiter',
    linkLabel: 'View AI Swarm console',
    stat: '34 FastAPI endpoints with automatic heuristic fallbacks so every demo stays responsive.',
    chips: ['FastAPI v2', 'Groq + Gemini', 'Supabase + pgvector', 'Live Fallbacks'],
    icon: GitBranch,
  },
  {
    eyebrow: 'EXECUTION',
    bg: 'bg-[#fdeef6]',
    pillBg: 'bg-[#fad6e8] text-[#be185d]',
    accent: 'text-[#e01e8c]',
    btnBg: 'bg-[#e01e8c] hover:bg-[#c41879] text-white',
    headingStart: 'Turn hackathon results ',
    headingHighlight: 'into verified hires',
    ctaLabel: 'Explore Pipeline',
    ctaView: 'hackathon',
    ctaRole: 'recruiter',
    linkLabel: 'Review FraudGuard checks',
    stat: 'From leaderboard rankings and PR contribution telemetry straight to conditional offer letters.',
    chips: ['Leaderboards', 'PR Analytics', 'Salary Predictor', 'Offer Letters'],
    icon: Trophy,
  },
]

export default function LandingPage({ onEnter, onOpenCommand }) {
  const [activeTab, setActiveTab] = useState('profile')
  const [apiHealth, setApiHealth] = useState(null)
  const [liveCandidates, setLiveCandidates] = useState([])
  const [liveLeaderboard, setLiveLeaderboard] = useState([])
  const [mcqCount, setMcqCount] = useState(null)

  const [prompt, setPrompt] = useState('')
  const [promptLoading, setPromptLoading] = useState(false)
  const [promptMatches, setPromptMatches] = useState(null)

  const go = (view, role) => onEnter?.(view, role)

  useEffect(() => {
    fetch(apiUrl('/api/health')).then(r => r.ok ? r.json() : null).then(d => setApiHealth(d)).catch(() => setApiHealth(null))
    fetch(apiUrl('/api/recruiter/candidates')).then(r => r.ok ? r.json() : null).then(d => {
      if (Array.isArray(d?.candidates)) setLiveCandidates(d.candidates)
    }).catch(() => {})
    fetch(apiUrl('/api/hackathon/pipeline')).then(r => r.ok ? r.json() : null).then(d => {
      if (Array.isArray(d?.leaderboard)) setLiveLeaderboard(d.leaderboard)
    }).catch(() => {})
    fetch(apiUrl('/api/verification/mcq/python')).then(r => r.ok ? r.json() : null).then(d => {
      if (d?.count) setMcqCount(d.count)
    }).catch(() => {})
  }, [])

  const runPromptSearch = async (queryOverride) => {
    const q = (queryOverride ?? prompt).trim()
    if (!q) return
    if (queryOverride) setPrompt(queryOverride)
    setPromptLoading(true)
    try {
      const r = await fetch(apiUrl('/api/recruiter/candidates'))
      if (r.ok) {
        const data = await r.json()
        const ql = q.toLowerCase()
        const tokens = ql.split(/\s+/).filter(t => t.length > 2)
        const hits = (data.candidates || []).filter(c => {
          const hay = [c.name, c.role, c.location, ...(c.skills || [])].join(' ').toLowerCase()
          return tokens.some(t => hay.includes(t))
        })
        setPromptMatches(hits.length > 0 ? hits : (data.candidates || []).slice(0, 3))
      }
    } catch {
      setPromptMatches(liveCandidates.slice(0, 3))
    } finally {
      setPromptLoading(false)
    }
  }

  const currentTab = SHOWCASE_TABS.find(t => t.id === activeTab) || SHOWCASE_TABS[0]

  return (
    <div className="min-h-screen bg-white text-[#0f0f0f] font-sans selection:bg-[#c4dc16]/40">
      {/* ── FLOATING ROUNDED NAVBAR OVER HERO ── */}
      <div className="fixed top-4 inset-x-0 z-50 px-4 sm:px-6 pointer-events-none">
        <header className="pointer-events-auto mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl border border-[#e6e4df]/80 bg-white/95 backdrop-blur-md px-4 sm:px-5 shadow-lg shadow-black/[0.04]">
          <div className="flex items-center gap-6">
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2 shrink-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#085c3e] text-[#c4dc16] font-extrabold text-xs">
                IQ
              </div>
              <span className="text-[15px] font-extrabold tracking-tight text-[#0f0f0f]">
                Talent<span className="text-[#085c3e]">IQ</span>
              </span>
            </button>

            <nav className="hidden lg:flex items-center gap-5 text-[13px] font-semibold text-[#5f5f5f]">
              <a href="#modules" className="hover:text-[#0f0f0f] transition-colors">Modules</a>
              <a href="#showcase" className="hover:text-[#0f0f0f] transition-colors">Platform</a>
              <a href="#copilot" className="hover:text-[#0f0f0f] transition-colors">Copilot</a>
              <a href="#pillars" className="hover:text-[#0f0f0f] transition-colors">Architecture</a>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenCommand}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#e6e4df] bg-[#f6f4f0] px-2.5 py-1.5 text-[11px] font-bold text-[#5f5f5f] hover:text-[#0f0f0f] hover:border-[#085c3e]/40 transition-colors"
              title="Open Command Palette (Ctrl/Cmd + K)"
            >
              <Search className="h-3.5 w-3.5" />
              <kbd className="font-mono text-[10px] rounded bg-white border border-[#e6e4df] px-1">⌘K</kbd>
            </button>

            <button
              onClick={() => go('recruiter', 'recruiter')}
              className="rounded-xl bg-[#f6f4f0] hover:bg-[#ece9e2] px-3.5 py-2 text-[12px] font-bold text-[#0f0f0f] transition-colors whitespace-nowrap"
            >
              Recruiter Studio
            </button>
            <button
              onClick={() => go('profile', 'applicant')}
              className="hidden sm:inline-flex rounded-xl bg-[#0f0f0f] hover:bg-[#085c3e] px-3.5 py-2 text-[12px] font-bold text-white transition-colors whitespace-nowrap"
            >
              Build Your Profile
            </button>
          </div>
        </header>
      </div>

      {/* ── FULL-BLEED SKY-TO-FOREST-GREEN HERO ── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#8ed4ea] via-[#2c8a72] to-[#085c3e] pt-28 pb-28 sm:pb-36 px-6">
        {/* Soft decorative geometric illustration shapes */}
        <div className="mx-auto max-w-6xl relative">
          <div className="pointer-events-none hidden md:flex items-center justify-between gap-4 mb-10 opacity-95">
            <div className="rounded-2xl bg-white/85 backdrop-blur-sm border border-white/60 px-4 py-3 shadow-lg flex items-center gap-3 -rotate-2">
              <div className="h-8 w-8 rounded-xl bg-[#edf5fd] flex items-center justify-center text-[#2d7ff9]"><Layers className="h-4 w-4" /></div>
              <div className="text-left">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#5f5f5f]">Identity Fusion</div>
                <div className="text-xs font-extrabold text-[#0f0f0f]">Resume · GitHub · Certs</div>
              </div>
            </div>
            <div className="rounded-2xl bg-white/85 backdrop-blur-sm border border-white/60 px-4 py-3 shadow-lg flex items-center gap-3 rotate-1">
              <div className="h-8 w-8 rounded-xl bg-[#fbf0e9] flex items-center justify-center text-[#e05a2b]"><CheckCircle2 className="h-4 w-4" /></div>
              <div className="text-left">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#5f5f5f]">Skill Arena</div>
                <div className="text-xs font-extrabold text-[#0f0f0f]">{mcqCount ? `${mcqCount} Live Python MCQs` : 'MCQs & Python Sandbox'}</div>
              </div>
            </div>
            <div className="rounded-2xl bg-white/85 backdrop-blur-sm border border-white/60 px-4 py-3 shadow-lg flex items-center gap-3 -rotate-1">
              <div className="h-8 w-8 rounded-xl bg-[#e3f5ec] flex items-center justify-center text-[#085c3e]"><Shield className="h-4 w-4" /></div>
              <div className="text-left">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#5f5f5f]">Backend Status</div>
                <div className="text-xs font-extrabold text-[#085c3e] flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${apiHealth?.status === 'healthy' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
                  {apiHealth?.status === 'healthy' ? 'API Connected Live' : 'Ready (Fallback Mode)'}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-10 lg:grid-cols-12 items-end">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest">
                <span className="text-[#c4dc16]">Latest Launch:</span>
                <button
                  onClick={() => go('skills', 'applicant')}
                  className="text-white hover:text-[#c4dc16] transition-colors inline-flex items-center gap-1"
                >
                  Skill Verification Arena <ArrowRight className="h-3 w-3" />
                </button>
              </div>
              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-[-0.03em] leading-[1.04] text-white">
                Hire on proof,<br />not paperwork.
              </h1>
            </div>

            <div className="lg:col-span-5 space-y-6 pb-1">
              <p className="text-[15px] sm:text-base leading-relaxed text-white/90 font-medium">
                TalentIQ unifies multi-source identity resolution, deterministic skill verification, AI video interviews, and git forensics into one real-time hiring platform.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => go('profile', 'applicant')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-[#f6f4f0] px-5 py-3 text-sm font-bold text-[#0f0f0f] transition-all shadow-lg"
                >
                  Build Your Profile <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => go('recruiter', 'recruiter')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#c4dc16] hover:bg-[#b5cb12] px-5 py-3 text-sm font-bold text-[#0f0f0f] transition-all shadow-lg"
                >
                  Recruiter Studio <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── OVERLAPPING WARM 12-MODULE CAROUSEL CARD ── */}
      <section id="modules" className="relative -mt-16 px-4 sm:px-6 z-10">
        <div className="mx-auto max-w-6xl rounded-3xl border border-[#e6e4df] bg-[#f6f4f0] p-6 sm:p-10 shadow-xl shadow-black/[0.04]">
          <div className="mx-auto max-w-2xl text-center mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-[#0f0f0f] tracking-tight">
              Twelve connected AI modules, one verified talent pipeline.{' '}
              <span className="text-[#085c3e]">Nothing is computed twice.</span>
            </h2>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory">
            {MODULES.map(mod => (
              <button
                key={mod.num}
                onClick={() => go(mod.id, mod.role)}
                className="snap-start shrink-0 w-64 text-left rounded-2xl border border-[#e6e4df] bg-white p-5 hover:border-[#085c3e]/50 hover:-translate-y-0.5 transition-all shadow-xs flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8c8a84]">
                    {mod.num}
                  </span>
                  <h3 className="text-[15px] font-extrabold text-[#0f0f0f] leading-snug">
                    {mod.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#5f5f5f]">
                    {mod.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#085c3e]">
                  Open module <ArrowRight className="h-3 w-3" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── INTERACTIVE 7-TAB SHOWCASE ── */}
      <section id="showcase" className="px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="text-center space-y-3">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0f0f0f]">
              Recruiters and candidates<br />build on TalentIQ
            </h2>
          </div>

          {/* Horizontal Tab Bar */}
          <div className="flex flex-wrap justify-center gap-2 border-b border-[#e6e4df] pb-3">
            {SHOWCASE_TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  activeTab === tab.id
                    ? 'bg-[#0f0f0f] text-white shadow-sm'
                    : 'text-[#5f5f5f] hover:bg-[#f6f4f0] hover:text-[#0f0f0f]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Soft Blue Layered Stage */}
          <div className="rounded-3xl border border-[#dbeafe] bg-gradient-to-br from-[#edf5fd] via-white to-[#e3f5ec] p-6 sm:p-10 shadow-sm">
            <div className="grid gap-8 lg:grid-cols-12 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="inline-flex rounded-full bg-white border border-[#dbeafe] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#2d7ff9]">
                  {currentTab.tag}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f0f0f]">
                  {currentTab.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#5f5f5f]">
                  {currentTab.desc}
                </p>
                <button
                  onClick={() => go(currentTab.id, currentTab.role)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0f0f0f] hover:bg-[#085c3e] px-5 py-2.5 text-xs font-bold text-white transition-colors"
                >
                  Launch {currentTab.label} <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="lg:col-span-7 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#e6e4df] bg-white p-5 shadow-md space-y-2">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#8c8a84]">Live Pipeline Candidates</div>
                  <div className="text-3xl font-extrabold text-[#0f0f0f]">{liveCandidates.length || 4}</div>
                  <div className="space-y-1.5 pt-1">
                    {(liveCandidates.length ? liveCandidates : [{ id: '1', name: 'Rohan Sharma', match: 96 }, { id: '2', name: 'Ananya Iyer', match: 93 }]).slice(0, 2).map(c => (
                      <div key={c.id} className="flex items-center justify-between text-xs bg-[#f6f4f0] rounded-lg px-2.5 py-1.5">
                        <span className="font-bold text-[#0f0f0f]">{c.name}</span>
                        <span className="font-bold text-[#085c3e]">{c.match}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e6e4df] bg-white p-5 shadow-md space-y-2">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#8c8a84]">Top Hackathon Teams</div>
                  <div className="text-3xl font-extrabold text-[#0f0f0f]">{liveLeaderboard.length || 5}</div>
                  <div className="space-y-1.5 pt-1">
                    {(liveLeaderboard.length ? liveLeaderboard : [{ rank: 1, team: 'NeuralForge', score: 97.2 }, { rank: 2, team: 'TalentIQ AI', score: 94.8 }]).slice(0, 2).map(t => (
                      <div key={t.rank} className="flex items-center justify-between text-xs bg-[#f4f7e6] rounded-lg px-2.5 py-1.5">
                        <span className="font-bold text-[#0f0f0f]">#{t.rank} {t.team}</span>
                        <span className="font-bold text-[#4d5d09]">{t.score}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PROMPT-FIRST COPILOT BOX ── */}
      <section id="copilot" className="px-6 py-10 sm:py-16">
        <div className="mx-auto max-w-3xl text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0f0f0f]">
            Who do you want to hire?
          </h2>

          <div className="rounded-2xl border border-[#e6e4df] bg-white p-4 shadow-xl shadow-black/[0.04] text-left space-y-3">
            <label htmlFor="landing-copilot-input" className="sr-only">Search candidates in plain language</label>
            <textarea
              id="landing-copilot-input"
              name="copilotPrompt"
              rows={2}
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); runPromptSearch() } }}
              placeholder="Find GenAI engineers skilled in Python, FastAPI, or PyTorch in Bangalore..."
              className="w-full resize-none bg-transparent text-sm text-[#0f0f0f] placeholder:text-[#8c8a84] outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {['Python & FastAPI', 'PyTorch GenAI', 'React TypeScript', 'Bangalore'].map(chip => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => runPromptSearch(chip)}
                    className="rounded-full border border-[#e6e4df] bg-[#f6f4f0] px-3 py-1 text-[11px] font-semibold text-[#5f5f5f] hover:text-[#0f0f0f] hover:border-[#085c3e]"
                  >
                    {chip}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => runPromptSearch()}
                disabled={promptLoading}
                aria-label="Run live candidate search"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0f0f0f] hover:bg-[#085c3e] text-white transition-colors disabled:opacity-50"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {promptMatches && (
            <div className="grid gap-3 sm:grid-cols-2 text-left pt-2">
              {promptMatches.map(c => (
                <button
                  key={c.id}
                  onClick={() => go('recruiter', 'recruiter')}
                  className="rounded-2xl border border-[#e6e4df] bg-[#f6f4f0]/70 hover:bg-white hover:border-[#085c3e] p-4 transition-all flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-extrabold text-[#0f0f0f]">{c.name}</div>
                    <div className="text-xs text-[#5f5f5f]">{c.role} · {c.location}</div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {(c.skills || []).slice(0, 3).map(s => (
                        <span key={s} className="rounded bg-white border border-[#e6e4df] px-1.5 py-0.5 text-[10px] font-bold text-[#0f0f0f]">{s}</span>
                      ))}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#e3f5ec] px-2.5 py-1 text-xs font-extrabold text-[#085c3e]">
                    {c.match}%
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── 4 ALTERNATING PASTEL PILLAR BANDS ── */}
      <section id="pillars" className="px-6 py-12 space-y-6">
        <div className="mx-auto max-w-6xl space-y-6">
          {PILLARS.map(pillar => {
            const Icon = pillar.icon
            return (
              <div key={pillar.eyebrow} className={`rounded-3xl border border-black/[0.04] ${pillar.bg} p-8 sm:p-12`}>
                <div className="grid gap-8 lg:grid-cols-12 items-center">
                  <div className="lg:col-span-7 space-y-5">
                    <span className={`inline-flex rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest ${pillar.pillBg}`}>
                      {pillar.eyebrow}
                    </span>
                    <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0f0f0f] leading-[1.12]">
                      {pillar.headingStart}
                      <span className={pillar.accent}>{pillar.headingHighlight}</span>
                    </h3>
                    <p className="text-sm leading-relaxed text-[#5f5f5f] max-w-xl">
                      {pillar.stat}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <button
                        onClick={() => go(pillar.ctaView, pillar.ctaRole)}
                        className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-colors ${pillar.btnBg}`}
                      >
                        {pillar.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => go(pillar.ctaView, pillar.ctaRole)}
                        className="text-xs font-bold text-[#0f0f0f] underline underline-offset-4 hover:opacity-70"
                      >
                        {pillar.linkLabel}
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    <div className="rounded-2xl bg-white/90 border border-white p-6 shadow-sm space-y-4">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${pillar.pillBg}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#8c8a84]">Included Capabilities</div>
                          <div className="text-sm font-extrabold text-[#0f0f0f]">{pillar.eyebrow} Pipeline</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {pillar.chips.map(chip => (
                          <div key={chip} className="rounded-xl border border-[#e6e4df] bg-[#f6f4f0]/60 px-3 py-2 text-xs font-bold text-[#0f0f0f]">
                            {chip}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ── CENTERED CLOSING CTA ── */}
      <section className="px-6 py-20 text-center">
        <div className="mx-auto max-w-xl space-y-5">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0f0f0f]">
            Turn verified proof into your next great hire
          </h2>
          <p className="text-sm text-[#5f5f5f]">
            Launch the Applicant Portal or Recruiter Studio directly — connected live to FastAPI.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => go('profile', 'applicant')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0f0f0f] hover:bg-[#085c3e] px-6 py-3 text-sm font-bold text-white transition-colors"
            >
              Build Your Profile <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => go('recruiter', 'recruiter')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#e6e4df] bg-white hover:bg-[#f6f4f0] px-6 py-3 text-sm font-bold text-[#0f0f0f] transition-colors"
            >
              Recruiter Studio <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ── WARM NEUTRAL FOOTER ── */}
      <footer className="border-t border-[#e6e4df] bg-[#f6f4f0] px-6 py-10">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#085c3e] text-[#c4dc16] font-extrabold text-xs">IQ</div>
            <span className="text-sm font-extrabold text-[#0f0f0f]">TalentIQ</span>
            <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full bg-white border border-[#e6e4df] px-2.5 py-0.5 text-[10px] font-bold text-[#085c3e]">
              <span className={`h-1.5 w-1.5 rounded-full ${apiHealth?.status === 'healthy' ? 'bg-emerald-500' : 'bg-amber-400'}`} />
              {apiHealth?.status === 'healthy' ? 'API Live' : 'Fallback Ready'}
            </span>
          </div>
          <p className="text-xs text-[#5f5f5f] font-medium">
            Built for the Hyperlearning Hackathon · © 2026 TalentIQ
          </p>
          <div className="flex gap-5 text-xs font-semibold text-[#5f5f5f]">
            <a href="#modules" className="hover:text-[#0f0f0f]">Modules</a>
            <a href="#showcase" className="hover:text-[#0f0f0f]">Platform</a>
            <a href="#copilot" className="hover:text-[#0f0f0f]">Copilot</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
