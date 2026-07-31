import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Video, Mic, MicOff, Send, Sparkles, Bot, Camera, ShieldCheck,
  Eye, Gauge, MessageSquare, Loader2, CheckCircle2, AlertCircle,
  RefreshCw, Github, Brain, User, ChevronRight, ArrowLeft
} from 'lucide-react'

const API = '/api/trugen'
const FILLERS = /\b(um|uh|like|you know|basically|actually|sort of|kind of)\b/gi

const glass = 'rounded-2xl border border-white/40 bg-white/55 backdrop-blur-xl shadow-[0_8px_32px_rgba(15,23,42,0.08)]'

export default function TruGenInterview() {
  const [phase, setPhase] = useState('setup') // setup | live | evaluating | report

  // Interview settings (personalized from Module 1)
  const [candidateName, setCandidateName] = useState('Rahul Sharma')
  const [githubUsername, setGithubUsername] = useState('rahulsharma-dev')
  const [jobRole, setJobRole] = useState('Senior Full-Stack Developer')
  const [skills, setSkills] = useState('React, TypeScript, Python, AWS')

  // State
  const [interviewId, setInterviewId] = useState(null)
  const [transcript, setTranscript] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [report, setReport] = useState(null)

  // Hardware
  const [cameraOn, setCameraOn] = useState(false)
  const [listening, setListening] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(false)

  // Behavioral signals
  const [signals, setSignals] = useState({
    gaze_pct: 0, head_stability: 0, speech_pace_wpm: 0,
    filler_word_rate: 0, answer_latency_ms: 0, words_spoken: 0, filler_count: 0,
  })

  // Refs
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const chatEndRef = useRef(null)
  const recognitionRef = useRef(null)
  const questionStartRef = useRef(Date.now())
  const speechStartRef = useRef(null)
  const wordCountRef = useRef(0)
  const fillerCountRef = useRef(0)
  const gazeSamplesRef = useRef([])
  const headSamplesRef = useRef([])
  const faceLoopRef = useRef(null)
  const faceMeshRef = useRef(null)

  useEffect(() => {
    setSpeechSupported(!!(window.SpeechRecognition || window.webkitSpeechRecognition))
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [transcript, loading])

  // ═══════════════════════════════════════════════════════════
  // BEHAVIORAL PROXIES (MediaPipe)
  // ═══════════════════════════════════════════════════════════

  const updateSignals = useCallback((patch) => {
    setSignals(prev => ({ ...prev, ...patch }))
  }, [])

  const aggregateSignals = useCallback(() => {
    const gaze = gazeSamplesRef.current
    const head = headSamplesRef.current
    const gazePct = gaze.length ? Math.round(gaze.reduce((a, b) => a + b, 0) / gaze.length) : 72
    const headStab = head.length
      ? Math.max(0, Math.min(100, 100 - Math.round(head.reduce((a, b) => a + b, 0) / head.length * 400)))
      : 78
    const elapsedMin = speechStartRef.current ? (Date.now() - speechStartRef.current) / 60000 : 1
    const wpm = elapsedMin > 0.05 ? Math.round(wordCountRef.current / elapsedMin) : 0
    const fillerRate = wordCountRef.current ? Math.round((fillerCountRef.current / wordCountRef.current) * 1000) / 10 : 0

    return {
      gaze_pct: gazePct, head_stability: headStab, speech_pace_wpm: wpm || 130,
      filler_word_rate: fillerRate, answer_latency_ms: signals.answer_latency_ms,
      words_spoken: wordCountRef.current, filler_count: fillerCountRef.current,
      privacy_note: 'Raw video never uploaded — client-side proxies only',
    }
  }, [signals.answer_latency_ms])

  const startFaceTracking = async (video) => {
    try {
      const { FaceMesh } = await import('@mediapipe/face_mesh')
      const faceMesh = new FaceMesh({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
      })
      faceMesh.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 })
      faceMesh.onResults((results) => {
        if (!results.multiFaceLandmarks?.length) return
        const lm = results.multiFaceLandmarks[0]
        const nose = lm[1]; const leftEye = lm[33]; const rightEye = lm[263]
        const eyeCenterX = (leftEye.x + rightEye.x) / 2
        const gazeScore = Math.max(0, 100 - Math.abs(eyeCenterX - 0.5) * 200 - Math.abs(nose.x - 0.5) * 120)
        gazeSamplesRef.current.push(Math.min(100, gazeScore))
        if (gazeSamplesRef.current.length > 120) gazeSamplesRef.current.shift()
        const jitter = Math.abs(nose.x - 0.5) + Math.abs(nose.y - 0.5)
        headSamplesRef.current.push(jitter)
        if (headSamplesRef.current.length > 120) headSamplesRef.current.shift()
        const g = gazeSamplesRef.current; const h = headSamplesRef.current
        updateSignals({
          gaze_pct: Math.round(g.reduce((a, b) => a + b, 0) / g.length),
          head_stability: Math.max(0, Math.min(100, 100 - Math.round(h.reduce((a, b) => a + b, 0) / h.length * 400))),
        })
      })
      faceMeshRef.current = faceMesh
      const tick = async () => {
        if (video.readyState >= 2 && faceMeshRef.current) await faceMeshRef.current.send({ image: video })
        faceLoopRef.current = requestAnimationFrame(tick)
      }
      tick()
    } catch (e) { console.warn('[TruGen] MediaPipe unavailable:', e) }
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.onloadedmetadata = () => startFaceTracking(videoRef.current)
      }
      setCameraOn(true)
    } catch { setError('Camera unavailable — continuing with text/voice only.') }
  }

  const stopCamera = () => {
    if (faceLoopRef.current) cancelAnimationFrame(faceLoopRef.current)
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setCameraOn(false)
  }

  // ═══════════════════════════════════════════════════════════
  // INTERVIEW CORE
  // ═══════════════════════════════════════════════════════════

  const startInterview = async () => {
    setLoading(true); setError(null)
    try {
      const r = await fetch(`${API}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate_name: candidateName, github_username: githubUsername || undefined,
          job_role: jobRole, skills: skills.split(',').map(s => s.trim()).filter(Boolean),
        }),
      })
      if (!r.ok) throw new Error('Backend unreachable')
      const data = await r.json()
      setInterviewId(data.interview_id)
      setTranscript([{ role: 'ai', text: data.opening_message }])
      questionStartRef.current = Date.now()
      speechStartRef.current = Date.now()
      setPhase('live')
      await startCamera()
      speak(data.opening_message)
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }

  const finishAndEvaluate = async (finalTranscript) => {
    setPhase('evaluating'); setLoading(true)
    const behavioral = aggregateSignals()
    try {
      const r = await fetch(`${API}/evaluate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interview_id: interviewId, candidate_name: candidateName,
          job_role: jobRole, transcript: finalTranscript, behavioral_signals: behavioral
        }),
      })
      const data = await r.json()
      setReport(data.report)
      setPhase('report')
    } catch (e) { setError(e.message); setPhase('live') } finally { setLoading(false) }
  }

  const sendMessage = async () => {
    if (!input.trim() || loading) return
    const latency = Date.now() - questionStartRef.current
    updateSignals({ answer_latency_ms: latency })
    const userMsg = input.trim(); setInput('')
    const nextTranscript = [...transcript, { role: 'user', text: userMsg }]
    setTranscript(nextTranscript); setLoading(true)
    try {
      const r = await fetch(`${API}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interview_id: interviewId, message: userMsg, transcript,
          candidate_name: candidateName, job_role: jobRole,
          github_username: githubUsername || undefined,
          skills: skills.split(',').map(s => s.trim()).filter(Boolean)
        }),
      })
      const data = await r.json()
      const full = [...nextTranscript, { role: 'ai', text: data.reply }]
      setTranscript(full); questionStartRef.current = Date.now()
      if (data.interview_complete) { speak(data.reply); await finishAndEvaluate(full) }
      else speak(data.reply)
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }

  const speak = (text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text); u.rate = 1
    window.speechSynthesis.speak(u)
  }

  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return
    const rec = new SR(); rec.continuous = true; rec.interimResults = true; rec.lang = 'en-US'
    rec.onresult = (e) => {
      let chunk = ''
      for (let i = e.resultIndex; i < e.results.length; i++) chunk += e.results[i][0].transcript
      const final = [...e.results].some(r => r.isFinal)
      if (final) setInput(prev => (prev ? `${prev} ${chunk}` : chunk).trim())
    }
    rec.start(); recognitionRef.current = rec; setListening(true)
  }

  const stopListening = () => { recognitionRef.current?.stop(); setListening(false) }

  useEffect(() => () => { stopCamera(); stopListening() }, [])

  // ═══════════════════════════════════════════════════════════
  // RENDER PHASES
  // ═══════════════════════════════════════════════════════════

  if (phase === 'setup') {
    return (
      <div className="view-enter space-y-6">
        <div className={`${glass} p-8`}>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Module 07 · TruGen</span>
          </div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">AI Interview Studio</h1>
          <p className="mt-2 text-sm text-slate-600 max-w-xl">
            Live Groq-powered interview agent. Personalized based on your **Identity Resolution** profile. Behavioral proxies run client-side.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              ['Name', candidateName, setCandidateName],
              ['GitHub Username', githubUsername, setGithubUsername],
              ['Target Role', jobRole, setJobRole],
              ['Skills', skills, setSkills],
            ].map(([label, val, set]) => (
              <label key={label} className="block">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{label}</span>
                <input
                  value={val} onChange={e => set(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/60 bg-white/70 px-4 py-3 text-sm text-slate-800 outline-none focus:border-indigo-400"
                />
              </label>
            ))}
          </div>

          <div className="mt-8 flex gap-3">
            <button
              onClick={startInterview}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-8 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-slate-800 disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Video className="h-4 w-4" />}
              Enter Live Interview
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'evaluating') {
    return (
      <div className={`${glass} p-20 text-center view-enter`}>
        <div className="relative h-16 w-16 mx-auto">
          <div className="absolute inset-0 rounded-full border-4 border-slate-100 animate-ping"></div>
          <Loader2 className="h-16 w-16 animate-spin text-slate-400" />
        </div>
        <h2 className="mt-8 text-xl font-black text-slate-800 tracking-tight">Evaluator Agent Scoring…</h2>
        <p className="mt-2 text-sm text-slate-500">Cross-referencing transcript with identity claims.</p>
      </div>
    )
  }

  if (phase === 'report' && report) {
    const recColor = {
      'Strong Hire': 'text-emerald-600 bg-emerald-50 border-emerald-200',
      Hire: 'text-blue-600 bg-blue-50 border-blue-200',
      Maybe: 'text-amber-600 bg-amber-50 border-amber-200',
      'No Hire': 'text-red-600 bg-red-50 border-red-200',
    }[report.hiring_recommendation] || 'text-slate-600 bg-slate-50 border-slate-200'

    return (
      <div className="view-enter space-y-6 pb-10">
        <div className={`${glass} p-8`}>
          <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-200/60 pb-6 mb-8">
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">Post-Interview Intelligence</h1>
              <p className="text-sm text-slate-500 mt-1">{candidateName} · {jobRole}</p>
            </div>
            <div className={`rounded-full border px-4 py-1.5 text-xs font-black uppercase tracking-widest ${recColor}`}>
              {report.hiring_recommendation}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              ['Confidence', report.confidence_score, 'Transcript-based'],
              ['Technical', report.technical_rating, 'Depth & Logic'],
              ['Comms', report.communication_rating, 'Clarity & Flow'],
              ['Overall', report.overall_score, 'Composite Result'],
            ].map(([label, score, sub]) => (
              <div key={label} className="rounded-xl border border-white/50 bg-white/60 p-5 text-center">
                <div className="text-4xl font-black text-slate-800">{score}</div>
                <div className="text-[10px] font-black text-slate-400 uppercase mt-1 tracking-widest">{label}</div>
                <div className="text-[9px] text-slate-400 mt-0.5">{sub}</div>
              </div>
            ))}
          </div>

          <div className="mt-8 grid lg:grid-cols-2 gap-6 text-sm">
            <div className="rounded-2xl border border-white/50 bg-white/50 p-6">
              <h3 className="font-black text-slate-700 mb-4 uppercase tracking-widest text-xs flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Key Strengths
              </h3>
              <ul className="space-y-3">
                {report.strengths?.map((s, i) => <li key={i} className="flex gap-2 text-slate-600">
                  <span className="text-emerald-500 font-bold">•</span> {s}
                </li>)}
              </ul>
            </div>
            <div className="rounded-2xl border border-white/50 bg-white/50 p-6">
              <h3 className="font-black text-slate-700 mb-4 uppercase tracking-widest text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-amber-500" /> Growth Areas
              </h3>
              <ul className="space-y-3">
                {report.gaps?.map((s, i) => <li key={i} className="flex gap-2 text-slate-600">
                  <span className="text-amber-500 font-bold">•</span> {s}
                </li>)}
              </ul>
            </div>
          </div>

          <button
            onClick={() => { setPhase('setup'); setReport(null); setTranscript([]); stopCamera() }}
            className="mt-10 inline-flex items-center gap-2 text-xs font-black text-slate-400 hover:text-slate-900 uppercase tracking-widest"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Start New Session
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="view-enter space-y-5">
      <div className={`${glass} p-5 flex flex-wrap items-center justify-between gap-3`}>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="rounded-full bg-slate-800/5 border border-slate-300/50 px-3 py-0.5 text-[10px] font-black text-slate-600 uppercase tracking-widest">TruGen Live</span>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-400/30 px-3 py-0.5 text-[10px] font-bold text-emerald-700 flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" /> Privacy-by-design
            </span>
          </div>
          <h1 className="text-xl font-black text-slate-800 mt-1">{jobRole}</h1>
        </div>
        <div className="flex gap-2">
          {!cameraOn ? (
            <button onClick={startCamera} className="rounded-xl border border-slate-300/60 bg-white/70 px-4 py-2 text-xs font-bold text-slate-700 flex items-center gap-1.5 hover:bg-white transition-all">
              <Camera className="h-3.5 w-3.5" /> Enable Camera
            </button>
          ) : (
            <button onClick={stopCamera} className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-600">Stop Hardware</button>
          )}
          {speechSupported && (
            <button
              onClick={listening ? stopListening : startListening}
              className={`rounded-xl px-4 py-2 text-xs font-bold flex items-center gap-1.5 transition-all ${listening ? 'bg-emerald-100 text-emerald-700 border border-emerald-200 shadow-inner' : 'bg-white/70 border border-slate-300/60 text-slate-700 hover:bg-white'}`}
            >
              {listening ? <Mic className="h-3.5 w-3.5 animate-pulse" /> : <MicOff className="h-3.5 w-3.5" />}
              {listening ? 'Listening…' : 'Voice Input'}
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/30 bg-slate-900 shadow-2xl">
            <video ref={videoRef} autoPlay playsInline muted className={`h-full w-full object-cover transition-opacity duration-700 ${cameraOn ? 'opacity-100' : 'opacity-0'}`} />
            {!cameraOn && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-200/80 to-slate-300/60">
                <Bot className="h-16 w-16 text-slate-400" />
                <p className="text-[10px] font-black uppercase text-slate-500 mt-2 tracking-widest">Enable camera for avatar link</p>
              </div>
            )}
            <div className="absolute top-3 left-3 rounded-full bg-red-500/90 px-3 py-1 text-[9px] font-black text-white uppercase tracking-widest shadow-lg animate-pulse">Live</div>
          </div>

          <div className={`${glass} p-5 space-y-4`}>
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Behavioral Proxies</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                [Eye, 'Gaze', `${signals.gaze_pct}%`],
                [Gauge, 'Stability', `${signals.head_stability}%`],
                [MessageSquare, 'Pace', `${signals.speech_pace_wpm} WPM`],
                [Sparkles, 'Fillers', `${signals.filler_word_rate}%`],
              ].map(([Icon, label, val]) => (
                <div key={label} className="rounded-xl border border-white/50 bg-white/50 p-4">
                  <Icon className="h-4 w-4 text-slate-400 mb-1" />
                  <div className="text-xl font-black text-slate-800">{val}</div>
                  <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={`lg:col-span-8 ${glass} p-6 flex flex-col`}>
          <div className="flex items-center gap-2 border-b border-slate-200/60 pb-4 mb-4">
            <Bot className="h-5 w-5 text-indigo-500" />
            <span className="text-xs font-black text-slate-600 uppercase tracking-widest">Interviewer Agent</span>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-slate-400 ml-auto" />}
          </div>

          <div className="flex-1 h-80 overflow-y-auto space-y-4 pr-1 custom-scrollbar">
            {transcript.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                {msg.role === 'ai' && (
                  <div className="h-8 w-8 shrink-0 rounded-xl bg-slate-800 text-white flex items-center justify-center text-[11px] font-bold shadow-lg">AI</div>
                )}
                <div className={`max-w-[80%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' ? 'bg-slate-800 text-white rounded-tr-sm' : 'bg-white border border-slate-100 text-slate-700 rounded-tl-sm'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className="mt-5 flex gap-3">
            <input
              value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder="Speak or type your response…" disabled={loading}
              className="flex-1 rounded-xl border border-white/60 bg-white/70 px-5 py-4 text-sm text-slate-800 outline-none focus:border-indigo-400 shadow-inner"
            />
            <button
              onClick={sendMessage} disabled={loading || !input.trim()}
              className="rounded-xl bg-slate-900 px-7 py-4 text-white shadow-xl hover:bg-slate-800 transition-all flex items-center gap-2 font-bold text-sm"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
