import { useState, useEffect } from 'react'
import MotionCanvas from './MotionCanvas'
import { lattice } from './exhibits'
import { apiUrl } from '../lib/api'
import { useProfile } from '../context/ProfileContext'
import {
  CheckCircle2,
  Code2,
  Github,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Terminal,
  Award,
  ExternalLink,
  AlertCircle,
  BookOpen,
} from 'lucide-react'

const SKILLS = [
  { id: 'python', label: 'Python & FastAPI' },
  { id: 'react', label: 'React & Frontend' },
  { id: 'system-design', label: 'System Design' },
]

const SAMPLE_PROBLEM = {
  title: 'Two-Sum Pair Finder',
  difficulty: 'Medium',
  points: 100,
  statement:
    'Given a list of integers and a target sum, return the indices of the two numbers that add up to the target in O(N) time.',
  constraints: ['2 <= len(nums) <= 10^4', '-10^9 <= nums[i] <= 10^9', 'Exactly one valid solution exists'],
  sampleInput: 'nums = [2, 7, 11, 15], target = 9',
  sampleOutput: '[0, 1]',
}

const DEFAULT_CODE = `def two_sum(nums, target):
    seen = {}
    for idx, val in enumerate(nums):
        diff = target - val
        if diff in seen:
            return [seen[diff], idx]
        seen[val] = idx
    return []

print(two_sum([2, 7, 11, 15], 9))
`

