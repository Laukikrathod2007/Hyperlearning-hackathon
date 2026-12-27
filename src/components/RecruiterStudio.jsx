import MotionCanvas from './MotionCanvas'
import { signature } from './exhibits'
import { useState } from 'react'
import { Search, LayoutGrid, Rows3, ArrowRight } from 'lucide-react'
import { ACTIVE_UID } from '../context/ProfileContext'
import { useRecords, request } from './records'

const examples = [
  {
    id: 'cand-1',
    name: 'Rohan Sharma',
    role: 'Lead GenAI Engineer',
    location: 'Delhi, India',
    matchPct: 96.4,
    skills: ['Python', 'PyTorch', 'FastAPI', 'Ray', 'CUDA'],
    column: 'TruGen Interviewed',
    metrics: { skillSim: 98, cultFit: 94, projRel: 96 },
  },
  {
    id: 'cand-2',
    name: 'Priya Patel',
    role: 'Senior Full Stack AI Developer',
    location: 'Bangalore, India',
    matchPct: 94.2,
    skills: ['React', 'TypeScript', 'Node.js', 'Python', 'Kafka'],
    column: 'AI Shortlisted',
    metrics: { skillSim: 95, cultFit: 92, projRel: 94 },
  },
  {
    id: 'cand-3',
    name: 'Arjun Mehta',
    role: 'Distributed Systems & MLOps Lead',
    location: 'Pune, India',
    matchPct: 92.8,
    skills: ['Python', 'Docker', 'Kubernetes', 'Triton', 'Kafka'],
    column: 'Hired',
    metrics: { skillSim: 92, cultFit: 95, projRel: 91 },
  },
  {
    id: 'cand-4',
    name: 'Ananya Deshmukh',
    role: 'Computer Vision AI Researcher',
    location: 'Hyderabad, India',
    matchPct: 89.5,
    skills: ['Python', 'PyTorch', 'OpenCV', 'ONNX'],
    column: 'Discovered',
    metrics: { skillSim: 88, cultFit: 90, projRel: 89 },
  },
]

const stages = ['Discovered', 'AI Shortlisted', 'TruGen Interviewed', 'Hired']
const colors = ['#dda572', '#cca983', '#b8a98a', '#e6c69b']
const metrics = ['Skills', 'Team fit', 'Projects']

function Avatar({ candidate }) {
  return (
    <span className="initials" style={{ background: colors[candidate.colorIndex % colors.length] }}>
      {candidate.name
        .split(' ')
        .map((w) => w[0])
        .join('')}
    </span>
  )
}

