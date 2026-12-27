import { request } from './records'
import MotionCanvas from './MotionCanvas'
import { seismograph } from './exhibits'
import { useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

const FAKE_DATA = [
  { day: 1, commits: 0 },
  { day: 2, commits: 0 },
  { day: 3, commits: 0 },
  { day: 4, commits: 0 },
  { day: 5, commits: 10000 },
  { day: 6, commits: 0 },
]

const DEFAULT_HASH = 'a7f3b2c8d9e1f4a6b5c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8'

const sampleChecks = [
  { check: 'GitHub Commit Velocity (90 Days)', status: 'PASS', detail: 'Organic interval Δt = 4.2h avg' },
  { check: 'Ed25519 SHA-256 Merkle Root', status: 'PASS', detail: 'Hash signature validated on-chain' },
  {
    check: 'Git GPG Signature Verification',
    status: 'PASS',
    detail: 'RSA 4096-bit key verified via Keybase',
  },
  { check: 'Codility IDE Plagiarism Check', status: 'PASS', detail: '0% syntax duplication found' },
  { check: 'TruGen Video Deepfake Audit', status: 'PASS', detail: 'Gaze stability 98.4%, 0 synthesis flags' },
]

const historyData = Array.from({ length: 90 }, (_, i) => ({
  day: i + 1,
  commits: 2 + Math.floor(((((Math.sin(i + 42) * 43758.5) % 1) + 1) % 1) * 8),
}))
export default function FraudGuard() {
  const [spike, compare] = useState(false)
  const [day, point] = useState(24)
  const [receipt, edit] = useState(DEFAULT_HASH)
  const [result, show] = useState('')
  const [report, load] = useState(null)
  const [status, inform] = useState('')
  const [username, editName] = useState('')
  async function inspect(event) {
    event.preventDefault()
    inform('Checking public activity…')
    try {
      const r = await request('fraud/analyze/' + encodeURIComponent(username.trim()))
      if (!r.timeline?.length) throw Error()
      load(r)
      compare(false)
      point(0)
      inform(r.live_events_used ? 'Public GitHub events' : 'Estimated activity · Public events unavailable')
    } catch {
      inform('Unable to load this account.')
    }
  }
  const SUMMARY_TABLE =
    report?.summary_table?.map((t) => ({ ...t, detail: t.status + ' · ' + t.score })) || sampleChecks
  const data = spike ? FAKE_DATA : report?.timeline || historyData
  const max = Math.max(1, ...data.map((v) => v.commits))
  return (
    <div className="audit">
      <div className="flex-line between">
        <div>
          <span className="eyebrow">{report ? report.username : 'Sample report / Rohan Sharma'}</span>
          <h1 className="display">Integrity review.</h1>
        </div>
        <div className="audit-count">
          <strong>{SUMMARY_TABLE.length}</strong> checks in this report
        </div>
      </div>
      <form className="flex-line" onSubmit={inspect}>
        <input
          className="entry"
          aria-label="GitHub username"
          required
          pattern="[A-Za-z0-9-]{1,39}"
          placeholder="GitHub username"
          value={username}
          onChange={(e) => editName(e.target.value)}
        />
        <button className="action">Check public activity</button>
        <p role="status">{status}</p>
      </form>
      <section className="scope">
        <div className="flex-line between">
          <h2 className="subhead">Commit activity</h2>
          <div className="tabs">
            {['90-day history', 'Burst example'].map((t, i) => (
              <button
                key={t}
                aria-pressed={!!i === spike}
                onClick={() => {
                  compare(!!i)
                  point(i ? 4 : 0)
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <MotionCanvas
          create={seismograph}
          fallback={
            <div className="scan-chart">
              {data.map((v, i) => (
                <div key={i} data-active={i === day}>
                  <i style={{ height: Math.max(1, (100 * v.commits) / max) + '%' }} />
                </div>
              ))}
            </div>
          }
          label="Move to inspect a day"
          onScrub={(u) => point(Math.round(u * (data.length - 1)))}
          value={{ data, max, day }}
        />
        <input
          aria-label="Inspect day"
          type="range"
          value={day}
          min={0}
          max={data.length - 1}
          onChange={(e) => point(+e.target.value)}
        />
        <div className="flex-line between mono">
          <span>
            {report && !spike ? data[day].day : 'Day ' + (day + 1)} · {data[day].commits.toLocaleString()}{' '}
            commits
          </span>
          <span>
            {spike
              ? 'Review the context of the spike.'
              : report
                ? report.username
                : '90 days · Sample activity'}
          </span>
        </div>
      </section>
      <div className="evidence">
        <section>
          <h2 className="subhead">Review details</h2>
          {SUMMARY_TABLE.map((t) => (
            <details key={t.check}>
              <summary>
                <Check size={17} />
                {t.check}
                <ChevronDown size={16} />
              </summary>
              <p>{t.detail}</p>
            </details>
          ))}
        </section>
        <section>
          <h2 className="subhead">Compare receipt</h2>
          <p>
            Check for an exact match with the first sample application receipt. This checks the text only.
          </p>
          <textarea
            className="entry"
            value={receipt}
            aria-label="Receipt"
            onChange={(e) => {
              edit(e.target.value)
              show('')
            }}
          />
          <div className="flex-line">
            <button
              className="action"
              onClick={() =>
                show(receipt.trim() === DEFAULT_HASH ? 'Sample receipt matches' : 'Different receipt')
              }
            >
              Compare
            </button>
            <button
              className="sample-link"
              onClick={() => {
                edit(DEFAULT_HASH)
                show('')
              }}
            >
              Reset
            </button>
          </div>
          <p role="status">{result}</p>
        </section>
      </div>
    </div>
  )
}
