import { useState, useLayoutEffect } from 'react'
import { ArrowLeft, ArrowRight, Bookmark, Check, Plus, Search } from 'lucide-react'
import { Apply } from './Apply'
import { ROLES as samples } from './roles'
import { useJobs } from './records'
import { useProfile } from '../context/ProfileContext'
import { useTab } from './workspace'
import { useFlight } from './Stage'

export default function Jobs({ roleId, onEnter }) {
  const { activeCandidate } = useProfile()
  const [skills, setSkills] = useTab('skills', activeCandidate.skills)
  const { items, roles, loading, error } = useJobs()
  const ROLES = [...samples, ...roles]
  const sample = samples.some((r) => r.id === roleId)
  const [saved, save] = useTab('saved', [])
  const [query, search] = useTab('jobSearch', '')
  const [onlySaved, filter] = useTab('savedOnly', false)
  const [category, setCategory] = useState('All')
  const [preview, show] = useState(null)
  const { selection } = useFlight()
  const role = ROLES.find((r) => r.id === roleId)
  const matches = [...roles, ...samples].filter(
    (r) =>
      (category === 'All' || category === r.category) &&
      (!onlySaved || saved.includes(r.id)) &&
      [r.title, r.company, r.desc, r.location, r.mode, ...r.tags].some((s) =>
        String(s || '')
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      ),
  )
  const focus = role || matches.find((r) => r.id === preview) || matches[0]
  const flags = focus?.tags.slice(0, 4).map((t) => skills.includes(t)) || [false, false, false, false]
  useLayoutEffect(() => {
    Object.assign(selection.current, { index: Math.max(0, ROLES.indexOf(focus)), flags, hover: -1 })
    window.dispatchEvent(new Event('skillchange'))
  }, [focus?.id, skills, items])
  function changeFocus(t) {
    selection.current.hover = t
    window.dispatchEvent(new Event('skillchange'))
  }
  function toggleSkill(i) {
    const t = role.tags[i]
    setSkills(skills.includes(t) ? skills.filter((skill) => skill !== t) : [...skills, t])
  }
  function adjust() {
    try {
      sessionStorage.setItem('iq.roleKey', JSON.stringify(role.id))
    } catch {}
    onEnter('match')
  }
  function saveButton(item) {
    const pinned = saved.includes(item.id)
    return (
      <button
        aria-label={pinned ? 'Remove bookmark' : 'Save role'}
        aria-pressed={pinned}
        onClick={() => save(pinned ? saved.filter((s) => s !== item.id) : [...saved, item.id])}
      >
        <Bookmark fill={pinned ? 'currentColor' : 'none'} size={19} />
      </button>
    )
  }
  if (roleId && !role)
    return (
      <p>
        {loading ? 'Finding role…' : 'This role is unavailable. '}
        <button onClick={() => onEnter('mercor')}>All jobs</button>
      </p>
    )
  if (role)
    return (
      <>
        <div className="strand-controls" aria-hidden="true">
          {role.tags.slice(0, 4).map((tag, i) => (
            <button
              key={tag}
              tabIndex={-1}
              aria-pressed={skills.includes(role.tags[i])}
              ref={(el) => {
                selection.current.labels[i] = el
              }}
              onPointerEnter={() => changeFocus(i)}
              onPointerLeave={() => changeFocus(-1)}
              onClick={() => toggleSkill(i)}
            >
              {flags[i] ? <Check size={15} /> : <Plus size={15} />}
              <span>{tag}</span>
            </button>
          ))}
        </div>
        <article className="role-focus">
          <div className="story-links">
            <button onClick={() => onEnter('mercor')}>
              <ArrowLeft size={16} /> All jobs
            </button>
            <button onClick={adjust}>
              Edit skills <ArrowRight size={16} />
            </button>
          </div>
          <p className="folio-label">
            {role.company} · {sample ? 'Sample role' : 'Published role'}
          </p>
          <h1>{role.title.split(' (')[0]}</h1>
          <p className="role-facts">
            {role.location} &nbsp; / &nbsp; {role.mode} &nbsp; / &nbsp; {role.salary}
          </p>
          <p className="role-copy">{role.desc}</p>
          <p className="role-copy">{role.exp}</p>
          <div className="role-skills" aria-label="Matching requirements">
            {role.tags.map((t, i) => {
              const Icon = skills.includes(t) ? Check : Plus
              return (
                <button
                  key={t}
                  aria-pressed={skills.includes(role.tags[i])}
                  onClick={() => toggleSkill(i)}
                  onFocus={() => changeFocus(i)}
                  onBlur={() => changeFocus(-1)}
                  data-lit={skills.includes(t)}
                  onMouseEnter={() => changeFocus(i)}
                  onMouseLeave={() => changeFocus(-1)}
                >
                  <Icon size={14} />
                  {t}
                </button>
              )
            })}
          </div>
          <div className="role-actions">
            {!sample ? (
              <Apply key={role.id} role={role} onEnter={onEnter} />
            ) : (
              <button
                className="action"
                onClick={() => {
                  search('')
                  filter(false)
                  onEnter('mercor')
                }}
              >
                {items.length ? 'See published jobs ↗' : 'Explore more examples ↗'}
              </button>
            )}
            {saveButton(role)}
            <span aria-live="polite">
              {role.tags.length
                ? role.tags.filter((t) => skills.includes(t)).length +
                  ' of ' +
                  role.tags.length +
                  ' skills matched'
                : 'No required skills listed'}
            </span>
          </div>
          <details>
            <summary>Interview process</summary>
            {role.steps.map((s, i) => (
              <p key={i}>
                0{i + 1} &nbsp; {s.name}
              </p>
            ))}
            <button onClick={() => onEnter('trugen')}>
              Practice an interview <ArrowRight size={15} />
            </button>
          </details>
        </article>
      </>
    )
  return (
    <div className="directory">
      <div className="folio-label">
        {loading
          ? 'Updating roles…'
          : items.length
            ? items.length + ' published · ' + samples.length + ' samples'
            : error
              ? 'Offline · Sample roles'
              : 'Sample roles'}
      </div>
      <h1 className="display">Open roles</h1>
      <div className="job-filters">
        <label>
          <Search size={17} />
          <input
            type="search"
            aria-label="Search roles"
            placeholder="Title, city or skill"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <select value={category} aria-label="Job category" onChange={(e) => setCategory(e.target.value)}>
          {['All', ...new Set(ROLES.map((r) => r.category))].map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All fields' : c}
            </option>
          ))}
        </select>
        <button aria-pressed={onlySaved} onClick={() => filter(!onlySaved)}>
          Saved ({saved.length})
        </button>
      </div>
      {matches.map((r, i) => (
        <div
          className="job-line"
          key={r.id}
          style={{ '--delay': i * 45 + 'ms' }}
          onMouseEnter={() => show(r.id)}
          onFocus={() => show(r.id)}
        >
          <button onClick={() => onEnter('mercor', r.id)}>
            <span>
              {r.title.split(' (')[0]}
              <small>
                {samples.includes(r) ? 'Example · ' : ''}
                {r.company} · {r.location} · {r.mode}
              </small>
            </span>
            <span>{r.salary}</span>
          </button>
          {saveButton(r)}
        </div>
      ))}
      {!matches.length && (
        <button
          className="sample-link"
          onClick={() => {
            filter(false)
            setCategory('All')
            search('')
          }}
        >
          No results · Reset filters
        </button>
      )}
      <div className="story-links">
        <button onClick={() => onEnter('turing')}>Compare cloud jobs ↗</button>
        <button onClick={() => onEnter('tracker')}>Applications ↗</button>
      </div>
    </div>
  )
}
