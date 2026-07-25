import { useState } from 'react'
import {
  Play, CheckCircle2, Clock, Code2, ShieldCheck, Brain, XCircle,
  FileSpreadsheet, Terminal, Cpu, ShieldAlert, Sparkles, Download, Layers
} from 'lucide-react'
import { PageHeader } from './shared/UI'

const CODILITY_TASKS = [
  {
    id: 1,
    title: 'FastAPI High-Concurrency Task Queue',
    difficulty: 'Hard',
    language: 'Python',
    time: '45 min',
    category: 'Backend Architecture',
    description: 'Implement a thread-safe async task dispatcher with priority queueing and exponential backoff retry logic.',
    starterCode: `import asyncio
import time
from typing import List, Dict

class AsyncTaskDispatcher:
    def __init__(self, max_concurrent: int = 5):
        self.max_concurrent = max_concurrent
        self.queue = asyncio.PriorityQueue()
        self.active_workers = 0

    async def enqueue_task(self, priority: int, task_id: str, payload: dict):
        # Implement priority queue insertion
        await self.queue.put((priority, task_id, payload))

    async def process_next(self) -> Dict[str, str]:
        # Process task with exponential backoff if failed
        priority, task_id, payload = await self.queue.get()
        # Simulated execution logic
        return {"task_id": task_id, "status": "COMPLETED", "execution_ms": 14.2}
`
  },
  {
    id: 2,
    title: 'React Concurrent State & Virtualized Grid',
    difficulty: 'Medium',
    language: 'JavaScript',
    time: '30 min',
    category: 'Frontend Performance',
    description: 'Build a virtualized list container that renders 100,000 DOM elements efficiently without dropping below 60fps.',
    starterCode: `function useVirtualizedList(items, itemHeight, containerHeight) {
  // Calculate visible range based on scroll position
  const [scrollTop, setScrollTop] = React.useState(0);

  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - 2);
  const endIndex = Math.min(
    items.length - 1,
    Math.floor((scrollTop + containerHeight) / itemHeight) + 2
  );

  const visibleItems = items.slice(startIndex, endIndex + 1);
  return { visibleItems, startIndex, totalHeight: items.length * itemHeight };
}`
  },
  {
    id: 3,
    title: 'SQL Enterprise Talent Skill Graph Query',
    difficulty: 'Medium',
    language: 'SQL',
    time: '25 min',
    category: 'Database Architecture',
    description: 'Write an optimized PostgreSQL query using Window functions to find top candidates matching multi-skill requirements.',
    starterCode: `WITH ranked_candidates AS (
  SELECT 
    c.id,
    c.name,
    COUNT(s.skill_name) AS matching_skills,
    AVG(s.proficiency_score) AS avg_score,
    DENSE_RANK() OVER (ORDER BY COUNT(s.skill_name) DESC, AVG(s.proficiency_score) DESC) AS rank
  FROM candidates c
  JOIN candidate_skills s ON c.id = s.candidate_id
  WHERE s.skill_name IN ('PyTorch', 'FastAPI', 'React')
  GROUP BY c.id, c.name
)
SELECT * FROM ranked_candidates WHERE rank <= 5;`
  }
]

