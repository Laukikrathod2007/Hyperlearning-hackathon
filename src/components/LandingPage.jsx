import { useState, useRef, useEffect } from 'react'
import { ArrowRight, Plus, Check, ChevronLeft, ChevronRight, X, ArrowUpRight } from 'lucide-react'
import { useFlight } from './Stage'
import Experience from './Experience'
import { ROLES as samples } from './roles'
import { useJobs } from './records'
import { useProfile } from '../context/ProfileContext'
import { useTab } from './workspace'
import './landing.css'
import './flight.css'
import './match.css'

const sampleNames = [
  'GenAI systems',
  'Full stack',
  'Backend',
  'DevOps',
  'Data engineering',
  'Cloud architecture',
]

export default function LandingPage({ onEnter }) {
  const { activeCandidate } = useProfile()
  const { roles } = useJobs()
  const ROLES = [...samples, ...roles.filter((r) => r.tags.length)]
  const names = [...sampleNames, ...ROLES.slice(samples.length).map((r) => r.title)]
  const tags = [...new Set(ROLES.flatMap((r) => r.tags))]
  const [selected, update] = useTab('skills', activeCandidate.skills)
  const [key, focus] = useTab('roleKey', null)
  const [oldIndex] = useTab('focusRole', 2)
  const found = ROLES.findIndex((r) => r.id === key)
  const index = found < 0 ? (samples[oldIndex] ? oldIndex : 2) : found
  function choose(i) {
    focus(ROLES[i]?.id)
  }
  const [hover, highlight] = useState(-1)
  const { selection, paused } = useFlight()
  const role = ROLES[index]
  const ranked = ROLES.map((r, i) => ({
    ...r,
    index: i,
    count: r.tags.filter((t) => selected.includes(t)).length,
  })).sort((a, b) => b.count - a.count)
  const flags = role.tags.slice(0, 4).map((t) => selected.includes(t))
  useEffect(() => {
    Object.assign(selection.current, { flags, index, hover })
    window.dispatchEvent(new Event('skillchange'))
  }, [selected, index, hover])
  function toggle(t) {
    update(selected.includes(t) ? selected.filter((s) => s !== t) : [...selected, t])
  }
  function example() {
    update([...new Set([...selected, 'Python', 'FastAPI', 'Redis'])])
    choose(2)
    document.getElementById('match').scrollIntoView({ behavior: paused ? 'instant' : 'auto' })
  }
  return (
    <div className="iq cinema">
      <Experience onEnter={onEnter} onExample={example} selection={selection}>
        <Matcher
          {...{
            ROLES,
            names,
            tags,
            onEnter,
            selected,
            update,
            index,
            choose,
            highlight,
            selection,
            role,
            ranked,
            flags,
            toggle,
          }}
        />
      </Experience>
    </div>
  )
}

function Matcher({
  ROLES,
  names,
  tags,
  onEnter,
  selected,
  update,
  index,
  choose,
  highlight,
  selection,
  role,
  ranked,
  flags,
  toggle,
}) {
  const dialog = useRef(null)
  const [query, search] = useState('')
  const results = tags.filter((s) => s.toLowerCase().includes(query.trim().toLowerCase()))
  function viewRole(id) {
    history.replaceState(null, '', '#match')
    onEnter('mercor', id)
  }
  function change(i) {
    choose((i + ROLES.length) % ROLES.length)
    highlight(-1)
  }
  return (
    <main className="matcher">
      <div className="genome-labels">
        {role.tags.slice(0, 4).map((t, i) => (
          <button
            key={i}
            ref={(el) => {
              selection.current.labels[i] = el
            }}
            tabIndex={-1}
            aria-hidden="true"
            data-selected={flags[i]}
            onMouseEnter={() => highlight(i)}
            onMouseLeave={() => highlight(-1)}
            onClick={() => toggle(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="bench">
        <div className="bench-top">
          <span>05 / Skill matcher</span>
          <span>
            Role {String(index + 1).padStart(2, '0')} / {String(ROLES.length).padStart(2, '0')}
          </span>
        </div>
        <div className="bench-title">
          <h1 data-published={index >= samples.length} key={index}>
            {names[index].split(' (')[0]}
          </h1>
          <div>
            <button aria-label="Previous role" onClick={() => change(index - 1)}>
              <ChevronLeft size={19} />
            </button>
            <button aria-label="Next role" onClick={() => change(index + 1)}>
              <ChevronRight size={19} />
            </button>
          </div>
        </div>
        <p className="bench-location">
          {role.location} · {role.mode} · {role.salary}
        </p>
        <p className="pick-hint">Select the skills you use</p>
        <div className="requirements">
          {role.tags.slice(0, 4).map((t, i) => (
            <button
              key={t}
              aria-pressed={flags[i]}
              onMouseEnter={() => highlight(i)}
              onMouseLeave={() => highlight(-1)}
              onFocus={() => highlight(i)}
              onBlur={() => highlight(-1)}
              onClick={() => toggle(t)}
            >
              {flags[i] ? <Check size={16} /> : <Plus size={16} />}
              {t}
            </button>
          ))}
        </div>
        <div className="match-status" aria-live="polite">
          <div>
            {flags.map((v, i) => (
              <i key={i} data-lit={v} />
            ))}
          </div>
          <span>
            {flags.filter(Boolean).length} / {flags.length} skills
          </span>
        </div>
        <div className="bench-actions">
          <button onClick={() => viewRole(role.id)}>
            {index < samples.length ? 'View sample role' : 'View published role'} <ArrowRight size={16} />
          </button>
          <button
            onClick={() => {
              search('')
              dialog.current.showModal()
            }}
          >
            Compare {ROLES.length} roles
          </button>
        </div>
      </div>
      <dialog
        className="skillsheet"
        ref={dialog}
        aria-label="Compare roles"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <div>
          <div className="sheet-title">
            <h2>Compare roles</h2>
            <button aria-label="Close comparison" onClick={() => dialog.current.close()}>
              <X size={21} />
            </button>
          </div>
          <p>Pick the skills you use. Roles move up as more of their requirements match.</p>
          <div className="skill-input">
            <input
              type="search"
              placeholder="Find a skill"
              aria-label="Find a skill"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <button onClick={() => update([])}>Clear {selected.length || ''}</button>
          </div>
          <div className="skill-set">
            {results.map((t) => (
              <button key={t} aria-pressed={selected.includes(t)} onClick={() => toggle(t)}>
                {t}
              </button>
            ))}
            {!results.length && <p>No skill found</p>}
          </div>
          <div aria-live="polite">
            {ranked.map((r) => (
              <button
                className="rank-row"
                key={r.id}
                onClick={() => {
                  change(r.index)
                  dialog.current.close()
                }}
              >
                <span>
                  {names[r.index]}
                  <small>
                    {r.location} · {r.salary}
                  </small>
                </span>
                <span>
                  {r.count}/{r.tags.length}
                </span>
                <ArrowRight size={16} />
              </button>
            ))}
          </div>
          <button className="browse-link" onClick={() => viewRole()}>
            Explore all jobs <ArrowUpRight size={15} />
          </button>
        </div>
      </dialog>
    </main>
  )
}
