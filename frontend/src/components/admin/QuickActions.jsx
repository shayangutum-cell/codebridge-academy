import { Link } from 'react-router-dom'
import { BarChart3, BookOpen, ListChecks, Plus, Zap } from 'lucide-react'
import { quickActions } from '../../data/adminMockData'

const actionIcons = {
  plus: Plus,
  list: ListChecks,
  book: BookOpen,
  chart: BarChart3,
}

export default function QuickActions() {
  return (
    <section className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#E4EDF8] bg-white p-5 pb-14 shadow-[0_2px_10px_rgba(8,43,89,0.04)]">
      {/* Header */}
      <div className="mb-4 flex items-center gap-2.5">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF3FF] text-[#126BC5]">
          <Zap className="h-4.5 w-4.5" />
        </span>
        <h2 className="font-display text-[16px] font-bold text-[#082B59]">
          Quick Actions
        </h2>
      </div>

      {/* Action Buttons Stack */}
      <div className="relative z-10 flex flex-col gap-2.5">
        {quickActions.map((action) => {
          const Icon = actionIcons[action.icon] || Plus

          if (action.primary) {
            return (
              <Link
                key={action.id}
                to={action.to}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1A73E8] to-[#126BC5] px-4 py-2.5 text-sm font-bold text-white shadow-[0_6px_16px_rgba(18,107,197,0.28)] transition-all hover:from-[#1666D1] hover:to-[#0E56A3]"
              >
                <Icon className="h-4 w-4" strokeWidth={2.5} />
                <span>{action.label}</span>
              </Link>
            )
          }

          return (
            <Link
              key={action.id}
              to={action.to}
              className="group inline-flex w-full items-center gap-3 rounded-xl border border-[#E2ECF8] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#082B59] shadow-[0_1px_2px_rgba(8,43,89,0.03)] transition-all hover:border-[#126BC5]/50 hover:bg-[#F7FAFF] hover:text-[#126BC5]"
            >
              <Icon className="h-4 w-4 shrink-0 text-[#126BC5]" />
              <span className="truncate">{action.label}</span>
            </Link>
          )
        })}
      </div>

      {/* Subtle Bottom-Right Decorative Illustration matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-16 overflow-hidden"
      >
        <svg
          viewBox="0 0 260 68"
          fill="none"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0 68C25 50 56 46 86 54C116 62 146 38 182 44C212 49 236 32 260 38V68H0Z"
            fill="#E8F2FF"
          />
          <path
            d="M40 68C74 52 114 54 148 60C186 66 218 44 260 48V68H40Z"
            fill="#D6E8FF"
            opacity="0.7"
          />
          {/* Minimalist stylized launch rocket */}
          <g transform="translate(204, 12) rotate(24)">
            <path
              d="M14 0C20 7 22 17 20 28H8C6 17 8 7 14 0Z"
              fill="#126BC5"
            />
            <circle cx="14" cy="14" r="3.6" fill="#FFFFFF" />
            <path d="M8 21L2 29L8 28Z" fill="#082B59" />
            <path d="M20 21L26 29L20 28Z" fill="#082B59" />
            <path d="M11 29L14 37L17 29Z" fill="#FFD21F" />
          </g>
        </svg>
      </div>
    </section>
  )
}
