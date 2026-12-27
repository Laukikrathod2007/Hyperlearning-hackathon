import { useEffect } from 'react'
import { request } from './records'
import MotionCanvas from './MotionCanvas'
import { race } from './exhibits'
import { useState, useRef } from 'react'
import { X, Copy, Download } from 'lucide-react'

const sampleTeams = [
  { rank: 1, team: 'NeuralForge', members: 'Arjun M., Sneha R.', score: 97.2, location: 'Bangalore' },
  { rank: 2, team: 'TalentIQ', members: 'Rohan S., Priya P.', score: 94.8, location: 'Delhi' },
  { rank: 3, team: 'PyTorch Pioneers', members: 'Vikram S., Ananya D.', score: 92.1, location: 'Pune' },
  { rank: 4, team: 'CloudMind', members: 'Karan J., Meera K.', score: 89.5, location: 'Hyderabad' },
  { rank: 5, team: 'AgentSwarm', members: 'Dev P., Riya S.', score: 87.3, location: 'Delhi' },
]

const samplePulls = [
  { member: 'Rohan S.', commits: 142, prs: 47, reviews: 38 },
  { member: 'Priya P.', commits: 98, prs: 31, reviews: 25 },
  { member: 'Arjun M.', commits: 156, prs: 52, reviews: 41 },
  { member: 'Sneha R.', commits: 87, prs: 28, reviews: 19 },
]

const sampleCities = [
  { city: 'Delhi', react: 85, python: 78, pytorch: 72, total: 235 },
  { city: 'Pune', react: 72, python: 81, pytorch: 65, total: 218 },
  { city: 'Bangalore', react: 90, python: 88, pytorch: 85, total: 263 },
  { city: 'Hyderabad', react: 68, python: 75, pytorch: 70, total: 213 },
]

export default function HackathonPipeline() {
  const [pipeline, load] = useState(null)
  const LEADERBOARD = pipeline?.leaderboard || sampleTeams
  const PR_DATA = pipeline?.pr_data || samplePulls
  const HEATMAP_DATA = pipeline?.heatmap || sampleCities
  useEffect(() => {
    let stale = false
    request('hackathon/pipeline')
      .then((data) => {
        if (!stale && data.leaderboard?.length) {
          const teams = data.leaderboard
          load({ ...data, leaderboard: teams })
          openTeam(teams[0])
        }
      })
      .catch(() => {})
    return () => {
      stale = true
    }
  }, [])
  const [team, pick] = useState(LEADERBOARD[0])
  const [member, select] = useState(team.members.split(', ')[0])
  const [score, adjust] = useState(94)
  const [tab, view] = useState('Standings')
  const [copied, copy] = useState('')
  const modal = useRef(null)
  const salary = (15 + score * 0.35).toFixed(1)
  const text = [
    'TalentIQ · Sample conditional offer',
    'Dear ' + member + ',',
    'Congratulations on placing #' +
      team.rank +
      ' with ' +
      team.team +
      ' in the hackathon. Your team earned ' +
      team.score +
      ' points.',
    'We would like to offer you the role of Lead GenAI & Distributed Systems Engineer in Delhi (hybrid).',
    'Annual compensation · ₹' + salary + ' lakh',
    'This offer is contingent on final identity verification and signing.',
  ].join('\n\n')
  function openTeam(t) {
    pick(t)
    select(t.members.split(', ')[0])
    adjust(Math.round(t.score))
  }
  return (
    <div className="race">
      <div className="race-flag">
        <span className="mono">Sample event / Final results</span>
        <h1 className="display">Hackathon.</h1>
        <MotionCanvas
          create={race}
          label="Next team"
          onSelect={() => {
            view('Standings')
            openTeam(LEADERBOARD[team.rank % LEADERBOARD.length])
          }}
          value={{ index: team.rank - 1, scores: LEADERBOARD.map((team) => team.score) }}
        />
      </div>
      <div className="tabs">
        {['Standings', 'Contributions', 'Campus skills'].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => view(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === 'Standings' ? (
        <div className="standings">
          <div>
            {LEADERBOARD.map((t) => (
              <button aria-pressed={team === t} key={t.rank} onClick={() => openTeam(t)}>
                <span className="rank">0{t.rank}</span>
                <span>
                  <b>{t.team}</b>
                  {t.location}
                </span>
                <strong>{t.score}</strong>
              </button>
            ))}
          </div>
          <aside>
            <h2 className="subhead">{team.team}</h2>
            <label>
              Team member
              <select className="entry" value={member} onChange={(e) => select(e.target.value)}>
                {team.members.split(', ').map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
            <label>
              Sample talent score · {score}/100
              <input type="range" value={score} onChange={(e) => adjust(Number(e.target.value))} />
            </label>
            <p>Illustrative annual pay</p>
            <strong>₹{salary} lakh</strong>
            <p>₹15 lakh base + ₹35,000 per point</p>
            <button
              className="action"
              onClick={() => {
                copy('')
                modal.current.showModal()
              }}
            >
              Draft sample offer
            </button>
          </aside>
        </div>
      ) : (
        <div className="campus" key={tab}>
          <table>
            <thead>
              <tr>
                {(tab === 'Contributions'
                  ? ['Member', 'Commits', 'PRs', 'Reviews']
                  : ['City', 'React', 'Python', 'PyTorch', 'Total']
                ).map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(tab === 'Contributions' ? PR_DATA : HEATMAP_DATA).map((row) => (
                <tr key={row.city || row.member}>
                  {Object.values(row).map((v, i) => (
                    <td
                      key={i}
                      style={i ? { background: 'rgba(248,86,18,' + Math.min(0.68, v / 180) + ')' } : {}}
                    >
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <dialog ref={modal} aria-label="Sample offer">
        <div className="offer">
          <button aria-label="Close offer" onClick={() => modal.current.close()}>
            <X size={20} />
          </button>
          <p>{text}</p>
          <div className="flex-line">
            <button
              className="action"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(text)
                  copy('Copied')
                } catch {
                  copy('Copy unavailable')
                }
              }}
            >
              <Copy size={16} />
              {copied || 'Copy'}
            </button>
            <a
              href={'data:text/plain;charset=utf-8,' + encodeURIComponent(text)}
              download="sample-offer.txt"
              className="subtle"
            >
              <Download size={16} />
              Download
            </a>
          </div>
        </div>
      </dialog>
    </div>
  )
}
