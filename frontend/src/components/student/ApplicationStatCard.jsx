import { ArrowRight, ArrowUp } from 'lucide-react'

const variantStyles = {
  blue: {
    iconBg: 'bg-gradient-to-br from-[#2B8AF7] to-[#126BC5]',
    trendText: 'text-[#15803D]',
    waveFill: '#BFDBFE',
    waveStroke: '#60A5FA',
  },
  yellow: {
    iconBg: 'bg-gradient-to-br from-[#FFD21F] to-[#EAB308]',
    trendText: 'text-[#15803D]',
    waveFill: '#FEF08A',
    waveStroke: '#FACC15',
  },
  green: {
    iconBg: 'bg-gradient-to-br from-[#22C55E] to-[#16A34A]',
    trendText: 'text-[#15803D]',
    waveFill: '#BBF7D0',
    waveStroke: '#4ADE80',
  },
  red: {
    iconBg: 'bg-gradient-to-br from-[#F87171] to-[#EF4444]',
    trendText: 'text-[#64748B]',
    waveFill: '#FECACA',
    waveStroke: '#F87171',
  },
}

export default function ApplicationStatCard({
  label,
  value,
  trendText,
  trendDirection = 'up',
  variant = 'blue',
  icon: Icon,
}) {
  const styles = variantStyles[variant] || variantStyles.blue

  return (
    <article className="relative overflow-hidden rounded-2xl border border-[#E4EDF8] bg-white px-5 py-4 shadow-[0_4px_18px_rgba(8,43,89,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C5DCFA] hover:shadow-[0_10px_24px_rgba(18,107,197,0.09)]">
      {/* Subtle decorative area wave in bottom-right corner matching reference */}
      <svg
        aria-hidden="true"
        viewBox="0 0 130 60"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 right-0 h-[56px] w-[112px] opacity-60"
        fill="none"
      >
        <path
          d="M8 58C20 42 36 44 50 32C64 20 78 28 94 14C106 4 118 4 130 12V60H8V58Z"
          fill={styles.waveFill}
          fillOpacity="0.55"
        />
        <path
          d="M8 58C20 42 36 44 50 32C64 20 78 28 94 14C106 4 118 4 130 12"
          stroke={styles.waveStroke}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative z-10 flex items-center gap-4">
        {/* Solid Circular Icon Badge */}
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white shadow-sm ${styles.iconBg}`}
        >
          <Icon className="h-6 w-6" strokeWidth={2.2} />
        </div>

        {/* Stat Metrics */}
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-[#3C5578]">
            {label}
          </p>
          <p className="mt-0.5 font-display text-[1.75rem] font-extrabold leading-none text-[#082B59]">
            {value}
          </p>
          <p
            className={`mt-1.5 inline-flex items-center gap-1 text-[11.5px] font-semibold ${styles.trendText}`}
          >
            {trendDirection === 'up' ? (
              <ArrowUp className="h-3 w-3 shrink-0" strokeWidth={2.6} />
            ) : (
              <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={2.4} />
            )}
            <span>{trendText}</span>
          </p>
        </div>
      </div>
    </article>
  )
}
