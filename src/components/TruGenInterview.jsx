import MiaCall from './MiaCall'
import MotionCanvas from './MotionCanvas'
import { soundField } from './scenes'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useProfile } from '../context/ProfileContext'
import { ACTIVE_UID } from '../context/ProfileContext'
import { apiUrl } from '../lib/api'
import { useJobs } from './records'
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  Camera,
  Mic,
  Wifi,
  Monitor,
  Shield,
  Clock,
  Video,
  ArrowRight,
  LogOut,
  CheckCheck,
  ChevronRight,
  Info,
  HelpCircle,
  FileText,
  Users,
  Sparkles,
  Play,
  Eye,
  EyeOff,
  Lock,
  AlertTriangle,
} from 'lucide-react'

// ─────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────
const AGENT_ID = 'c73935c0-db64-4956-99d5-573d22054f95'
const EMBED_URL = `https://app.trugen.ai/agent/${AGENT_ID}`
const TRUGEN_ORIGIN = new URL(EMBED_URL).origin
const API_BASE = apiUrl('/api/trugen')

const CHECK_ITEMS = [
  { id: 'camera', label: 'Camera Check', icon: Camera },
  { id: 'mic', label: 'Microphone Check', icon: Mic },
  { id: 'browser', label: 'Browser Compatibility', icon: Monitor },
  { id: 'internet', label: 'Internet Connection', icon: Wifi },
]

