import { useFlight } from './Stage'
import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowLeftRight,
  Search,
  Menu,
  X,
  Layers,
  Route,
  Briefcase,
  Clock,
  Video,
  Users,
  Presentation,
  ScanLine,
  Trophy,
  Orbit,
  Code2,
  Globe,
} from 'lucide-react'

export const destinations = {
  applicant: [
    ['profile', 'Profile', Layers],
    ['career', 'Career', Route],
    ['mercor', 'Jobs', Briefcase],
    ['tracker', 'Applications', Clock],
    ['trugen', 'Interview', Video],
    ['skills', 'Skills', Code2],
    ['codility', 'Code lab', Code2],
    ['turing', 'Job cloud', Globe],
  ],
  recruiter: [
    ['recruiter', 'Candidates', Users],
    ['trugen', 'Interview', Video],
    ['pitch', 'Pitch review', Presentation],
    ['fraud', 'Integrity', ScanLine],
    ['hackathon', 'Hackathon', Trophy],
    ['swarm', 'Agent replay', Orbit],
  ],
}

import { apiUrl } from '../lib/api'
export default function Navbar({
  active: activeProp,
  mode: modeProp,
  enter: enterProp,
  activeView,
  roleMode,
  setActiveView,
}) {
  const active = activeProp || activeView
  const mode = modeProp || roleMode
  const enter = enterProp || setActiveView
  const [health, healthCheck] = useState('Checking API…')
  useEffect(() => {
    fetch(apiUrl('/api/health'))
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => healthCheck(data?.status === 'healthy' ? 'API Live' : 'API offline'))
      .catch(() => healthCheck('API offline'))
  }, [])
  const [filter, setFilter] = useState('')
  const dialog = useRef(null)
  const { toggle, paused, preview } = useFlight() || { preview: () => {} }
  const list = destinations[mode]
  const here = Math.max(
    0,
    list.findIndex(([id]) => id === active),
  )
  const hiring = mode === 'recruiter'
  const other = hiring ? 'Candidate' : 'Recruiter'
  function go(view) {
    if (dialog.current.open) dialog.current.close()
    enter(view)
  }
  function open() {
    setFilter('')
    dialog.current.showModal()
    preview(active)
  }
  useEffect(() => {
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (dialog.current.open) dialog.current.close()
        else open()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  const matches = list.filter(([, label]) => label.toLowerCase().includes(filter.trim().toLowerCase()))
  return (
    <header className="compass">
      <button className="insignia" title="Home" onClick={() => go('landing')}>
        <img src="/favicon.svg" width="32" alt="" />
        <span>TalentIQ</span>
        <span className="sr-only">Home</span>
      </button>
      <nav aria-label="Workspace">
        <button
          onClick={() => go(list[(here + list.length - 1) % list.length][0])}
          aria-label="Previous page"
        >
          <ArrowRight size={16} style={{ transform: 'rotate(180deg)' }} />
        </button>
        <button onClick={open}>
          <span className="page-name">
            {active === 'career'
              ? 'AI Career Guidance'
              : active === 'skills'
                ? 'Skill Verification'
                : list[here][1]}
          </span>{' '}
          <span>
            0{here + 1} / 0{list.length}
          </span>
        </button>
        <button onClick={() => go(list[(here + 1) % list.length][0])} aria-label="Next page">
          <ArrowRight size={16} />
        </button>
      </nav>
      <div>
        <button aria-label={paused ? 'Play animation' : 'Pause animation'} onClick={toggle}>
          {paused ? <Play size={16} /> : <Pause size={15} />}
        </button>
        <button className="index-link" onClick={open} title="Ctrl or ⌘ K">
          Menu <Menu size={18} />
        </button>
      </div>
      <span className="sr-only">{hiring ? 'Recruiter' : 'Applicant'}</span>

      <span className="sr-only">{health}</span>
      <dialog ref={dialog} className="atlas" onClose={() => preview(null)} aria-label="Workspace navigation">
        <div className="atlas-bar">
          <span>{hiring ? 'Recruiter' : 'Candidate'} workspace</span>
          <button onClick={() => dialog.current.close()}>
            Close <X size={17} />
          </button>
        </div>
        <div className="atlas-body">
          <div className="atlas-tools">
            <div className="preview-space" aria-hidden="true" />
            <label>
              <Search size={17} />
              <input
                type="search"
                autoFocus
                value={filter}
                placeholder="Find a page"
                onChange={(e) => {
                  const query = e.target.value
                  setFilter(query)
                  preview(
                    list.find(([, name]) => name.toLowerCase().includes(query.toLowerCase().trim()))?.[0] ||
                      active,
                  )
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && matches.length) go(matches[0][0])
                }}
              />
            </label>
            <button
              onPointerEnter={() => preview('mercor')}
              onFocus={() => preview('mercor')}
              onClick={() => go('match')}
            >
              Skill matcher <ArrowRight size={17} />
            </button>
            <button onClick={() => go(hiring ? 'profile' : 'recruiter')}>
              <ArrowLeftRight size={17} />
              Switch to {other.toLowerCase()}
            </button>
          </div>
          <div className="atlas-pages">
            {matches.map(([id, title], i) => (
              <button
                key={id}
                onPointerEnter={() => preview(id)}
                onFocus={() => preview(id)}
                style={{ '--delay': i * 35 + 'ms' }}
                aria-current={active === id ? 'page' : undefined}
                onClick={() => go(id)}
              >
                <span>0{list.findIndex((d) => d[0] === id) + 1}</span>
                {title}
              </button>
            ))}
            {!matches.length && <p>No matching pages</p>}
          </div>
        </div>
      </dialog>
    </header>
  )
}
