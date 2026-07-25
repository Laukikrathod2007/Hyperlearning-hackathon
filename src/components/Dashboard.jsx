import { ArrowUpRight, Users, Clock, Target, Shield, TrendingUp, Zap } from 'lucide-react'
import { AreaChart, Area, ResponsiveContainer, XAxis, Tooltip } from 'recharts'
import { PageHeader } from './shared/UI'
import TrustBadges from './shared/UI'

const METRICS = [
  { label: 'Active Candidates', value: '2,847', change: '+12%', icon: Users, color: 'text-blue-400' },
  { label: 'Avg Time-to-Fill', value: '4.2 days', change: '-33%', icon: Clock, color: 'text-emerald-400' },
  { label: 'AI Match Accuracy', value: '94.6%', change: '+2.1%', icon: Target, color: 'text-purple-400' },
  { label: 'Trust Index', value: '98%', change: 'Verified', icon: Shield, color: 'text-emerald-400' },
]

const ACTIVITY = [
  { action: 'Rohan Sharma shortlisted', time: '2 min ago', type: 'shortlist' },
  { action: 'TruGen interview completed — Score 94/100', time: '15 min ago', type: 'interview' },
  { action: 'Fraud Guard: Merkle hash validated', time: '32 min ago', type: 'trust' },
  { action: 'New candidate match: Priya Patel (93.1%)', time: '1 hr ago', type: 'match' },
  { action: 'Hackathon offer generated for Arjun Mehta', time: '2 hr ago', type: 'offer' },
]

const CHART_DATA = Array.from({ length: 14 }, (_, i) => ({
  day: `D${i + 1}`,
  matches: Math.floor(Math.random() * 30) + 40,
  hires: Math.floor(Math.random() * 8) + 2,
}))

const QUICK_ACTIONS = [
  { label: 'Explore Talent', view: 'explore', desc: 'Mercor-style marketplace' },
  { label: 'Run AI Search', view: 'recruiter', desc: 'Natural language copilot' },
  { label: 'Start Interview', view: 'trugen', desc: 'TruGen AI sandbox' },
  { label: 'Agent Swarm', view: 'swarm', desc: 'Multi-agent deliberation' },
]

export default function Dashboard({ setActiveView }) {
  return (
    <div className="view-enter space-y-6">
      <PageHeader
        title="Overview"
        subtitle="Your talent intelligence command center. Real-time metrics, pipeline activity, and AI agent status."
        badge="Dashboard"
      />

      <TrustBadges />

      {/* Metric cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {METRICS.map(m => (
          <div key={m.label} className="glass-card p-5">
            <div className="flex items-center justify-between">
              <m.icon className={`h-5 w-5 ${m.color}`} />
              <span className="text-xs font-medium text-emerald-400">{m.change}</span>
            </div>
            <p className="mt-3 text-2xl font-bold text-white">{m.value}</p>
            <p className="mt-0.5 text-xs text-slate-500">{m.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Chart */}
        <div className="glass-card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white">Hiring Velocity</h3>
              <p className="text-xs text-slate-500">AI matches vs hires — last 14 days</p>
            </div>
            <TrendingUp className="h-5 w-5 text-emerald-400" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={CHART_DATA}>
              <defs>
                <linearGradient id="matchGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
              <Area type="monotone" dataKey="matches" stroke="#3b82f6" fill="url(#matchGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Activity feed */}
        <div className="glass-card p-6">
          <h3 className="mb-4 font-semibold text-white">Recent Activity</h3>
          <div className="space-y-3">
            {ACTIVITY.map((a, i) => (
              <div key={i} className="flex gap-3 border-b border-white/[0.04] pb-3 last:border-0 last:pb-0">
                <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                <div>
                  <p className="text-sm text-slate-300">{a.action}</p>
                  <p className="text-[11px] text-slate-600">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick actions — Eightfold agent cards */}
      <div>
        <h3 className="mb-4 flex items-center gap-2 font-semibold text-white">
          <Zap className="h-5 w-5 text-yellow-400" />
          Quick Actions
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_ACTIONS.map(a => (
            <button
              key={a.view}
              onClick={() => setActiveView(a.view)}
              className="group glass-card p-5 text-left transition-all hover:border-blue-500/30"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-white">{a.label}</span>
                <ArrowUpRight className="h-4 w-4 text-slate-600 transition-all group-hover:text-blue-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <p className="mt-1 text-xs text-slate-500">{a.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
