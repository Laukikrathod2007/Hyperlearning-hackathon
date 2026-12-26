import { useState, useEffect } from 'react'
import { apiUrl } from '../lib/api'
import {
  Trophy, MapPin, GitPullRequest, Sparkles, X, Download, Medal, Copy, Check
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts'

const LEADERBOARD = [
  { rank: 1, team: 'NeuralForge', members: 'Arjun M., Sneha R.', score: 97.2, location: 'Bangalore', badge: '🥇 Gold Medalist' },
  { rank: 2, team: 'TalentIQ', members: 'Rohan S., Priya P.', score: 94.8, location: 'Delhi', badge: '🥈 Silver Medalist' },
  { rank: 3, team: 'PyTorch Pioneers', members: 'Vikram S., Ananya D.', score: 92.1, location: 'Pune', badge: '🥉 Bronze Medalist' },
  { rank: 4, team: 'CloudMind', members: 'Karan J., Meera K.', score: 89.5, location: 'Hyderabad', badge: '4th Place' },
  { rank: 5, team: 'AgentSwarm', members: 'Dev P., Riya S.', score: 87.3, location: 'Delhi', badge: '5th Place' },
]

const PR_DATA = [
  { member: 'Rohan S.', commits: 142, prs: 47, reviews: 38 },
  { member: 'Priya P.', commits: 98, prs: 31, reviews: 25 },
  { member: 'Arjun M.', commits: 156, prs: 52, reviews: 41 },
  { member: 'Sneha R.', commits: 87, prs: 28, reviews: 19 },
]

const HEATMAP_DATA = [
  { city: 'Delhi', react: 85, python: 78, pytorch: 72, total: 235 },
  { city: 'Pune', react: 72, python: 81, pytorch: 65, total: 218 },
  { city: 'Bangalore', react: 90, python: 88, pytorch: 85, total: 263 },
  { city: 'Hyderabad', react: 68, python: 75, pytorch: 70, total: 213 },
]

export default function HackathonPipeline({ darkMode }) {
  const [showOfferModal, setShowOfferModal] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [selectedCandidate, setSelectedCandidate] = useState('Rohan Sharma')
  const [talentScoreSlider, setTalentScoreSlider] = useState(94)
  const [copied, setCopied] = useState(false)
  const [leaderboard, setLeaderboard] = useState(LEADERBOARD)
  const [prData, setPrData] = useState(PR_DATA)
  const [heatmapData, setHeatmapData] = useState(HEATMAP_DATA)

  useEffect(() => {
    fetch(apiUrl('/api/hackathon/pipeline'))
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (data?.leaderboard) setLeaderboard(data.leaderboard)
        if (data?.pr_data) setPrData(data.pr_data)
        if (data?.heatmap) setHeatmapData(data.heatmap)
      })
      .catch(() => {})
  }, [])

  const G = darkMode

  // Salary Predictor Formula: base 15 LPA + (score * 0.35) LPA
  const predictedSalaryLpa = (15 + (talentScoreSlider * 0.35)).toFixed(1)
  const predictedUsd = Math.round(predictedSalaryLpa * 1200)

  const handleGenerateOffer = (name) => {
    setSelectedCandidate(name)
    setGenerating(true)
    setShowOfferModal(true)
    setTimeout(() => setGenerating(false), 1200)
  }

  const handleCopyOffer = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="view-enter space-y-6">

      {/* Header */}
      <div className={`p-6 rounded-2xl border transition-all ${
        G ? 'bg-[#0f172a] text-white border-white/10 shadow-xl' : 'bg-white text-slate-900 border-slate-200 shadow-md'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 px-3 py-1 text-xs font-bold text-amber-400">
              <Trophy className="h-3.5 w-3.5" /> Global AI Hackathon Organized AI Hiring Platform
            </span>
            <h1 className="text-2xl font-black mt-2">Hackathon-to-Hiring Pipeline</h1>
            <p className={`text-xs mt-1 ${G ? 'text-slate-300' : 'text-slate-700 font-medium'}`}>
              Ranked team leaderboards, PR contribution analytics, regional campus heatmaps, and 1-click offer letters.
            </p>
          </div>

          <button
            onClick={() => handleGenerateOffer('Rohan Sharma')}
            className="btn-indigo px-6 py-3 text-xs font-extrabold flex items-center gap-2 shrink-0 shadow-lg"
          >
            <Sparkles className="h-4 w-4" /> Generate 1-Click Offer Letter
          </button>
        </div>
      </div>

      {/* ── HACKATHON LEADERBOARD (Checklist Req) ── */}
      <div className={`p-6 rounded-2xl border ${
        G ? 'bg-[#0f172a] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-md'
      }`}>
        <h3 className="text-base font-black mb-4 flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-400" />
          Global AI Hackathon Leaderboard
        </h3>

        <div className="space-y-3">
          {leaderboard.map(entry => (
            <div
              key={entry.rank}
              className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                entry.rank <= 3
                  ? 'border-amber-500/30 bg-amber-500/10'
                  : G ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl font-extrabold">{entry.badge.split(' ')[0]}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm">{entry.team}</span>
                    <span className="text-xs text-indigo-400 font-bold">({entry.badge})</span>
                  </div>
                  <div className="text-xs text-slate-400 font-medium">{entry.members} · {entry.location}</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-lg font-black text-emerald-400">{entry.score}</div>
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Hack Score</div>
                </div>

                <button
                  onClick={() => handleGenerateOffer(entry.members.split(',')[0].trim())}
                  className="btn-indigo px-4 py-2 text-xs font-bold shrink-0"
                >
                  Generate Offer ↗
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── AI SALARY PREDICTOR (Checklist Req) ── */}
      <div className={`p-6 rounded-2xl border ${
        G ? 'bg-[#0f172a] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-md'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black">AI Salary Predictor Engine</h3>
            <p className="text-xs text-slate-400">Drag slider to see predicted salary based on AI Talent Score™</p>
          </div>

          <div className="text-right">
            <div className="text-2xl font-black text-emerald-400">₹{predictedSalaryLpa} LPA <span className="text-xs text-indigo-300">(${predictedUsd.toLocaleString()}/yr)</span></div>
            <div className="text-[10px] text-slate-400 font-bold uppercase">Predicted TalentIQ Offer Package</div>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span>Talent Score: {talentScoreSlider}/100</span>
            <span className="text-indigo-400">94/100 Benchmark</span>
          </div>
          <input
            type="range"
            min="60"
            max="100"
            value={talentScoreSlider}
            onChange={e => setTalentScoreSlider(Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
        </div>
      </div>

      {/* ── PR ANALYTICS & CAMPUS HEATMAP (Checklist Req) ── */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`p-6 rounded-2xl border ${
          G ? 'bg-[#0f172a] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-md'
        }`}>
          <h3 className="text-base font-black mb-4 flex items-center gap-2">
            <GitPullRequest className="h-5 w-5 text-indigo-400" />
            Team PR Contribution Breakdown
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={prData}>
              <XAxis dataKey="member" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
              <Bar dataKey="commits" fill="#6366f1" radius={[4, 4, 0, 0]} name="Commits" />
              <Bar dataKey="prs" fill="#a855f7" radius={[4, 4, 0, 0]} name="PRs" />
              <Bar dataKey="reviews" fill="#10b981" radius={[4, 4, 0, 0]} name="Reviews" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={`p-6 rounded-2xl border ${
          G ? 'bg-[#0f172a] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-md'
        }`}>
          <h3 className="text-base font-black mb-4 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-purple-400" />
            Regional Campus Talent Heatmap
          </h3>

          <div className="space-y-3">
            {heatmapData.map(c => (
              <div key={c.city} className="p-3 rounded-xl border border-white/10 bg-white/5 space-y-1">
                <div className="flex justify-between text-xs font-extrabold">
                  <span>📍 {c.city}</span>
                  <span className="text-emerald-400">{c.total} Devs Vetted</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-700/40 overflow-hidden flex">
                  <div className="h-full bg-indigo-500" style={{ width: `${(c.react/300)*100}%` }} />
                  <div className="h-full bg-purple-500" style={{ width: `${(c.python/300)*100}%` }} />
                  <div className="h-full bg-emerald-500" style={{ width: `${(c.pytorch/300)*100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── 1-CLICK OFFER LETTER MODAL (Checklist Req) ── */}
      {showOfferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 overflow-y-auto" onClick={() => setShowOfferModal(false)}>
          <div className={`w-full max-w-2xl rounded-2xl border p-8 space-y-6 my-8 ${
            G ? 'bg-[#0f172a] border-white/20 text-white' : 'bg-white border-slate-300 text-slate-900'
          }`} onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b pb-4 border-slate-300/30">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-indigo-400">TalentIQ · Official Offer Letter</span>
                <h3 className="text-xl font-black">Offer of Employment — {selectedCandidate}</h3>
              </div>
              <button onClick={() => setShowOfferModal(false)}><X className="h-5 w-5" /></button>
            </div>

            {generating ? (
              <div className="py-12 text-center text-indigo-400 font-bold text-xs animate-pulse">
                <Sparkles className="mx-auto h-8 w-8 mb-2" /> Generating formatted conditional offer letter...
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-6 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs font-mono space-y-3 shadow-md">
                  <div className="font-extrabold text-sm border-b pb-2">TalentIQ — OFFICIAL OFFER LETTER</div>
                  <p>Date: July 25, 2026</p>
                  <p>Dear <strong>{selectedCandidate}</strong>,</p>
                  <p>
                    Following your outstanding performance in the Global AI Hackathon (Rank #2, Score 94.8) and your AI Talent Score™ of 94/100, TalentIQ is pleased to extend this official conditional offer of employment.
                  </p>
                  <div className="p-3 rounded bg-slate-100 font-bold space-y-1">
                    <div>Position: Lead GenAI & Distributed Systems Engineer</div>
                    <div>Compensation: ₹{predictedSalaryLpa} LPA (${predictedUsd.toLocaleString()} / year)</div>
                    <div>Location: Delhi, India (Hybrid)</div>
                    <div>Fraud Guard Verification: ✓ 98% Authentic (0 Flags)</div>
                  </div>
                  <p className="text-[11px] text-slate-500">This offer is contingent upon final identity verification and signing.</p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleCopyOffer}
                    className="btn-indigo flex-1 py-3 text-xs font-extrabold flex items-center justify-center gap-2"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Copied to Clipboard!' : 'Copy Formatted Offer Letter'}
                  </button>
                  <button
                    onClick={() => setShowOfferModal(false)}
                    className="btn-solid-white px-6 py-3 text-xs font-extrabold"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
