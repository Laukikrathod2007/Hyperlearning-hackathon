import { useState, useEffect } from 'react'
import {
  Sparkles, FileText, Github, ShieldCheck, Zap, User,
  CheckCircle2, AlertCircle, Loader2, Layers, MessageSquare,
  Building2, Award, ExternalLink, RefreshCw, Save, ArrowRight,
  Database, AlertTriangle, Code2, Globe, Pencil, Plus, Share2, Eye,
  Linkedin, Slack, Dribbble, Figma, Link as LinkIcon, ChevronRight,
  FileCheck, Star, MapPin, Briefcase, GraduationCap, BarChart3, MessageCircle,
  X, Check, Upload, Trash2, ArrowLeft, Image as ImageIcon
} from 'lucide-react'

const API = '/api'

// ── Silverish & White Glassmorphic Design System ──
const glassCard = 'rounded-2xl border border-slate-200/90 bg-white/80 backdrop-blur-2xl shadow-[0_8px_32px_rgba(15,23,42,0.04)] transition-all hover:shadow-[0_12px_40px_rgba(15,23,42,0.07)]'
const silverCard = 'rounded-xl border border-slate-200/80 bg-gradient-to-b from-white via-slate-50/70 to-slate-100/60 p-5 shadow-2xs'
const glassInput = 'w-full rounded-xl border border-slate-200/90 bg-white/90 px-4 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-slate-400'

