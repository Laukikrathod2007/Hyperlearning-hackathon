import MotionCanvas from './MotionCanvas'
import { aperture } from './exhibits'
import { apiUrl } from '../lib/api'
import { useRef, useState } from 'react'
import { Upload, ArrowLeft, ArrowRight } from 'lucide-react'

const SAMPLE_DECKS = [
  { id: 'fintech', name: 'FinTech AI Pitch', desc: 'AI-powered fraud detection for neobanks' },
  { id: 'health', name: 'HealthTech Solution', desc: 'ML diagnostic assistant for rural clinics' },
  { id: 'web3', name: 'Web3 Platform', desc: 'Decentralized identity verification on-chain' },
]

const SCORECARD = [
  { metric: 'Innovation Score', score: 92, max: 100 },
  { metric: 'Technical Feasibility', score: 88, max: 100 },
  { metric: 'Business Potential', score: 90, max: 100 },
  { metric: 'Presentation Quality', score: 94, max: 100 },
]

const examples = [
  [
    'Detect fraud before settlement',
    'Neobanks have seconds to decide whether to approve a payment.',
    'Score the transaction',
    'Measure model latency and review the highest-risk transactions.',
    'Price per account',
    'Check the revenue estimate against the number of accessible banks.',
  ],
  [
    'Bring triage closer to home',
    'Rural clinics need a way to prioritize appointments.',
    'Assist the clinician',
    'Test reliability across different clinics and patient groups.',
    'Pilot with clinics',
    'Measure wait times and cost per referral.',
  ],
  [
    'Control your credentials',
    'Users repeatedly send the same documents to different providers.',
    'Verify a claim',
    'Show how revocation works when someone loses their device.',
    'Charge per check',
    'Compare verification fees with existing onboarding costs.',
  ],
]
const notes = [
  [
    'Slides 3 and 12 describe different markets. Align retail fraud and healthcare claims.',
    'Slide 7 assumes 500 customers. Slide 9 lists 50 accounts. Reconcile the revenue model.',
    'Template overlap · 4% in this example.',
  ],
  ['Add data on referral times from the pilot.', 'Separate the patient workflow from the clinician review.'],
  ['Demonstrate consent and recovery.', 'Clarify which partners issue credentials.'],
]
export default function PitchAnalyzer() {
  const [index, select] = useState(0)
  const [slide, show] = useState(0)
  const upload = useRef(null)
  const [file, load] = useState('')
  const [drag, highlight] = useState(false)
  const [ratings, rate] = useState([0, 0, 0, 0])
  const [error, setError] = useState('')
  const [review, report] = useState(null)
  const [pending, wait] = useState(false)
  const latest = useRef(0)
  async function analyze(f) {
    const ticket = ++latest.current
    const data = new FormData()
    data.append('file', f)
    setError('')
    wait(true)
    try {
      const response = await fetch(apiUrl('/api/pitch/analyze-file'), { method: 'POST', body: data })
      const result = await response.json()
      if (ticket !== latest.current) return
      if (!response.ok || !result.parsed_from_file) throw Error()
      report(result)
      rate(result.scorecard.map((item) => item.score))
    } catch {
      if (ticket === latest.current) setError('No text could be analyzed. You can score the deck manually.')
    } finally {
      if (ticket === latest.current) wait(false)
    }
  }
  function open(f) {
    highlight(false)
    if (!f) return
    if (!/\.(pdf|txt|pptx?)$/i.test(f.name)) {
      setError('Choose a PDF, TXT, PPT or PPTX.')
      return
    }
    setError('')
    latest.current++
    wait(false)
    upload.current = f
    report(null)
    load(f.name)
    rate([0, 0, 0, 0])
  }
  const deck = SAMPLE_DECKS[index]
  const copy = examples[index]
  const scores = file ? ratings : SCORECARD.map((s, i) => s.score - [0, 5 + i, 2 + i][index])
  return (
    <div className="pitch">
      <div className="flex-line between">
        <h1 className="display">Pitch review.</h1>
        <label
          className="deck-drop"
          data-active={drag}
          onDragOver={(e) => {
            e.preventDefault()
            highlight(true)
          }}
          onDragLeave={() => highlight(false)}
          onDrop={(e) => {
            e.preventDefault()
            open(e.dataTransfer.files[0])
          }}
        >
          <Upload size={18} /> Choose or drop a deck
          <input
            type="file"
            accept=".pdf,.txt,.ppt,.pptx"
            onChange={(e) => {
              open(e.target.files[0])
              e.target.value = ''
            }}
          />
        </label>
      </div>
      {error && (
        <p role="alert" className="notice">
          {error}
        </p>
      )}
      <div className="tabs">
        {SAMPLE_DECKS.map((d, i) => (
          <button
            key={d.id}
            aria-pressed={!file && index === i}
            onClick={() => {
              select(i)
              show(0)
              latest.current++
              wait(false)
              report(null)
              load('')
              setError('')
            }}
          >
            {d.name}
          </button>
        ))}
      </div>
      <div className="deck-editor">
        <section>
          <div className="slide" key={file || index + ':' + slide}>
            <span className="mono">
              {review ? 'ANALYZED DECK' : file ? 'LOCAL SCORECARD' : deck.name + '  /  0' + (slide + 1)}
            </span>
            <MotionCanvas
              create={aperture}
              label={file ? undefined : 'Next slide'}
              onSelect={file ? undefined : () => show((slide + 1) % 3)}
              value={{ slide, index, score: scores[0] }}
            />
            <h2>{file || copy[slide * 2]}</h2>
            <p>
              {file
                ? 'Open the deck in your slide reader, then score it here. Only the filename is used until you choose to upload.'
                : copy[slide * 2 + 1]}
            </p>
          </div>
          {!file && (
            <div className="film">
              <button aria-label="Previous slide" onClick={() => show((slide + 2) % 3)}>
                <ArrowLeft size={18} />
              </button>
              {['Problem', 'Solution', 'Market'].map((label, i) => (
                <button key={i} aria-pressed={slide === i} onClick={() => show(i)}>
                  0{i + 1} {label}
                </button>
              ))}
              <button aria-label="Next slide" onClick={() => show((slide + 1) % 3)}>
                <ArrowRight size={18} />
              </button>
            </div>
          )}
        </section>
        <aside>
          <h2 className="subhead">{review ? 'Deck analysis' : file ? 'Manual review' : 'Sample review'}</h2>
          <p>{file ? 'Adjust the scores below. Switching decks clears this review.' : deck.desc}</p>
          {file && /\.(pdf|txt)$/i.test(file) && (
            <button className="action" disabled={pending} onClick={() => analyze(upload.current)}>
              {pending ? 'Reading…' : 'Upload for analysis'}
            </button>
          )}
          {review?.feedback?.map((line) => (
            <p key={line}>{line}</p>
          ))}
          {(review?.scorecard || SCORECARD).map((s, i) => (
            <label key={i}>
              <span>
                {s.metric}
                <b>{scores[i]}/100</b>
              </span>
              {file ? (
                <input
                  type="range"
                  value={scores[i]}
                  onChange={(e) => rate(ratings.map((v, j) => (i === j ? +e.target.value : v)))}
                />
              ) : (
                <div key={index} style={{ width: scores[i] + '%' }} />
              )}
            </label>
          ))}
          {file ? (
            <textarea key={file} placeholder="Reviewer notes" aria-label="Reviewer notes" className="entry" />
          ) : (
            <div className="notes">
              <h3>Review notes</h3>
              {notes[index].map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
