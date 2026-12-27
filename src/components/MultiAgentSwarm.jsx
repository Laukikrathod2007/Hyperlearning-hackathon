import { request } from './records'
import { useProfile } from '../context/ProfileContext'
import { useEffect, useState } from 'react'
import { Play, Pause, RotateCcw, StepForward } from 'lucide-react'
import MotionCanvas from './MotionCanvas'
import { constellation } from './scenes'

const sampleAgents = [
  {
    id: 'fraud',
    name: 'Fraud Guard Agent',
    messages: [
      'Initializing SHA-256 Merkle tree verification...',
      'Scanning 482 commits across 90-day window...',
      'Commit velocity pattern: ORGANIC (Δt = 4.2h avg)',
      'GPG signature validation: 94.2% signed commits',
      '✓ SHA-256 Merkle Hash Validated. Data Hygiene: 97.4%.',
    ],
  },
  {
    id: 'code',
    name: 'Code Inspector Agent',
    messages: [
      'Pulling GitHub profile: @rohan-sharma-dev...',
      'Analyzing 47 merged PRs across 3 repositories...',
      'Code review approval rate: 92%',
      'Language distribution: Python 45%, TypeScript 30%, Go 15%',
      '✓ GitHub Commit Velocity = Organic (90 days).',
    ],
  },
  {
    id: 'trugen',
    name: 'TruGen Interview Agent',
    messages: [
      'Loading TruGen interview session transcript...',
      'Technical Q&A depth score: 94/100',
      'Code sandbox submission received...',
      'Running Judge0 test suite: 4/4 test cases...',
      '✓ Judge0 Test Execution: 4/4 Passed (0.042s).',
    ],
  },
  {
    id: 'ppt',
    name: 'PPT Evaluator Agent',
    messages: [
      'Processing pitch deck via Gemini 1.5 Multimodal...',
      'Extracting 18 slides for cross-reference analysis...',
      'Running problem-solution drift detection...',
      'Plagiarism scan: 4% template overlap (LOW)',
      '✓ Innovation: 92%, Tech Feasibility: 88%.',
    ],
  },
  {
    id: 'consensus',
    name: 'Consensus Engine',
    messages: [
      'Aggregating agent reports from 4 specialized agents...',
      'Weighting: Fraud(25%) + Code(30%) + Interview(25%) + Pitch(20%)',
      'Cross-validating identity resolution links...',
      'Computing final weighted consensus score...',
      '✓ Final Consensus Score: 94/100 AI Talent Score™.',
    ],
  },
]

export default function MultiAgentSwarm() {
  const { activeCandidate, userId } = useProfile()
  const [review, load] = useState(null)
  const [notice, inform] = useState('Sample replay')
  useEffect(() => {
    let stale = false
    request(
      'swarm/deliberate?' +
        new URLSearchParams({ user_id: userId, candidate_name: activeCandidate.name || 'Applicant' }),
      {},
    )
      .then((data) => {
        if (stale) return
        if (!data.agents?.length) {
          inform('No saved assessments · Sample replay')
          return
        }
        play(false)
        seek(0)
        load(data)
        inform(data.candidate_name + ' / Saved assessments')
      })
      .catch(() => {
        if (!stale) inform('Offline · Sample replay')
      })
    return () => {
      stale = true
    }
  }, [userId, activeCandidate.name])
  const AGENTS = review
    ? review.agents.map((a, i) => ({
        id: a.id + String(i),
        name: a.name,
        messages: [a.verdict || 'No details', a.score + ' / 100'],
      }))
    : sampleAgents
  const events = AGENTS.flatMap((a, index) => a.messages.map((message) => ({ index, message })))
  const [cursor, seek] = useState(0)
  const [playing, play] = useState(false)
  const [speed, setSpeed] = useState(1)
  const completed = cursor === events.length
  const current = events[cursor - 1]?.index ?? 0
  useEffect(() => {
    if (!playing) return
    if (completed) {
      play(false)
      return
    }
    const timer = setTimeout(() => seek(cursor + 1), 1300 / speed)
    return () => clearTimeout(timer)
  }, [playing, cursor, speed, completed])
  function toggle() {
    if (completed) seek(0)
    play(!playing)
  }
  return (
    <div className="replay">
      <div className="flex-line between">
        <h1 className="subhead">Agent replay</h1>
        <span className="mono">{notice}</span>
      </div>
      <div className="observatory">
        <section>
          <MotionCanvas
            create={constellation}
            label="Next agent"
            onSelect={() => {
              seek(events.findIndex((e) => e.index === (current + 1) % AGENTS.length) + 1)
              play(false)
            }}
            value={{ current, playing, completed, count: AGENTS.length }}
          />
          <p key={current} className="mono">
            {completed
              ? review
                ? review.recommendation + ' · ' + review.consensus_score + ' / 100'
                : 'Sample score · 94 / 100'
              : AGENTS[current].name}
          </p>
        </section>
        <div className="log">
          <p className="eyebrow">Jump to a stage</p>
          {AGENTS.map((a, i) => (
            <button
              key={a.id}
              aria-pressed={i === current}
              onClick={() => {
                seek(events.findIndex((e) => e.index === i) + 1)
                play(false)
              }}
            >
              <span className="mono">0{i + 1}</span>
              {a.name}
              <i />
            </button>
          ))}
          <div className="messages" aria-live="polite">
            {cursor === 0 ? (
              <p>Play the review or select a stage.</p>
            ) : (
              events
                .slice(0, cursor)
                .slice(-3)
                .map((e, i) => <p key={cursor + '-' + i}>{e.message}</p>)
            )}
          </div>
        </div>
      </div>
      <div className="player">
        <button
          aria-label="Reset replay"
          onClick={() => {
            seek(0)
            play(false)
          }}
        >
          <RotateCcw size={19} />
        </button>
        <button className="play" onClick={toggle}>
          {playing ? <Pause size={16} /> : <Play size={16} />}
          {playing ? 'Pause' : completed ? 'Replay' : cursor ? 'Resume' : 'Play'}
        </button>
        <button
          aria-label="Next event"
          disabled={completed}
          onClick={() => {
            play(false)
            seek(cursor + 1)
          }}
        >
          <StepForward size={19} />
        </button>
        <input
          type="range"
          aria-label="Replay position"
          min="0"
          max={events.length}
          value={cursor}
          onChange={(e) => {
            play(false)
            seek(+e.target.value)
          }}
        />
        <span className="mono">
          {cursor} / {events.length}
        </span>
        <button aria-label="Change speed" onClick={() => setSpeed(speed === 1 ? 2 : speed === 2 ? 0.5 : 1)}>
          {speed}×
        </button>
      </div>
    </div>
  )
}
