import { useState, useMemo } from 'react'
import {
  Search, MapPin, DollarSign, Filter, Star, Clock, Users,
  Sparkles, Bookmark, ArrowRight, Video, Play, Pause, CheckCircle2,
  Volume2, ShieldCheck, Award, X, MessageSquare, ChevronRight, Calculator
} from 'lucide-react'
import { PageHeader } from './shared/UI'

const MERCOR_CANDIDATES = [
  {
    id: 'mercor-1',
    name: 'Rohan Sharma',
    role: 'Lead GenAI & Distributed Systems Engineer',
    location: 'Delhi, India (GMT+5:30 / Available US Hours)',
    hourlyRate: '$75 / hr',
    aiScore: 96.4,
    skills: ['PyTorch', 'React', 'FastAPI', 'CUDA', 'RAG', 'vLLM'],
    badge: 'Mercor Top 1% Verified',
    hiredCount: 14,
    availability: 'Immediate (40 hrs/wk)',
    videoPitch: {
      duration: '01:45',
      transcript: 'I specialized in scaling GenAI infrastructure using PyTorch and FastAPI. Built microservices serving over 50M daily tokens with sub-50ms p99 latency.',
      confidenceScore: 97.2,
      speechPace: 'Optimal (145 wpm)',
      sentiment: 'Highly Articulate & Problem-Focused'
    },
    highlights: [
      'Top 0.5% Judge0 code execution rating across algorithmic test suites.',
      'Rank #2 Winner at Logic Loop Global Hackathon 2026.',
      '482 organic GitHub commits with 92% PR review approval rate.'
    ]
  },
  {
    id: 'mercor-2',
    name: 'Aarav Mehta',
    role: 'Senior Full-Stack & Cloud Architect',
    location: 'Bangalore, India (Remote Global)',
    hourlyRate: '$65 / hr',
    aiScore: 94.1,
    skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'AWS'],
    badge: 'AI Vetted',
    hiredCount: 9,
    availability: '2 Weeks Notice',
    videoPitch: {
      duration: '02:10',
      transcript: 'Architected high-throughput React micro-frontends and Node.js microservices handling 100k req/min for top fintech platforms.',
      confidenceScore: 94.8,
      speechPace: 'Steady & Professional',
      sentiment: 'Clear Tech Communication'
    },
    highlights: [
      '100/100 Codility test score in JavaScript state management.',
      'Built financial real-time WebSocket feeds with 99.99% uptime.'
    ]
  },
  {
    id: 'mercor-3',
    name: 'Sophia Chen',
    role: 'CUDA & High-Performance Computing Expert',
    location: 'Singapore (GMT+8 / Flexible)',
    hourlyRate: '$95 / hr',
    aiScore: 98.2,
    skills: ['CUDA', 'C++', 'PyTorch', 'GPU Optimization', 'Triton'],
    badge: 'Mercor Top 1% Verified',
    hiredCount: 22,
    availability: 'Immediate (30 hrs/wk)',
    videoPitch: {
      duration: '01:30',
      transcript: 'Focused on custom GPU CUDA kernel design, memory bandwidth optimization, and low-level TensorRT-LLM model quantization.',
      confidenceScore: 98.9,
      speechPace: 'Fluent & Precise',
      sentiment: 'Deep Domain Mastery'
    },
    highlights: [
      'Optimized LLM inference speed by 3.4x using custom Triton kernels.',
      'Ex-NVIDIA GPU Research Fellow.'
    ]
  },
  {
    id: 'mercor-4',
    name: 'Liam Vance',
    role: 'MLOps & Autonomous Systems Specialist',
    location: 'London, UK (GMT / UTC)',
    hourlyRate: '$85 / hr',
    aiScore: 92.5,
    skills: ['Kubernetes', 'Python', 'Go', 'Docker', 'MLflow'],
    badge: 'AI Vetted',
    hiredCount: 11,
    availability: 'Immediate (40 hrs/wk)',
    videoPitch: {
      duration: '01:55',
      transcript: 'Automating multi-cloud Kubernetes GPU clusters and continuous ML pipeline integration for autonomous robotics.',
      confidenceScore: 93.1,
      speechPace: 'Engaging & Direct',
      sentiment: 'Proactive Engineering'
    },
    highlights: [
      'Managed 200+ GPU bare-metal nodes with automated failover.',
      'Published author on MLOps lifecycle safety.'
    ]
  }
]

