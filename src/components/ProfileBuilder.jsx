import { useState, useEffect } from 'react'
import { apiUrl } from '../lib/api'
import { ACTIVE_UID, useProfile } from '../context/ProfileContext'
import {
  Sparkles, FileText, Github, ShieldCheck, Zap, User, CheckCircle2,
  AlertCircle, Loader2, Layers, Image, Globe, Upload,
  ChevronRight, Database, Clock, BarChart2, X, ArrowLeft, RefreshCw,
  MapPin, Mail, Briefcase, GraduationCap, Award, Code2, BookOpen,
  Star, Link2, Edit3, Eye, Share2
} from 'lucide-react'

const API = apiUrl('/api')
const UID = ACTIVE_UID

const glass  = 'rounded-2xl border border-white/40 bg-white/55 backdrop-blur-xl shadow-[0_8px_32px_rgba(15,23,42,0.08)]'
const card   = 'rounded-xl border border-white/50 bg-white/60 p-4'
const pill   = 'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[9px] font-black uppercase tracking-tight'

const ConfidenceTag = ({ type }) => {
  const m = {
    verified: { bg: 'bg-emerald-50', t: 'text-emerald-700', b: 'border-emerald-200', l: 'Verified', i: CheckCircle2 },
    inferred: { bg: 'bg-amber-50',   t: 'text-amber-700',   b: 'border-amber-200',   l: 'Inferred', i: Sparkles },
    manual:   { bg: 'bg-slate-50',   t: 'text-slate-500',   b: 'border-slate-200',   l: 'Manual',   i: User },
  }
  const s = m[type] || m.manual
  const Icon = s.i
  return <span className={`${pill} ${s.bg} ${s.t} ${s.b}`}><Icon className="h-2.5 w-2.5"/>{s.l}</span>
}

const SourceCard = ({ source, onRemove }) => {
  const d = source.display || source.data?._display || {}
  const type = source.type || d.source_type || 'unknown'
  const icons = { resume: FileText, linkedin: Globe, github: Github, certificate: Image, manual: User }
  const Icon = icons[type] || FileText
  const colors = {
    resume: 'border-indigo-200 bg-indigo-50/40',
    linkedin: 'border-blue-200 bg-blue-50/40',
    github: 'border-slate-300 bg-slate-50/40',
    certificate: 'border-amber-200 bg-amber-50/40',
  }
  const borderColor = colors[type] || 'border-slate-200'

  return (
    <div className={`${card} ${borderColor} relative group/scr`}>
      <button onClick={onRemove} className="absolute top-3 right-3 opacity-0 group-hover/scr:opacity-100 transition-opacity rounded-full hover:bg-white/80 p-1">
        <X className="h-3.5 w-3.5 text-slate-400"/>
      </button>
      <div className="flex items-center gap-2 mb-2">
        <Icon className="h-4 w-4 text-slate-500"/>
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{type}</span>
        {source.id && <span className={`${pill} bg-emerald-50 text-emerald-600 border-emerald-200 ml-auto`}>Saved</span>}
      </div>
      <div className="text-sm font-bold text-slate-800">{d.headline || source.name || 'Document'}</div>
      <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1.5">
        {d.skills_found > 0 && <span className="text-[10px] text-slate-500">{d.skills_found} skills</span>}
        {d.experience_years > 0 && <span className="text-[10px] text-slate-500">{d.experience_years}y exp</span>}
        {d.repos > 0 && <span className="text-[10px] text-slate-500">{d.repos} repos</span>}
        {d.followers > 0 && <span className="text-[10px] text-slate-500">{d.followers} followers</span>}
        {d.projects_found > 0 && <span className="text-[10px] text-slate-500">{d.projects_found} projects</span>}
        {d.parse_method && <span className="text-[10px] text-slate-400">via {d.parse_method}</span>}
      </div>
    </div>
  )
}

