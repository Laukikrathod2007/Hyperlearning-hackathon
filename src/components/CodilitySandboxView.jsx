import { useState } from 'react'
import { apiUrl } from '../lib/api'
import { ACTIVE_UID } from '../context/ProfileContext'
import {
  Code2, Play, CheckCircle2, RefreshCw, Terminal, Cpu, Clock, Check, AlertCircle, FileCode
} from 'lucide-react'

const SAMPLE_PYTEST = `def reverse_words(text):
    return " ".join(reversed(text.split()))

print(reverse_words("TalentIQ code editor"))
`

export default function CodilitySandboxView({ darkMode }) {
  const [running, setRunning] = useState(false)
  const [output, setOutput] = useState(null)
  const [code, setCode] = useState(SAMPLE_PYTEST)

  const G = darkMode

  const handleRunTest = async () => {
    setRunning(true)
    try {
      const [execRes, analyzeRes] = await Promise.all([
        fetch(apiUrl('/api/skill/execute'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ language: 'python3', code, user_id: ACTIVE_UID, job_id: window.sessionStorage.getItem('talentiq_assessment_job_id') }),
        }),
        fetch(apiUrl('/api/skill/analyze-code'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ language: 'python3', code }),
        }),
      ])
      const execData = await execRes.json()
      const analyzeData = analyzeRes.ok ? await analyzeRes.json() : null
      setOutput({
        status: execRes.status === 503 ? 'Execution unavailable' : execData.passed ? 'Completed' : `Exit ${execData.exit_code ?? 'error'}`,
        tests: execRes.ok ? (execData.stdout?.trim() || execData.stderr?.trim() || 'No output') : (execData.detail || 'Execution failed'),
        time: execRes.ok ? 'Python execution' : '—',
        memory: `${analyzeData?.lines_of_code ?? 0} lines`,
        complexity: analyzeData ? `${analyzeData.estimated_complexity} (structure estimate)` : 'Analysis unavailable',
        error: !execRes.ok || !execData.passed,
      })
    } catch {
      setOutput({
        status: 'Service unavailable',
        tests: 'Could not reach the code analysis service. Please retry.',
        time: '—',
        memory: '—',
        complexity: '—',
        error: true,
      })
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="view-enter space-y-6">
      {/* Header */}
      <div className={`p-6 rounded-2xl border transition-all ${
        G ? 'bg-[#0f172a] text-white border-white/10 shadow-xl' : 'bg-white text-slate-900 border-slate-200 shadow-md'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 px-3 py-1 text-xs font-bold text-blue-400">
              <Code2 className="h-3.5 w-3.5" /> Stage 3 Assessment Engine
            </span>
            <h1 className="text-2xl font-black mt-2">TalentIQ Python Code Editor</h1>
            <p className={`text-xs mt-1 ${G ? 'text-slate-300' : 'text-slate-600 font-medium'}`}>
              Edit Python and check its structure. Execution requires an isolated runner.
            </p>
          </div>

          <button
            onClick={handleRunTest}
            disabled={running}
            className="btn-indigo px-6 py-3 text-xs font-extrabold flex items-center gap-2 shrink-0 shadow-lg"
          >
            {running ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            {running ? 'Checking code...' : '▶ Check code'}
          </button>
        </div>
      </div>

      {/* Code Sandbox Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Code Editor (8 cols) */}
        <div className="lg:col-span-8 rounded-2xl border border-white/15 overflow-hidden shadow-2xl bg-[#080d18]">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#0d1117] px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300 font-bold">
              <FileCode className="h-4 w-4 text-blue-400" />
              solution.py
            </div>
            <span className="text-[10px] font-mono font-bold text-emerald-400">Python</span>
          </div>

          <textarea
            value={code}
            onChange={e => setCode(e.target.value)}
            className="w-full h-[380px] p-5 font-mono text-xs leading-relaxed bg-[#050911] text-emerald-400 outline-none resize-none"
          />
        </div>

        {/* Output Panel (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className={`p-6 rounded-2xl border ${
            G ? 'bg-[#0f172a] border-white/10 text-white shadow-xl' : 'bg-white border-slate-200 text-slate-900 shadow-md'
          }`}>
            <h3 className="text-base font-extrabold mb-4 flex items-center gap-2">
              <Terminal className="h-5 w-5 text-indigo-400" />
              Code result
            </h3>

            {running ? (
              <div className="py-12 text-center text-indigo-400 text-xs font-bold animate-pulse space-y-2">
                <RefreshCw className="mx-auto h-6 w-6 animate-spin" />
                <p>Checking code...</p>
              </div>
            ) : output ? (
              <div className="space-y-3 view-enter">
                <div className={`p-3.5 rounded-xl border text-xs font-extrabold flex items-center gap-2 ${output.error ? 'border-amber-500/30 bg-amber-500/10 text-amber-400' : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'}`}>
                  {output.error ? <AlertCircle className="h-5 w-5 shrink-0" /> : <CheckCircle2 className="h-5 w-5 shrink-0" />}
                  {output.status}
                </div>

                <div className="space-y-2 text-xs font-mono pt-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Output:</span>
                    <span className="font-extrabold text-emerald-400">{output.tests}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Execution Time:</span>
                    <span className="font-bold">{output.time}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Code Size:</span>
                    <span className="font-bold">{output.memory}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Structure:</span>
                    <span className="font-extrabold text-indigo-400">{output.complexity}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400 text-xs font-medium">
                Click "Check code" to analyze it and see whether execution is available.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