export default function RecruiterStudio() {
  const [query, search] = useState('')
  const [board, switchBoard] = useState(false)
  const owner = '?owner_id=' + encodeURIComponent(ACTIVE_UID)
  const { items, error, loading } = useRecords('recruiter/candidates' + owner, 'candidates')
  const [moves, move] = useState({})
  const [choice, choose] = useState(null)
  const [status, inform] = useState('')
  const [posting, publish] = useState(false)
  const [busy, lock] = useState(false)
  const [demo, showDemo] = useState(false)
  const CANDIDATES = (items.length ? items : demo ? examples : []).map((c, i) => ({
    ...c,
    colorIndex: i,
    column: c.stage || c.column || 'Discovered',
    matchPct: c.match ?? c.matchPct,
    metrics: c.metrics || { skills: c.match ?? 0 },
  }))
  const stage = (c) => moves[c.id] || c.column
  async function update(c, next) {
    if (busy || !next || next === stage(c)) return
    choose(c)
    if (!items.length) {
      move({ ...moves, [c.id]: next })
      inform('Sample stage updated locally.')
      return
    }
    lock(true)
    try {
      const data = await request(
        'recruiter/candidates/' + encodeURIComponent(c.id) + '/stage' + owner,
        { stage: next },
        'PATCH',
      )
      if (!data.success) throw Error()
      move((prev) => ({ ...prev, [c.id]: next }))
      inform(c.name + ' · ' + next)
    } catch {
      inform('Stage change failed. Retry the move.')
    } finally {
      lock(false)
    }
  }
  async function postJob(e) {
    e.preventDefault()
    if (busy) return
    const form = e.currentTarget,
      fields = Object.fromEntries(new FormData(form))
    lock(true)
    try {
      const result = await request('jobs', {
        ...fields,
        owner_id: ACTIVE_UID,
        salary: fields.salary.trim() || 'Not specified',
        mode: fields.mode.trim() || 'On-site',
        category: fields.category.trim() || 'Software',
        skills: fields.skills
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean),
      })
      if (!result.job?.id) throw Error()
      inform('Published ' + result.job.title)
      form.reset()
      publish(false)
    } catch {
      inform('Could not publish. Check the fields and try again.')
    } finally {
      lock(false)
    }
  }
  const people = CANDIDATES.filter((c) =>
    query
      .trim()
      .toLowerCase()
      .split(/[,\s]+/)
      .every((term) =>
        [c.name, c.role, c.location, ...c.skills].some((field) => field.toLowerCase().includes(term)),
      ),
  )
  const active = people.find((c) => c.id === choice?.id) || people[0]
  function stageSelect(c) {
    return (
      <select
        className="entry"
        aria-label={'Stage for ' + c.name}
        disabled={busy}
        value={stage(c)}
        onChange={(e) => update(c, e.target.value)}
      >
        {stages.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    )
  }
  return (
    <div className="hiring">
      <p className="eyebrow">
        {loading
          ? 'Loading applications…'
          : items.length
            ? 'Recruiter / Applications'
            : error
              ? 'Pipeline unavailable'
              : demo
                ? 'Sample pipeline'
                : 'No applications yet'}
      </p>
      <div className="flex-line between">
        <h1 className="display">Candidates.</h1>
        <div className="view-switch">
          <button aria-expanded={posting} onClick={() => publish(!posting)}>
            {posting ? 'Close' : 'Post a job'}
          </button>
          <button aria-pressed={!board} onClick={() => switchBoard(false)}>
            <Rows3 size={17} />
            List
          </button>
          <button aria-pressed={board} onClick={() => switchBoard(true)}>
            <LayoutGrid size={17} />
            Board
          </button>
        </div>
      </div>
      <p role="status">{status}</p>
      {posting && (
        <form className="post-job" onSubmit={postJob}>
          {['title', 'company', 'location', 'salary', 'mode', 'category', 'skills', 'description'].map(
            (field) => (
              <label key={field}>
                {field === 'skills' ? 'Skills, separated by commas' : field}
                <input
                  className="entry"
                  name={field}
                  required={['title', 'company', 'location'].includes(field)}
                  minLength={field === 'title' ? 3 : ['company', 'location'].includes(field) ? 2 : undefined}
                />
              </label>
            ),
          )}
          <button disabled={busy} className="action">
            Publish job
          </button>
        </form>
      )}
      <label className="talent-search">
        <Search size={20} />
        <input
          type="search"
          placeholder="Name, role, city or skills"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <span className="mono">
          {people.length} / {CANDIDATES.length}
        </span>
      </label>
      {!CANDIDATES.length ? (
        <div className="pipeline-empty">
          <MotionCanvas create={signature} value={{ index: 0, scores: [80, 70, 90] }} />
          <p>
            {loading
              ? 'Loading…'
              : error
                ? 'Check the API connection and retry.'
                : 'Publish a job and applications will appear here.'}
          </p>
          <button className="subtle" disabled={loading} onClick={() => showDemo(true)}>
            View sample candidates
          </button>
        </div>
      ) : !active ? (
        <button className="subtle" onClick={() => search('')}>
          No match · Clear search
        </button>
      ) : board ? (
        <>
          <div className="board-exhibit">
            <MotionCanvas
              create={signature}
              value={{
                index: stages.indexOf(stage(active)),
                scores: items.length
                  ? [active.matchPct ?? 0, active.skills.length, stages.indexOf(stage(active))]
                  : Object.values(active.metrics),
              }}
            />
            <p>
              {active.name} · {stage(active)}
              <br />
              Drag a candidate between stages or use their stage menu.
            </p>
          </div>
          <div className="pipeline">
            {stages.map((name, i) => {
              const members = people.filter((c) => stage(c) === name)
              return (
                <section
                  key={name}
                  style={{ '--lane': colors[i] }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    const item = people.find((c) => c.id === e.dataTransfer.getData('text/plain'))
                    if (item) update(item, name)
                  }}
                >
                  <h2>
                    {name}
                    <span>{members.length}</span>
                  </h2>
                  {members.map((c) => (
                    <article
                      key={c.id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', c.id)}
                    >
                      <button
                        onClick={() => {
                          choose(c)
                          switchBoard(false)
                        }}
                      >
                        <Avatar candidate={c} />
                        {c.name}
                      </button>
                      <p>{c.role}</p>
                      {stageSelect(c)}
                    </article>
                  ))}
                  {!members.length && <p>Drop a candidate here</p>}
                </section>
              )
            })}
          </div>
        </>
      ) : (
        <div className="talent-list">
          <div>
            {people.map((c) => (
              <button aria-pressed={c === active} key={c.id} onClick={() => choose(c)}>
                <Avatar candidate={c} />
                <span>
                  <strong>{c.name}</strong>
                  {c.role}
                </span>
                <span>{stage(c)}</span>
                <b>{c.matchPct == null ? '—' : c.matchPct + '%'}</b>
              </button>
            ))}
          </div>
          <article key={active.id}>
            <div className="flex-line">
              <Avatar candidate={active} />
              <div>
                <h2 className="subhead">{active.name}</h2>
                {active.location}
              </div>
            </div>
            <p>{active.role}</p>
            <div className="flex-line">
              {active.skills.map((skill) => (
                <button key={skill} onClick={() => search(skill)}>
                  {skill}
                </button>
              ))}
            </div>
            <MotionCanvas
              create={signature}
              label="Next candidate"
              onSelect={
                people.length > 1
                  ? () => choose(people[(people.indexOf(active) + 1) % people.length])
                  : undefined
              }
              value={{
                index: CANDIDATES.indexOf(active),
                scores: items.length
                  ? [active.matchPct ?? 0, active.skills.length, stages.indexOf(stage(active))]
                  : Object.values(active.metrics),
              }}
            />
            <div className="rating">
              {(items.length && active.matchPct == null ? [] : Object.values(active.metrics)).map((v, i) => (
                <div key={i}>
                  <strong>{v}</strong>
                  {items.length ? 'Skill match %' : metrics[i]}
                </div>
              ))}
            </div>
            {stageSelect(active)}
            {stage(active) !== stages.at(-1) && (
              <button
                className="action"
                disabled={busy}
                onClick={() => update(active, stages[stages.indexOf(stage(active)) + 1])}
              >
                Move to next stage <ArrowRight size={16} />
              </button>
            )}
          </article>
        </div>
      )}
    </div>
  )
}
