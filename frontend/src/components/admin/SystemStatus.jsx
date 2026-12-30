import { CheckCircle2, Database, Globe, Server } from 'lucide-react'
import { systemStatusItems } from '../../data/adminMockData'

const statusIcons = {
  website: Globe,
  database: Database,
  server: Server,
}

export default function SystemStatus() {
  return (
    <section className="flex h-full flex-col justify-between rounded-2xl border border-[#E4EDF8] bg-white p-5 shadow-[0_2px_10px_rgba(8,43,89,0.04)]">
      <div>
        {/* Header */}
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-full bg-[#22C55E]"
          />
          <h2 className="font-display text-[15.5px] font-bold text-[#082B59]">
            System Status
          </h2>
        </div>

        <span
          title="Sample status indicators for UI demonstration only"
          className="rounded-md bg-[#F1F6FC] px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-[#5A708D]"
        >
          Demo
        </span>
      </div>

        {/* Status Rows */}
        <ul className="space-y-2.5">
          {systemStatusItems.map((item) => {
            const Icon = statusIcons[item.icon] || Server
            return (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="inline-flex items-center gap-2 font-medium text-[#2C4566]">
                  <Icon className="h-4 w-4 text-[#126BC5]" />
                  <span>{item.label}</span>
                </span>
                <span className="rounded-md bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#15803D]">
                  {item.status}
                </span>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Demo Indicator Summary Bar */}
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#D1F4DE] bg-[#F0FDF4] px-3 py-2 text-xs font-medium text-[#15803D]">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A34A]" />
        <span>Demo indicators active (mock data)</span>
      </div>
    </section>
  )
}
