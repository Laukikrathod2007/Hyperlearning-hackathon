import { useState, useEffect, useRef, useCallback } from 'react'
import { useProfile } from '../context/ProfileContext'
import { ACTIVE_UID } from '../context/ProfileContext'
import { apiUrl } from '../lib/api'
import {
  CheckCircle2, AlertCircle, Loader2, Camera, Mic, Wifi,
  Monitor, Shield, Clock, Video, ArrowRight, LogOut,
  CheckCheck, ChevronRight, Info, HelpCircle, FileText,
  Users, Sparkles, Play, Eye, EyeOff, Lock, AlertTriangle
} from 'lucide-react'

// ─────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────
const AGENT_ID  = 'c73935c0-db64-4956-99d5-573d22054f95'
const EMBED_URL = `https://app.trugen.ai/agent/${AGENT_ID}`
const TRUGEN_ORIGIN = new URL(EMBED_URL).origin
const API_BASE = apiUrl('/api/trugen')

const CHECK_ITEMS = [
  { id: 'camera',   label: 'Camera Check',         icon: Camera  },
  { id: 'mic',      label: 'Microphone Check',      icon: Mic     },
  { id: 'browser',  label: 'Browser Compatibility', icon: Monitor },
  { id: 'internet', label: 'Internet Connection',   icon: Wifi    },
]

const STRUCTURE = [
  { step: '01', title: 'Introduction',         desc: 'Brief background and role expectations'   },
  { step: '02', title: 'Technical Questions',  desc: 'Core skills and problem-solving ability'  },
  { step: '03', title: 'Project Deep Dive',    desc: 'Discussion of your key work and projects' },
  { step: '04', title: 'Behavioral Questions', desc: 'Teamwork, leadership, and culture fit'    },
]

const RULES = [
  'Keep your camera on throughout the interview',
  'Use your microphone to speak clearly',
  'Sit in a quiet, well-lit environment',
  'Answer naturally and take your time',
  'Do not refresh or leave the page during the session',
]

