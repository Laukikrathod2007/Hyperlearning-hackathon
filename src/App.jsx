import { useState, useEffect, lazy, Suspense } from 'react'
import Navbar, { destinations } from './components/Navbar'
import LandingPage from './components/LandingPage'
import Stage from './components/Stage'
import './workspace.css'
import '@fontsource/cinzel/latin-400.css'
import '@fontsource-variable/manrope/index.css'
import './atmosphere.css'
import './journey.css'
const ProfileBuilder = lazy(() => import('./components/ProfileBuilder')) // M01 — Profile Builder
const CareerGuidance = lazy(() => import('./components/CareerGuidance')) // M04 — Career Guidance
const RecruiterStudio = lazy(() => import('./components/RecruiterStudio')) // M08 — Recruiter Studio
const TruGenInterview = lazy(() => import('./components/TruGenInterview')) // M07 — TruGen AI Interview
const PitchAnalyzer = lazy(() => import('./components/PitchAnalyzer')) // M09 — PPT Analyzer
const FraudGuard = lazy(() => import('./components/FraudGuard')) // M10 — Git-Forensics
const HackathonPipeline = lazy(() => import('./components/HackathonPipeline')) // M11 — Hackathon Pipeline
const MultiAgentSwarm = lazy(() => import('./components/MultiAgentSwarm')) // Bonus — AI Swarm
const MercorExploreView = lazy(() => import('./components/MercorExploreView')) // Legacy — Job Search
const TuringJobCloud = lazy(() => import('./components/TuringJobCloud')) // Legacy — Job Cloud
const CodilitySandboxView = lazy(() => import('./components/CodilitySandboxView')) // Legacy — Code Sandbox
const ApplicationTracker = lazy(() => import('./components/ApplicationTracker')) // Legacy — Applications
import ErrorBoundary from './components/ErrorBoundary'

// ═══════════════════════════════════════════════════════════════
// MODULE ROUTING — Add new modules here only.
// Each module: key = route name, value = component.
// DO NOT edit anything else in this file unless you're the merge lead.
// ═══════════════════════════════════════════════════════════════
const VIEWS = {
  // —— Applicant views ——
  profile: ProfileBuilder, // M01 — Identity Resolution
  career: CareerGuidance, // M04 — AI Career Guidance
  home: ProfileBuilder, // M01 — Same, quick-access alias

  // —— Recruiter views ——
  recruiter: RecruiterStudio, // M12 — Recruiter Studio + Pipeline
  trugen: TruGenInterview, // M07 — TruGen AI Video Interview Agent
  pitch: PitchAnalyzer, // M09 — AI PPT Analyzer
  fraud: FraudGuard, // M10 — Trust & Git-Forensics
  hackathon: HackathonPipeline, // M11 — Hackathon-to-Hiring Pipeline
  swarm: MultiAgentSwarm, // Bonus — Multi-Agent AI Swarm

  // —— Legacy / utility views ——
  mercor: MercorExploreView, // Job explore
  turing: TuringJobCloud, // Developer cloud
  skills: lazy(() => import('./components/SkillVerification')),
  codility: CodilitySandboxView, // Code sandbox
  tracker: ApplicationTracker, // Application tracker
}

function route() {
  if (location.pathname.endsWith('/auth/github/callback') && location.search.includes('code=')) {
    return { mode: 'applicant', view: 'profile' }
  }
  const [, mode, view, roleId] = location.hash.split('/')
  return destinations[mode]?.some?.(([key]) => key === view)
    ? { mode, view, roleId }
    : { mode: 'applicant', view: 'landing' }
}

export default function App() {
  const [{ mode, view, roleId }, setRoute] = useState(route)
  useEffect(() => {
    const sync = () => setRoute(route())
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])
  useEffect(() => {
    const label = destinations[mode].find(([id]) => id === view)?.[1]
    document.title = label ? label + ' · TalentIQ' : 'TalentIQ — Engineering careers'
    if (view !== 'landing' || !location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
    if (view === 'landing' && location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [view, mode, roleId])
  function enter(target, id) {
    const next = destinations[mode].some(([key]) => key === target)
      ? mode
      : destinations.recruiter.some(([key]) => key === target)
        ? 'recruiter'
        : 'applicant'
    const hash =
      target === 'match'
        ? '#match'
        : target === 'landing'
          ? ''
          : '#/' + next + '/' + target + (id ? '/' + id : '')
    if (location.hash !== hash) history.pushState(null, '', '/' + hash)
    setRoute(route())
  }
  const Page = VIEWS[view]
  return (
    <Stage view={view} roleId={roleId}>
      {!Page ? (
        <ErrorBoundary>
          <LandingPage onEnter={enter} />
        </ErrorBoundary>
      ) : (
        <div className="studio" data-page={view}>
          <Navbar active={view} mode={mode} enter={enter} />
          <main className="work" key={mode + view + roleId}>
            <ErrorBoundary>
              <Suspense
                fallback={
                  <div className="wait" role="status">
                    Loading workspace…
                  </div>
                }
              >
                <Page darkMode roleId={roleId} onEnter={enter} />
              </Suspense>
            </ErrorBoundary>
          </main>
        </div>
      )}
    </Stage>
  )
}