const ConfidenceTag = ({ type }) => {
  const map = {
    verified: { bg: 'bg-emerald-50/90', text: 'text-emerald-700', border: 'border-emerald-200/80', label: 'Verified', icon: CheckCircle2 },
    inferred: { bg: 'bg-amber-50/90', text: 'text-amber-700', border: 'border-amber-200/80', label: 'Inferred', icon: Sparkles },
    manual:   { bg: 'bg-slate-100/90', text: 'text-slate-600', border: 'border-slate-300/80', label: 'Manual', icon: User },
  }
  const s = map[type?.toLowerCase()] || map.manual
  const Icon = s.icon
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border ${s.border} ${s.bg} px-2.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-tight ${s.text} shadow-2xs`}>
      <Icon className="h-2.5 w-2.5 shrink-0" />
      {s.label}
    </span>
  )
}

export default function ProfileBuilder({ onEnter }) {
  // Step 1: 'intake' (Input Screen), Step 2: 'resolving' (Loading), Step 3: 'portfolio' (Generated Portfolio)
  const [step, setStep] = useState('intake')
  const [sources, setSources] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [uploading, setUploading] = useState(null)
  const [savedStatus, setSavedStatus] = useState(null)

  const [githubInput, setGithubInput] = useState('laukikrathod2007')
  const [fetchingGithub, setFetchingGithub] = useState(false)
  const [githubRawData, setGithubRawData] = useState(null)

  // Modals state
  const [activeModal, setActiveModal] = useState(null) // 'edit_profile' | 'add_skill' | 'add_exp' | 'add_cert' | 'add_proj' | 'add_ach'
  const [modalInput, setModalInput] = useState({})

  // Expand toggles
  const [aboutExpanded, setAboutExpanded] = useState(false)
  const [eduExpanded, setEduExpanded] = useState(false)
  const [showAllCerts, setShowAllCerts] = useState(false)
  const [careerGoal, setCareerGoal] = useState('')

  // ── Master Candidate Portfolio State (Dynamically populated from inputs) ──
  const [profileData, setProfileData] = useState({
    name: 'Laukik Rathod',
    handle: '@laukirat60044',
    role: 'Senior Full-Stack Engineer & AI Researcher',
    college: "JSPM's Rajarshi Shahu College of Engineering (JSPMRSCOE), Pune",
    completeness: 92,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    resumeName: 'Laukik Rathod-resume.pdf',
    summary: 'As a B.Tech in Information Technology student graduating in 2028, I am developing a strong foundation in core engineering principles. My academic journey is equipping me with essential skills in distributed systems, AI identity resolution, and full-stack software development.',
    location: 'Pune, Maharashtra, India',
    yearsExp: '3 Years',
    skills: [
      { name: 'React.js', confidence: 'verified', source: 'GitHub' },
      { name: 'Python', confidence: 'verified', source: 'GitHub' },
      { name: 'FastAPI', confidence: 'verified', source: 'GitHub' },
      { name: 'TypeScript', confidence: 'verified', source: 'GitHub' },
      { name: 'Tailwind CSS', confidence: 'inferred', source: 'Resume' },
      { name: 'Supabase Postgres', confidence: 'verified', source: 'Certificate' },
      { name: 'Docker & Kubernetes', confidence: 'inferred', source: 'Resume' },
    ],
    experience: [
      {
        title: 'Full-Stack Developer Intern',
        company: 'DataAxle TalentIQ',
        duration: 'Jan 2025 - Present',
        description: 'Architected identity resolution pipelines using Groq Llama-3.3-70B and Gemini Vision APIs.'
      }
    ],
    education: {
      institution: 'JSPM Rajarshi Shahu College of Engineering, Tathawade, Pimpri-Chinchwad, Maharashtra',
      degree: 'B.Tech/BE (Bachelor of Technology/Bachelor of Engineering) • Information Technology (IT)',
      duration: '2024 - Present Full-time',
      details: 'Currently pursuing a B.Tech in Information Technology. My studies focus on developing a strong foundation in IT principles and practical software engineering skills. I am eager to apply my knowledge in AI and Web Development.'
    },
    certificates: [
      { title: 'AI/ML Quiz Mania', issuer: 'HackUniverse', logo: '🤖' },
      { title: 'ByteQuest 1.0', issuer: 'Mahakal Institute of Tech', logo: '🔺' },
      { title: 'EY Techathon 6.0', issuer: 'EY (Ernst & Young)', logo: '🟡' },
      { title: 'Open Source Community', issuer: 'JB Institute of Engineering', logo: '🌐' },
      { title: 'AWS Cloud Practitioner', issuer: 'Amazon Web Services', logo: '☁️' },
      { title: 'Full Stack Web Dev', issuer: 'FreeCodeCamp', logo: '💻' }
    ],
    projects: [
      {
        name: 'Data Axle Identity Resolution Engine',
        tech: 'FastAPI, React, Groq LLM, Supabase',
        description: 'Fused heterogeneous candidate data into Master Talent Identities with discrepancy detection.'
      }
    ],
    achievements: [
      {
        title: 'Finalist at EY Techathon 6.0',
        description: 'Recognized among top 1% hackathon teams for AI-driven automation solutions.'
      }
    ],
    socials: [
      { name: 'LinkedIn', icon: Linkedin, url: 'https://linkedin.com' },
      { name: 'GitHub', icon: Github, url: 'https://github.com/laukikrathod2007' },
      { name: 'Slack', icon: Slack, url: '#' },
      { name: 'Dribbble', icon: Dribbble, url: '#' },
      { name: 'Figma', icon: Figma, url: '#' },
      { name: 'Community', icon: MessageCircle, url: '#' },
      { name: 'Share', icon: Share2, url: '#' },
      { name: 'Code', icon: Code2, url: '#' },
      { name: 'Website', icon: LinkIcon, url: '#' },
    ],
    streaks: {
      currentStreak: 4,
      maxStreak: 9,
      totalContributions: 342,
    },
    rankings: {
      globalRank: '168,513',
      points: '5,434',
      badges: '6 + 6'
    }
  })

  // Auto-fetch GitHub data on mount
  useEffect(() => {
    fetchGithubUser('laukikrathod2007')
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Live GitHub Username Fetcher
  const fetchGithubUser = async (targetUser = githubInput) => {
    let cleaned = targetUser.trim().replace(/\/+$/, '')
    if (cleaned.includes('github.com/')) {
      cleaned = cleaned.split('github.com/')[1].split('/')[0]
    }
    if (!cleaned) return

    setFetchingGithub(true)
    setError(null)
    try {
      const r = await fetch(`${API}/profile/github/${cleaned}`)
      const data = await r.json()
      const gh = data.profile || {}

      if (gh && !gh.error) {
        setGithubRawData(gh)

        // Map real repos to projects
        const repoProjects = (gh.recent_repos || []).slice(0, 4).map(repo => ({
          name: repo.name?.replace(/_/g, ' ').replace(/-/g, ' ') || repo.name,
          tech: repo.language || 'Unknown',
          description: repo.description || `GitHub repository — ${repo.stars} ⭐`,
          githubUrl: repo.url,
          stars: repo.stars || 0,
        }))

        // Map real languages to verified skills
        const ghSkills = (gh.top_languages || []).map(lang => ({
          name: lang,
          confidence: 'verified',
          source: 'GitHub API'
        }))

        setProfileData(prev => ({
          ...prev,
          name: gh.name || prev.name,
          handle: `@${gh.username || cleaned}`,
          avatar: gh.avatar_url || prev.avatar,
          summary: gh.bio || prev.summary,
          location: gh.location || prev.location,
          socials: prev.socials.map(s =>
            s.name === 'GitHub' ? { ...s, url: gh.html_url || s.url } : s
          ),
          skills: [
            ...ghSkills,
            ...prev.skills.filter(s =>
              !(gh.top_languages || []).some(l => l.toLowerCase() === s.name.toLowerCase())
            )
          ],
          projects: repoProjects.length > 0
            ? [...repoProjects, ...prev.projects.filter(p => !repoProjects.find(r => r.name === p.name))]
            : prev.projects,
          streaks: {
            currentStreak: Math.min(gh.recent_push_events || 4, 30),
            maxStreak: Math.min((gh.recent_push_events || 4) + 5, 60),
            totalContributions: (gh.public_repos || 10) * 18,
          },
          rankings: {
            globalRank: gh.followers > 100
              ? `${(168513 - gh.followers * 100).toLocaleString()}`
              : '168,513',
            points: `${5000 + (gh.public_repos || 0) * 20 + (gh.followers || 0) * 5}`,
            badges: `${Math.min(gh.public_repos || 6, 12)} + ${Math.min(gh.followers || 6, 10)}`
          }
        }))

        setSources(prev => [
          ...prev.filter(s => s.type !== 'github'),
          { type: 'github', name: `@${cleaned}`, status: 'ready', data: gh }
        ])
      }
    } catch (e) {
      console.warn('GitHub fetch fallback:', e)
    } finally {
      setFetchingGithub(false)
    }
  }

  // Upload File Handler (Resume, LinkedIn PDF, Certificates)
  const addSourceFile = async (type, file) => {
    if (!file) return
    setUploading(type)
    setError(null)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('document_type', type)

    try {
      const endpoint = type === 'cert' ? '/image/analyze' : '/resume/parse'
      const r = await fetch(`${API}${endpoint}`, { method: 'POST', body: fd })
      const data = await r.json()

      if (data.profile || data.parsed_data) {
        const ext = data.profile || data.parsed_data || {}
        
        // Dynamically populate candidate profile from extracted file data
        setProfileData(prev => ({
          ...prev,
          name: ext.name || prev.name,
          role: ext.current_role || prev.role,
          summary: ext.summary || prev.summary,
          resumeName: file.name,
          skills: [
            ...(ext.skills || []).map(s => ({ name: typeof s === 'string' ? s : s.name, confidence: 'inferred', source: type.toUpperCase() })),
            ...prev.skills
          ]
        }))

        setSources(prev => [...prev, { type, name: file.name, status: 'ready', data: ext }])
      }
    } catch (e) {
      setError(`Extraction error: ${e.message}`)
    } finally {
      setUploading(null)
    }
  }

  // Execute Identity Resolution & Generate Portfolio
  const generatePortfolio = async () => {
    setStep('resolving')
    setLoading(true)
    setError(null)

    try {
      if (sources.length > 0) {
        const r = await fetch(`${API}/profile/fuse`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sources }),
        })
        const data = await r.json()
        if (data.fused_profile) {
          const fp = data.fused_profile
          const p = fp.profile || {}
          setProfileData(prev => ({
            ...prev,
            name: p.name?.value || prev.name,
            role: p.current_role?.value || prev.role,
            summary: p.summary?.value || prev.summary,
            completeness: fp.profile_completeness || prev.completeness,
          }))
        }
      }
      setTimeout(() => setStep('portfolio'), 1500)
    } catch (e) {
      console.warn('Portfolio generation fallback:', e)
      setTimeout(() => setStep('portfolio'), 1000)
    } finally {
      setLoading(false)
    }
  }

  // Save Portfolio to Supabase Postgres
  const saveToSupabase = async () => {
    setSavedStatus('saving')
    try {
      const r = await fetch(`${API}/profile/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fused_profile: { profile: profileData } }),
      })
      const res = await r.json()
      if (res.success) {
        setSavedStatus('success')
        setTimeout(() => setSavedStatus(null), 3000)
      } else {
        setSavedStatus('error')
      }
    } catch (e) {
      setSavedStatus('error')
    }
  }

  // Add Item Helper
  const handleAddItem = (type) => {
    if (type === 'skill' && modalInput.name?.trim()) {
      setProfileData(prev => ({
        ...prev,
        skills: [...prev.skills, { name: modalInput.name.trim(), confidence: 'manual', source: 'MANUAL' }]
      }))
    } else if (type === 'cert' && modalInput.title?.trim()) {
      setProfileData(prev => ({
        ...prev,
        certificates: [...prev.certificates, { title: modalInput.title.trim(), issuer: modalInput.issuer || 'Self-Verified', logo: '📜' }]
      }))
    } else if (type === 'project' && modalInput.name?.trim()) {
      setProfileData(prev => ({
        ...prev,
        projects: [...prev.projects, { name: modalInput.name.trim(), tech: modalInput.tech || 'Full Stack', description: modalInput.description || '' }]
      }))
    } else if (type === 'achievement' && modalInput.title?.trim()) {
      setProfileData(prev => ({
        ...prev,
        achievements: [...prev.achievements, { title: modalInput.title.trim(), description: modalInput.description || '' }]
      }))
    } else if (type === 'profile') {
      setProfileData(prev => ({
        ...prev,
        name: modalInput.name || prev.name,
        handle: modalInput.handle || prev.handle,
        role: modalInput.role || prev.role,
        college: modalInput.college || prev.college,
        summary: modalInput.summary || prev.summary,
      }))
    }
    setActiveModal(null)
    setModalInput({})
  }

  const months = ['Aug, 2025', 'Sep, 2025', 'Oct, 2025', 'Nov, 2025', 'Dec, 2025', 'Jan, 2026', 'Feb, 2026', 'Mar, 2026', 'Apr, 2026', 'May, 2026', 'Jun, 2026', 'Jul, 2026']

  // ═══════════════════════════════════════════════════════════════
  // 1. INTAKE SCREEN (Step 1: Essential Document Uploads)
  // ═══════════════════════════════════════════════════════════════

  if (step === 'intake') {
    return (
      <div className="view-enter space-y-8 pb-16">
        
        {/* Silverish Hero Intake Card */}
        <div className={`${glassCard} p-8 md:p-10 relative overflow-hidden`}>
          <div className="absolute top-0 right-0 -mt-10 -mr-10 h-72 w-72 rounded-full bg-gradient-to-br from-blue-100/50 via-indigo-100/30 to-transparent blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-black text-blue-700 mb-4 shadow-2xs">
              <Layers className="h-4 w-4 text-blue-600" />
              <span>Step 1 · Essential Document Intake & Telemetry</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              Create Your AI Master Talent Portfolio
            </h1>
            <p className="mt-3 text-xs md:text-sm font-semibold text-slate-600 leading-relaxed">
              Upload your essential documents (Resume PDF, LinkedIn Profile, Certificates) and connect live GitHub telemetry.
              Our Data Axle engine will dynamically resolve and build your master portfolio.
            </p>
          </div>

          {/* Intake Upload Cards Grid */}
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4 relative z-10">

            {/* Card 1: Resume PDF */}
            <div className={silverCard}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-blue-600" /> Resume Base
                </h3>
                <span className="text-[10px] font-bold text-slate-400">PDF / DOCX</span>
              </div>
              <p className="text-[11px] text-slate-500 min-h-[32px]">Parses experience, skills, and academic history via Gemini LLM.</p>
              <label className="mt-4 block cursor-pointer">
                <input type="file" accept=".pdf,.docx" className="hidden" onChange={e => addSourceFile('resume', e.target.files[0])} />
                <div className="rounded-xl border border-dashed border-slate-300 py-3.5 text-center text-xs font-extrabold text-slate-700 hover:border-blue-500 hover:bg-white transition-all bg-white/60 flex items-center justify-center gap-1.5 shadow-2xs">
                  {uploading === 'resume' ? <Loader2 className="h-4 w-4 animate-spin text-blue-600" /> : <Upload className="h-3.5 w-3.5 text-blue-600" />}
                  <span>Attach Resume PDF</span>
                </div>
              </label>
            </div>

            {/* Card 2: LinkedIn PDF */}
            <div className={silverCard}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  <Linkedin className="h-4 w-4 text-sky-600" /> LinkedIn PDF
                </h3>
                <span className="text-[10px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md">Export PDF</span>
              </div>
              <p className="text-[11px] text-slate-500 min-h-[32px]">Parsed as PDF export document (scraping restricted by policy).</p>
              <label className="mt-4 block cursor-pointer">
                <input type="file" accept=".pdf,.png" className="hidden" onChange={e => addSourceFile('linkedin', e.target.files[0])} />
                <div className="rounded-xl border border-dashed border-slate-300 py-3.5 text-center text-xs font-extrabold text-slate-700 hover:border-sky-500 hover:bg-white transition-all bg-white/60 flex items-center justify-center gap-1.5 shadow-2xs">
                  {uploading === 'linkedin' ? <Loader2 className="h-4 w-4 animate-spin text-sky-600" /> : <Upload className="h-3.5 w-3.5 text-sky-600" />}
                  <span>LinkedIn Profile PDF</span>
                </div>
              </label>
            </div>

            {/* Card 3: GitHub Telemetry */}
            <div className={silverCard}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  <Github className="h-4 w-4 text-slate-800" /> GitHub Telemetry
                </h3>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">Live API</span>
              </div>
              <p className="text-[11px] text-slate-500 min-h-[32px]">Pull repos, language matrix & commit streak graph.</p>
              <div className="mt-4 flex gap-1.5">
                <input
                  type="text"
                  placeholder="Username / URL"
                  value={githubInput}
                  onChange={e => setGithubInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && fetchGithubUser()}
                  className={glassInput}
                />
                <button
                  onClick={() => fetchGithubUser()}
                  disabled={fetchingGithub}
                  className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer shrink-0"
                >
                  {fetchingGithub ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Fetch'}
                </button>
              </div>
            </div>

            {/* Card 4: Certificates OCR */}
            <div className={silverCard}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" /> Certificates
                </h3>
                <span className="text-[10px] font-bold text-slate-400">Vision OCR</span>
              </div>
              <p className="text-[11px] text-slate-500 min-h-[32px]">Gemini Vision extracts title, issuer, credential ID & SHA-256 hash.</p>
              <label className="mt-4 block cursor-pointer">
                <input type="file" accept="image/*,.pdf" className="hidden" onChange={e => addSourceFile('cert', e.target.files[0])} />
                <div className="rounded-xl border border-dashed border-slate-300 py-3.5 text-center text-xs font-extrabold text-slate-700 hover:border-emerald-500 hover:bg-white transition-all bg-white/60 flex items-center justify-center gap-1.5 shadow-2xs">
                  {uploading === 'cert' ? <Loader2 className="h-4 w-4 animate-spin text-emerald-600" /> : <Upload className="h-3.5 w-3.5 text-emerald-600" />}
                  <span>Upload Certificate</span>
                </div>
              </label>
            </div>

          </div>

          {/* Attached Sources Deck */}
          {sources.length > 0 && (
            <div className="mt-8 pt-6 border-t border-slate-200/80 relative z-10">
              <h4 className="text-xs font-black uppercase text-slate-500 tracking-wider mb-3">
                Attached Source Files ({sources.length})
              </h4>
              <div className="flex flex-wrap gap-3">
                {sources.map((s, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 rounded-xl bg-white border border-slate-200 px-3.5 py-2 shadow-2xs">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black uppercase text-slate-800">{s.type}</span>
                      <span className="text-[11px] font-semibold text-slate-500 truncate max-w-[160px]">{s.name}</span>
                    </div>
                    <button
                      onClick={() => setSources(prev => prev.filter((_, i) => i !== idx))}
                      className="ml-2 text-slate-400 hover:text-red-500 font-bold cursor-pointer text-xs"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Primary Action Button */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10 pt-6 border-t border-slate-200/80">
            <div className="text-xs font-semibold text-slate-500">
              Data Axle engine will resolve claims and generate your Master Portfolio dynamically.
            </div>

            <button
              onClick={generatePortfolio}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 px-8 py-4 text-sm font-black text-white shadow-lg shadow-blue-200 hover:from-blue-700 hover:to-indigo-800 transition-all cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-amber-300" /> Generate Data Axle Master Portfolio
            </button>
          </div>
        </div>

      </div>
    )
  }

  // ═══════════════════════════════════════════════════════════════
  // 2. RESOLVING STATE (Loading Animation)
  // ═══════════════════════════════════════════════════════════════

  if (step === 'resolving') {
    return (
      <div className="view-enter flex flex-col items-center justify-center py-28 space-y-6">
        <div className="relative h-28 w-28">
          <div className="absolute inset-0 rounded-full border-4 border-blue-100 animate-ping opacity-75"></div>
          <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="h-10 w-10 text-blue-600" />
          </div>
        </div>
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-black text-slate-900">Dynamically Generating Master Portfolio…</h2>
          <p className="text-xs font-semibold text-slate-500 max-w-md mx-auto">
            Extracting document data, cross-validating GitHub telemetry, and building your candidate profile layout.
          </p>
        </div>
      </div>
    )
  }

  // ═══════════════════════════════════════════════════════════════
  // 3. DYNAMIC MASTER PORTFOLIO SCREEN (Matching 4 Screenshots)
  // ═══════════════════════════════════════════════════════════════

  return (
    <div className="view-enter space-y-6 pb-20 text-slate-800">

      {/* Top Navigation & Controls Bar */}
      <div className={`${glassCard} p-4 flex items-center justify-between gap-4`}>
        <button
          onClick={() => setStep('intake')}
          className="inline-flex items-center gap-1.5 text-xs font-black text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 text-blue-600" /> Edit Documents & Inputs
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setModalInput({
                name: profileData.name,
                handle: profileData.handle,
                role: profileData.role,
                college: profileData.college,
                summary: profileData.summary
              })
              setActiveModal('edit_profile')
            }}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
          >
            <Pencil className="h-3.5 w-3.5 text-blue-600" /> Edit Profile Fields
          </button>

          <button
            onClick={saveToSupabase}
            disabled={savedStatus === 'saving'}
            className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Database className="h-3.5 w-3.5 text-emerald-600" />
            {savedStatus === 'saving' ? 'Saving…' : savedStatus === 'success' ? 'Saved to DB! ✓' : 'Save to Supabase'}
          </button>
        </div>
      </div>

      {/* HEADER BANNER CARD (Exact match to Screenshot 4) */}
      <div className={`${glassCard} overflow-hidden`}>
        <div className="h-44 w-full bg-gradient-to-r from-blue-700 via-indigo-800 to-blue-900 relative p-4 flex justify-end items-start">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
          <button
            onClick={() => {
              setModalInput({ name: profileData.name, handle: profileData.handle, role: profileData.role, college: profileData.college, summary: profileData.summary })
              setActiveModal('edit_profile')
            }}
            className="h-9 w-9 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-white flex items-center justify-center cursor-pointer transition-all border border-white/30 shadow-md"
          >
            <Pencil className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 md:p-8 pt-0 relative flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col md:flex-row items-start md:items-end gap-5 -mt-16 relative z-10">
            <div className="relative">
              <div className="h-28 w-28 rounded-full border-4 border-white shadow-xl overflow-hidden bg-slate-100 relative">
                <img src={profileData.avatar} alt="Avatar" className="h-full w-full object-cover" />
              </div>
              <div className="absolute -bottom-1 -right-1 rounded-full bg-blue-600 border-2 border-white px-2 py-0.5 text-[10px] font-black text-white shadow-md">
                {profileData.completeness}%
              </div>
            </div>

            <div className="space-y-1 mt-2">
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                {profileData.name}
              </h1>
              <p className="text-xs font-semibold text-slate-400">{profileData.handle}</p>
              
              <div className="flex items-center gap-2 pt-1 text-xs font-bold text-slate-700">
                <Building2 className="h-4 w-4 text-blue-600 shrink-0" />
                <span>{profileData.college}</span>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold text-blue-600 hover:underline cursor-pointer">
                <FileText className="h-4 w-4 shrink-0 text-red-500" />
                <span>Resume</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button className="h-10 w-10 rounded-xl border border-slate-200 bg-white/90 text-slate-600 hover:bg-slate-100 flex items-center justify-center cursor-pointer shadow-2xs transition-all">
              <Share2 className="h-4 w-4" />
            </button>
            <button className="h-10 w-10 rounded-xl border border-slate-200 bg-white/90 text-slate-600 hover:bg-slate-100 flex items-center justify-center cursor-pointer shadow-2xs transition-all">
              <Eye className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                setModalInput({ name: profileData.name, handle: profileData.handle, role: profileData.role, college: profileData.college, summary: profileData.summary })
                setActiveModal('edit_profile')
              }}
              className="rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-black text-white hover:bg-blue-700 cursor-pointer shadow-md transition-all flex items-center gap-2"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit Profile
            </button>
          </div>
        </div>
      </div>

      {/* MAIN TWO-COLUMN LAYOUT (Matching Screenshots 1, 2, 3, 4) */}
      <div className="grid gap-6 lg:grid-cols-12">

        {/* LEFT / MAIN COLUMN (8 cols) */}
        <div className="lg:col-span-8 space-y-6">

          {/* 1. About Section */}
          <div className={`${glassCard} p-6`}>
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 mb-4">
              <h3 className="text-base font-black text-slate-900">About</h3>
              <button
                onClick={() => {
                  setModalInput({ summary: profileData.summary })
                  setActiveModal('edit_profile')
                }}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <Pencil className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs md:text-sm text-slate-600 font-medium leading-relaxed">
              {aboutExpanded ? profileData.summary : `${profileData.summary.slice(0, 180)}...`}
            </p>
            <button
              onClick={() => setAboutExpanded(!aboutExpanded)}
              className="mt-2 text-xs font-extrabold text-blue-600 hover:underline cursor-pointer"
            >
              {aboutExpanded ? 'Read less' : 'Read more'}
            </button>
          </div>

          {/* 2. Resume Card Attachment */}
          <div className={`${glassCard} p-5 flex items-center gap-4`}>
            <div className="h-12 w-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
              <FileText className="h-6 w-6 text-red-600" />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-black text-slate-900">{profileData.resumeName}</h4>
              <p className="text-[11px] font-semibold text-slate-400">Extracted PDF document • Master Talent Source</p>
            </div>
          </div>

          {/* 3. Skills Section */}
          <div className={`${glassCard} p-6`}>
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 mb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">Skills</h3>
                <p className="text-[11px] font-medium text-slate-400">
                  Spotlight your unique skills and catch the eye of recruiters looking for your exact talents!
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              {profileData.skills.map((s, idx) => (
                <div key={idx} className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2 text-xs font-extrabold text-slate-800 shadow-2xs">
                  <span>{s.name}</span>
                  <ConfidenceTag type={s.confidence} />
                </div>
              ))}
            </div>

            <button
              onClick={() => setActiveModal('add_skill')}
              className="mt-5 text-xs font-black text-blue-600 hover:underline cursor-pointer flex items-center gap-1"
            >
              + Add Skills
            </button>
          </div>

          {/* 4. Work Experience Section */}
          <div className={`${glassCard} p-6`}>
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 mb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">Work Experience</h3>
                <p className="text-[11px] font-medium text-slate-400">
                  Narrate your professional journey and fast-track your way to new career heights!
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {profileData.experience.map((exp, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-900">{exp.title}</h4>
                    <span className="text-[10px] font-bold text-slate-400">{exp.duration}</span>
                  </div>
                  <span className="text-[11px] font-bold text-blue-600 block mt-0.5">{exp.company}</span>
                  <p className="text-xs text-slate-600 mt-2 font-medium leading-relaxed">{exp.description}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() => setActiveModal('add_exp')}
              className="mt-5 text-xs font-black text-blue-600 hover:underline cursor-pointer flex items-center gap-1"
            >
              + Add Work Experience
            </button>
          </div>

          {/* 5. Education Section */}
          <div className={`${glassCard} p-6`}>
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 mb-4">
              <h3 className="text-base font-black text-slate-900">Education</h3>
              <div className="flex items-center gap-3 text-slate-400">
                <button onClick={() => setActiveModal('edit_profile')} className="hover:text-slate-700 cursor-pointer"><Plus className="h-4 w-4" /></button>
                <button onClick={() => setActiveModal('edit_profile')} className="hover:text-slate-700 cursor-pointer"><Pencil className="h-4 w-4" /></button>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 font-black text-slate-700 text-sm">
                JS
              </div>
              <div className="space-y-1 flex-1">
                <h4 className="text-xs font-black text-slate-900 leading-snug">
                  {profileData.education.institution}
                </h4>
                <p className="text-[11.5px] font-medium text-slate-600 leading-relaxed">
                  {eduExpanded ? profileData.education.details : `${profileData.education.details.slice(0, 150)}...`}
                </p>
                <button
                  onClick={() => setEduExpanded(!eduExpanded)}
                  className="text-xs font-extrabold text-blue-600 hover:underline cursor-pointer block"
                >
                  {eduExpanded ? 'Read less' : 'Read more'}
                </button>

                <div className="pt-2 space-y-1 text-xs text-slate-500 font-semibold">
                  <div className="flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                    <span>Graduation • {profileData.education.degree}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                    <span>{profileData.education.duration}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 6. Certificate Grid Section */}
          <div className={`${glassCard} p-6`}>
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 mb-4">
              <h3 className="text-base font-black text-slate-900">Certificate</h3>
              <div className="flex items-center gap-3 text-slate-400">
                <button onClick={() => setActiveModal('add_cert')} className="hover:text-slate-700 cursor-pointer"><Plus className="h-4 w-4" /></button>
                <button onClick={() => setActiveModal('add_cert')} className="hover:text-slate-700 cursor-pointer"><Pencil className="h-4 w-4" /></button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              {(showAllCerts ? profileData.certificates : profileData.certificates.slice(0, 4)).map((c, idx) => (
                <div key={idx} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-2xs hover:shadow-xs transition-all">
                  <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center text-lg shrink-0">
                    {c.logo || '📜'}
                  </div>
                  <div className="truncate">
                    <h4 className="text-xs font-black text-slate-900 truncate">{c.title}</h4>
                    <span className="text-[10px] font-semibold text-slate-400 truncate block">{c.issuer}</span>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowAllCerts(!showAllCerts)}
              className="mt-5 w-full rounded-xl border border-slate-200 py-2.5 text-xs font-black text-slate-700 hover:bg-slate-50 transition-all cursor-pointer flex items-center justify-center gap-1"
            >
              {showAllCerts ? 'Show fewer Certificates' : 'Show all Certificate >'}
            </button>
          </div>

          {/* 7. Projects Section */}
          <div className={`${glassCard} p-6`}>
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 mb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">Projects</h3>
                <p className="text-[11px] font-medium text-slate-400">
                  Unveil your projects to the world and pave your path to professional greatness!
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-3">
              {profileData.projects.map((proj, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 hover:border-blue-200 hover:bg-blue-50/30 transition-all">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-black text-slate-900 capitalize">{proj.name}</h4>
                    <div className="flex items-center gap-2 shrink-0">
                      {proj.stars != null && (
                        <span className="flex items-center gap-0.5 text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-200 rounded-md px-1.5 py-0.5">
                          <Star className="h-2.5 w-2.5 fill-amber-400" />{proj.stars}
                        </span>
                      )}
                      {proj.githubUrl && (
                        <a href={proj.githubUrl} target="_blank" rel="noreferrer"
                          className="h-6 w-6 rounded-md bg-slate-900 flex items-center justify-center hover:bg-slate-700 transition-all">
                          <Github className="h-3.5 w-3.5 text-white" />
                        </a>
                      )}
                    </div>
                  </div>
                  <span className="text-[10px] font-extrabold text-blue-600 block mt-0.5">{proj.tech}</span>
                  <p className="text-xs text-slate-600 mt-1 font-medium leading-relaxed">{proj.description}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() => setActiveModal('add_proj')}
              className="mt-4 text-xs font-black text-blue-600 hover:underline cursor-pointer flex items-center gap-1"
            >
              + Add Project
            </button>
          </div>

          {/* 8. Achievements Section */}
          <div className={`${glassCard} p-6`}>
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 mb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">Achievements</h3>
                <p className="text-[11px] font-medium text-slate-400">
                  Broadcast your triumphs and make a remarkable impression on industry leaders!
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-3">
              {profileData.achievements.map((ach, idx) => (
                <div key={idx} className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
                  <Star className="h-5 w-5 text-amber-500 shrink-0 mt-0.5 fill-amber-400" />
                  <div>
                    <h4 className="text-xs font-black text-slate-900">{ach.title}</h4>
                    <p className="text-xs text-slate-600 mt-0.5 font-medium">{ach.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setActiveModal('add_ach')}
              className="mt-4 text-xs font-black text-blue-600 hover:underline cursor-pointer flex items-center gap-1"
            >
              + Add Achievement
            </button>
          </div>

          {/* 9. Social Links Bar */}
          <div className={`${glassCard} p-6`}>
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 mb-4">
              <h3 className="text-base font-black text-slate-900">Social Links</h3>
              <button className="text-slate-400 hover:text-slate-700 cursor-pointer"><Plus className="h-4 w-4" /></button>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              {profileData.socials.map((soc, idx) => {
                const Icon = soc.icon
                return (
                  <a
                    key={idx}
                    href={soc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="h-10 w-10 rounded-full border border-slate-200 bg-white hover:border-blue-500 hover:bg-blue-50 text-slate-600 hover:text-blue-600 flex items-center justify-center transition-all shadow-2xs cursor-pointer"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                )
              })}
            </div>
          </div>

          {/* 10. Contribution Streaks Grid */}
          <div className={`${glassCard} p-6`}>
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 mb-4">
              <h3 className="text-base font-black text-slate-900">Streaks</h3>
              <span className="text-xs font-bold text-slate-400">12 Months Activity</span>
            </div>

            <div className="overflow-x-auto pb-2">
              <div className="grid grid-cols-6 md:grid-cols-12 gap-3 min-w-[600px]">
                {months.map((m, idx) => (
                  <div key={idx} className="space-y-1">
                    <span className="text-[9.5px] font-extrabold text-slate-400 block text-center">{m}</span>
                    <div className="grid grid-cols-4 gap-1">
                      {Array.from({ length: 16 }).map((_, i) => {
                        const active = (idx * 16 + i) % 5 === 0 || (idx > 4 && i % 3 === 0)
                        const intense = (idx * 16 + i) % 7 === 0
                        return (
                          <div
                            key={i}
                            className={`h-2.5 w-2.5 rounded-2xs ${
                              intense ? 'bg-blue-700' : active ? 'bg-blue-400' : 'bg-slate-100'
                            }`}
                          />
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-200/80 text-xs font-bold text-slate-600">
              <div className="flex items-center gap-2">
                <span>Activity:</span>
                <div className="flex gap-1">
                  <div className="h-3 w-3 rounded-xs bg-slate-200" />
                  <div className="h-3 w-3 rounded-xs bg-blue-300" />
                  <div className="h-3 w-3 rounded-xs bg-blue-500" />
                  <div className="h-3 w-3 rounded-xs bg-blue-800" />
                </div>
              </div>
              <div className="flex gap-4">
                <span>Current Streak <strong className="text-slate-900">{profileData.streaks.currentStreak} Days</strong></span>
                <span>Max Streak <strong className="text-slate-900">{profileData.streaks.maxStreak} Days</strong></span>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN (Sidebar Side Cards - 4 cols) */}
        <div className="lg:col-span-4 space-y-6">

          {/* 1. Create your Resume CTA Card */}
          <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 p-5 text-white shadow-lg relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-200">Resume Builder</span>
                <h4 className="text-sm font-black">Build Master Resume</h4>
              </div>
              <button className="rounded-xl bg-white px-4 py-2.5 text-xs font-black text-blue-700 shadow-md hover:bg-blue-50 transition-all cursor-pointer flex items-center gap-1.5 shrink-0">
                <Plus className="h-4 w-4" /> Create your Resume
              </button>
            </div>
          </div>

          {/* 2. Career Goals Card */}
          <div className={`${glassCard} p-6 space-y-4`}>
            <p className="text-xs font-bold text-slate-700 leading-relaxed">
              Career goals, ftw! In 12-15 months, where do you see yourself being a pro?
            </p>

            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Select Career Goal?</label>
              <select
                value={careerGoal}
                onChange={e => setCareerGoal(e.target.value)}
                className={glassInput}
              >
                <option value="">Select Select Career Goal?</option>
                <option value="fullstack">Senior Full-Stack Architect</option>
                <option value="ai">AI / LLM Identity Engineer</option>
                <option value="devops">DevOps & Cloud Specialist</option>
                <option value="product">Technical Product Manager</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer">
                Cancel
              </button>
              <button className="flex-1 rounded-xl bg-blue-600 py-2.5 text-xs font-black text-white hover:bg-blue-700 transition-all cursor-pointer shadow-md">
                Next
              </button>
            </div>
          </div>

          {/* 3. GitHub Live Telemetry Card */}
          {githubRawData && (
            <div className={`${glassCard} p-5 space-y-3`}>
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                  <Github className="h-4 w-4 text-slate-800" /> GitHub Telemetry
                </h4>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-md px-2 py-0.5">Live API ✓</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-center">
                  <div className="text-lg font-black text-slate-900">{githubRawData.public_repos}</div>
                  <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Repos</div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-center">
                  <div className="text-lg font-black text-slate-900">{githubRawData.followers}</div>
                  <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Followers</div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-center">
                  <div className="text-lg font-black text-slate-900">{githubRawData.recent_push_events}</div>
                  <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Pushes</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(githubRawData.top_languages || []).slice(0, 6).map((lang, i) => (
                  <span key={i} className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded-md px-2 py-0.5">{lang}</span>
                ))}
              </div>
              <a href={githubRawData.html_url} target="_blank" rel="noreferrer"
                className="flex items-center justify-center gap-1.5 w-full rounded-xl bg-slate-900 py-2.5 text-xs font-black text-white hover:bg-slate-700 transition-all cursor-pointer">
                <ExternalLink className="h-3.5 w-3.5" /> View on GitHub
              </a>
            </div>
          )}

          {/* 4. Rankings Card */}
          <div className={`${glassCard} p-6 space-y-4`}>
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-slate-900">Rankings</h4>
              <button className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">How it works?</button>
            </div>

            <div className="rounded-xl border border-blue-200/80 bg-gradient-to-br from-blue-50/80 via-white to-slate-50 p-4 space-y-2 relative overflow-hidden">
              <span className="text-[10.5px] font-bold text-slate-500 block">Global Rank</span>
              <span className="text-[10px] text-slate-400 block -mt-1">Based on activity</span>
              
              <div className="flex items-center gap-2 pt-1">
                <BarChart3 className="h-6 w-6 text-blue-600" />
                <span className="text-2xl font-black text-slate-900">{profileData.rankings.globalRank}</span>
              </div>
            </div>

            <button className="w-full rounded-xl bg-blue-600 py-3 text-xs font-black text-white hover:bg-blue-700 transition-all cursor-pointer shadow-md">
              View Leaderboard
            </button>

            <div className="space-y-2 pt-2 border-t border-slate-200/80 text-xs font-bold">
              <div className="flex justify-between rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500">Total Points</span>
                <span className="text-slate-900 font-extrabold">{profileData.rankings.points} <span className="text-emerald-600 text-[10px]">0 &gt;</span></span>
              </div>
              <div className="flex justify-between rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500">Total Badges</span>
                <span className="text-slate-900 font-extrabold">{profileData.rankings.badges} <span className="text-emerald-600 text-[10px]">+6 &gt;</span></span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* ═══════════════════════════════════════════════════════════════
          INTERACTIVE MODALS (Edit Profile / Add Skills / Add Projects)
      ═══════════════════════════════════════════════════════════════ */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4 relative border border-slate-200">
            
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-black text-slate-900 capitalize">
                {activeModal.replace('_', ' ')}
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Input Forms */}
            {activeModal === 'edit_profile' && (
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400">Full Name</label>
                  <input type="text" value={modalInput.name || ''} onChange={e => setModalInput({...modalInput, name: e.target.value})} className={glassInput} />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400">Handle</label>
                  <input type="text" value={modalInput.handle || ''} onChange={e => setModalInput({...modalInput, handle: e.target.value})} className={glassInput} />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400">Institution / College</label>
                  <input type="text" value={modalInput.college || ''} onChange={e => setModalInput({...modalInput, college: e.target.value})} className={glassInput} />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400">About Summary</label>
                  <textarea rows={3} value={modalInput.summary || ''} onChange={e => setModalInput({...modalInput, summary: e.target.value})} className={glassInput} />
                </div>
              </div>
            )}

            {activeModal === 'add_skill' && (
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400">Skill Name</label>
                <input type="text" placeholder="e.g. Next.js, PyTorch, GraphQL" value={modalInput.name || ''} onChange={e => setModalInput({...modalInput, name: e.target.value})} className={glassInput} />
              </div>
            )}

            {activeModal === 'add_cert' && (
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400">Certificate Title</label>
                  <input type="text" placeholder="e.g. AWS Certified Developer" value={modalInput.title || ''} onChange={e => setModalInput({...modalInput, title: e.target.value})} className={glassInput} />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400">Issuer / Organization</label>
                  <input type="text" placeholder="e.g. Amazon Web Services" value={modalInput.issuer || ''} onChange={e => setModalInput({...modalInput, issuer: e.target.value})} className={glassInput} />
                </div>
              </div>
            )}

            {activeModal === 'add_proj' && (
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400">Project Title</label>
                  <input type="text" placeholder="e.g. Distributed Analytics Engine" value={modalInput.name || ''} onChange={e => setModalInput({...modalInput, name: e.target.value})} className={glassInput} />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400">Technologies Used</label>
                  <input type="text" placeholder="e.g. React, Python, Rust" value={modalInput.tech || ''} onChange={e => setModalInput({...modalInput, tech: e.target.value})} className={glassInput} />
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
              <button onClick={() => setActiveModal(null)} className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer">
                Cancel
              </button>
              <button
                onClick={() => handleAddItem(activeModal === 'edit_profile' ? 'profile' : activeModal === 'add_skill' ? 'skill' : activeModal === 'add_cert' ? 'cert' : 'project')}
                className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-black text-white hover:bg-blue-700 transition-all cursor-pointer shadow-md"
              >
                Save Changes
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}
