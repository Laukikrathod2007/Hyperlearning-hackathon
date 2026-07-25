import { Shield, CheckCircle2, Lock, Award } from 'lucide-react'

export function PageHeader({ title, subtitle, badge, action }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-white/5 pb-5">
      <div>
        {badge && (
          <span className="mb-2 inline-block rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-blue-400">
            {badge}
          </span>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-slate-400 leading-relaxed">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

export function TrustBadges() {
  const BADGES = [
    { label: 'SOC 2 Audited', icon: Shield },
    { label: 'ISO 27001', icon: Award },
    { label: 'GDPR Compliant', icon: Lock },
    { label: 'SHA-256 Verified', icon: CheckCircle2 },
  ]

  return (
    <div className="flex flex-wrap gap-2">
      {BADGES.map(({ label, icon: Icon }) => (
        <span key={label} className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300">
          <Icon className="h-3.5 w-3.5 text-blue-400" />
          {label}
        </span>
      ))}
    </div>
  )
}
