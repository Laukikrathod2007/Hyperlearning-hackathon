import MotionCanvas from './MotionCanvas'
import { benchmarks } from './benchmarks'
import { useTab } from './workspace'
import { mountains } from './scenes'
import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { apiUrl } from '../lib/api'
import { useProfile } from '../context/ProfileContext'
const API = apiUrl('/api')

export default function CareerGuidance() {
  const { activeCandidate, fusedProfile } = useProfile()
  const [known, choose] = useTab(
    'careerSkills.' + activeCandidate.skills.join(','),
    activeCandidate.skills.length
      ? activeCandidate.skills
      : ['React', 'TypeScript', 'Python', 'Docker', 'PostgreSQL'],
  )
  const [targetRole, setTargetRole] = useTab('careerTarget', 'Senior Software Engineer')
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [done, mark] = useTab('milestones', [])
  const loadProfileAndGuidance = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(API + '/career/guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_role: targetRole,
          candidate: {
            name: activeCandidate.name || 'Sample developer',
            current_role: activeCandidate.role || 'Full-Stack Developer',
            years_of_experience: Number.parseInt(fusedProfile?.profile?.years_of_experience?.value) || 3,
            location: activeCandidate.location || 'Bangalore',
            skills: known,
          },
        }),
      })
      const data = await response.json()
      if (!response.ok || !data.skill_gap_analysis) throw new Error()
      setReport(data)
      window.scrollTo({ top: 0, behavior: 'instant' })
    } catch {
      setError('The report service is unavailable. Your skill map still works offline.')
    } finally {
      setLoading(false)
    }
  }

  const required = benchmarks[targetRole]
  const count = required.filter((skill) => known.includes(skill)).length
  const missing = required.filter((skill) => !known.includes(skill))
  if (!report)
    return (
      <div className="guidance">
        <section className="terrain">
          <MotionCanvas
            create={mountains}
            label="Next target role"
            onSelect={
              loading
                ? undefined
                : () => {
                    const roles = Object.keys(benchmarks)
                    setTargetRole(roles[(roles.indexOf(targetRole) + 1) % roles.length])
                    setError(null)
                  }
            }
            value={{ progress: count / required.length, index: Object.keys(benchmarks).indexOf(targetRole) }}
            fallback=""
          />
          <div>
            <p className="eyebrow">Career map</p>
            <h1 className="display">Plot your path.</h1>
            <label>
              Target role
              <select
                className="entry"
                value={targetRole}
                disabled={loading}
                onChange={(e) => {
                  setTargetRole(e.target.value)
                  setError(null)
                }}
              >
                {Object.keys(benchmarks).map((role) => (
                  <option key={role}>{role}</option>
                ))}
              </select>
            </label>
          </div>
          <span className="map-key mono" aria-live="polite">
            {count} / {required.length} skills covered
          </span>
        </section>
        <div className="career-edit">
          <div>
            <h2 className="subhead">What do you already know?</h2>
            <p>Adjust your skills to see your progress toward this role.</p>
            <div className="flex-line">
              {required.map((skill) => (
                <button
                  key={skill}
                  disabled={loading}
                  aria-pressed={known.includes(skill)}
                  onClick={() =>
                    choose(known.includes(skill) ? known.filter((s) => s !== skill) : [...known, skill])
                  }
                >
                  {known.includes(skill) ? '✓' : '+'} {skill}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="eyebrow">Next focus</span>
            <h2 className="subhead" key={targetRole + count}>
              {missing[0] || 'All skills covered'}
            </h2>
            <p>
              Generate a roadmap with learning resources and sample salary bands for a developer with three
              years in Bangalore.
            </p>
            <button className="action" disabled={loading} onClick={loadProfileAndGuidance}>
              {loading ? 'Building report…' : 'Generate career report'} <ChevronRight size={16} />
            </button>
            {error && (
              <div role="alert" className="notice">
                {error}
              </div>
            )}
          </div>
        </div>
      </div>
    )

  const g = report.skill_gap_analysis || {}
  const s = report.salary_prediction || {}
  const certs = report.recommended_certifications || []
  const learning = report.learning_recommendations || []
  const roadmap = report.career_roadmap?.timeline || []

  return (
    <div className="career-report">
      <button className="subtle" onClick={() => setReport(null)}>
        ← Edit skill map
      </button>
      <section className="road-title">
        <div>
          <p className="mono">
            {activeCandidate.name || 'Sample developer'} / {report.candidate?.location} ·{' '}
            {report.candidate?.years_of_experience} years
          </p>
          <h1 className="display">{report.target_role}</h1>
        </div>
        <MotionCanvas
          create={mountains}
          value={{ progress: count / required.length, index: Object.keys(benchmarks).indexOf(targetRole) }}
        />
        <div>
          <strong>{g.readiness_pct}%</strong>
          <p>of skills covered</p>
        </div>
      </section>
      <div className="road-grid">
        <section>
          <h2 className="subhead">Roadmap</h2>
          <p>
            {report.career_roadmap?.total_duration_months} months ·{' '}
            {report.career_roadmap?.weekly_hours_required} hours a week
          </p>
          {roadmap.map((phase, i) => (
            <div className="road-phase" key={i}>
              <h3>{phase.phase}</h3>
              <p>{phase.target_skills_gained?.join(' · ')}</p>
              {phase.milestones?.map((m, j) => {
                const id = targetRole + '/' + i + '/' + m
                return (
                  <label key={j}>
                    <input
                      type="checkbox"
                      checked={done.includes(id)}
                      onChange={(e) => mark(e.target.checked ? [...done, id] : done.filter((v) => v !== id))}
                    />
                    {m}
                  </label>
                )
              })}
            </div>
          ))}
          <h2 className="subhead">Learning resources</h2>
          {!learning.length && !certs.length && <p>No resources suggested for this skill set.</p>}
          {learning.map((l) => (
            <details key={l.topic}>
              <summary>
                {l.topic} · {l.hours} hours
              </summary>
              {l.resources?.map((r) => (
                <p key={r.title}>
                  {r.title} · {r.author || r.platform || r.type}
                </p>
              ))}
            </details>
          ))}
          {certs.map((c) => (
            <details key={c.name}>
              <summary>{c.name}</summary>
              <p>
                {c.provider} · {c.weeks} weeks · Sample fee ${c.cost}
              </p>
              <a className="sample-link" href={c.url} target="_blank" rel="noreferrer">
                View certification ↗
              </a>
            </details>
          ))}
        </section>
        <aside>
          <h2 className="subhead">Skill gaps</h2>
          {(g.missing_skills || []).map((item) => (
            <p key={item.name}>
              {item.name}
              <span>{item.importance}</span>
            </p>
          ))}
          {!g.missing_skills?.length && <p>All benchmark skills covered</p>}
          <h2 className="subhead">Matched skills</h2>
          <p>{g.matched_skills?.map((item) => item.skill).join(', ') || 'None yet'}</p>
          <h2 className="subhead">Sample pay bands</h2>
          <p>
            Current median <b>₹{s.current_band?.median_inr_lakhs}L</b>
          </p>
          <p>
            Target median <b>₹{s.target_band?.median_inr_lakhs}L</b>
          </p>
          <p>Illustrative annual figures from the project’s reference data.</p>
        </aside>
      </div>
    </div>
  )
}
