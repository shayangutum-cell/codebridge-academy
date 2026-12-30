import { ArrowUp, Check, Clock, Users, X } from 'lucide-react'

const iconComponents = {
  users: Users,
  clock: Clock,
  check: Check,
  x: X,
}

const accentStyles = {
  blue: {
    iconBg: 'bg-[#126BC5]',
    iconShadow: 'shadow-[0_6px_14px_rgba(18,107,197,0.28)]',
    waveStroke: '#60A5FA',
    waveFillStart: '#3B82F6',
    waveFillEnd: '#3B82F6',
  },
  yellow: {
    iconBg: 'bg-[#F5B800]',
    iconShadow: 'shadow-[0_6px_14px_rgba(245,184,0,0.28)]',
    waveStroke: '#FCD34D',
    waveFillStart: '#FFD21F',
    waveFillEnd: '#FFD21F',
  },
  green: {
    iconBg: 'bg-[#16A34A]',
    iconShadow: 'shadow-[0_6px_14px_rgba(22,163,74,0.26)]',
    waveStroke: '#4ADE80',
    waveFillStart: '#22C55E',
    waveFillEnd: '#22C55E',
  },
  red: {
    iconBg: 'bg-[#EF4444]',
    iconShadow: 'shadow-[0_6px_14px_rgba(239,68,68,0.26)]',
    waveStroke: '#FCA5A5',
    waveFillStart: '#EF4444',
    waveFillEnd: '#EF4444',
  },
}

export default function StatCard({ stat }) {
  const Icon = iconComponents[stat.icon] || Users
  const theme = accentStyles[stat.accent] || accentStyles.blue
  const gradId = `stat-wave-${stat.id}`

  return (
    <article className="relative overflow-hidden rounded-2xl border border-[#E4EDF8] bg-white px-5 py-4.5 shadow-[0_2px_10px_rgba(8,43,89,0.04)] transition-shadow hover:shadow-[0_6px_20px_rgba(8,43,89,0.07)]">
      {/* Subtle bottom-right decorative sparkline wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 140 52"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 right-0 h-[54px] w-[56%]"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.waveFillStart} stopOpacity="0.22" />
            <stop offset="100%" stopColor={theme.waveFillEnd} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path
          d="M0 44C18 42 26 24 44 28C62 32 72 16 92 22C110 27 120 8 140 12V52H0V44Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M0 44C18 42 26 24 44 28C62 32 72 16 92 22C110 27 120 8 140 12"
          stroke={theme.waveStroke}
          strokeWidth="1.8"
          strokeOpacity="0.55"
        />
      </svg>

      <div className="relative z-10 flex items-center gap-4">
        {/* Solid Circular Icon Badge */}
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white ${theme.iconBg} ${theme.iconShadow}`}
        >
          <Icon className="h-5 w-5" strokeWidth={2.4} />
        </div>

        {/* Stat Label, Count & Trend */}
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium text-[#465D7A]">
            {stat.label}
          </p>
          <p className="mt-0.5 font-display text-[1.75rem] font-extrabold leading-tight tracking-tight text-[#082B59]">
            {stat.value}
          </p>
          <div className="mt-1 inline-flex items-center gap-0.5 text-xs font-semibold text-[#15803D]">
            <ArrowUp className="h-3.5 w-3.5" strokeWidth={2.5} />
            <span>{stat.trend}</span>
          </div>
        </div>
      </div>
    </article>
  )
}
