import MotionCanvas from './MotionCanvas'
import { archive } from './exhibits'
import { useState, useEffect, useRef } from 'react'
import {
  Sparkles,
  FileText,
  Github,
  User,
  CheckCircle2,
  Loader2,
  Layers,
  Image,
  Globe,
  Upload,
  ChevronRight,
  X,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react'

import { apiUrl } from '../lib/api'
import { ACTIVE_UID as UID, useProfile } from '../context/ProfileContext'
const API = apiUrl('/api')

function ConfidenceTag({ type }) {
  const [label, Icon] = { verified: ['Verified', CheckCircle2], inferred: ['Inferred', Sparkles] }[type] || [
    'Manual',
    User,
  ]
  return (
    <span className="confidence">
      <Icon size={12} />
      {label}
    </span>
  )
}

const SourceCard = ({ source, onRemove }) => {
  const d = source.display || source.data?._display || {}
  const type = source.type || d.source_type || 'unknown'
  const icons = { resume: FileText, linkedin: Globe, github: Github, certificate: Image, manual: User }
  const Icon = icons[type] || FileText
  return (
    <div className="relative py-4 pr-10">
      <button
        aria-label="Remove source"
        onClick={onRemove}
        className="absolute bottom-2 right-3 transition-opacity hover:text-amber-200 p-1"
      >
        <X className="h-3.5 w-3.5 text-stone-300" />
      </button>
      <div className="flex items-center gap-2 mb-2">
        <Icon className="h-4 w-4 text-stone-300" />
        <span className="text-[10px] font-black uppercase tracking-widest text-stone-300">{type}</span>
        {source.id && <span className="confidence ml-auto">Saved</span>}
      </div>
      <div className="text-sm font-bold text-stone-100">{d.headline || source.name || 'Document'}</div>
      <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1.5">
        {d.skills_found > 0 && <span className="text-[10px] text-stone-300">{d.skills_found} skills</span>}
        {d.experience_years > 0 && (
          <span className="text-[10px] text-stone-300">{d.experience_years}y exp</span>
        )}
        {d.repos > 0 && <span className="text-[10px] text-stone-300">{d.repos} repos</span>}
        {d.followers > 0 && <span className="text-[10px] text-stone-300">{d.followers} followers</span>}
        {d.projects_found > 0 && (
          <span className="text-[10px] text-stone-300">{d.projects_found} projects</span>
        )}
        {d.parse_method && <span className="text-[10px] text-stone-300">via {d.parse_method}</span>}
      </div>
    </div>
  )
}

export default function ProfileBuilder({ onEnter }) {
  const [step, setStep] = useState('intake')
  const { sources: savedSources, fusedProfile: stored, setMasterProfile } = useProfile()
  const [sources, setSources] = useState(savedSources)
  async function removeSource(source) {
    try {
      if (source.id) {
        const response = await fetch(
          API + '/profile/source/' + encodeURIComponent(source.id) + '?user_id=' + encodeURIComponent(UID),
          { method: 'DELETE' },
        )
        if (!response.ok || !(await response.json()).success) throw Error()
      }
      const rest = sources.filter((s) => s !== source)
      setSources(rest)
      setMasterProfile(null, rest)
      setFusedProfile(null)
    } catch {
      setError('Could not remove this source. Please retry.')
    }
  }
  const [fusedProfile, setFusedProfile] = useState(stored)
  const [error, setError] = useState(null)
  const [uploading, setUploading] = useState(null)
  const [selected, choose] = useState(0)
  const [sample, showSample] = useState(false)
  const input = useRef(null)
  const folder = useRef(null)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [step])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    if (code) {
      window.history.replaceState({}, '', '/#/applicant/profile')
      loadProfile().then(() => handleGitHubCallback(code))
    } else loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const r = await fetch(`${API}/profile/load/${UID}`)
      const data = await r.json()
      if (!r.ok || !data.success) return
      const loadedSources = (data.sources || []).map((source) => ({
        ...source,
        data: source.display,
        status: 'ready',
      }))
      const saved = data.fused_profile || data.master_profile
      const fields = saved?.profile || saved
      const profile =
        loadedSources.length && fields?.name?.value
          ? {
              ...saved,
              profile: fields,
              skills: saved.skills || fields.skills || [],
              profile_completeness: saved.profile_completeness ?? data.completeness ?? 0,
              sources_fused: saved.sources_fused ?? loadedSources.length,
            }
          : null
      setSources(loadedSources)
      setFusedProfile(profile)
      setMasterProfile(profile, loadedSources)
      if (profile) setStep('identity')
    } catch {
      /* A first-time visitor can still open the sample profile. */
    }
  }

  const ingestFile = async (type, file) => {
    if (!file || uploading) return
    setUploading(type)
    setError(null)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('source_type', type)
    fd.append('user_id', UID)
    try {
      const r = await fetch(`${API}/profile/ingest`, { method: 'POST', body: fd })
      if (!r.ok) throw new Error('Could not upload. Check that the profile service is running.')
      const data = await r.json()
      if (!data.success) throw new Error(data.error || 'Ingest failed')
      const d = data.data?._display || {}
      setSources((prev) => [
        ...prev.filter((s) => s.type !== type),
        {
          id: data.source_id,
          type: data.source_type || type,
          name: file.name,
          display: { ...d, headline: d.headline || file.name, uploaded_at: new Date().toISOString() },
          data: data.data,
          status: 'ready',
          saved: true,
        },
      ])
    } catch (e) {
      setError(`${type}: ${e.message}`)
    } finally {
      setUploading(null)
    }
  }

  const connectGithub = () => {
    const state = crypto.randomUUID(); sessionStorage.setItem('github_oauth_state', state); window.location.href = `${API}/auth/github?state=${encodeURIComponent(state)}`
  }

  const handleGitHubCallback = async (code) => {
    setUploading('github')
    setError(null)
    try {
      const tr = await fetch(`${API}/auth/github/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })
      const td = await tr.json()
      if (!td.success) throw new Error(td.error || 'Auth failed')
      const p = td.profile
      const sr = await fetch(`${API}/profile/github-ingest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile_data: p, user_id: UID }),
      })
      const saved = await sr.json()
      if (!sr.ok || !saved.success) throw Error('GitHub profile could not be saved')
      setSources((prev) => [
        ...prev.filter((s) => s.type !== 'github'),
        {
          id: saved.source_id || p.login,
          type: 'github',
          name: `@${td.username}`,
          display: {
            source_type: 'github',
            file_name: `@${td.username}`,
            headline: `@${td.username}`,
            repos: p.public_repos || 0,
            followers: p.followers || 0,
            avatar_url: p.avatar_url || '',
            bio: p.bio || '',
            uploaded_at: new Date().toISOString(),
          },
          status: 'ready',
          saved: true,
        },
      ])
    } catch (e) {
      setError(`GitHub: ${e.message}`)
    } finally {
      setUploading(null)
    }
  }

  const resolveIdentity = async () => {
    if (sources.length === 0) {
      setError('Upload at least one document')
      return
    }
    setStep('resolving')
    setError(null)
    try {
      const r = await fetch(`${API}/profile/resolve`, {
        method: 'POST',
        body: new URLSearchParams({ user_id: UID }),
      })
      const data = await r.json()
      if (!data.success) throw new Error(data.error || 'Failed')
      if (!data.fused_profile) throw new Error('No profile')
      setFusedProfile(data.fused_profile)
      setMasterProfile(data.fused_profile, sources)
      setStep('identity')
    } catch (e) {
      setError(e.message)
      setStep('intake')
    }
  }

  // ═══════════ INTAKE ═══════════

  if (step === 'intake') {
    const [type, title, accept, Icon, formats] = documents[selected]
    return (
      <div className="intake">
        <section>
          <p className="eyebrow">Candidate profile</p>
          <h1 className="display">
            Your work, <br />
            in one place.
          </h1>
          <p className="caption">
            Start with one source. Add more to fill in your skills, projects and experience.
          </p>
          <div className="source-list">
            {documents.map(([key, label, , Symbol, hint], i) => (
              <button
                key={key}
                aria-pressed={selected === i}
                onClick={() => {
                  choose(i)
                  setError(null)
                  if (matchMedia('(max-width:840px)').matches)
                    folder.current.scrollIntoView({ block: 'nearest' })
                }}
              >
                <Symbol size={21} />
                {label}
                <span>{sources.some((s) => s.type === key) ? 'Added' : hint}</span>
                <ChevronRight size={17} />
              </button>
            ))}
          </div>
          <div className="flex-line">
            <button className="action" disabled={!sources.length || !!uploading} onClick={resolveIdentity}>
              Create profile <ArrowRight size={17} />
            </button>
            <button
              className="sample-link"
              onClick={() => {
                showSample(true)
                setStep('identity')
              }}
            >
              View sample profile
            </button>
          </div>
        </section>
        <section
          className="folio"
          ref={folder}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            if (accept) ingestFile(type, e.dataTransfer.files[0])
          }}
        >
          <div className="flex-line between mono">
            <span>0{selected + 1} / 04</span>
            <span>{sources.length} added</span>
          </div>
          <MotionCanvas
            create={archive}
            value={{ index: selected }}
            label="Next source"
            onSelect={() => {
              choose((selected + 1) % documents.length)
              setError(null)
            }}
            fallback={<Icon size={72} />}
          />
          <div className="drop-action">
            {accept && (
              <input
                type="file"
                ref={input}
                hidden
                key={type}
                accept={accept}
                onChange={(e) => {
                  ingestFile(type, e.target.files[0])
                  e.target.value = ''
                }}
              />
            )}
            <button
              className="action"
              disabled={!!uploading}
              onClick={() => (accept ? input.current.click() : connectGithub())}
            >
              {uploading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : accept ? (
                <Upload size={17} />
              ) : (
                <Github size={17} />
              )}
              {uploading ? 'Adding source…' : accept ? 'Upload ' + title.toLowerCase() : 'Connect GitHub'}
            </button>
            <p>
              {accept ? 'Or drop your file here · ' + formats : 'Import public projects and contributions'}
            </p>
          </div>
          {error && (
            <p role="alert" className="notice">
              {error}
            </p>
          )}
        </section>
        {sources.length > 0 && (
          <div className="saved-sources">
            {sources.map((s) => (
              <SourceCard key={s.type} source={s} onRemove={() => removeSource(s)} />
            ))}
          </div>
        )}
      </div>
    )
  }

  // ═══════════ RESOLVING ═══════════

  if (step === 'resolving') {
    return (
      <div className="view-enter flex flex-col items-center justify-center py-24">
        <div className="relative h-28 w-28">
          <div className="absolute inset-0 rounded-full border-4 border-amber-100/10 animate-ping" />
          <div className="absolute inset-0 rounded-full border-4 border-amber-300 border-t-transparent animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Layers className="h-10 w-10 text-amber-200" />
          </div>
        </div>
        <h2 className="mt-8 text-xl font-black text-stone-100">Building your profile…</h2>
        <p className="mt-2 text-sm text-stone-300">
          Combining {sources.length} source{sources.length !== 1 ? 's' : ''}
        </p>
      </div>
    )
  }

  // ═══════════ IDENTITY ═══════════

  if (step === 'identity' && (sample || fusedProfile)) {
    const result = sample ? sampleProfile : fusedProfile
    const p = result.profile || {}
    const skills = result.skills || []
    const fields = [
      ['Name', p.name],
      ['Email', p.email],
      ['Location', p.location],
      ['Current Role', p.current_role],
      ['Experience', p.years_of_experience],
      ['Education', p.education],
      ['GitHub', p.github_username],
    ]

    const name = p.name?.value || 'Candidate'
    return (
      <div className="dossier">
        <div className="flex-line between">
          <button
            className="subtle"
            onClick={() => {
              showSample(false)
              setStep('intake')
            }}
          >
            <ArrowLeft size={16} />
            Back to sources
          </button>
          <button className="action" onClick={() => onEnter('trugen')}>
            Practice an interview <ArrowRight size={16} />
          </button>
        </div>
        <div className="bio">
          <div>
            <p className="eyebrow">{sample ? 'Sample profile' : 'Your profile'}</p>
            <h1 className="display">{name}</h1>
            {p.summary?.value && (
              <>
                <p className="caption">{p.summary.value}</p>
                <ConfidenceTag type={p.summary.confidence} />
              </>
            )}
          </div>
          <div>
            <MotionCanvas
              create={archive}
              value={{ index: Math.min(3, (result.profile_completeness || 0) * 0.03) }}
            />
            <p className="mono">{result.profile_completeness || 0}% complete</p>
          </div>
        </div>
        <div className="bio-details">
          <dl>
            {fields
              .filter(([, field]) => field != null)
              .map(([label, field]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    {String(field.value ?? field)}
                    {field.source && <small>{field.source}</small>}
                  </dd>
                  <ConfidenceTag type={field.confidence} />
                </div>
              ))}
          </dl>
          <div>
            <h2 className="subhead">Skills</h2>
            <div className="flex-line">
              {skills.map((s) => (
                <span key={s.name || s} title={s.confidence}>
                  {s.name || s}
                </span>
              ))}
            </div>
            <h2 className="subhead">Sources</h2>
            {sample ? (
              <p>Sample résumé and GitHub projects</p>
            ) : (
              sources.map((s) => (
                <p key={s.type}>
                  {s.type} · {s.name}
                </p>
              ))
            )}
          </div>
        </div>
      </div>
    )
  }

  return null
}

const documents = [
  ['resume', 'Résumé', '.pdf,.docx,.png,.jpg', FileText, 'PDF, DOCX, PNG, JPG'],
  ['github', 'GitHub', '', Github, 'Repositories'],
  ['linkedin', 'LinkedIn export', '.pdf', Globe, 'PDF'],
  ['certificate', 'Certificate', 'image/*,.pdf', Image, 'Image or PDF'],
]
const sampleProfile = {
  profile: {
    name: { value: 'Rahul Sharma' },
    current_role: { value: 'Full-Stack Developer' },
    location: { value: 'Bangalore' },
    years_of_experience: { value: 3 },
    summary: {
      value:
        'Builds inventory tools for small retailers. Designed a React storefront and a Python API to reconcile orders across warehouses.',
      confidence: 'inferred',
    },
  },
  skills: ['Python', 'React', 'Docker', 'TypeScript', 'PostgreSQL'].map((name) => ({
    name,
    confidence: 'manual',
  })),
  profile_completeness: 78,
}
