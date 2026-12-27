import { useFlight } from './Stage'
import { useState, useEffect, useRef } from 'react'
import { ArrowRight, ArrowDown, Pause, Play } from 'lucide-react'

const stops = [
  [
    'TalentIQ',
    'Engineering careers in India',
    'Find a role that fits the work you’ve done.',
    'Match my skills',
    'match',
  ],
  [
    'Profile',
    '01   /   The archive',
    'Bring your résumé and GitHub projects together. Show where you used each skill.',
    'Build my profile',
    'profile',
  ],
  [
    'Match',
    '02   /   The crossing',
    'A ticketing API built with Python, FastAPI and Redis covers three skills for a sample role in Pune. What’s missing?',
    'Try this example',
    'example',
  ],
  [
    'Interview',
    '03   /   The echo',
    'Two customers book the last seat at once. Walk through your solution in a one-minute practice round.',
    'Start practicing',
    'trugen',
  ],
  [
    'Recruit',
    '04   /   The network',
    'Search candidates by skill, compare projects and review hackathon teams.',
    'Open recruiter studio',
    'recruiter',
  ],
]

// The secondary paths are anchored to each chapter in world coordinates.
const paths = [
  null,
  ['Career map', 'career'],
  ['Browse jobs', 'mercor'],
  ['Code lab', 'codility'],
  ['Hackathon', 'hackathon'],
]
export default function Experience({ onEnter: navigate, onExample, selection, children }) {
  const root = useRef(null)
  const { progress, paused, toggle } = useFlight()
  const [active, select] = useState(0)
  const path = paths[active]
  const [title, label, copy, action, target] = stops[active] || []
  useEffect(() => {
    const el = root.current
    function scroll() {
      const box = el.getBoundingClientRect()
      const t = Math.max(0, Math.min(5, -box.top / (box.height / 6)))
      progress.current = t
      select(Math.round(t))
      el.style.setProperty('--fade', Math.min(1, 2.25 - Math.abs(t - Math.round(t)) * 3))
    }
    scroll()
    window.dispatchEvent(new Event('skillchange'))
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', scroll)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', scroll)
    }
  }, [])
  useEffect(() => {
    selection.current.inspect = false
    window.dispatchEvent(new Event('skillchange'))
  }, [active])
  function onEnter(view) {
    // Restore the exact chapter when browser Back remounts the tour.
    const from = active === 5 ? '#match' : active ? '#step' + (active - 1) : ''
    history.replaceState(null, '', location.pathname + location.search + from)
    navigate(view)
  }
  function jump(i) {
    const target = i === 5 ? 'match' : i === 0 ? 'top' : 'step' + (i - 1)
    document.getElementById(target).scrollIntoView({ behavior: paused ? 'instant' : 'auto' })
  }
  return (
    <div className="experience" id="top" ref={root}>
      <div className="flight">
        <div className="flight-nav">
          <button className="flight-mark" aria-label="Back to start" onClick={() => jump(0)}>
            <img src="/favicon.svg" width="46" alt="TalentIQ" />
          </button>
          <div>
            <button onClick={() => onEnter('profile')}>Get started</button>
            <i />
            <button onClick={() => onEnter('recruiter')}>For recruiters</button>
          </div>
        </div>
        {active === 5 ? (
          children
        ) : (
          <main className={'flight-caption stop-' + active}>
            <div key={active}>
              <span>{label}</span>
              <h1>{active === 0 ? 'Talent IQ' : title}</h1>
              <p>{copy}</p>
              <button
                onClick={() =>
                  target === 'match' ? jump(5) : target === 'example' ? onExample() : onEnter(target)
                }
              >
                {action}
                <ArrowRight size={17} />
              </button>
            </div>
          </main>
        )}
        {path && (
          <button
            className="portal"
            key={path[1]}
            ref={(el) => {
              selection.current.portal = el
            }}
            onClick={() => onEnter(path[1])}
            onPointerEnter={() => (selection.current.inspect = true)}
            onPointerLeave={() => (selection.current.inspect = false)}
            onFocus={() => (selection.current.inspect = true)}
            onBlur={() => (selection.current.inspect = false)}
          >
            <i />
            <span>{path[0]}</span>
            <ArrowRight size={14} />
          </button>
        )}
        <div className="flight-dock">
          <button onClick={() => jump(active === 5 ? 0 : active + 1)}>
            <ArrowDown size={16} style={{ transform: active === 5 ? 'rotate(180deg)' : '' }} />
            {active === 5 ? 'Back to top' : active === 4 ? 'Skill matcher' : 'Scroll to explore'}
          </button>
          <div>
            {[...stops, ['Skill matcher']].map(([name], i) => (
              <button
                key={name}
                aria-label={name}
                aria-current={active === i ? 'step' : undefined}
                onClick={() => jump(i)}
              >
                <i />
              </button>
            ))}
          </div>
          <button aria-label={paused ? 'Play animation' : 'Pause animation'} onClick={toggle}>
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        </div>
      </div>
      {stops.slice(1).map(([name], i) => (
        <div key={name} id={'step' + i} style={{ position: 'absolute', top: ((i + 1) * 100) / 6 + '%' }} />
      ))}
      <div id="match" style={{ position: 'absolute', top: '83.33333333%' }} />
      <div id="how" style={{ position: 'absolute', top: '16.66666667%' }} />
    </div>
  )
}