const STRUCTURE = [
  { step: '01', title: 'Introduction', desc: 'Brief background and role expectations' },
  { step: '02', title: 'Technical Questions', desc: 'Core skills and problem-solving ability' },
  { step: '03', title: 'Project Deep Dive', desc: 'Discussion of your key work and projects' },
  { step: '04', title: 'Behavioral Questions', desc: 'Teamwork, leadership, and culture fit' },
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
export default function TruGenInterview({
  onEnter,
  candidateName: propName,
  jobRole: propRole,
  roleId: jobId,
}) {
  const { activeCandidate, refreshVerifications } = useProfile()
  const candidateName = propName || activeCandidate.name || 'Demo Candidate'
  const { roles } = useJobs()
  const jobRole =
    propRole || roles.find((job) => job.id === jobId)?.title || activeCandidate.role || 'Software Engineer'

  const [phase, setPhase] = useState('precheck') // 'precheck'|'interview'|'done'
  const [checks, setChecks] = useState({})
  const [allPassed, setAllPassed] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [turns, setTurns] = useState([])
  const [answer, setAnswer] = useState('')
  const [interviewId, setInterviewId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [interviewError, setInterviewError] = useState('')
  const [report, setReport] = useState(null)

  // Integrity
  const [tabWarning, setTabWarning] = useState(false)
  const [focusLost, setFocusLost] = useState(false)
  const [tabSwitches, setTabSwitches] = useState(0)

  const iframeRef = useRef(null)
  const timerRef = useRef(null)
  const containerRef = useRef(null)
  const tabCountRef = useRef(0)
  const elapsedRef = useRef(0)

  // ── System checks ──────────────────────────────────────────
  const runChecks = useCallback(async () => {
    setChecks({})
    setAllPassed(false)
    const set = (id, v) => setChecks((c) => ({ ...c, [id]: v }))

    set('browser', 'checking')
    await delay(350)
    const browserOk = typeof window !== 'undefined'
    set('browser', browserOk ? 'pass' : 'fail')

    set('internet', 'checking')
    await delay(450)
    set('internet', navigator.onLine ? 'pass' : 'fail')

    set('camera', 'checking')
    let camOk = false
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true })
      s.getTracks().forEach((t) => t.stop())
      camOk = true
    } catch {}
    set('camera', camOk ? 'pass' : 'fail')

    set('mic', 'checking')
    let micOk = false
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true })
      s.getTracks().forEach((t) => t.stop())
      micOk = true
    } catch {}
    set('mic', micOk ? 'pass' : 'fail')

    setAllPassed(browserOk && navigator.onLine && camOk && micOk)
  }, [])

  // ── Session timer ──────────────────────────────────────────
  useEffect(() => {
    if (phase === 'interview') {
      setElapsed(0)
      elapsedRef.current = 0
      timerRef.current = setInterval(() => {
        elapsedRef.current += 1
        setElapsed((s) => s + 1)
      }, 1000)
    } else {
      clearInterval(timerRef.current)
    }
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
    const onBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = 'Your interview is in progress. Are you sure you want to leave?'
    }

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
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate_name: candidateName,
          job_role: jobRole,
          candidate_id: ACTIVE_UID,
          job_id: jobId,
        }),
      })
      if (!response.ok) throw new Error('Interview could not start')
      const data = await response.json()
      setInterviewId(data.interview_id)
      setTurns([{ role: 'ai', text: data.opening_message }])
      setPhase('internal')
    } catch (error) {
      setInterviewError(error.message)
    } finally {
      setBusy(false)
    }
  }

  const sendAnswer = async () => {
    const message = answer.trim()
    if (!message || busy) return
    setBusy(true)
    setInterviewError('')
    try {
      const response = await fetch(`${API_BASE}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interview_id: interviewId,
          message,
          transcript: turns,
          candidate_name: candidateName,
          job_role: jobRole,
        }),
      })
      if (!response.ok) throw new Error('Answer could not be sent')
      const data = await response.json()
      setTurns((current) => [...current, { role: 'user', text: message }, { role: 'ai', text: data.reply }])
      setAnswer('')
    } catch (error) {
      setInterviewError(error.message)
    } finally {
      setBusy(false)
    }
  }

  const finishTextInterview = async () => {
    if (!turns.some((turn) => turn.role === 'user') || busy) return
    setBusy(true)
    setInterviewError('')
    try {
      const response = await fetch(`${API_BASE}/evaluate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interview_id: interviewId,
          candidate_id: ACTIVE_UID,
          candidate_name: candidateName,
          job_role: jobRole,
          job_id: jobId,
          transcript: turns,
        }),
      })
      if (!response.ok) throw new Error('Interview could not be saved')
      const data = await response.json()
      if (!data.saved?.id) throw new Error('Could not confirm that the transcript was saved')
      setReport(data.report)
      refreshVerifications()
      setCompleted(true)
      setPhase('done')
    } catch (error) {
      setInterviewError(error.message)
    } finally {
      setBusy(false)
    }
  }

  const exitInterview = () => {
    exitFullscreen()
    setPhase('done')
  }
  const formatTime = (s) => `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`

  // ─────────────────────────────────────────────────────────
  // PHASE: PRE-CHECK — premium light-mode layout
  // ─────────────────────────────────────────────────────────

  if (phase === 'precheck')
    return (
      <PreCheck
        candidateName={candidateName}
        jobRole={jobRole}
        checks={checks}
        allPassed={allPassed}
        onRetry={runChecks}
        onStart={startInterview}
        onText={startTextInterview}
        busy={busy}
        error={interviewError}
      />
    )
  if (phase === 'internal')
    return (
      <div className="integrated view-enter mx-auto max-w-3xl space-y-5 p-5">
        <MotionCanvas create={soundField} value={{ index: turns.length, running: busy }} />
        <h1 className="text-2xl font-bold">TalentIQ text interview</h1>
        <p className="text-sm text-slate-600">
          Answer each question below. Your transcript is saved when you finish.
        </p>
        <div
          className="max-h-[55vh] space-y-3 overflow-y-auto rounded-xl border bg-white p-5"
          aria-live="polite"
        >
          {turns.map((turn, index) => (
            <p
              key={index}
              className={`rounded-lg p-3 text-sm ${turn.role === 'user' ? 'bg-indigo-50' : 'bg-slate-50'}`}
            >
              <strong>{turn.role === 'user' ? 'You' : 'Interviewer'}</strong>
              <br />
              {turn.text}
            </p>
          ))}
        </div>
        {interviewError && (
          <p role="alert" className="text-sm text-red-600">
            {interviewError}
          </p>
        )}
        <textarea
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          className="min-h-28 w-full rounded-xl border border-slate-300 p-3"
          aria-label="Your answer"
          placeholder="Type your answer"
        />
        <div className="flex gap-3">
          <button
            className="btn-indigo rounded-lg px-5 py-3"
            disabled={busy || !answer.trim()}
            onClick={sendAnswer}
          >
            {busy ? 'Working…' : 'Send answer'}
          </button>
          <button
            className="btn-slate rounded-lg px-5 py-3"
            disabled={busy || !turns.some((turn) => turn.role === 'user')}
            onClick={finishTextInterview}
          >
            Finish and save
          </button>
        </div>
      </div>
    )

  // ─────────────────────────────────────────────────────────
  // PHASE: INTERVIEW — fullscreen, immersive
  // ─────────────────────────────────────────────────────────
  if (phase === 'interview')
    return (
      <div ref={containerRef} className="fixed inset-0 z-[9999] flex flex-col bg-[#0e0a07]">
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
        <div className="flex items-center justify-between px-6 py-3 bg-[#17100d] border-b border-white/[0.06] shrink-0 z-10">
          {/* Left */}
          <div className="hidden sm:flex items-center gap-5">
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
              {['Introduction', 'Technical', 'Projects', 'Behavioral'].map((s, i, arr) => (
                <span key={s} className="flex items-center gap-1 text-white/25 font-medium">
                  <span className="h-1 w-1 rounded-full bg-white/20" />
                  {s}
                  {i < arr.length - 1 && <ChevronRight className="h-3 w-3 text-white/10" />}
                </span>
              ))}
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-1.5">
              <Clock className="h-3 w-3 text-amber-200" />
              <span className="text-[12px] font-mono font-bold text-white/70">{formatTime(elapsed)}</span>
            </div>
            <div className="hidden md:flex items-center gap-1.5 text-[10px] text-white/30">
              <Lock className="h-3 w-3 text-emerald-500" />
              <span>Video is processed securely.</span>
            </div>
            {tabSwitches > 0 && (
              <div className="flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-red-400">
                <AlertTriangle className="h-3 w-3" /> {tabSwitches} tab switch{tabSwitches > 1 ? 'es' : ''}
              </div>
            )}
            <button
              onClick={exitInterview}
              className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 rounded-xl px-4 py-2 text-[12px] font-bold text-red-400 transition-all"
            >
              <LogOut className="h-3.5 w-3.5" /> Exit Interview
            </button>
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
        <div className="flex items-center justify-between px-6 py-2.5 bg-[#17100d] border-t border-white/[0.05] shrink-0">
          <div className="flex items-center gap-1.5 text-[10px] text-white/25">
            <HelpCircle className="h-3 w-3" />
            Need help? Speak clearly and answer at your own pace.
          </div>
          <div className="flex items-center gap-4 text-[10px] text-white/20">
            <span className="flex items-center gap-1">
              <Shield className="h-3 w-3 text-amber-200/50" /> TalentIQ
            </span>
            <span className="flex items-center gap-1">
              <Eye className="h-3 w-3 text-emerald-400/50" /> Integrity monitoring active
            </span>
          </div>
        </div>
      </div>
    )

  // ─────────────────────────────────────────────────────────
  // PHASE: DONE
  // ─────────────────────────────────────────────────────────
  return (
    <div className="integrated view-enter min-h-[75vh] flex items-center justify-center py-16 px-4">
      <div className="max-w-xl w-full mx-auto text-center space-y-8">
        <div className="space-y-3">
          {busy ? <Loader2 className="mx-auto animate-spin" /> : <CheckCheck className="mx-auto" />}
          <p className="eyebrow">Interview complete</p>
          <h1 className="subhead">Thank you for your time.</h1>
          <p className="caption mx-auto">
            {report ? 'Your transcript was saved.' : 'Your video session has ended.'}
          </p>
          {report && (
            <div className="space-y-3">
              {report.overall_score != null && <h2 className="subhead">{report.overall_score} / 100</h2>}
              <p>{report.summary || report.overall_feedback || 'Evaluation pending'}</p>
              {['strengths', 'areas_for_improvement'].map(
                (field) =>
                  Array.isArray(report[field]) && (
                    <section key={field}>
                      <h3>{field.replaceAll('_', ' ')}</h3>
                      {report[field].map((line, i) => (
                        <p key={i}>{String(line)}</p>
                      ))}
                    </section>
                  ),
              )}
            </div>
          )}
        </div>

        {tabSwitches > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-[12px] text-amber-700 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              {tabSwitches} tab switch{tabSwitches > 1 ? 'es' : ''} detected during your session. This has
              been recorded in the integrity report.
            </span>
          </div>
        )}

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
          <button onClick={() => onEnter?.('profile')} className="action">
            <ArrowRight className="h-4 w-4" /> Return to profile
          </button>
          <button onClick={() => onEnter?.('tracker', undefined)} className="subtle">
            <FileText className="h-4 w-4" /> View applications
          </button>
        </div>

        <p className="text-[11px] text-slate-400">
          {interviewId && <span className="font-mono">{interviewId}</span>}
          {elapsed > 0 && <> · Duration: {formatTime(elapsed)}</>}
        </p>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// PRE-CHECK SCREEN (extracted for clarity)