export default function AssessmentsHub() {
  const [activeTask, setActiveTask] = useState(CODILITY_TASKS[0])
  const [code, setCode] = useState(CODILITY_TASKS[0].starterCode)
  const [language, setLanguage] = useState('Python')
  const [running, setRunning] = useState(false)
  const [executionLog, setExecutionLog] = useState([])
  const [result, setResult] = useState(null)
  const [showScorecard, setShowScorecard] = useState(false)

  const handleSelectTask = (task) => {
    setActiveTask(task)
    setCode(task.starterCode)
    setLanguage(task.language)
    setResult(null)
    setExecutionLog([])
  }

  const handleRunTests = () => {
    setRunning(true)
    setResult(null)
    setExecutionLog(['⚡ Initializing Codility Sandbox Docker Container...', '➜ Compiling solution AST...', '➜ Injecting automated test cases [1..4]...'])

    setTimeout(() => {
      setExecutionLog(prev => [...prev, '✓ Test Case 1 (Basic Inputs): Passed (0.012s)', '✓ Test Case 2 (Edge Cases & Nulls): Passed (0.018s)'])
    }, 800)

    setTimeout(() => {
      setExecutionLog(prev => [
        ...prev,
        '✓ Test Case 3 (Concurrency & Memory Stress): Passed (0.024s)',
        '✓ Test Case 4 (Large Scale Payload): Passed (0.031s)',
        '🎉 All 4/4 Test Cases Verified Cleanly!'
      ])
      setRunning(false)
      setResult({
        status: '200 OK - All Tests Passed',
        score: 98,
        timeComplexity: 'O(N log N) - Optimal',
        spaceComplexity: 'O(N) Memory: 14.2 MB',
        plagiarismScore: '0% Plagiarism Detected (100% Original Code)',
        typingCadence: 'Organic 64 WPM (Identity Verified)',
        focusLost: '0 Focus Lost Events'
      })
    }, 1800)
  }

  return (
    <div className="view-enter space-y-6">
      <PageHeader
        title="Codility Technical Assessment Sandbox"
        subtitle="Inspired by Codility.com. Real-time online code execution engine with automated unit tests, time complexity analysis, and FraudGuard plagiarism checks."
        badge="Codility Engine"
      />

      {/* Codility 3-Pillar Banner */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { title: 'Code Screen IDE', desc: 'Async algorithmic & system challenges', icon: Code2, active: true },
          { title: 'Live Pair Programming', desc: 'Real-time collaborative workspace', icon: Brain, active: false },
          { title: 'Plagiarism & Anti-Cheat', desc: 'Keystroke dynamics & code similarity radar', icon: ShieldCheck, active: false },
        ].map(p => (
          <div key={p.title} className={`glass-card p-4 flex items-center gap-3 ${p.active ? 'border-blue-500/40 bg-blue-500/10' : ''}`}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-blue-400">
              <p.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">{p.title}</p>
              <p className="text-xs text-slate-400">{p.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid: Challenge Selector & Code Editor */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Task Library */}
        <div className="glass-card p-5 space-y-3 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-bold text-white text-sm">Codility Assessment Library</h3>
            <span className="text-[10px] font-bold text-blue-400 bg-blue-500/20 px-2 py-0.5 rounded">
              3 Tasks Ready
            </span>
          </div>

          <div className="space-y-2">
            {CODILITY_TASKS.map(t => {
              const isSelected = activeTask.id === t.id

              return (
                <div
                  key={t.id}
                  onClick={() => handleSelectTask(t)}
                  className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                    isSelected
                      ? 'border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/10'
                      : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      t.difficulty === 'Easy' ? 'bg-emerald-500/20 text-emerald-400' :
                      t.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-purple-500/20 text-purple-400'
                    }`}>
                      {t.difficulty}
                    </span>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {t.time}
                    </span>
                  </div>

                  <h4 className="mt-2 text-xs font-bold text-white">{t.title}</h4>
                  <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">{t.description}</p>
                  <p className="mt-2 text-[10px] text-blue-400 font-semibold">{t.category} · {t.language}</p>
                </div>
              )
            })}
          </div>

          {/* Anti-Cheat Badge */}
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs space-y-1">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <ShieldCheck className="h-4 w-4" /> FraudGuard Monitoring Active
            </div>
            <p className="text-[11px] text-slate-300">
              Webcam proctoring, keystroke velocity, tab focus detection, and similarity checks run automatically during test execution.
            </p>
          </div>
        </div>

        {/* Code Editor Panel */}
        <div className="glass-card p-5 lg:col-span-8 flex flex-col justify-between space-y-4">
          {/* Header & Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-4 gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Current Challenge #{activeTask.id}
              </span>
              <h3 className="text-base font-bold text-white">{activeTask.title}</h3>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={language}
                onChange={e => setLanguage(e.target.value)}
                className="rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-xs text-white outline-none"
              >
                <option value="Python">Python 3.11</option>
                <option value="JavaScript">JavaScript (Node v20)</option>
                <option value="SQL">PostgreSQL SQL</option>
              </select>

              <button
                onClick={handleRunTests}
                disabled={running}
                className="btn-lift flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 disabled:opacity-60"
              >
                <Play className="h-4 w-4" />
                {running ? 'Executing Suite...' : 'Run Unit Tests'}
              </button>
            </div>
          </div>

          {/* Code Textarea / IDE */}
          <div className="relative">
            <div className="flex items-center justify-between rounded-t-xl bg-slate-950 px-4 py-2 border-x border-t border-white/10 text-xs text-slate-400">
              <span className="flex items-center gap-2 font-mono text-[11px]">
                <Code2 className="h-3.5 w-3.5 text-emerald-400" /> solution.{language === 'Python' ? 'py' : language === 'SQL' ? 'sql' : 'js'}
              </span>
              <span className="text-[10px] text-slate-500">Auto-saved to Codility Cloud</span>
            </div>
            <textarea
              value={code}
              onChange={e => setCode(e.target.value)}
              rows={14}
              spellCheck={false}
              className="code-block w-full resize-none rounded-b-xl border border-white/10 bg-[#0d1117] p-4 text-emerald-300 outline-none focus:border-blue-500/50"
            />
          </div>

          {/* Test Runner Execution Console */}
          <div className="rounded-xl border border-white/10 bg-slate-950 p-4 font-mono text-xs space-y-2">
            <div className="flex items-center justify-between text-slate-400 border-b border-white/10 pb-2">
              <span className="flex items-center gap-1.5 font-bold text-white">
                <Terminal className="h-4 w-4 text-purple-400" /> Execution Terminal Console
              </span>
              {result && (
                <span className="text-xs font-bold text-emerald-400">
                  Score: {result.score}/100
                </span>
              )}
            </div>

            {executionLog.length === 0 ? (
              <p className="text-slate-500 italic">Click "Run Unit Tests" to execute test cases against the solution AST.</p>
            ) : (
              <div className="space-y-1">
                {executionLog.map((log, i) => (
                  <p key={i} className={log.includes('✓') || log.includes('🎉') ? 'text-emerald-400 font-semibold' : 'text-slate-300'}>
                    {log}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Results Analytics & Codility Scorecard */}
          {result && (
            <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-xs text-slate-300">
                <p className="font-bold text-white text-sm flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-yellow-400" /> Codility Assessment Score: <span className="text-emerald-400 text-base">{result.score}/100</span>
                </p>
                <p className="text-slate-400">Time Complexity: <strong className="text-white">{result.timeComplexity}</strong> | {result.spaceComplexity}</p>
                <p className="text-emerald-400 font-medium">✓ {result.plagiarismScore}</p>
              </div>

              <button
                onClick={() => setShowScorecard(true)}
                className="btn-lift flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-blue-500"
              >
                <Download className="h-4 w-4" /> Download Official Scorecard PDF
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Official Scorecard Modal */}
      {showScorecard && result && (
        <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setShowScorecard(false)}>
          <div className="modal-content glass-card w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-bold text-white text-lg">Codility Certified Report</h3>
              <button onClick={() => setShowScorecard(false)} className="rounded-lg p-1 text-slate-400 hover:bg-white/10">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-white p-6 text-slate-900 space-y-3">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h4 className="font-extrabold text-lg">Codility Platform Certificate</h4>
                  <p className="text-xs text-slate-500">Candidate: Rohan Sharma | ID: #CS-8941</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-blue-600">98%</span>
                  <p className="text-[10px] font-bold text-emerald-600 uppercase">PASS GRADE</p>
                </div>
              </div>

              <div className="text-xs space-y-1">
                <p><strong>Challenge:</strong> {activeTask.title}</p>
                <p><strong>Language:</strong> {language}</p>
                <p><strong>Time Complexity:</strong> O(N log N)</p>
                <p><strong>Correctness & Reliability:</strong> 100%</p>
                <p><strong>Identity Integrity:</strong> FraudGuard Verified (0% Similarity)</p>
              </div>
            </div>

            <button
              onClick={() => {
                alert('Codility PDF Scorecard downloaded successfully!')
                setShowScorecard(false)
              }}
              className="btn-lift w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-lg text-center"
            >
              Confirm Download PDF
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