export default function ExploreMarketplace() {
  const [query, setQuery] = useState('')
  const [selectedSkill, setSelectedSkill] = useState('')
  const [savedCandidates, setSavedCandidates] = useState(new Set())
  const [selectedCandidate, setSelectedCandidate] = useState(MERCOR_CANDIDATES[0])
  const [isPlayingVideo, setIsPlayingVideo] = useState(false)
  const [showHireModal, setShowHireModal] = useState(false)
  const [showRateCalculator, setShowRateCalculator] = useState(false)

  // Rate calculator state
  const [hoursPerWeek, setHoursPerWeek] = useState(40)
  const [durationWeeks, setDurationWeeks] = useState(12)

  const toggleSave = (id) => {
    setSavedCandidates(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const filteredCandidates = useMemo(() => {
    return MERCOR_CANDIDATES.filter(c => {
      if (selectedSkill && !c.skills.includes(selectedSkill)) return false
      if (query) {
        const q = query.toLowerCase()
        return (
          c.name.toLowerCase().includes(q) ||
          c.role.toLowerCase().includes(q) ||
          c.skills.some(s => s.toLowerCase().includes(q)) ||
          c.location.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [query, selectedSkill])

  return (
    <div className="view-enter space-y-6">
      <PageHeader
        title="Mercor AI Vetted Talent Explorer"
        subtitle="Inspired by Mercor.com. Browse top 1% AI-vetted candidates with instant AI pitch video previews, speech confidence scores, and hourly rate calculators."
        badge="Mercor Talent Cloud"
      />

      {/* Top Banner stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: 'Vetted AI Engineers', val: '12,500+', icon: Users, color: 'text-blue-400' },
          { label: 'Avg Matching Speed', val: 'Under 24 Hours', icon: Clock, color: 'text-emerald-400' },
          { label: 'AI Speech & Code Score', val: 'Top 1% Global', icon: ShieldCheck, color: 'text-purple-400' },
          { label: 'Hiring Satisfaction', val: '99.4%', icon: Star, color: 'text-amber-400' },
        ].map(s => (
          <div key={s.label} className="glass-card flex items-center gap-3 p-4">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 ${s.color}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-bold text-white">{s.val}</p>
              <p className="text-xs text-slate-400">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search & Skill Filter Bar */}
      <div className="glass-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search candidates by name, role (GenAI, CUDA, React), or location..."
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Skill Tag:</span>
          {['', 'PyTorch', 'React', 'CUDA', 'FastAPI', 'Kubernetes'].map(skill => (
            <button
              key={skill}
              onClick={() => setSelectedSkill(skill)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                selectedSkill === skill
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/5'
              }`}
            >
              {skill || 'All Candidates'}
            </button>
          ))}
        </div>
      </div>

      {/* Candidate Explorer Grid & Video Player Modal/Drawer */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Candidate List Column */}
        <div className="space-y-4 lg:col-span-7">
          {filteredCandidates.map(c => {
            const isSaved = savedCandidates.has(c.id)
            const isSelected = selectedCandidate?.id === c.id

            return (
              <div
                key={c.id}
                onClick={() => { setSelectedCandidate(c); setIsPlayingVideo(false) }}
                className={`glass-card cursor-pointer p-5 transition-all hover:border-purple-500/40 ${
                  isSelected ? 'border-purple-500 bg-purple-500/10 shadow-xl shadow-purple-500/10' : ''
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="avatar-ring shrink-0">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-blue-600 text-lg font-bold text-white shadow-md">
                        {c.name.split(' ').map(n => n[0]).join('')}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-white text-base">{c.name}</h4>
                        <span className="rounded-full bg-purple-500/20 border border-purple-500/40 px-2 py-0.5 text-[10px] font-bold text-purple-300">
                          {c.badge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 font-medium">{c.role}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-500" /> {c.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between border-t border-white/5 sm:border-0 pt-3 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <div className="flex items-center justify-start sm:justify-end gap-1 text-emerald-400">
                        <Sparkles className="h-4 w-4" />
                        <span className="text-xl font-bold text-white">{c.aiScore}</span>
                        <span className="text-xs text-slate-400">/100</span>
                      </div>
                      <p className="text-[10px] font-bold text-emerald-400">{c.hourlyRate}</p>
                    </div>

                    <button
                      onClick={e => { e.stopPropagation(); toggleSave(c.id) }}
                      className={`mt-2 rounded-lg p-1.5 transition-all ${
                        isSaved ? 'text-amber-400 bg-amber-500/10' : 'text-slate-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Skill Badges */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.skills.map(s => (
                    <span key={s} className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
                      {s}
                    </span>
                  ))}
                </div>

                {/* Video Pitch snippet teaser */}
                <div className="mt-3 rounded-xl border border-white/5 bg-slate-950/40 p-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-purple-300 font-medium">
                    <Video className="h-4 w-4 text-purple-400 animate-pulse" />
                    <span>Mercor AI Pitch Teaser ({c.videoPitch.duration})</span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-medium">
                    Speech Confidence: <strong className="text-emerald-400">{c.videoPitch.confidenceScore}%</strong>
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Selected Candidate AI Pitch & Vetting Profile Drawer */}
        <div className="lg:col-span-5">
          {selectedCandidate ? (
            <div className="glass-card sticky top-24 space-y-5 p-6 border-purple-500/30">
              <div className="flex items-start justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="avatar-ring">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-blue-600 text-sm font-bold text-white">
                      {selectedCandidate.name.split(' ').map(n => n[0]).join('')}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{selectedCandidate.name}</h3>
                    <p className="text-xs text-purple-400 font-medium">{selectedCandidate.role}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xl font-bold text-white">{selectedCandidate.aiScore}</span>
                  <p className="text-[10px] text-emerald-400 font-bold">{selectedCandidate.hourlyRate}</p>
                </div>
              </div>

              {/* Mercor AI Video Pitch Player Simulation */}
              <div className="rounded-2xl border border-purple-500/30 bg-slate-950 overflow-hidden relative shadow-2xl">
                <div className="relative aspect-video flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-4">
                  {/* Waveform graphic */}
                  <div className="flex items-center justify-center gap-1.5 my-4">
                    {[40, 75, 55, 90, 60, 85, 95, 70, 50, 80, 65, 90, 45].map((h, i) => (
                      <span
                        key={i}
                        className={`w-1.5 rounded-full bg-gradient-to-t from-purple-500 to-blue-400 transition-all duration-300 ${
                          isPlayingVideo ? 'animate-pulse' : ''
                        }`}
                        style={{ height: isPlayingVideo ? `${(h * Math.random() * 0.8 + 20)}px` : `${h * 0.4}px` }}
                      />
                    ))}
                  </div>

                  {/* Play / Pause Toggle Button */}
                  <button
                    onClick={() => setIsPlayingVideo(!isPlayingVideo)}
                    className="btn-lift flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/40"
                  >
                    {isPlayingVideo ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-1" />}
                  </button>

                  <p className="mt-3 text-xs font-semibold text-white">
                    {isPlayingVideo ? 'Playing Mercor Vetted AI Video Pitch...' : 'Click to Play AI Video Pitch'}
                  </p>
                  <p className="text-[10px] text-slate-400">{selectedCandidate.videoPitch.duration} · High-Def Speech Audio</p>
                </div>

                {/* AI Audio Transcript & Speech Insights */}
                <div className="p-4 border-t border-white/10 bg-slate-900/90 text-xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-slate-200 flex items-center gap-1">
                      <MessageSquare className="h-3.5 w-3.5 text-purple-400" /> AI Speech Transcript
                    </span>
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                      {selectedCandidate.videoPitch.sentiment}
                    </span>
                  </div>
                  <p className="text-slate-300 italic bg-white/5 p-3 rounded-lg border border-white/5">
                    "{selectedCandidate.videoPitch.transcript}"
                  </p>
                </div>
              </div>

              {/* Highlights */}
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-amber-400" /> Mercor Vetting Highlights
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {selectedCandidate.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Hourly Rate Calculator Toggle */}
              <button
                onClick={() => setShowRateCalculator(!showRateCalculator)}
                className="w-full flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-300 hover:bg-white/10 transition-all"
              >
                <span className="flex items-center gap-2 font-bold text-white">
                  <Calculator className="h-4 w-4 text-blue-400" /> Budget & Rate Calculator
                </span>
                <span className="text-blue-400 text-xs font-semibold">
                  {showRateCalculator ? 'Hide' : 'Calculate Estimate'}
                </span>
              </button>

              {showRateCalculator && (
                <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 space-y-3 text-xs">
                  <div className="flex justify-between items-center text-slate-300">
                    <span>Hours per Week: <strong>{hoursPerWeek} hrs</strong></span>
                    <input
                      type="range" min="10" max="50" step="5"
                      value={hoursPerWeek}
                      onChange={e => setHoursPerWeek(Number(e.target.value))}
                      className="w-24 accent-blue-500"
                    />
                  </div>
                  <div className="flex justify-between items-center text-slate-300">
                    <span>Engagement Duration: <strong>{durationWeeks} wks</strong></span>
                    <input
                      type="range" min="2" max="52" step="2"
                      value={durationWeeks}
                      onChange={e => setDurationWeeks(Number(e.target.value))}
                      className="w-24 accent-blue-500"
                    />
                  </div>
                  <div className="border-t border-white/10 pt-2 flex justify-between font-bold text-white text-sm">
                    <span>Estimated Total Investment:</span>
                    <span className="text-emerald-400">
                      ${(parseInt(selectedCandidate.hourlyRate.replace(/\D/g, '')) * hoursPerWeek * durationWeeks).toLocaleString()} USD
                    </span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => setShowHireModal(true)}
                  className="btn-lift flex-1 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 py-3 text-sm font-bold text-white shadow-lg shadow-purple-500/20 text-center"
                >
                  Request Interview / Hire
                </button>
              </div>
            </div>
          ) : (
            <div className="glass-card flex h-80 flex-col items-center justify-center p-6 text-center text-slate-400">
              <Users className="h-10 w-10 text-slate-600 mb-3" />
              <p className="font-semibold text-white">Select a candidate on the left</p>
              <p className="text-xs text-slate-500 mt-1">Preview video pitch, speech AI scores, and hiring options.</p>
            </div>
          )}
        </div>
      </div>

      {/* Hire / Interview Request Modal */}
      {showHireModal && selectedCandidate && (
        <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setShowHireModal(false)}>
          <div className="modal-content glass-card w-full max-w-md p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-bold text-white text-lg">Shortlist {selectedCandidate.name}</h3>
              <button onClick={() => setShowHireModal(false)} className="rounded-lg p-1 text-slate-400 hover:bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-purple-500/10 border border-purple-500/30 p-3 text-xs text-purple-300">
              ⚡ Direct line to Mercor AI Talent Matching Team. Response expected within 2 hours.
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Company / Project Name</label>
              <input
                type="text"
                defaultValue="DataAxle Enterprise Client"
                className="w-full rounded-xl border border-white/10 bg-white/5 p-2.5 text-sm text-white outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Expected Start Date & Duration</label>
              <input
                type="text"
                defaultValue="Immediate / 3 Months Contract to Hire"
                className="w-full rounded-xl border border-white/10 bg-white/5 p-2.5 text-sm text-white outline-none focus:border-purple-500"
              />
            </div>

            <button
              onClick={() => {
                alert(`Request submitted for ${selectedCandidate.name}! The Mercor team will introduce you shortly.`)
                setShowHireModal(false)
              }}
              className="btn-lift w-full rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 py-3 text-sm font-bold text-white shadow-lg"
            >
              Confirm Interview Request ✓
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