export default function ProfileBuilder({ onEnter }) {
  const { fusedProfile: savedProfile, sources: savedSources, setMasterProfile, notify, verifications } = useProfile()
  const [step, setStep] = useState(savedProfile ? 'identity' : 'intake')
  const [sources, setSources] = useState(savedSources)
  const [fusedProfile, setFusedProfile] = useState(savedProfile)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [uploading, setUploading] = useState(null)
  const [dbStatus, setDbStatus] = useState('unknown')

  useEffect(() => {
    loadProfile()
    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    if (code) {
      const expected = window.sessionStorage.getItem('talentiq_github_oauth_state')
      window.sessionStorage.removeItem('talentiq_github_oauth_state')
      window.history.replaceState({}, '', '/#/profile')
      if (expected && params.get('state') === expected) handleGitHubCallback(code)
      else setError('GitHub sign-in state did not match. Please try again.')
    }
  }, [])

  const loadProfile = async () => {
    try {
      const r = await fetch(`${API}/profile/load/${UID}`)
      const data = await r.json()
      if (data.success && data.sources?.length > 0) {
        setSources(data.sources.map(s => ({ id: s.id, type: s.type, name: s.name, display: s.display, data: s.display, status: 'ready' })))
        setDbStatus('connected')
        if (data.fused_profile?.profile) {
          const loaded = data.fused_profile
          setFusedProfile(loaded)
          setMasterProfile(loaded, data.sources)
          setStep('identity')
        }
      } else {
        setDbStatus('unavailable')
      }
    } catch { setDbStatus('unavailable') }
  }

  const ingestFile = async (type, file) => {
    setUploading(type); setError(null)
    const fd = new FormData(); fd.append('file', file); fd.append('source_type', type); fd.append('user_id', UID)
    try {
      const r = await fetch(`${API}/profile/ingest`, { method: 'POST', body: fd })
      const data = await r.json()
      if (!data.success) throw new Error(data.error || 'Ingest failed')
      const d = data.data?._display || {}
      setSources(prev => [...prev.filter(s => s.type !== type), {
        id: data.source_id, type: data.source_type || type, name: file.name,
        display: { ...d, headline: d.headline || file.name, uploaded_at: new Date().toISOString() },
        data: data.data, status: 'ready', saved: true,
      }])
      setFusedProfile(null)
      setMasterProfile(null)
      setDbStatus('connected')
    } catch (e) { setError(`${type}: ${e.message}`) }
    finally { setUploading(null) }
  }

  const connectGithub = () => {
    const state = window.crypto.randomUUID()
    window.sessionStorage.setItem('talentiq_github_oauth_state', state)
    window.location.href = `${API}/auth/github?state=${encodeURIComponent(state)}`
  }

  const removeSource = async (source) => {
    if (!source.id) return
    try {
      const response = await fetch(`${API}/profile/source/${source.id}?user_id=${encodeURIComponent(UID)}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Source could not be removed')
      const remaining = sources.filter(item => item.id !== source.id)
      setSources(remaining)
      setFusedProfile(null)
      setMasterProfile(null, remaining)
    } catch (e) { setError(e.message) }
  }

  const handleGitHubCallback = async (code) => {
    setUploading('github'); setError(null)
    try {
      const tr = await fetch(`${API}/auth/github/token`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) })
      const td = await tr.json()
      if (!td.success) throw new Error(td.error || 'Auth failed')
      const p = td.profile
      const sr = await fetch(`${API}/profile/github-ingest`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ profile_data: p, user_id: UID }) })
      const saved = await sr.json()
      if (!sr.ok || !saved.success) throw new Error(saved.error || 'GitHub profile could not be saved')
      setSources(prev => [...prev.filter(s => s.type !== 'github'), {
        id: p.login, type: 'github', name: `@${td.username}`,
        display: { source_type: 'github', file_name: `@${td.username}`, headline: `@${td.username}`, repos: p.public_repos || 0, followers: p.followers || 0, avatar_url: p.avatar_url || '', bio: p.bio || '', uploaded_at: new Date().toISOString() },
        status: 'ready', saved: true,
      }])
      setFusedProfile(null)
      setMasterProfile(null)
      setDbStatus('connected')
    } catch (e) { setError(`GitHub: ${e.message}`) }
    finally { setUploading(null) }
  }

  const resolveIdentity = async () => {
    if (sources.length === 0) { setError('Upload at least one document'); return }
    setStep('resolving'); setLoading(true); setError(null)
    try {
      const fd = new FormData(); fd.append('user_id', UID)
      const r = await fetch(`${API}/profile/resolve`, { method: 'POST', body: fd })
      const data = await r.json()
      if (!data.success) throw new Error(data.error || 'Failed')
      setFusedProfile(data.fused_profile)
      setMasterProfile(data.fused_profile, sources)
      notify('Profile resolved and saved')
      setTimeout(() => setStep('identity'), 1800)
    } catch (e) {
      // fallback: direct fuse
      try {
        const r2 = await fetch(`${API}/profile/fuse`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sources: sources.map(s => ({ type: s.type, name: s.name, data: s.data || s.display })) }) })
        const d2 = await r2.json()
        if (d2.fused_profile) { setFusedProfile(d2.fused_profile); setMasterProfile(d2.fused_profile, sources); notify('Profile resolved locally. Database sync is unavailable.', 'info'); setTimeout(() => setStep('identity'), 1800) }
        else throw new Error('No profile')
      } catch (e2) { setError(e2.message); setStep('intake') }
    }
    finally { setLoading(false) }
  }

  // ═══════════ INTAKE ═══════════

  if (step === 'intake') {
    return (
      <div className="view-enter space-y-6">
        <div className={`${glass} p-8`}>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Layers className="h-5 w-5 text-indigo-500"/>
            <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Module 01 · Identity Engine</span>
            {dbStatus === 'connected' && <span className={`${pill} bg-emerald-50 text-emerald-700 border-emerald-200`}><Database className="h-2.5 w-2.5"/>Saved locally</span>}
          </div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Identity Resolution</h1>
          <p className="mt-2 text-sm text-slate-600 max-w-xl">Upload documents or connect GitHub. Sources are saved on this server and combined into your profile.</p>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <UZ icon={FileText} color="indigo" label="Resume / CV" accept=".pdf,.docx,.png,.jpg" uploading={uploading === 'resume'} onChange={e => ingestFile('resume', e.target.files[0])}/>
            <UZ icon={Globe} color="blue" label="LinkedIn Export (PDF)" accept=".pdf" uploading={uploading === 'linkedin'} onChange={e => ingestFile('linkedin', e.target.files[0])}/>
            <div className={`${card} border-slate-200/60`}>
              <h3 className="text-sm font-black text-slate-800 flex items-center gap-2"><Github className="h-4 w-4 text-slate-500"/>GitHub OAuth</h3>
              <p className="text-[11px] text-slate-500 mt-1">Verify repos, contributions, activity</p>
              <button onClick={connectGithub} disabled={uploading === 'github'} className="mt-3 w-full rounded-xl border border-slate-200 bg-white py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-2 transition-colors">
                {uploading === 'github' ? <Loader2 className="h-3.5 w-3.5 animate-spin"/> : <Github className="h-3.5 w-3.5"/>}
                Connect GitHub
              </button>
            </div>
            <UZ icon={Image} color="amber" label="Certificate / Credential" accept="image/*,.pdf" uploading={uploading === 'cert'} onChange={e => ingestFile('cert', e.target.files[0])}/>
          </div>

          {sources.length > 0 && (
            <div className="mt-8">
              <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3">Sources Connected ({sources.length})</h4>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {sources.map(s => <SourceCard key={s.type} source={s} onRemove={() => removeSource(s)}/>)}
              </div>
            </div>
          )}

          {error && <div className="mt-4 flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-4"><AlertCircle className="h-4 w-4 shrink-0 mt-0.5"/>{error}</div>}

          <div className="mt-8">
            <button onClick={resolveIdentity} disabled={sources.length === 0} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50 transition-all">
              <Zap className="h-4 w-4"/> Resolve Master Identity
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ═══════════ RESOLVING ═══════════

  if (step === 'resolving') {
    return (
      <div className="view-enter flex flex-col items-center justify-center py-24">
        <div className="relative h-28 w-28">
          <div className="absolute inset-0 rounded-full border-4 border-indigo-100 animate-ping"/>
          <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"/>
          <div className="absolute inset-0 flex items-center justify-center"><Layers className="h-10 w-10 text-indigo-600"/></div>
        </div>
        <h2 className="mt-8 text-xl font-black text-slate-800">Resolving Identity…</h2>
        <p className="mt-2 text-sm text-slate-500">AI cross-validating {sources.length} source{sources.length!==1?'s':''}</p>
      </div>
    )
  }

  // ═══════════ IDENTITY ═══════════

  if (step === 'identity' && fusedProfile) {
    const p = fusedProfile.profile || {}
    const skills = fusedProfile.skills || []
    const fields = [['Name',p.name],['Email',p.email],['Location',p.location],['Current Role',p.current_role],['Experience',p.years_of_experience],['Education',p.education],['GitHub',p.github_username]]

    return (
      <div className="view-enter space-y-6 pb-10">
        <div className={`${glass} p-8`}>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/60 pb-6 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`${pill} bg-emerald-500/10 text-emerald-700 border-emerald-400/30`}>Master Identity</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase">{fusedProfile.profile_completeness||0}% Complete</span>
                {fusedProfile._method && <span className="text-[10px] text-slate-400">via {fusedProfile._method}</span>}
              </div>
              <h1 className="text-3xl font-black text-slate-800">{p.name?.value||'Candidate'}</h1>
            </div>
            <button onClick={()=>setStep('intake')} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-2"><ArrowLeft className="h-3.5 w-3.5"/>Edit Sources</button>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-5">
              {p.summary?.value && (
                <div className="rounded-xl border border-white/50 bg-white/60 p-5">
                  <div className="flex items-center justify-between mb-2"><h3 className="text-[10px] font-black uppercase tracking-wider text-slate-400">AI Summary</h3><ConfidenceTag type={p.summary.confidence}/></div>
                  <p className="text-sm text-slate-600 leading-relaxed italic">"{p.summary.value}"</p>
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                {fields.map(([label, field])=> {
                  if (!field) return null
                  const val = field.value!==undefined ? field.value : field
                  return (
                    <div key={label} className="rounded-xl border border-white/50 bg-white/60 p-4">
                      <div className="flex items-center justify-between mb-1"><span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</span><ConfidenceTag type={field.confidence||'manual'}/></div>
                      <div className="text-sm font-bold text-slate-800">{String(val||'—')}</div>
                      {field.source&&<div className="text-[9px] text-slate-400 mt-0.5">{field.source}</div>}
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="lg:col-span-4 space-y-5">
              <div className="rounded-xl border border-white/50 bg-white/60 p-5">
                <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-4">Verified Skills ({skills.length})</h3>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map(s=><span key={s.name} className={`${pill} ${s.confidence==='verified'?'bg-emerald-50 text-emerald-700 border-emerald-200':'bg-amber-50 text-amber-700 border-amber-200'}`}>{s.name}</span>)}
                </div>
              </div>
              <div className="rounded-xl border border-white/50 bg-white/60 p-5">
                <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-3">Sources Used</h3>
                <div className="space-y-2">
                  {sources.map(s=>{
                    const ico={resume:FileText,linkedin:Globe,github:Github,certificate:Image}
                    const I=ico[s.type]||FileText
                    return <div key={s.type} className="flex items-center gap-2 text-xs"><I className="h-3.5 w-3.5 text-slate-400"/><span className="font-bold text-slate-700 capitalize">{s.type}</span><span className="text-slate-400 truncate">{s.name}</span></div>
                  })}
                </div>
              </div>
              {verifications.length > 0 && (
                <div className="rounded-xl border border-emerald-200 bg-[#e3f5ec]/70 p-4 space-y-2">
                  <h3 className="text-[10px] font-black uppercase tracking-wider text-[#085c3e]">Verified Evidence ({verifications.length})</h3>
                  {verifications.slice(0, 4).map((v, i) => (
                    <div key={`${v.kind}-${v.skill}-${i}`} className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#0f0f0f] capitalize">{v.skill} · {v.kind}</span>
                      <span className={`font-extrabold ${v.passed ? 'text-[#085c3e]' : 'text-amber-600'}`}>{v.score}%</span>
                    </div>
                  ))}
                </div>
              )}
              <button onClick={()=>setStep('profile')} className="w-full rounded-xl bg-slate-700 py-4 text-sm font-bold text-white shadow-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                <Eye className="h-4 w-4"/>View Profile Card
              </button>
              <button onClick={()=>onEnter?.('trugen')} className="w-full rounded-xl bg-slate-900 py-4 text-sm font-bold text-white shadow-xl hover:bg-slate-800 transition-all">Proceed to Interview →</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ═══════════ PROFILE CARD ═══════════

  if (step === 'profile' && fusedProfile) {
    const p = fusedProfile.profile || {}
    const skills = fusedProfile.skills || []
    
    // Extract structured data from sources
    // data.data is the enriched object from backend — flat fields (name, skills, projects...) live at top level
    // data.display is only the _display metadata (headline, skills_found count, etc.) — NOT the full data
    const resumeSource = sources.find(s => s.type === 'resume')
    const githubSource = sources.find(s => s.type === 'github')
    const certSource = sources.find(s => s.type === 'certificate')

    // Helper: dig into a source's raw parsed data (strip the _display wrapper)
    const rawData = (src) => {
      if (!src) return {}
      const d = src.data || {}
      // Remove internal keys so we access actual parsed fields
      const { _display, _saved, _source_id, _profile_id, ...rest } = d
      return rest
    }

    const resumeRaw = rawData(resumeSource)
    const certRaw = rawData(certSource)

    const projects = resumeRaw.projects || []
    const experience = resumeRaw.work_history || resumeRaw.experience || []
    const education = resumeRaw.education || []
    const certifications = certRaw.certifications || resumeRaw.certifications || []
    const achievements = resumeRaw.achievements || []
    const socialLinks = resumeRaw.social_links || {}
    
    const nameVal = p.name?.value || 'Candidate'
    const emailVal = p.email?.value || ''
    const locationVal = p.location?.value || ''
    const roleVal = p.current_role?.value || ''
    const summaryVal = p.summary?.value || ''
    const githubUsername = p.github_username?.value || githubSource?.display?.headline?.replace('@','') || ''
    const experienceYears = p.years_of_experience?.value || 0
    
    return (
      <div className="view-enter space-y-6 pb-10">
        {/* Header Banner */}
        <div className="relative h-44 rounded-2xl overflow-hidden bg-gradient-to-br from-slate-700 via-slate-600 to-slate-500">
          <div className="absolute inset-0 opacity-10">
            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5"/>
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#grid)" />
            </svg>
          </div>
          <button onClick={()=>setStep('identity')} className="absolute top-4 left-4 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 px-4 py-2 text-xs font-bold text-white hover:bg-white/30 flex items-center gap-2 transition-all">
            <ArrowLeft className="h-3.5 w-3.5"/>Back
          </button>
          <div className="absolute top-4 right-4 flex gap-2">
            <button className="rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 p-2.5 text-white hover:bg-white/30 transition-all">
              <Share2 className="h-4 w-4"/>
            </button>
            <button className="rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 p-2.5 text-white hover:bg-white/30 transition-all">
              <Edit3 className="h-4 w-4"/>
            </button>
          </div>
        </div>

        {/* Profile Card Container */}
        <div className={`${glass} -mt-24 relative`}>
          {/* Avatar & Header Section */}
          <div className="p-8 border-b border-slate-200/60">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="h-32 w-32 rounded-full border-4 border-white bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center shadow-xl">
                  <User className="h-16 w-16 text-slate-500"/>
                </div>
                <div className="absolute bottom-0 right-0 bg-emerald-500 border-4 border-white rounded-full h-8 w-8 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">{fusedProfile.profile_completeness||0}%</span>
                </div>
              </div>

              {/* Basic Info */}
              <div className="flex-1">
                <h1 className="text-3xl font-black text-slate-800 mb-1">{nameVal}</h1>
                {roleVal && <p className="text-base font-semibold text-slate-600 mb-2">{roleVal}</p>}
                
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-slate-500 mb-4">
                  {locationVal && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4"/>
                      <span>{locationVal}</span>
                    </div>
                  )}
                  {emailVal && (
                    <div className="flex items-center gap-1.5">
                      <Mail className="h-4 w-4"/>
                      <span>{emailVal}</span>
                    </div>
                  )}
                  {experienceYears > 0 && (
                    <div className="flex items-center gap-1.5">
                      <Briefcase className="h-4 w-4"/>
                      <span>{experienceYears} years exp</span>
                    </div>
                  )}
                </div>

                {/* Social Links */}
                <div className="flex flex-wrap gap-2">
                  {githubUsername && (
                    <a href={`https://github.com/${githubUsername}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
                      <Github className="h-3.5 w-3.5"/>@{githubUsername}
                    </a>
                  )}
                  {socialLinks.linkedin && (
                    <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
                      <Globe className="h-3.5 w-3.5"/>LinkedIn
                    </a>
                  )}
                </div>
              </div>

              {/* Stats Card */}
              <div className="shrink-0 w-full sm:w-auto">
                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-8">
                    <span className="text-xs text-slate-500">Profile Score</span>
                    <span className="text-xl font-black text-slate-800">{fusedProfile.profile_completeness||0}%</span>
                  </div>
                  <div className="flex items-center justify-between gap-8">
                    <span className="text-xs text-slate-500">Total Skills</span>
                    <span className="text-xl font-black text-slate-800">{skills.length}</span>
                  </div>
                  <div className="flex items-center justify-between gap-8">
                    <span className="text-xs text-slate-500">Sources</span>
                    <span className="text-xl font-black text-slate-800">{sources.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Content Sections */}
          <div className="p-8 space-y-8">
            {/* About */}
            {summaryVal && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-1 w-1 rounded-full bg-slate-400"/>
                  <h2 className="text-sm font-black uppercase tracking-widest text-slate-400">About</h2>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{summaryVal}</p>
              </section>
            )}

            {/* Skills */}
            {skills.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-1 rounded-full bg-slate-400"/>
                    <h2 className="text-sm font-black uppercase tracking-widest text-slate-400">Skills</h2>
                  </div>
                  <span className="text-xs text-slate-400">{skills.length} total</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skills.map((s, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                      <Code2 className="h-3 w-3"/>
                      {s.name || s}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Work Experience */}
            {experience.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-1 w-1 rounded-full bg-slate-400"/>
                  <h2 className="text-sm font-black uppercase tracking-widest text-slate-400">Work Experience</h2>
                </div>
                <div className="space-y-4">
                  {experience.map((exp, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                            <Briefcase className="h-5 w-5 text-slate-500"/>
                          </div>
                          <div>
                            {/* backend uses 'title', fallback to 'position'/'role' */}
                            <h3 className="text-sm font-bold text-slate-800">
                              {exp.title || exp.position || exp.role || 'Position'}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {exp.company || exp.organization || 'Company'}
                            </p>
                          </div>
                        </div>
                        {(exp.duration || exp.years || exp.period) && (
                          <span className="text-xs text-slate-400 shrink-0">
                            {exp.duration || exp.years || exp.period}
                          </span>
                        )}
                      </div>
                      {/* backend returns highlights array */}
                      {exp.highlights?.length > 0 && (
                        <ul className="mt-2 space-y-1 list-disc list-inside">
                          {exp.highlights.map((h, j) => (
                            <li key={j} className="text-xs text-slate-600">{h}</li>
                          ))}
                        </ul>
                      )}
                      {exp.description && !exp.highlights?.length && (
                        <p className="text-xs text-slate-600 leading-relaxed mt-2">{exp.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Education */}
            {education.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-1 w-1 rounded-full bg-slate-400"/>
                  <h2 className="text-sm font-black uppercase tracking-widest text-slate-400">Education</h2>
                </div>
                <div className="space-y-4">
                  {education.map((edu, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                            <GraduationCap className="h-5 w-5 text-slate-500"/>
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-slate-800">{edu.degree || edu.qualification || 'Degree'}</h3>
                            <p className="text-xs text-slate-500">{edu.institution || edu.school || 'Institution'}</p>
                          </div>
                        </div>
                        <span className="text-xs text-slate-400 shrink-0">{edu.year || edu.graduation_year || ''}</span>
                      </div>
                      {edu.field && <p className="text-xs text-slate-600">{edu.field}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Certifications */}
            {certifications.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-1 w-1 rounded-full bg-slate-400"/>
                  <h2 className="text-sm font-black uppercase tracking-widest text-slate-400">Certifications</h2>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {certifications.map((cert, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                          <Award className="h-4 w-4 text-slate-500"/>
                        </div>
                        <div>
                          <h3 className="text-xs font-bold text-slate-800">{cert.name || cert.title || 'Certificate'}</h3>
                          <p className="text-[10px] text-slate-500">{cert.issuer || cert.organization || ''}</p>
                          {cert.date && <p className="text-[10px] text-slate-400 mt-0.5">{cert.date}</p>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Projects */}
            {projects.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-1 w-1 rounded-full bg-slate-400"/>
                  <h2 className="text-sm font-black uppercase tracking-widest text-slate-400">Projects</h2>
                </div>
                <div className="space-y-4">
                  {projects.map((proj, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                            <BookOpen className="h-5 w-5 text-slate-500"/>
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-slate-800">{proj.name || proj.title || 'Project'}</h3>
                            {/* backend uses 'technologies', not 'tech_stack' */}
                            {(proj.technologies || proj.tech_stack) && (
                              <p className="text-[10px] text-slate-500 mt-0.5">
                                {Array.isArray(proj.technologies || proj.tech_stack)
                                  ? (proj.technologies || proj.tech_stack).join(', ')
                                  : (proj.technologies || proj.tech_stack)}
                              </p>
                            )}
                            {proj.url && (
                              <a href={proj.url} target="_blank" rel="noopener noreferrer" className="text-[10px] text-slate-400 hover:text-slate-600 underline mt-0.5 block">
                                {proj.url}
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                      {proj.description && <p className="text-xs text-slate-600 leading-relaxed">{proj.description}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Achievements */}
            {achievements.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-1 w-1 rounded-full bg-slate-400"/>
                  <h2 className="text-sm font-black uppercase tracking-widest text-slate-400">Achievements</h2>
                </div>
                <div className="space-y-2">
                  {achievements.map((ach, i) => (
                    <div key={i} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                      <Star className="h-4 w-4 text-slate-400 shrink-0 mt-0.5"/>
                      <p className="text-xs text-slate-700">{ach.title || ach.description || ach}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-6 border-t border-slate-200/60">
              <button onClick={()=>onEnter?.('trugen')} className="flex-1 min-w-[200px] rounded-xl bg-slate-700 py-4 text-sm font-bold text-white shadow-xl hover:bg-slate-800 transition-all">
                Proceed to Interview →
              </button>
              <button onClick={async () => {
                const { jsPDF } = await import('jspdf')
                const doc = new jsPDF()
                doc.setFontSize(20)
                doc.text(nameVal || 'Candidate Resume', 20, 22)
                doc.setFontSize(11)
                doc.setTextColor(80)
                doc.text([roleVal, emailVal, locationVal].filter(Boolean).join(' · '), 20, 30)
                let y = 42
                if (summaryVal) {
                  doc.setFontSize(12); doc.setTextColor(15); doc.text('Summary', 20, y); y += 6
                  doc.setFontSize(10); doc.setTextColor(60)
                  const lines = doc.splitTextToSize(summaryVal, 170)
                  doc.text(lines, 20, y); y += lines.length * 5 + 6
                }
                if (skills.length > 0) {
                  doc.setFontSize(12); doc.setTextColor(15); doc.text('Skills', 20, y); y += 6
                  doc.setFontSize(10); doc.setTextColor(60)
                  const skillText = skills.map(s => (typeof s === 'string' ? s : s.name)).filter(Boolean).join(', ')
                  const sLines = doc.splitTextToSize(skillText, 170)
                  doc.text(sLines, 20, y); y += sLines.length * 5 + 6
                }
                if (verifications.length > 0) {
                  doc.setFontSize(12); doc.setTextColor(15); doc.text('Verified Assessments', 20, y); y += 6
                  doc.setFontSize(10); doc.setTextColor(60)
                  verifications.slice(0, 8).forEach(v => {
                    doc.text(`• ${v.skill} (${v.kind}): ${v.score}% — ${v.detail || (v.passed ? 'Passed' : 'Recorded')}`, 22, y)
                    y += 5
                  })
                }
                doc.save(`${(nameVal || 'talentiq-resume').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`)
              }} className="flex-1 min-w-[200px] rounded-xl border-2 border-slate-300 bg-white py-4 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all">
                Download Resume PDF
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return null
}

// ── Upload Zone ──

function UZ({icon:Icon,color,label,accept,uploading,onChange}) {
  const cm={indigo:'border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50/40',blue:'border-blue-200 hover:border-blue-400 hover:bg-blue-50/40',amber:'border-amber-200 hover:border-amber-400 hover:bg-amber-50/40'}
  return (
    <div className={`${card} border-dashed ${cm[color]||''} transition-colors`}>
      <h3 className="text-sm font-black text-slate-800 flex items-center gap-2"><Icon className="h-4 w-4"/>{label}</h3>
      <p className="text-[11px] text-slate-500 mt-1">Drop file or click to browse</p>
      <label className="mt-3 block cursor-pointer">
        <input type="file" accept={accept} className="hidden" onChange={onChange}/>
        <div className="rounded-xl border border-slate-300 py-3 text-center text-[10px] font-bold text-slate-500 hover:border-slate-400 transition-colors">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin mx-auto"/> : <><Upload className="h-3.5 w-3.5 inline mr-1"/>Upload</>}
        </div>
      </label>
    </div>
  )
}
