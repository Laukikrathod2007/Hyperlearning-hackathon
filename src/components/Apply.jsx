import { useRef } from 'react'
import { X, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { useApplications, request } from './records'
import { ACTIVE_UID, useProfile } from '../context/ProfileContext'

export function Apply({ role, onEnter }) {
  const { activeCandidate, fusedProfile } = useProfile()
  const { items, loading } = useApplications()
  const [busy, setBusy] = useState(false)
  const [error, fail] = useState('')
  const [result, setResult] = useState(null)
  const dialog = useRef(null)
  const applied = result || items.find((a) => a.job_id === role.id)
  async function submit(e) {
    e.preventDefault()
    if (busy) return
    const fields = new FormData(e.currentTarget)
    setBusy(true)
    fail('')
    try {
      const { application } = await request('jobs/apply', {
        user_id: ACTIVE_UID,
        job_id: role.id,
        candidate_name: fields.get('name').trim(),
        email: fields.get('email').trim(),
      })
      if (!application?.id) throw Error()
      setResult(application)
    } catch {
      fail('Could not save this application. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <button
        className="action apply"
        disabled={loading}
        onClick={() => (applied ? onEnter('tracker', applied.id) : dialog.current.showModal())}
      >
        {applied ? 'Track application' : 'Apply for this role'} <ArrowUpRight size={18} />
      </button>
      <dialog ref={dialog} className="application" aria-label="Application">
        <div className="flex-line between">
          <span className="eyebrow">Application</span>
          <button aria-label="Close" onClick={() => dialog.current.close()}>
            <X size={21} />
          </button>
        </div>
        <h3 className="subhead">{role.title}</h3>
        {applied ? (
          <div>
            <p>
              Application {applied.id} saved for {role.company}.
            </p>
            <button className="action" onClick={() => onEnter('tracker', applied.id)}>
              Track application →
            </button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <p>Your name and email will be submitted for this role.</p>
            <label>
              Full name
              <input
                required
                className="entry"
                name="name"
                pattern=".*\S.*"
                defaultValue={activeCandidate.name}
              />
            </label>
            <label>
              Email
              <input
                required
                className="entry"
                type="email"
                name="email"
                defaultValue={fusedProfile?.profile?.email?.value || ''}
              />
            </label>
            {error && <p role="alert">{error}</p>}
            <button className="action" disabled={busy}>
              {busy ? 'Submitting…' : 'Submit application'}
            </button>
          </form>
        )}
      </dialog>
    </>
  )
}
