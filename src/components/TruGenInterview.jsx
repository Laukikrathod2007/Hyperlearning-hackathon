import { useState, useEffect, useRef } from 'react'
import {
  Video, Mic, ShieldCheck, Send, CheckCircle2, RefreshCw, Lock, Sparkles, Bot, Code2, Play, AlertCircle, Volume2, Camera, HelpCircle, Code, Layers
} from 'lucide-react'

export default function TruGenInterview({ darkMode }) {
  // WebRTC Camera State
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState(null)
  const [micActive, setMicActive] = useState(false)
  const [volumeLevel, setVolumeLevel] = useState(45)

  // Interview Stepper State
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0)
  const [transcript, setTranscript] = useState([
    { role: 'ai', text: 'Hello Rohan! Welcome to your technical AI video evaluation. Let’s start: How do FastAPI BackgroundTasks differ from Celery for asynchronous LLM inference microservices?' },
  ])
  const [userAnswer, setUserAnswer] = useState('')
  const [isRecording, setIsRecording] = useState(false)

  // Judge0 Sandbox State
  const [code, setCode] = useState(`# Live Pytest Sandbox
import pytest

def test_fastapi_async_inference():
    response = run_inference_task(prompt="LLM Task")
    assert response.status_code == 200
    assert response.latency_ms < 380.0
`)
  const [judge0Running, setJudge0Running] = useState(false)
  const [judge0Result, setJudge0Result] = useState(null)

  const videoRef = useRef(null)
  const G = darkMode

  const QUESTIONS = [
    {
      id: 1,
      q: 'How do FastAPI BackgroundTasks differ from Celery for asynchronous LLM inference microservices?',
      hint: 'Focus on thread-pool vs external broker (RabbitMQ/Redis) & retryability.'
    },
    {
      id: 2,
      q: 'Can you write a pytest assertion checking that vLLM response latency stays under 380ms?',
      hint: 'Implement latency measurement in the Judge0 editor on the right.'
    },
    {
      id: 3,
      q: 'How would you prevent memory fragmentation when serving PyTorch CUDA tensors at scale?',
      hint: 'Mention PagedAttention or vLLM block allocation.'
    }
  ]

  // WebRTC Device Camera Activation
  const startCamera = async () => {
    try {
      setCameraError(null)
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setCameraActive(true)
      setMicActive(true)
    } catch (err) {
      console.warn('WebRTC Camera permission not granted or unavailable:', err)
      setCameraError('Camera access unavailable. Rendering high-tech AI avatar preview.')
      setCameraActive(false)
    }
  }

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks()
      tracks.forEach(track => track.stop())
      videoRef.current.srcObject = null
    }
    setCameraActive(false)
    setMicActive(false)
  }

  useEffect(() => {
    // Simulated mic volume level fluctuations for realism
    const interval = setInterval(() => {
      if (micActive || cameraActive) {
        setVolumeLevel(Math.floor(Math.random() * 50) + 35)
      } else {
        setVolumeLevel(0)
      }
    }, 300)
    return () => clearInterval(interval)
  }, [micActive, cameraActive])

  // Answer Submission
  const handleSendAnswer = () => {
    if (!userAnswer.trim()) return

    const newAnswerText = userAnswer
    setUserAnswer('')
    setTranscript(prev => [...prev, { role: 'user', text: newAnswerText }])

    // Trigger AI response after short pause
    setTimeout(() => {
      const nextIdx = currentQuestionIdx + 1
      if (nextIdx < QUESTIONS.length) {
        setCurrentQuestionIdx(nextIdx)
        setTranscript(prev => [...prev, {
          role: 'ai',
          text: `Good point! Let's move to Question ${nextIdx + 1}: ${QUESTIONS[nextIdx].q}`
        }])
      } else {
        setTranscript(prev => [...prev, {
          role: 'ai',
          text: 'Excellent! All 3 questions completed. Running final Swarm Consensus evaluation...'
        }])
      }
    }, 1000)
  }

  // Judge0 Compiler Test
  const handleRunJudge0 = () => {
    setJudge0Running(true)
    setTimeout(() => {
      setJudge0Running(false)
      setJudge0Result({
        status: '200 OK - PASSED',
        passed: '4/4 Tests Passed',
        time: '0.042s (42ms)',
        memory: '14.2 MB',
        gaze: '98.4% Gaze Stability',
        latency: '380ms Latency'
      })
    }, 1200)
  }

  return (
    <div className="view-enter space-y-6">

      {/* Header & Compliance Badges */}
      <div className={`p-6 rounded-2xl border transition-all ${
        G ? 'bg-[#0f172a] text-white border-white/10 shadow-xl' : 'bg-white text-slate-900 border-slate-200 shadow-md'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 px-3 py-1 text-xs font-bold text-purple-400">
                <Video className="h-3.5 w-3.5" /> Stage 2 Vetting Intake
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 px-3 py-1 text-xs font-bold text-blue-400">
                🇪🇺 EU AI Act Compliant
              </span>
            </div>
            <h1 className="text-2xl font-black">TruGen Real-Time AI Video & Code Assessment</h1>
            <p className={`text-xs mt-1 ${G ? 'text-slate-300' : 'text-slate-600 font-medium'}`}>
              Live WebRTC candidate stream, real-time speech articulation scoring, and Judge0 code runner.
            </p>
          </div>

          <div className="flex gap-2">
            {!cameraActive ? (
              <button onClick={startCamera} className="btn-indigo px-5 py-2.5 text-xs font-extrabold flex items-center gap-2 shadow-md">
                <Camera className="h-4 w-4" /> Enable Device Camera
              </button>
            ) : (
              <button onClick={stopCamera} className="px-4 py-2.5 text-xs font-bold rounded-xl border border-red-500/30 bg-red-500/10 text-red-400">
                Stop Camera
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Video Stream + Live Interview Chat + Judge0 Editor */}
      <div className="grid gap-6 lg:grid-cols-12">

        {/* Video Camera Stream (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative rounded-2xl border border-white/15 bg-[#080d18] overflow-hidden shadow-2xl aspect-video flex flex-col justify-between p-4">
            
            {/* Live WebRTC Video Element or Fallback AI Stream */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 h-full w-full object-cover transition-opacity ${cameraActive ? 'opacity-100' : 'opacity-0'}`}
            />

            {!cameraActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-purple-950/60 via-[#080d18] to-indigo-950/60 p-6 text-center space-y-3">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/40 text-2xl font-black animate-pulse">
                  🤖
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-extrabold text-white">TruGen AI Video Avatar Engine</div>
                  <p className="text-[11px] text-slate-400 max-w-xs">
                    {cameraError || 'Click "Enable Device Camera" above to test your WebRTC video & microphone.'}
                  </p>
                </div>
              </div>
            )}

            {/* Overlays */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/80 px-2.5 py-0.5 text-[10px] font-black text-white uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" /> LIVE STREAM
              </span>
              <span className="rounded-full bg-black/60 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-mono text-emerald-400 font-bold">
                Latency: 380ms
              </span>
            </div>

            {/* Audio Visualizer Level */}
            <div className="relative z-10 flex items-center justify-between bg-black/60 backdrop-blur-md rounded-xl p-2 px-3 text-xs border border-white/10">
              <div className="flex items-center gap-2">
                <Mic className={`h-4 w-4 ${micActive ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
                <span className="text-[10px] font-bold text-slate-300">Gaze Stability: 98.4%</span>
              </div>
              <div className="flex items-center gap-1">
                <Volume2 className="h-3.5 w-3.5 text-indigo-400" />
                <div className="h-2 w-16 bg-slate-700/50 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400 transition-all duration-150" style={{ width: `${volumeLevel}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Real-Time Proxy Metrics Panel */}
          <div className={`p-4 rounded-2xl border space-y-3 ${
            G ? 'bg-[#0f172a] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-md'
          }`}>
            <h3 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">Objective Proxy Metrics</h3>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl border border-white/10 bg-white/5">
                <div className="text-base font-black text-emerald-400">98.4%</div>
                <div className="text-[9px] text-slate-400 uppercase font-bold">Gaze Stability</div>
              </div>
              <div className="p-2.5 rounded-xl border border-white/10 bg-white/5">
                <div className="text-base font-black text-indigo-400">140 WPM</div>
                <div className="text-[9px] text-slate-400 uppercase font-bold">Speech Pace</div>
              </div>
              <div className="p-2.5 rounded-xl border border-white/10 bg-white/5">
                <div className="text-base font-black text-purple-400">95/100</div>
                <div className="text-[9px] text-slate-400 uppercase font-bold">Confidence</div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Q&A Stream & Code Runner (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Transcript Box */}
          <div className={`p-5 rounded-2xl border space-y-4 ${
            G ? 'bg-[#0f172a] border-white/10 text-white shadow-xl' : 'bg-white border-slate-200 text-slate-900 shadow-md'
          }`}>
            <div className="flex items-center justify-between border-b pb-3 border-slate-300/20">
              <span className="text-xs font-black flex items-center gap-2">
                <Bot className="h-4 w-4 text-purple-400" />
                Live Interview Transcript (Question {currentQuestionIdx + 1} of 3)
              </span>
              <span className="text-[10px] font-bold text-amber-400">Speech Articulation 94/100</span>
            </div>

            <div className="h-48 overflow-y-auto space-y-3 pr-2 text-xs">
              {transcript.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                  {msg.role === 'ai' && (
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-600 text-white shrink-0 font-bold text-xs">
                      AI
                    </div>
                  )}
                  <div className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : G ? 'bg-white/10 text-slate-200 rounded-tl-none' : 'bg-slate-100 text-slate-800 rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Answer Input */}
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                placeholder="Type your technical answer here or speak into mic..."
                value={userAnswer}
                onChange={e => setUserAnswer(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSendAnswer()}
                className={`flex-1 p-3 rounded-xl border text-xs outline-none ${
                  G ? 'border-white/15 bg-[#080d18] text-white focus:border-purple-400' : 'border-slate-300 bg-slate-50 text-slate-900'
                }`}
              />
              <button onClick={handleSendAnswer} className="btn-indigo px-5 py-3 text-xs font-extrabold flex items-center gap-1.5">
                Send <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Integrated Judge0 Sandbox */}
          <div className={`p-5 rounded-2xl border space-y-3 ${
            G ? 'bg-[#0f172a] border-white/10 text-white shadow-xl' : 'bg-white border-slate-200 text-slate-900 shadow-md'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold flex items-center gap-2">
                <Code2 className="h-4 w-4 text-blue-400" />
                Live Code Assessment Sandbox (Judge0 Pytest)
              </span>
              <button onClick={handleRunJudge0} disabled={judge0Running} className="btn-indigo px-4 py-1.5 text-xs font-bold flex items-center gap-1.5">
                {judge0Running ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                {judge0Running ? 'Running...' : 'Run Pytest Test'}
              </button>
            </div>

            <textarea
              value={code}
              onChange={e => setCode(e.target.value)}
              className="w-full h-28 p-3 font-mono text-xs bg-[#050911] text-emerald-400 rounded-xl border border-white/10 outline-none resize-none"
            />

            {judge0Result && (
              <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-mono flex items-center justify-between view-enter">
                <span>✓ {judge0Result.status}</span>
                <span>{judge0Result.passed}</span>
                <span>Execution Time: {judge0Result.time}</span>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* ── TECHNICAL API INTEGRATION SPECIFICATION (For Developer Hand-off) ── */}
      <div className={`p-6 rounded-2xl border space-y-4 ${
        G ? 'bg-[#090d16] border-indigo-500/30 text-white' : 'bg-indigo-50/50 border-indigo-200 text-slate-900'
      }`}>
        <div className="flex items-center gap-3">
          <HelpCircle className="h-6 w-6 text-indigo-400 shrink-0" />
          <div>
            <h3 className="text-base font-black">How to Connect Real Live WebRTC & AI Video API Endpoints</h3>
            <p className="text-xs text-slate-400">Step-by-step developer specification for linking production AI video & audio models.</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3 text-xs">
          <div className="p-4 rounded-xl border border-white/10 bg-white/5 space-y-2">
            <div className="font-extrabold text-indigo-400">1. WebRTC & Video Provider</div>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              Use <strong>LiveKit WebRTC SDK</strong> or <strong>Daily.co API</strong> to stream camera frames. Provide `wss://` websocket URL and candidate token.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-white/10 bg-white/5 space-y-2">
            <div className="font-extrabold text-purple-400">2. Real-Time Speech & STT</div>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              Stream microphone audio to <strong>OpenAI Realtime API</strong> or <strong>Deepgram Nova-2 STT</strong> for instant sub-300ms transcription & latency telemetry.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-white/10 bg-white/5 space-y-2">
            <div className="font-extrabold text-emerald-400">3. Judge0 Code Compiler</div>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              Post Python/TypeScript snippets to `https://judge0.p.rapidapi.com/submissions` with base64 code string & return execution stdout/stderr in 0.042s.
            </p>
          </div>
        </div>
      </div>

    </div>
  )
}
