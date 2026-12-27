import { useEffect, useState } from 'react'
import { apiUrl } from '../lib/api'
import { ACTIVE_UID } from '../context/ProfileContext'

export async function request(path, body, method = 'POST') {
  const response = await fetch(
    apiUrl('/api/' + path),
    body === undefined
      ? {}
      : { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
  )
  if (!response.ok) {
    const info = await response.json().catch(() => null)
    throw Error(typeof info?.detail === 'string' ? info.detail : 'Service unavailable')
  }
  const result = await response.json()
  if (result.success === false) throw Error(result.error || 'Update failed')
  return result
}

export function useRecords(path, key) {
  const [result, set] = useState({ items: [], loading: true })
  useEffect(() => {
    let closed = false
    let sequence = 0
    function refresh() {
      const run = ++sequence
      request(path)
        .then((data) => {
          if (!Array.isArray(data[key])) throw Error()
          if (!closed && run === sequence) set({ items: data[key], loading: false })
        })
        .catch(() => {
          if (!closed && run === sequence) set((prior) => ({ ...prior, error: true, loading: false }))
        })
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      closed = true
      window.removeEventListener('focus', refresh)
    }
  }, [path, key])
  return result
}
export function useApplications() {
  return useRecords('applications?user_id=' + encodeURIComponent(ACTIVE_UID), 'applications')
}

export function useJobs() {
  const state = useRecords('jobs', 'jobs')
  const roles = state.items.map((job) => ({
    ...job,
    tags: [...new Set((job.skills || []).map((s) => s.trim()).filter(Boolean))],
    desc: job.description,
    steps: [
      { name: 'Application submitted' },
      { name: 'Identity screen' },
      { name: 'Interview' },
      { name: 'Code exercise' },
      { name: 'Manager interview' },
      { name: 'Offer' },
    ],
  }))
  return { ...state, roles }
}
