import { Sparkles, Compass, Home, FileText, Brain, Video, Shield, BarChart3, Trophy, Bot, CheckCircle2 } from 'lucide-react'

// ═══════════════════════════════════════════════════════════════
// SIDEBAR NAV ITEMS — Add new items here (applicant or recruiter).
// ═══════════════════════════════════════════════════════════════

const APPLICANT_NAV = [
  { id: 'profile',  label: 'Profile',      icon: Sparkles },  // M01
  { id: 'skills',   label: 'Verify',       icon: CheckCircle2 }, // M06
  { id: 'career',   label: 'Career',       icon: BarChart3},  // M04
  { id: 'mercor',   label: 'Jobs',         icon: Compass  },
  { id: 'tracker',  label: 'Applied',      icon: FileText },
  { id: 'trugen',   label: 'Interview',    icon: Video    },  // M07 — AI Interview
]

const RECRUITER_NAV = [
  { id: 'recruiter', label: 'Candidates',   icon: Brain    },  // M12
  { id: 'trugen',    label: 'AI Interview', icon: Video    },  // M07
  { id: 'pitch',     label: 'PPT Analyzer', icon: BarChart3},  // M09
  { id: 'fraud',     label: 'FraudGuard',   icon: Shield   },  // M10
  { id: 'hackathon', label: 'Pipeline',     icon: Trophy   },  // M11
  { id: 'swarm',     label: 'AI Swarm',     icon: Bot      },
]

export default function LeftSidebarRail({ activeView, setActiveView, roleMode, setRoleMode, darkMode }) {
  const isApplicant = roleMode === 'applicant'
  const navItems = isApplicant ? APPLICANT_NAV : RECRUITER_NAV

  return (
    <>
      {/* Desktop Left Sidebar Rail */}
      <aside className={`hidden md:flex fixed left-0 top-0 z-40 h-screen w-[72px] flex-col items-center justify-between py-4 transition-all ${
      darkMode
        ? 'bg-[#060b12] border-r border-white/[0.07]'
        : 'bg-white border-r border-[#e6e4df] shadow-sm'
    }`}>
      {/* Logo */}
      <div className="flex flex-col items-center gap-5 w-full px-2">
        <button
          onClick={() => setActiveView('landing')}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#085c3e] text-[#c4dc16] font-black text-sm shadow-sm hover:opacity-90 transition-opacity"
          title="TalentIQ — Home"
        >
          IQ
        </button>

        <div className={`w-8 h-px ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`} />

        {/* Navigation */}
        <nav className="flex flex-col items-center gap-1 w-full">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = activeView === id
            return (
              <button
                key={id}
                onClick={() => setActiveView(id)}
                title={label}
                className={`relative group w-full flex flex-col items-center justify-center gap-1 rounded-xl py-2.5 px-1 transition-all ${
                  active
                    ? darkMode
                      ? 'bg-emerald-500/20 text-[#c4dc16]'
                      : 'bg-[#e3f5ec] text-[#085c3e]'
                    : darkMode
                      ? 'text-slate-500 hover:bg-white/5 hover:text-slate-200'
                      : 'text-[#5f5f5f] hover:bg-[#f6f4f0] hover:text-[#0f0f0f]'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-r-full bg-[#085c3e]" />
                )}
                <Icon className={`h-[18px] w-[18px] ${active ? (darkMode ? 'text-[#c4dc16]' : 'text-[#085c3e]') : ''}`} />
                <span className={`text-[9px] font-bold tracking-tight leading-tight pb-0.5 ${
                  active ? (darkMode ? 'text-[#c4dc16]' : 'text-[#085c3e]') : ''
                }`}>
                  {label}
                </span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Bottom: role toggle */}
      <div className="flex flex-col items-center gap-2 pb-1">
        <button
          onClick={() => {
            const next = isApplicant ? 'recruiter' : 'applicant'
            setRoleMode(next)
            setActiveView(next === 'applicant' ? 'profile' : 'recruiter')
          }}
          title={`Switch to ${isApplicant ? 'Recruiter Studio' : 'Applicant Portal'}`}
          className={`flex h-9 w-9 items-center justify-center rounded-xl text-[10px] font-black transition-all shadow-sm ${
            isApplicant ? 'bg-[#085c3e] text-[#c4dc16] hover:opacity-90' : 'bg-[#0f0f0f] text-white hover:bg-[#085c3e]'
          }`}
        >
          {isApplicant ? 'AP' : 'RS'}
        </button>
      </div>
    </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className={`md:hidden fixed bottom-0 inset-x-0 z-40 flex items-center justify-around border-t px-1 py-1.5 backdrop-blur-md ${
          darkMode ? 'bg-[#060b12]/95 border-white/10' : 'bg-white/95 border-[#e6e4df]'
        }`}
      >
        {navItems.slice(0, 5).map(({ id, label, icon: Icon }) => {
          const active = activeView === id
          return (
            <button
              key={`mob-${id}`}
              onClick={() => setActiveView(id)}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-bold transition-colors ${
                active
                  ? darkMode ? 'text-[#c4dc16]' : 'text-[#085c3e] bg-[#e3f5ec]'
                  : darkMode ? 'text-slate-400' : 'text-[#5f5f5f]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          )
        })}
        <button
          onClick={() => {
            const next = isApplicant ? 'recruiter' : 'applicant'
            setRoleMode(next)
            setActiveView(next === 'applicant' ? 'profile' : 'recruiter')
          }}
          className={`flex h-7 w-7 items-center justify-center rounded-lg text-[9px] font-black ${
            isApplicant ? 'bg-[#085c3e] text-[#c4dc16]' : 'bg-[#0f0f0f] text-white'
          }`}
          title="Switch Role"
        >
          {isApplicant ? 'AP' : 'RS'}
        </button>
      </nav>
    </>
  )
}