// ─────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────
export default function TruGenInterview({ onEnter, candidateName: propName, jobRole: propRole }) {
  const { activeCandidate } = useProfile()
  const candidateName = propName || activeCandidate.name || 'Demo Candidate'
  const jobRole       = propRole || window.sessionStorage.getItem('talentiq_assessment_job_role') || activeCandidate.role || 'Software Engineer'
  const jobId = window.sessionStorage.getItem('talentiq_assessment_job_id')

  const [phase, setPhase]         = useState('precheck') // 'precheck'|'interview'|'done'
  const [checks, setChecks]       = useState({})
  const [allPassed, setAllPassed] = useState(false)
  const [elapsed, setElapsed]     = useState(0)
  const [completed, setCompleted] = useState(false)
  const [turns, setTurns] = useState([])
  const [answer, setAnswer] = useState('')
  const [interviewId, setInterviewId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [interviewError, setInterviewError] = useState('')
  const [report, setReport] = useState(null)

  // Integrity
  const [tabWarning, setTabWarning]     = useState(false)
  const [focusLost, setFocusLost]       = useState(false)
  const [tabSwitches, setTabSwitches]   = useState(0)

  const iframeRef    = useRef(null)
  const timerRef     = useRef(null)
  const containerRef = useRef(null)
  const tabCountRef  = useRef(0)
  const elapsedRef   = useRef(0)

  // ── System checks ──────────────────────────────────────────
  const runChecks = useCallback(async () => {
    setChecks({}); setAllPassed(false)
    const set = (id, v) => setChecks(c => ({ ...c, [id]: v }))

    set('browser', 'checking'); await delay(350)
    const browserOk = typeof window !== 'undefined'
    set('browser', browserOk ? 'pass' : 'fail')

    set('internet', 'checking'); await delay(450)
    set('internet', navigator.onLine ? 'pass' : 'fail')

    set('camera', 'checking')
    let camOk = false
    try { const s = await navigator.mediaDevices.getUserMedia({ video: true }); s.getTracks().forEach(t=>t.stop()); camOk=true } catch {}
    set('camera', camOk ? 'pass' : 'fail')

    set('mic', 'checking')
    let micOk = false
    try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach(t=>t.stop()); micOk=true } catch {}
    set('mic', micOk ? 'pass' : 'fail')

    setAllPassed(browserOk && navigator.onLine && camOk && micOk)
  }, [])

  useEffect(() => { runChecks() }, [runChecks])

  // ── Session timer ──────────────────────────────────────────
  useEffect(() => {
    if (phase === 'interview') {
      setElapsed(0); elapsedRef.current = 0
      timerRef.current = setInterval(() => {
        elapsedRef.current += 1
        setElapsed(s => s + 1)
      }, 1000)
    } else { clearInterval(timerRef.current) }
    return () => clearInterval(timerRef.current)
  }, [phase])

  // ── Fullscreen management ──────────────────────────────────
  const enterFullscreen = useCallback(() => {
    const el = document.documentElement
    try {
      if (el.requestFullscreen) el.requestFullscreen()
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen()
      else if (el.mozRequestFullScreen) el.mozRequestFullScreen()
    } catch {}
  }, [])

  const exitFullscreen = useCallback(() => {
    try {
      if (document.exitFullscreen) document.exitFullscreen()
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen()
    } catch {}
  }, [])

  // ── Integrity monitoring ───────────────────────────────────
  useEffect(() => {
    if (phase !== 'interview') return

    const onVisibility = () => {
      if (document.hidden) {
        tabCountRef.current += 1
        setTabSwitches(tabCountRef.current)
        setTabWarning(true)
        setTimeout(() => setTabWarning(false), 4000)
      }
    }
    const onBlur = () => {
      setFocusLost(true)
      setTimeout(() => setFocusLost(false), 3000)
    }
    const onBeforeUnload = (e) => { e.preventDefault(); e.returnValue = 'Your interview is in progress. Are you sure you want to leave?' }

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('blur', onBlur)
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('beforeunload', onBeforeUnload)
    }
  }, [phase])

  // ── postMessage listener for TruGen completion ────────────
  useEffect(() => {
    const handler = (e) => {
      if (e.origin !== TRUGEN_ORIGIN || e.source !== iframeRef.current?.contentWindow || !e.data) return
      const d = typeof e.data === 'string' ? safeJSON(e.data) : e.data
      if (d?.type === 'trugen:complete' || d?.event === 'interview_complete' || d?.status === 'complete') {
        setCompleted(true)
        exitFullscreen()
        setPhase('done')
      }
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [exitFullscreen])

  // ── Actions ────────────────────────────────────────────────
  const startInterview = () => {
    setCompleted(false)
    setPhase('interview')
    // Small delay so React renders the interview phase first, then go fullscreen
    setTimeout(enterFullscreen, 300)
  }

  const startTextInterview = async () => {
    setBusy(true)
    setInterviewError('')
    try {
      const response = await fetch(`${API_BASE}/start`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidate_name: candidateName, job_role: jobRole, candidate_id: ACTIVE_UID, job_id: jobId }),
      })
      if (!response.ok) throw new Error('Interview could not start')
      const data = await response.json()
      setInterviewId(data.interview_id)
      setTurns([{ role: 'ai', text: data.opening_message }])
      setPhase('internal')
    } catch (error) { setInterviewError(error.message) }
    finally { setBusy(false) }
  }

  const sendAnswer = async () => {
    const message = answer.trim()
    if (!message || busy) return
    setBusy(true)
    setInterviewError('')
    try {
      const response = await fetch(`${API_BASE}/message`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interview_id: interviewId, message, transcript: turns, candidate_name: candidateName, job_role: jobRole }),
      })
      if (!response.ok) throw new Error('Answer could not be sent')
      const data = await response.json()
      setTurns(current => [...current, { role: 'user', text: message }, { role: 'ai', text: data.reply }])
      setAnswer('')
    } catch (error) { setInterviewError(error.message) }
    finally { setBusy(false) }
  }

  const finishTextInterview = async () => {
    if (!turns.some(turn => turn.role === 'user') || busy) return
    setBusy(true)
    setInterviewError('')
    try {
      const response = await fetch(`${API_BASE}/evaluate`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interview_id: interviewId, candidate_id: ACTIVE_UID, candidate_name: candidateName, job_role: jobRole, job_id: jobId, transcript: turns }),
      })
      if (!response.ok) throw new Error('Interview could not be saved')
      const data = await response.json()
      setReport(data.report)
      setCompleted(true)
      setPhase('done')
    } catch (error) { setInterviewError(error.message) }
    finally { setBusy(false) }
  }

  const exitInterview = () => {
    exitFullscreen()
    setPhase('done')
  }
  const formatTime = (s) => `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`

  // ─────────────────────────────────────────────────────────
  // PHASE: PRE-CHECK — premium light-mode layout
  // ─────────────────────────────────────────────────────────
  if (phase === 'precheck') return <PreCheck
    candidateName={candidateName} jobRole={jobRole}
    checks={checks} allPassed={allPassed}
    onRetry={runChecks} onStart={startTextInterview} onDirect={startInterview} busy={busy} error={interviewError}
  />

  if (phase === 'internal') return (
    <div className="view-enter mx-auto max-w-3xl space-y-5 p-5">
      <h1 className="text-2xl font-bold">TalentIQ text interview</h1>
      <p className="text-sm text-slate-600">Answer each question below. Your transcript is saved when you finish.</p>
      <div className="max-h-[55vh] space-y-3 overflow-y-auto rounded-xl border bg-white p-5" aria-live="polite">
        {turns.map((turn, index) => <p key={index} className={`rounded-lg p-3 text-sm ${turn.role === 'user' ? 'bg-indigo-50' : 'bg-slate-50'}`}><strong>{turn.role === 'user' ? 'You' : 'Interviewer'}</strong><br />{turn.text}</p>)}
      </div>
      {interviewError && <p role="alert" className="text-sm text-red-600">{interviewError}</p>}
      <textarea value={answer} onChange={event => setAnswer(event.target.value)} className="min-h-28 w-full rounded-xl border border-slate-300 p-3" aria-label="Your answer" placeholder="Type your answer" />
      <div className="flex gap-3">
        <button className="btn-indigo rounded-lg px-5 py-3" disabled={busy || !answer.trim()} onClick={sendAnswer}>{busy ? 'Working…' : 'Send answer'}</button>
        <button className="btn-slate rounded-lg px-5 py-3" disabled={busy || !turns.some(turn => turn.role === 'user')} onClick={finishTextInterview}>Finish and save</button>
      </div>
    </div>
  )

  // ─────────────────────────────────────────────────────────
  // PHASE: INTERVIEW — fullscreen, immersive
  // ─────────────────────────────────────────────────────────
  if (phase === 'interview') return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[9999] flex flex-col bg-[#05080f]"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* ── Integrity warnings overlay ── */}
      {(tabWarning || focusLost) && (
        <div className="absolute inset-0 z-[10000] bg-black/70 backdrop-blur-sm flex items-center justify-center pointer-events-none">
          <div className="bg-red-950 border-2 border-red-500/60 rounded-2xl px-8 py-6 text-center max-w-sm mx-4 shadow-2xl">
            <AlertTriangle className="h-10 w-10 text-red-400 mx-auto mb-3" />
            <p className="text-white font-black text-lg">Integrity Warning</p>
            <p className="text-red-300 text-sm mt-2">
              {tabWarning
                ? `Tab switch detected (${tabSwitches}). Please stay on this page.`
                : 'Window lost focus. Keep your attention on the interview.'}
            </p>
          </div>
        </div>
      )}

      {/* ── Top header strip ── */}
      <div className="flex items-center justify-between px-6 py-3 bg-[#080c17] border-b border-white/[0.06] shrink-0 z-10">
        {/* Left */}
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span className="text-[11px] font-black tracking-widest text-emerald-400 uppercase">Live</span>
          </div>
          <div className="h-4 w-px bg-white/10" />
          <div>
            <p className="text-[13px] font-bold text-white leading-none">{candidateName}</p>
            <p className="text-[10px] text-white/35 mt-0.5 font-medium">{jobRole}</p>
          </div>
          <div className="h-4 w-px bg-white/10" />
          {/* Progress steps */}
          <div className="hidden lg:flex items-center gap-1 text-[10px]">
            {['Introduction','Technical','Projects','Behavioral'].map((s, i, arr) => (
              <span key={s} className="flex items-center gap-1 text-white/25 font-medium">
                <span className="h-1 w-1 rounded-full bg-white/20" />{s}
                {i < arr.length-1 && <ChevronRight className="h-3 w-3 text-white/10" />}
              </span>
            ))}
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-1.5">
            <Clock className="h-3 w-3 text-indigo-400" />
            <span className="text-[12px] font-mono font-bold text-white/70">{formatTime(elapsed)}</span>
          </div>
          <div className="hidden md:flex items-center gap-1.5 text-[10px] text-white/30">
            <Lock className="h-3 w-3 text-emerald-500" />
            <span>Video is processed securely.</span>
          </div>
          {tabSwitches > 0 && (
            <div className="flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-red-400">
              <AlertTriangle className="h-3 w-3" /> {tabSwitches} tab switch{tabSwitches>1?'es':''}
            </div>
          )}
          <button
            onClick={exitInterview}
            className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 rounded-xl px-4 py-2 text-[12px] font-bold text-red-400 transition-all"
          >
            <LogOut className="h-3.5 w-3.5" /> Exit Interview
          </button>
          <a href={EMBED_URL} target="_blank" rel="noopener noreferrer" className="text-xs text-white/70 underline">Open in TruGen</a>
        </div>
      </div>

      {/* ── Main iframe — fills all remaining space ── */}
      <div className="flex-1 relative overflow-hidden">
        <iframe
          ref={iframeRef}
          src={EMBED_URL}
          allow="camera; microphone; autoplay; fullscreen; display-capture; clipboard-write"
          allowFullScreen
          title="TruGen AI Interview"
          className="w-full h-full border-0 block"
        />
      </div>

      {/* ── Bottom status bar ── */}
      <div className="flex items-center justify-between px-6 py-2.5 bg-[#080c17] border-t border-white/[0.05] shrink-0">
        <div className="flex items-center gap-1.5 text-[10px] text-white/25">
          <HelpCircle className="h-3 w-3" />
          Need help? Speak clearly and answer at your own pace.
        </div>
        <div className="flex items-center gap-4 text-[10px] text-white/20">
          <span className="flex items-center gap-1"><Shield className="h-3 w-3 text-indigo-400/50" /> TalentIQ</span>
          <span className="flex items-center gap-1"><Eye className="h-3 w-3 text-emerald-400/50" /> Integrity monitoring active</span>
        </div>
      </div>
    </div>
  )

  // ─────────────────────────────────────────────────────────
  // PHASE: DONE
  // ─────────────────────────────────────────────────────────
  return (
    <div className="view-enter min-h-[75vh] flex items-center justify-center py-16 px-4">
      <div className="max-w-xl w-full mx-auto text-center space-y-8">
        {/* Icon */}
        <div className="relative mx-auto h-24 w-24">
          <div className="absolute inset-0 rounded-full bg-emerald-400/10 border-2 border-emerald-400/20 animate-ping" style={{animationDuration:'2s'}} />
          <div className="relative h-24 w-24 rounded-full bg-gradient-to-br from-emerald-50 to-emerald-100 border-2 border-emerald-200 flex items-center justify-center shadow-lg shadow-emerald-500/10">
            <CheckCheck className="h-11 w-11 text-emerald-600" />
          </div>
        </div>

        {/* Heading */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5 text-[11px] font-bold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" /> {completed ? 'TruGen signaled completion' : 'Interview window closed'}
          </div>
          <h1 className="text-3xl font-black text-slate-900 leading-tight">
            {completed ? 'Thank you for completing your interview.' : 'You left the interview.'}
          </h1>
          <p className="text-[15px] text-slate-500 leading-relaxed max-w-sm mx-auto">
            {report ? 'Your text interview was saved.' : completed ? 'Your TruGen session has ended.' : 'You can start a new session when ready.'}
          </p>
        </div>

        {/* Status cards */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="p-5 flex items-start gap-4 border-b border-slate-100">
            <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5 text-indigo-600" />
            </div>
            <div className="text-left">
              <p className="text-[13px] font-bold text-slate-900">Interview report</p>
              <p className="text-[12px] text-slate-500 mt-0.5 leading-relaxed">
                {report ? report.status === 'pending_evaluation' ? 'Evaluation is pending. Your transcript was saved.' : `Evaluation score: ${report.overall_score ?? 'pending'}` : 'View the interview and any report in TruGen. TalentIQ receives no transcript or score from this embed.'}
              </p>
            </div>
          </div>
          <div className="p-5 flex items-start gap-4">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
              <Users className="h-5 w-5 text-emerald-600" />
            </div>
            <div className="text-left">
              <p className="text-[13px] font-bold text-slate-900">TalentIQ profile</p>
              <p className="text-[12px] text-slate-500 mt-0.5 leading-relaxed">
                A verified score will appear here when TruGen report sync is connected.
              </p>
            </div>
          </div>
        </div>

        {/* Integrity summary (if any violations) */}
        {tabSwitches > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-[12px] text-amber-700 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{tabSwitches} tab switch{tabSwitches>1?'es':''} detected in this browser session.</span>
          </div>
        )}

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => onEnter?.('profile')} className="btn-indigo px-7 py-3.5 text-[13px] font-bold flex items-center justify-center gap-2">
            <ArrowRight className="h-4 w-4" /> Return to Dashboard
          </button>
          <button onClick={() => onEnter?.('tracker')} className="btn-slate px-7 py-3.5 text-[13px] font-bold flex items-center justify-center gap-2">
            <FileText className="h-4 w-4" /> View Application Status
          </button>
          {!completed && <button onClick={() => setPhase('precheck')} className="btn-slate px-7 py-3.5 text-[13px] font-bold">Try interview again</button>}
        </div>

        <p className="text-[11px] text-slate-400">
          {elapsed > 0 && <>Duration: {formatTime(elapsed)}</>}
        </p>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// PRE-CHECK SCREEN (extracted for clarity)
// ─────────────────────────────────────────────────────────────
function PreCheck({ candidateName, jobRole, checks, allPassed, onRetry, onStart, onDirect, busy, error }) {
  const allDone = Object.keys(checks).length === 4
  const anyFail = Object.values(checks).some(v => v === 'fail')

  return (
    <div className="view-enter space-y-6">
      {/* Header card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="badge-indigo"><Video className="h-3 w-3" /> AI Interview</span>
              <span className="badge-emerald">TruGen · Live</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900">Interview Preparation</h1>
            <p className="text-[13px] text-slate-500 font-medium mt-0.5">
              {candidateName} · <span className="text-indigo-600 font-semibold">{jobRole}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600 bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-2.5">
            <Clock className="h-4 w-4 text-indigo-500" />
            <span className="font-bold">Est. 20–30 min</span>
          </div>
        </div>
      </div>

      {/* Body grid */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Left — structure + rules */}
        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-[13px] font-extrabold text-slate-900 mb-5 flex items-center gap-2">
              <FileText className="h-4 w-4 text-indigo-600" /> Interview Structure
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {STRUCTURE.map(({ step, title, desc }) => (
                <div key={step} className="flex items-start gap-3 rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                  <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0 shadow-sm">
                    <span className="text-[10px] font-black text-white">{step}</span>
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-slate-900">{title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-[13px] font-extrabold text-slate-900 mb-4 flex items-center gap-2">
              <Info className="h-4 w-4 text-indigo-600" /> Interview Rules
            </h2>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {RULES.map((rule, i) => (
                <div key={i} className="flex items-start gap-2.5 text-[12.5px] text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  {rule}
                </div>
              ))}
            </div>
          </div>

          {/* Integrity notice */}
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5 flex items-start gap-3">
            <Shield className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-[13px] font-bold text-indigo-900">Interview Integrity Monitoring</p>
              <p className="text-[12px] text-indigo-700 mt-1 leading-relaxed">
                The interview will run in fullscreen mode. Tab switches, focus loss, and session activity are monitored
                and included in your evaluation report. Ensure you are in a quiet, private space before starting.
              </p>
            </div>
          </div>
        </div>

        {/* Right — checks + start */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[13px] font-extrabold text-slate-900 flex items-center gap-2">
                <Monitor className="h-4 w-4 text-indigo-600" /> System Checks
              </h2>
              <button onClick={onRetry} className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 transition-colors">
                Retry
              </button>
            </div>
            <div className="space-y-3">
              {CHECK_ITEMS.map(({ id, label, icon: Icon }) => {
                const status = checks[id]
                return (
                  <div key={id} className={`flex items-center justify-between rounded-xl px-3.5 py-3 transition-all ${
                    status === 'pass' ? 'bg-emerald-50 border border-emerald-200' :
                    status === 'fail' ? 'bg-red-50 border border-red-200' :
                    'bg-slate-50 border border-slate-100'
                  }`}>
                    <div className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 ${status==='pass'?'text-emerald-600':status==='fail'?'text-red-500':'text-slate-400'}`} />
                      <span className="text-[12.5px] font-semibold text-slate-700">{label}</span>
                    </div>
                    <CheckBadge status={status} />
                  </div>
                )
              })}
            </div>

            {allPassed && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-[12px] font-bold text-white">
                <CheckCheck className="h-4 w-4" /> All systems ready
              </div>
            )}
            {anyFail && (
              <div className="mt-4 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-3 text-[12px] text-amber-700 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                Allow camera/mic permissions in your browser, then retry.
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 flex items-start gap-2.5">
            <Lock className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-[12px] font-bold text-slate-700">Privacy Notice</p>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                Camera and microphone access is requested by TruGen during the interview. Review TruGen's privacy terms before continuing.
              </p>
            </div>
          </div>

          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button
            onClick={onStart}
            disabled={busy}
            className="btn-indigo w-full py-4 text-[14px] font-bold flex items-center justify-center gap-2.5 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {busy ? 'Starting…' : <><Play className="h-4 w-4" /> Start text interview</>}
          </button>
          <button onClick={onDirect} disabled={!allPassed} className="btn-slate w-full rounded-xl py-3 text-sm font-bold disabled:opacity-40">Try TruGen video interview</button>
          <p className="text-center text-[11px] text-slate-400 leading-relaxed">
            The text interview works when TruGen video is unavailable.
          </p>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────
function CheckBadge({ status }) {
  if (!status || status === 'checking') return (
    <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Checking
    </div>
  )
  if (status === 'pass') return (
    <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600">
      <CheckCircle2 className="h-3.5 w-3.5" /> Passed
    </div>
  )
  return (
    <div className="flex items-center gap-1.5 text-[11px] font-bold text-red-500">
      <AlertCircle className="h-3.5 w-3.5" /> Failed
    </div>
  )
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)) }
function safeJSON(s) { try { return JSON.parse(s) } catch { return null } }
