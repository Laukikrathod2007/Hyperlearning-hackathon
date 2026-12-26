import { useState } from 'react'
import {
  LayoutDashboard, Search, User, Building2, Video, Code2,
  Presentation, Shield, Trophy, Bot, ChevronLeft, ChevronRight,
  LogOut, Bell, Sparkles,
} from 'lucide-react'

const NAV_SECTIONS = {
  main: [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'explore', label: 'Explore Talent', icon: Search },
  ],
  talent: [
    { id: 'candidate', label: 'My Profile', icon: User },
    { id: 'recruiter', label: 'AI Search', icon: Building2 },
  ],
  assess: [
    { id: 'trugen', label: 'AI Interview', icon: Video },
    { id: 'assessments', label: 'Code Screen', icon: Code2 },
    { id: 'pitch', label: 'Pitch Analyzer', icon: Presentation },
  ],
  ops: [
    { id: 'fraud', label: 'Trust Center', icon: Shield },
    { id: 'hackathon', label: 'Hackathon', icon: Trophy },
    { id: 'swarm', label: 'Agent Swarm', icon: Bot },
  ],
}

export default function Sidebar({ activeView, setActiveView, collapsed, setCollapsed, onExit }) {
  const [role, setRole] = useState('recruiter')

  const renderSection = (title, items) => (
    <div className="mb-4">
      {!collapsed && title && (
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-600">{title}</p>
      )}
      <div className="space-y-0.5">
        {items.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveView(id)}
            className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
              activeView === id
                ? 'bg-white/10 text-white shadow-sm'
                : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
            }`}
            title={collapsed ? label : undefined}
          >
            <Icon className={`h-[18px] w-[18px] shrink-0 ${activeView === id ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-400'}`} />
            {!collapsed && <span>{label}</span>}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <aside className={`fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-white/[0.06] bg-[#0b0f19] transition-all duration-300 ${collapsed ? 'w-[68px]' : 'w-[240px]'}`}>
      {/* Logo */}
      <div className="flex h-16 items-center gap-2.5 border-b border-white/[0.06] px-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-violet-600">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">TalentIQ</p>
            <p className="truncate text-[10px] text-slate-500">AI Hiring Platform</p>
          </div>
        )}
      </div>

      {/* Role switcher — Mercor/Turing style */}
      {!collapsed && (
        <div className="border-b border-white/[0.06] p-3">
          <div className="flex rounded-lg bg-white/[0.04] p-0.5">
            {['recruiter', 'candidate'].map(r => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`flex-1 rounded-md py-1.5 text-xs font-medium capitalize transition-all ${
                  role === r ? 'bg-white/10 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-4">
        {renderSection(null, NAV_SECTIONS.main)}
        {renderSection('Talent', role === 'recruiter' ? [NAV_SECTIONS.talent[1]] : [NAV_SECTIONS.talent[0]])}
        {renderSection('Assess', NAV_SECTIONS.assess)}
        {renderSection('Operations', NAV_SECTIONS.ops)}
      </nav>

      {/* Footer actions */}
      <div className="border-t border-white/[0.06] p-2">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-white/[0.04] hover:text-slate-300"
        >
          {collapsed ? <ChevronRight className="h-[18px] w-[18px]" /> : <ChevronLeft className="h-[18px] w-[18px]" />}
          {!collapsed && 'Collapse'}
        </button>
        <button
          onClick={onExit}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-white/[0.04] hover:text-slate-300"
        >
          <LogOut className="h-[18px] w-[18px]" />
          {!collapsed && 'Exit to Landing'}
        </button>
      </div>
    </aside>
  )
}

export function TopBar({ collapsed }) {
  return (
    <header className={`fixed right-0 top-0 z-30 flex h-16 items-center justify-between border-b border-white/[0.06] bg-[#090d16]/80 backdrop-blur-xl px-6 transition-all duration-300 ${collapsed ? 'left-[68px]' : 'left-[240px]'}`}>
      <div className="relative hidden max-w-md flex-1 md:block">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Search talent, roles, skills..."
          className="w-full rounded-lg border border-white/[0.08] bg-white/[0.04] py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/40 focus:ring-1 focus:ring-blue-500/20"
        />
      </div>
      <div className="flex items-center gap-3 ml-auto">
        <button className="relative rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white">
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-blue-500" />
        </button>
        <div className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-600 text-xs font-bold text-white">
            RS
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-medium text-white">Rohan Sharma</p>
            <p className="text-[10px] text-slate-500">Lead GenAI Engineer</p>
          </div>
        </div>
      </div>
    </header>
  )
}
