import { useState, useEffect } from 'react'
import LeftSidebarRail    from './components/LeftSidebarRail'
import Navbar             from './components/Navbar'
import LandingPage        from './components/LandingPage'
import ProfileBuilder     from './components/ProfileBuilder'     // M01 — Profile Builder
import CareerGuidance     from './components/CareerGuidance'     // M04 — Career Guidance
import RecruiterStudio    from './components/RecruiterStudio'     // M08 — Recruiter Studio
import TruGenInterview    from './components/TruGenInterview'     // M07 — TruGen AI Interview
import PitchAnalyzer      from './components/PitchAnalyzer'       // M09 — PPT Analyzer
import FraudGuard         from './components/FraudGuard'          // M10 — Git-Forensics
import HackathonPipeline  from './components/HackathonPipeline'   // M11 — Hackathon Pipeline
import MultiAgentSwarm    from './components/MultiAgentSwarm'     // Bonus — AI Swarm
import MercorExploreView  from './components/MercorExploreView'    // Legacy — Job Search
import TuringJobCloud     from './components/TuringJobCloud'       // Legacy — Job Cloud
import CodilitySandboxView from './components/CodilitySandboxView' // Legacy — Code Sandbox
import ApplicationTracker  from './components/ApplicationTracker'  // Legacy — Applications
import SkillVerification   from './components/SkillVerification'   // M06 — Skill Verification
import CommandPalette      from './components/CommandPalette'
import ErrorBoundary       from './components/ErrorBoundary'
import { ProfileProvider } from './context/ProfileContext'

// ═══════════════════════════════════════════════════════════════
// MODULE ROUTING — Add new modules here only.
// Each module: key = route name, value = component.
// DO NOT edit anything else in this file unless you're the merge lead.
// ═══════════════════════════════════════════════════════════════
const VIEWS = {
  // —— Applicant views ——
  profile:  ProfileBuilder,        // M01 — Identity Resolution
  career:   CareerGuidance,        // M04 — AI Career Guidance
  skills:   SkillVerification,     // M06 — Skill Verification Arena
  home:     ProfileBuilder,        // M01 — Same, quick-access alias

  // —— Recruiter views ——
  recruiter: RecruiterStudio,       // M12 — Recruiter Studio + Pipeline
  trugen:    TruGenInterview,      // M07 — TruGen AI Video Interview Agent
  pitch:     PitchAnalyzer,        // M09 — AI PPT Analyzer
  fraud:     FraudGuard,           // M10 — Trust & Git-Forensics
  hackathon: HackathonPipeline,    // M11 — Hackathon-to-Hiring Pipeline
  swarm:     MultiAgentSwarm,      // Bonus — Multi-Agent AI Swarm

  // —— Legacy / utility views ——
  mercor:    MercorExploreView,    // Job explore
  turing:    TuringJobCloud,       // Developer cloud
  codility:  CodilitySandboxView,  // Code sandbox
  tracker:   ApplicationTracker,   // Application tracker
}

const RECRUITER_VIEWS = new Set(['recruiter', 'trugen', 'pitch', 'fraud', 'hackathon', 'swarm'])

function readHashView() {
  if (window.location.pathname === '/auth/github/callback' && new URLSearchParams(window.location.search).has('code')) return 'profile'
  const raw = (window.location.hash || '').replace(/^#\/?/, '')
  if (raw === 'landing' || !raw) return 'landing'
  return VIEWS[raw] ? raw : 'landing'
}

export default function App() {
  const [activeView, setActiveView] = useState(readHashView)
  const [roleMode,   setRoleMode]   = useState(() => (RECRUITER_VIEWS.has(readHashView()) ? 'recruiter' : 'applicant'))
  const [darkMode,   setDarkMode]   = useState(false)
  const [cmdOpen,    setCmdOpen]    = useState(false)

  useEffect(() => {
    const nextHash = activeView === 'landing' ? '' : `#/${activeView}`
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash || window.location.pathname)
    }
  }, [activeView])

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    document.body.style.backgroundColor = activeView === 'landing' ? '#ffffff' : (darkMode ? '#04080f' : '#f6f4f0')
    document.body.style.backgroundImage = 'none'
    document.body.classList.toggle('theme-dark', darkMode && activeView !== 'landing')
    document.body.classList.toggle('theme-light', !darkMode || activeView === 'landing')
  }, [darkMode, activeView])

  const goToTargetView = (targetView = 'profile', explicitRole) => {
    const resolved = targetView === 'landing' ? 'landing' : (VIEWS[targetView] ? targetView : 'profile')
    setActiveView(resolved)
    if (explicitRole) {
      setRoleMode(explicitRole)
    } else if (resolved !== 'landing') {
      setRoleMode(RECRUITER_VIEWS.has(resolved) ? 'recruiter' : 'applicant')
    }
  }

  if (activeView === 'landing') {
    return (
      <ProfileProvider>
        <ErrorBoundary key="landing-boundary">
          <LandingPage onEnter={goToTargetView} onOpenCommand={() => setCmdOpen(true)} darkMode={darkMode} />
          <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} onNavigate={goToTargetView} />
        </ErrorBoundary>
      </ProfileProvider>
    )
  }

  const ActiveComponent = VIEWS[activeView] || ProfileBuilder

  return (
    <ProfileProvider>
      <div className={`flex min-h-screen font-sans transition-colors duration-300 ${
      darkMode ? 'bg-[#04080f] text-slate-100' : 'bg-[#f6f4f0] text-[#0f0f0f]'
    }`}>
      <LeftSidebarRail
        activeView={activeView}
        setActiveView={goToTargetView}
        roleMode={roleMode}
        setRoleMode={setRoleMode}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      <div className="flex flex-1 flex-col md:ml-[72px] pb-16 md:pb-0 min-h-screen">
        <Navbar
          activeView={activeView}
          setActiveView={goToTargetView}
          roleMode={roleMode}
          setRoleMode={setRoleMode}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          onOpenCommand={() => setCmdOpen(true)}
        />

        <main className="flex-1 overflow-y-auto px-6 py-8 sm:px-10">
          <div className="mx-auto w-full max-w-screen-xl">
            <ErrorBoundary key={activeView}>
              <ActiveComponent key={activeView} onEnter={goToTargetView} darkMode={darkMode} />
            </ErrorBoundary>
          </div>
        </main>
      </div>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} onNavigate={goToTargetView} />
      </div>
    </ProfileProvider>
  )
}