function renderInlineCode(text) {
  if (!text || !text.includes('`')) return text
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith('`') && part.endsWith('`') ? (
      <code
        key={i}
        className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-indigo-700"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  )
}

export default function SkillVerification({ darkMode, roleId: jobId }) {
  const G = darkMode
  const { userId, activeCandidate, recordVerification, refreshVerifications, verifications } = useProfile()

  // ── MCQ State ────────────────────────────────────────────────
  const [selectedSkill, setSelectedSkill] = useState('python')
  const [mcqBank, setMcqBank] = useState(null)
  const [mcqLoading, setMcqLoading] = useState(false)
  const [answers, setAnswers] = useState({})
  const [gradeResult, setGradeResult] = useState(null)
  const [grading, setGrading] = useState(false)

  // ── GitHub & Project Analysis State ──────────────────────────
  const [ghUsername, setGhUsername] = useState(activeCandidate.githubUsername || 'octocat')
  const [ghResult, setGhResult] = useState(null)
  const [ghLoading, setGhLoading] = useState(false)
  const [repoUrl, setRepoUrl] = useState('https://github.com/octocat/Hello-World')
  const [repoResult, setRepoResult] = useState(null)
  const [repoLoading, setRepoLoading] = useState(false)

  // ── Coding Sandbox State ─────────────────────────────────────
  const [language, setLanguage] = useState('python3')
  const [code, setCode] = useState(DEFAULT_CODE)
  const [execError, failRun] = useState('')
  const [execResult, setExecResult] = useState(null)
  const [execLoading, setExecLoading] = useState(false)
  const [codeAnalysis, setCodeAnalysis] = useState(null)

  useEffect(() => {
    let active = true
    setMcqBank(null)
    failRun('')
    setMcqLoading(true)
    setGradeResult(null)
    setAnswers({})
    fetch(apiUrl(`/api/verification/mcq/${selectedSkill}`))
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setMcqBank(data)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setMcqLoading(false)
      })
    return () => {
      active = false
    }
  }, [selectedSkill])

  const handleGradeMcq = async () => {
    setGrading(true)
    try {
      const r = await fetch(apiUrl('/api/verification/mcq/grade'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skill: selectedSkill, answers, user_id: userId }),
      })
      if (!r.ok) throw Error()
      if (r.ok) {
        const data = await r.json()
        setGradeResult(data)
        await refreshVerifications()
      }
    } catch {
      failRun('Unable to grade the assessment.')
    } finally {
      setGrading(false)
    }
  }

  const handleAnalyzeGithub = async () => {
    if (!ghUsername.trim()) return
    setGhLoading(true)
    try {
      const r = await fetch(apiUrl(`/api/skill/github/${encodeURIComponent(ghUsername.trim())}`))
      if (!r.ok) throw Error()
      if (r.ok) setGhResult(await r.json())
    } catch {
      failRun('Unable to analyze the GitHub account.')
    } finally {
      setGhLoading(false)
    }
  }

  const handleAnalyzeRepo = async () => {
    if (!repoUrl.trim()) return
    setRepoLoading(true)
    try {
      const r = await fetch(apiUrl('/api/skill/analyze-project'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repo_url: repoUrl.trim() }),
      })
      if (!r.ok) throw Error()
      if (r.ok) setRepoResult(await r.json())
    } catch {
      failRun('Unable to analyze the repository.')
    } finally {
      setRepoLoading(false)
    }
  }

  const handleExecuteCode = async () => {
    failRun('')
    setExecResult(null)
    setExecLoading(true)
    try {
      const [execRes, analyzeRes] = await Promise.all([
        fetch(apiUrl('/api/skill/execute'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ language, code, user_id: userId, job_id: jobId }),
        }),
        fetch(apiUrl('/api/skill/analyze-code'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ language, code }),
        }),
      ])
      if (!execRes.ok) {
        const data = await execRes.json().catch(() => ({}))
        throw Error(typeof data.detail === 'string' ? data.detail : 'Sandbox unavailable')
      }
      if (execRes.ok) {
        const ex = await execRes.json()
        setExecResult(ex)
        if (!jobId)
          recordVerification({
            kind: 'code',
            skill: selectedSkill,
            score: ex.passed ? 100 : 0,
            passed: Boolean(ex.passed),
            detail: ex.passed ? 'Live sandbox passed' : `Exit ${ex.exit_code}`,
          })
      }
      if (analyzeRes.ok) setCodeAnalysis(await analyzeRes.json())
      await refreshVerifications()
    } catch (e) {
      failRun(e.message)
    } finally {
      setExecLoading(false)
    }
  }

  const cardCls = `rounded-2xl border p-6 transition-all ${
    G
      ? 'bg-[#0f172a] border-white/10 text-white shadow-xl'
      : 'bg-white border-slate-200 text-slate-900 shadow-sm'
  }`

  const verifiedTier =
    gradeResult?.score_pct >= 80 && execResult?.passed
      ? 'Elite Verified'
      : gradeResult || execResult?.passed
        ? 'Builder Tier'
        : 'In Progress'

  return (
    <div className="integrated view-enter space-y-6">
      {execError && <p role="alert">{execError}</p>}
      {/* ── HackerEarth-style Challenge & Verification Banner ── */}
      <div className={cardCls}>
        <MotionCanvas
          create={lattice}
          label="Next skill"
          onSelect={() =>
            setSelectedSkill(SKILLS[(SKILLS.findIndex((s) => s.id === selectedSkill) + 1) % SKILLS.length].id)
          }
          value={{
            status: execLoading ? 'running' : execResult ? 'done' : 'idle',
            length: code.length + selectedSkill.length,
          }}
        />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/25 px-3 py-1 text-[11px] font-bold text-indigo-600">
                <ShieldCheck className="h-3.5 w-3.5" /> Deterministic Skill Verification
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 text-[11px] font-bold text-emerald-600">
                <Award className="h-3.5 w-3.5" /> Tier: {verifiedTier}
              </span>
              {verifications.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e3f5ec] border border-[#085c3e]/20 px-3 py-1 text-[11px] font-bold text-[#085c3e]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Synced to Profile ({verifications.length})
                </span>
              )}
            </div>
            <h1 className="text-2xl font-black tracking-tight mt-2">Skill Verification Arena</h1>
            <p className={`text-xs mt-1 ${G ? 'text-slate-300' : 'text-slate-500'}`}>
              Proof of ability, not self-reported claims — graded MCQs, GitHub originality checks, and live
              code execution.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {SKILLS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSkill(s.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedSkill === s.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : G
                      ? 'bg-white/5 text-slate-300 hover:bg-white/10'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Top Grid: MCQ Assessment + Repository Analysis ── */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* MCQ Assessment (7 cols) */}
        <div className={`${cardCls} lg:col-span-7 flex flex-col justify-between space-y-5`}>
          <div>
            <div className="flex items-center justify-between gap-2 border-b pb-3 border-slate-200/60">
              <div>
                <h2 className="text-base font-extrabold flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-500" />
                  MCQ Assessment
                </h2>
                <p className={`text-xs mt-0.5 ${G ? 'text-slate-400' : 'text-slate-500'}`}>
                  Deterministic bank · {mcqBank?.count ?? 0} questions loaded
                </p>
              </div>
              {gradeResult && (
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    gradeResult.score_pct >= 66
                      ? 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-600 border border-amber-500/30'
                  }`}
                >
                  Score: {gradeResult.correct}/{gradeResult.total} ({gradeResult.score_pct}%)
                </span>
              )}
            </div>

            {mcqLoading ? (
              <div className="py-10 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                <RefreshCw className="h-4 w-4 animate-spin" /> Loading question bank...
              </div>
            ) : !mcqBank?.questions?.length ? (
              <div className="py-10 text-center text-xs text-slate-400">
                Start the backend server (`python main.py`) to load live MCQ banks.
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {mcqBank.questions.map((q, qi) => {
                  const feedback = gradeResult?.results?.find((r) => r.id === q.id)
                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl border p-4 space-y-2.5 ${
                        G ? 'border-white/10 bg-white/[0.02]' : 'border-slate-200 bg-slate-50/70'
                      }`}
                    >
                      <p className="text-xs font-bold leading-relaxed">
                        {qi + 1}. {renderInlineCode(q.question)}
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, oi) => {
                          const picked = answers[q.id] === oi
                          return (
                            <button
                              key={oi}
                              type="button"
                              onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                              className={`text-left px-3 py-2 rounded-lg border text-xs font-medium transition-all ${
                                picked
                                  ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 font-bold'
                                  : G
                                    ? 'border-white/10 hover:border-white/25 text-slate-300'
                                    : 'border-slate-200 bg-white hover:border-indigo-300 text-slate-700'
                              }`}
                            >
                              {opt}
                            </button>
                          )
                        })}
                      </div>
                      {feedback && (
                        <p
                          className={`text-[11px] font-semibold ${feedback.correct ? 'text-emerald-600' : 'text-rose-500'}`}
                        >
                          {feedback.correct ? '✓ Correct — ' : '✕ Incorrect — '}
                          {feedback.explanation}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleGradeMcq}
              disabled={grading || !mcqBank?.questions?.length}
              className="btn-indigo px-5 py-2.5 text-xs font-extrabold flex items-center gap-2 disabled:opacity-50"
            >
              {grading ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Submit & Grade MCQ
            </button>
          </div>
        </div>

        {/* Repository & Project Analysis (5 cols) */}
        <div className={`${cardCls} lg:col-span-5 space-y-5`}>
          <div className="border-b pb-3 border-slate-200/60">
            <h2 className="text-base font-extrabold flex items-center gap-2">
              <Github className="h-4 w-4 text-slate-700" />
              Repository & Project Analysis
            </h2>
            <p className={`text-xs mt-0.5 ${G ? 'text-slate-400' : 'text-slate-500'}`}>
              Live GitHub pull + originality vs. tutorial clone signal
            </p>
          </div>

          <div className="space-y-3">
            <label
              htmlFor="sv-github-username"
              className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400"
            >
              GitHub Username
            </label>
            <div className="flex gap-2">
              <input
                id="sv-github-username"
                name="githubUsername"
                value={ghUsername}
                onChange={(e) => setGhUsername(e.target.value)}
                placeholder="octocat"
                className={`min-w-0 flex-1 rounded-xl border px-3 py-2 text-xs outline-none ${
                  G ? 'border-white/15 bg-white/5 text-white' : 'border-slate-200 bg-slate-50 text-slate-900'
                }`}
              />
              <button
                onClick={handleAnalyzeGithub}
                disabled={ghLoading}
                className="btn-indigo px-4 py-2 text-xs font-bold shrink-0"
              >
                {ghLoading ? 'Analyzing...' : 'Analyze Profile'}
              </button>
            </div>

            {ghResult && (
              <div
                className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
                  G ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>@{ghResult.username}</span>
                  <span className="text-emerald-600">Originality: {ghResult.originality_score}%</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Repos: {ghResult.profile?.public_repos ?? '—'} · Stars: {ghResult.profile?.total_stars ?? 0}{' '}
                  · Tutorial Risk: {ghResult.tutorial_risk}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-200/60">
            <label
              htmlFor="sv-repo-url"
              className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400"
            >
              Repository URL
            </label>
            <div className="flex gap-2">
              <input
                id="sv-repo-url"
                name="repoUrl"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/user/repo"
                className={`min-w-0 flex-1 rounded-xl border px-3 py-2 text-xs outline-none ${
                  G ? 'border-white/15 bg-white/5 text-white' : 'border-slate-200 bg-slate-50 text-slate-900'
                }`}
              />
              <button
                onClick={handleAnalyzeRepo}
                disabled={repoLoading}
                className={`px-4 py-2 rounded-xl border text-xs font-bold shrink-0 ${
                  G ? 'border-white/15 hover:bg-white/5' : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                {repoLoading ? 'Checking...' : 'Analyze Repo'}
              </button>
            </div>

            {repoResult && (
              <div
                className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
                  G ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="flex items-center gap-1">
                    {repoResult.valid_github_url ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                    )}
                    {repoResult.originality_signal.toUpperCase()}
                  </span>
                  <span className="text-indigo-600">Arch Score: {repoResult.architecture_score}/100</span>
                </div>
                <p className="text-[11px] text-slate-500">{repoResult.summary}</p>
                <p className="text-[10px] font-mono text-slate-400">{repoResult.fingerprint}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── HackerEarth Split-Pane Coding Assessment IDE ── */}
      <div className={cardCls}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4 border-slate-200/60">
          <div>
            <h2 className="text-base font-extrabold flex items-center gap-2">
              <Code2 className="h-4 w-4 text-indigo-500" />
              Coding Assessment Workspace
            </h2>
            <p className={`text-xs mt-0.5 ${G ? 'text-slate-400' : 'text-slate-500'}`}>
              Split-pane problem statement & live Python 3 execution console
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              id="sv-language"
              name="language"
              aria-label="Programming language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className={`rounded-xl border px-3 py-2 text-xs font-bold outline-none ${
                G ? 'border-white/15 bg-white/5 text-white' : 'border-slate-200 bg-slate-50 text-slate-800'
              }`}
            >
              <option value="python3">Python 3</option>
              <option value="javascript">JavaScript (Static Check)</option>
            </select>
            <button
              onClick={handleExecuteCode}
              disabled={execLoading}
              className="btn-indigo px-5 py-2 text-xs font-extrabold flex items-center gap-1.5"
            >
              {execLoading ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              Compile & Test
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-12">
          {/* Left Pane: Problem Statement */}
          <div
            className={`lg:col-span-5 rounded-xl border p-4 space-y-3 ${
              G ? 'border-white/10 bg-white/[0.02]' : 'border-slate-200 bg-slate-50/70'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-black flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-indigo-500" /> {SAMPLE_PROBLEM.title}
              </span>
              <span className="rounded-full bg-amber-500/15 text-amber-600 px-2.5 py-0.5 text-[10px] font-bold">
                {SAMPLE_PROBLEM.difficulty} · {SAMPLE_PROBLEM.points} pts
              </span>
            </div>
            <p className={`text-xs leading-relaxed ${G ? 'text-slate-300' : 'text-slate-600'}`}>
              {SAMPLE_PROBLEM.statement}
            </p>
            <div>
              <div className="text-[10px] font-extrabold uppercase text-slate-400 mb-1">Constraints</div>
              <ul className="space-y-1 text-[11px] font-mono text-slate-500">
                {SAMPLE_PROBLEM.constraints.map((c, i) => (
                  <li key={i}>• {c}</li>
                ))}
              </ul>
            </div>
            <div
              className={`rounded-lg p-3 font-mono text-[11px] space-y-1 ${
                G ? 'bg-black/30 text-slate-300' : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              <div>
                <strong>Input:</strong> {SAMPLE_PROBLEM.sampleInput}
              </div>
              <div>
                <strong>Output:</strong> {SAMPLE_PROBLEM.sampleOutput}
              </div>
            </div>
          </div>

          {/* Right Pane: Editor + Console */}
          <div className="lg:col-span-7 space-y-3">
            <div className="rounded-xl border border-slate-800 overflow-hidden bg-[#0b101b]">
              <div className="flex items-center justify-between px-4 py-2 bg-[#111827] border-b border-white/10 text-[11px] font-mono text-slate-400">
                <span>solution.{language === 'python3' ? 'py' : 'js'}</span>
                <span className="text-emerald-400">Live Sandbox</span>
              </div>
              <textarea
                id="sv-code-editor"
                name="code"
                aria-label="Code editor"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                className="w-full h-56 p-4 bg-[#070b14] text-emerald-300 font-mono text-xs leading-relaxed outline-none resize-none"
              />
            </div>

            {execResult && (
              <div className="rounded-xl border border-slate-800 bg-[#0b101b] p-4 text-xs font-mono space-y-2 text-slate-200">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-bold">
                    <Terminal className="h-3.5 w-3.5 text-indigo-400" />
                    Output (Exit {execResult.exit_code})
                  </span>
                  <div className="flex items-center gap-2">
                    {codeAnalysis && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                        Complexity: {codeAnalysis.estimated_complexity} · Score {codeAnalysis.structure_score}
                        /100
                      </span>
                    )}
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                        execResult.passed
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-rose-500/20 text-rose-400'
                      }`}
                    >
                      {execResult.passed ? 'PASSED' : 'FAILED'}
                    </span>
                  </div>
                </div>
                {execResult.stdout && (
                  <pre className="text-emerald-400 whitespace-pre-wrap">{execResult.stdout}</pre>
                )}
                {execResult.stderr && (
                  <pre className="text-rose-400 whitespace-pre-wrap">{execResult.stderr}</pre>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
