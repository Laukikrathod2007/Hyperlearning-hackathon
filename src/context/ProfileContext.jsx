import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { apiUrl } from '../lib/api'

const ProfileContext = createContext(null)
const STORAGE_KEY = 'talentiq_master_profile_v1'
function getLocalUserId() {
  try {
    const stored = window.localStorage.getItem('talentiq_local_user_id')
    if (stored) return stored
    const id = window.crypto.randomUUID()
    window.localStorage.setItem('talentiq_local_user_id', id)
    return id
  } catch {
    return 'local-demo-user'
  }
}
export const ACTIVE_UID = getLocalUserId()

function loadStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function ProfileProvider({ children }) {
  const [fusedProfile, setFusedProfileState] = useState(() => loadStored()?.fusedProfile || null)
  const [sources, setSourcesState] = useState(() => loadStored()?.sources || [])
  const [verifications, setVerifications] = useState([])
  const [toast, setToast] = useState(null)

  const notify = useCallback((message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() })
    setTimeout(() => {
      setToast(prev => (prev && Date.now() - prev.id >= 2900 ? null : prev))
    }, 3000)
  }, [])

  const setMasterProfile = useCallback((nextProfile, nextSources) => {
    if (nextProfile !== undefined) setFusedProfileState(nextProfile)
    if (nextSources !== undefined) setSourcesState(nextSources)
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          fusedProfile: nextProfile !== undefined ? nextProfile : fusedProfile,
          sources: nextSources !== undefined ? nextSources : sources,
        })
      )
    } catch {
      // ignore storage quota errors
    }
  }, [fusedProfile, sources])

  const refreshVerifications = useCallback(async () => {
    try {
      const r = await fetch(apiUrl(`/api/verification/results/${ACTIVE_UID}`))
      if (r.ok) {
        const data = await r.json()
        if (Array.isArray(data?.records)) setVerifications(data.records)
      }
    } catch {
      // keep existing state when offline
    }
  }, [])

  const recordVerification = useCallback(async ({ kind, skill, score, passed, detail = '' }) => {
    try {
      const r = await fetch(apiUrl('/api/verification/record'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: ACTIVE_UID, kind, skill, score, passed, detail }),
      })
      if (!r.ok) throw new Error('Verification could not be saved')
      const data = await r.json()
      if (Array.isArray(data?.records)) setVerifications(data.records)
      notify(`Saved ${skill} ${kind.toUpperCase()} result to profile`)
    } catch {
      notify(`Could not save ${skill} result. Please retry.`, 'error')
    }
  }, [notify])

  useEffect(() => {
    refreshVerifications()
  }, [refreshVerifications])

  const p = fusedProfile?.profile || {}
  const activeCandidate = {
    name: p.name?.value || '',
    role: p.current_role?.value || '',
    githubUsername: p.github_username?.value || '',
    location: p.location?.value || '',
    skills: (fusedProfile?.skills || []).map(s => (typeof s === 'string' ? s : s?.name)).filter(Boolean),
  }

  return (
    <ProfileContext.Provider
      value={{
        userId: ACTIVE_UID,
        fusedProfile,
        sources,
        verifications,
        activeCandidate,
        setMasterProfile,
        recordVerification,
        refreshVerifications,
        notify,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-[120] rounded-xl border px-4 py-2.5 text-xs font-bold shadow-xl transition-all ${
            toast.tone === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : toast.tone === 'info'
                ? 'border-[#e6e4df] bg-white text-[#0f0f0f]'
                : 'border-emerald-200 bg-[#e3f5ec] text-[#085c3e]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </ProfileContext.Provider>
  )
}

export function useProfile() {
  return useContext(ProfileContext) || {
    userId: ACTIVE_UID,
    fusedProfile: null,
    sources: [],
    verifications: [],
    activeCandidate: { name: '', role: '', githubUsername: '', location: '', skills: [] },
    setMasterProfile: () => {},
    recordVerification: async () => {},
    refreshVerifications: async () => {},
    notify: () => {},
  }
}