// ─────────────────────────────────────────────────────────────
function PreCheck({ candidateName, jobRole, checks, allPassed, onRetry, onStart, onText, busy, error }) {
  const [index, setIndex] = useState(0)
  const [remaining, setRemaining] = useState(60)
  const [running, run] = useState(false)
  const [live, setLive] = useState('mia')
  const [callOpen, setCallOpen] = useState(false)
  const checking = Object.values(checks).includes('checking')
  useEffect(() => {
    if (!running) return
    const end = Date.now() + remaining * 1000
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setRemaining(left)
      if (!left) run(false)
    }, 250)
    return () => clearInterval(timer)
  }, [running])
  function reset() {
    run(false)
    setRemaining(60)
  }
  return (
    <div className="interview">
      <div className="flex-line between">
        <h1 className="subhead">Interview room</h1>
        <div className="tabs">
          {[['mia', 'Video'], [0, 'Warm-up'], [1, 'Text interview'], [2, 'TruGen']].map(([i, name]) => (
            <button
              key={name}
              disabled={busy}
              aria-pressed={live === i}
              onClick={() => {
                run(false)
                setLive(i)
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      {live === 'mia' ? (
        <section className="rehearse mia-lobby">
          {!callOpen && <MotionCanvas create={soundField} value={{ index: 1, running: false }} />}
          <div className="prompt">
            <p className="eyebrow">Video interview</p>
            <h2>Meet Mia.</h2>
            <p>{candidateName} · {jobRole}</p>
          </div>
          <div className="transport">
            <p>Open the preview, then choose Talk to Mia when you’re ready to speak.</p>
            <button className="action" aria-haspopup="dialog" onClick={() => setCallOpen(true)}>
              <Video size={18} /> Start Interview
            </button>
          </div>
          {callOpen && <MiaCall onDismiss={() => setCallOpen(false)} />}
        </section>
      ) : !live ? (
        <section className="rehearse">
          <MotionCanvas
            create={soundField}
            label="Next prompt"
            onSelect={
              running
                ? undefined
                : () => {
                    reset()
                    setIndex((index + 1) % questions.length)
                  }
            }
            value={{ index, running }}
          />
          <div className="prompt">
            <p className="mono">
              0{index + 1} / 04 &nbsp; {STRUCTURE[index].title}
            </p>
            <h2 key={index}>{questions[index]}</h2>
          </div>
          <div className="transport">
            <div className="flex-line between">
              <button className="action" onClick={() => (remaining ? run(!running) : reset())}>
                {running ? 'Pause' : !remaining ? 'Reset' : remaining === 60 ? 'Start 60s timer' : 'Resume'}
              </button>
              <span className="mono">
                {remaining === 60 ? '01:00' : '00:' + String(remaining).padStart(2, '0')}
              </span>
              <button
                onClick={() => {
                  reset()
                  setIndex((index + 1) % questions.length)
                }}
              >
                Next prompt <ArrowRight size={16} />
              </button>
            </div>
            <div className="time-line">
              <div style={{ width: ((60 - remaining) / 60) * 100 + '%' }} />
            </div>
            <p>Practice aloud. Camera and microphone are off.</p>
          </div>
        </section>
      ) : live === 1 ? (
        <section className="rehearse">
          <MotionCanvas create={soundField} value={{ index: 2, running: busy }} />
          <div className="prompt">
            <h2>Text interview</h2>
            <p>
              {candidateName} · {jobRole}
            </p>
            <p>Write your answers here. Your transcript is saved when you finish.</p>
          </div>
          <div className="transport">
            {error && <p role="alert">{error}</p>}
            <button className="action" disabled={busy} onClick={onText}>
              {busy ? 'Starting…' : 'Start text interview'}
            </button>
          </div>
        </section>
      ) : (
        <div className="live-setup">
          <div>
            <p className="eyebrow">TruGen · 20–30 minutes</p>
            <h2 className="display">Before you start.</h2>
            <p>
              {candidateName} · {jobRole}
            </p>
            {STRUCTURE.map((s) => (
              <div key={s.step} className="part">
                <span className="mono">{s.step}</span>
                <div>
                  <b>{s.title}</b>
                  <p>{s.desc}</p>
                </div>
              </div>
            ))}
            <details>
              <summary>Interview guidelines</summary>
              {RULES.map((r) => (
                <p key={r}>{r}</p>
              ))}
            </details>
          </div>
          <section>
            <MotionCanvas create={soundField} value={{ index: 1, running: checking }} />
            <h2 className="subhead">Device check</h2>
            <p>
              Allow brief camera and microphone access for the check. The live interview uses TruGen in
              fullscreen and logs tab switches and focus changes.
            </p>
            {CHECK_ITEMS.map(({ id, label, icon: Icon }) => (
              <div key={id} className="flex-line">
                <Icon size={18} />
                {label}
                <span>{checks[id] || 'Waiting'}</span>
              </div>
            ))}
            {Object.values(checks).includes('fail') && (
              <p className="notice">Check your connection and device permissions, then retry.</p>
            )}
            <button className="action" disabled={checking} onClick={allPassed ? onStart : onRetry}>
              {allPassed
                ? 'Start TruGen assessment'
                : checking
                  ? 'Checking…'
                  : Object.keys(checks).length
                    ? 'Retry checks'
                    : 'Check devices'}
            </button>
          </section>
        </div>
      )}
    </div>
  )
}

const questions = [
  'Tell me about a project you would build differently today.',
  'Two people book the last seat at once. How do you handle it?',
  'What did you measure to know your last change worked?',
  'When did feedback from a teammate change your mind?',
]
function delay(ms) {
  return new Promise((r) => setTimeout(r, ms))
}
function safeJSON(s) {
  try {
    return JSON.parse(s)
  } catch {
    return null
  }
}
