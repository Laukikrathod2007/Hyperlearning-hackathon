import { useEffect, useState } from 'react'
import { apiUrl } from '../lib/api'
import { useProfile } from '../context/ProfileContext'

export default function MultiAgentSwarm() {
  const { userId, activeCandidate } = useProfile()
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const loadResults = async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({ user_id: userId, candidate_name: activeCandidate.name || 'Candidate' })
      const response = await fetch(apiUrl(`/api/swarm/deliberate?${params}`), { method: 'POST' })
      if (!response.ok) throw new Error('Assessment results are unavailable')
      setResult(await response.json())
    } catch { setError('Assessment results are unavailable. Please retry.') }
    finally { setLoading(false) }
  }

  useEffect(() => { loadResults() }, [userId])

  return (
    <div className="view-enter mx-auto max-w-3xl space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-bold text-slate-900">Assessment results</h1>
        <p className="mt-2 text-sm text-slate-600">Scores from recorded assessments for {activeCandidate.name || 'this candidate'}.</p>
        <button onClick={loadResults} disabled={loading} className="btn-indigo mt-4 rounded-lg px-4 py-2 text-sm">{loading ? 'Loading…' : 'Refresh results'}</button>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {result && <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <p className="text-sm font-semibold text-slate-700">{result.records_used} recorded result{result.records_used === 1 ? '' : 's'}</p>
        <p className="mt-2 text-lg font-bold text-slate-900">{result.consensus_score === null ? 'No scored assessments yet' : `Recorded score average ${result.consensus_score}/100`}</p>
        <p className="mt-1 text-sm text-slate-600">Hiring decision pending recruiter review.</p>
        <div className="mt-5 space-y-3">
          {result.agents.map((entry, index) => <div key={`${entry.id}-${index}`} className="rounded-lg border border-slate-200 p-3 text-sm">
            <strong className="text-slate-900">{entry.name} · {entry.score}/100</strong>
            <p className="text-slate-600">{entry.verdict}</p>
          </div>)}
        </div>
      </div>}
    </div>
  )
}
