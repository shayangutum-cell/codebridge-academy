import { useState } from 'react'
import { BarChart3, ChevronDown } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { applicationTrendsByRange } from '../../data/adminMockData'

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload

  return (
    <div className="rounded-xl border border-[#DCE8FA] bg-white px-3.5 py-2.5 shadow-[0_8px_22px_rgba(8,43,89,0.12)]">
      <p className="text-xs font-semibold text-[#5A708D]">{point.fullMonth}</p>
      <p className="mt-0.5 font-display text-sm font-extrabold text-[#082B59]">
        {point.applications}{' '}
        <span className="font-sans text-xs font-medium text-[#126BC5]">
          Applications
        </span>
      </p>
    </div>
  )
}

export default function ApplicationsChart({ liveData = null }) {
  const [rangeKey, setRangeKey] = useState('6m')
  const activeRange = applicationTrendsByRange[rangeKey]
  const chartData =
    Array.isArray(liveData) && liveData.length > 0 ? liveData : activeRange.data
  const maxApplications = Math.max(
    10,
    ...chartData.map((d) => Number(d.applications) || 0),
  )

  return (
    <section className="flex h-full flex-col rounded-2xl border border-[#E4EDF8] bg-white p-5 shadow-[0_2px_10px_rgba(8,43,89,0.04)]">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF3FF] text-[#126BC5]">
            <BarChart3 className="h-4.5 w-4.5" />
          </span>
          <h2 className="font-display text-[16px] font-bold text-[#082B59]">
            Applications Overview
          </h2>
        </div>

        {/* Range Selector Pill */}
        <div className="relative">
          <select
            aria-label="Select application trend range"
            value={rangeKey}
            onChange={(e) => setRangeKey(e.target.value)}
            className="cursor-pointer appearance-none rounded-lg border border-[#DCE7F5] bg-[#F8FBFF] py-1.5 pl-3 pr-8 text-xs font-semibold text-[#102A50] transition-colors hover:border-[#126BC5]/60 focus:border-[#126BC5] focus:outline-none"
          >
            {Object.entries(applicationTrendsByRange).map(([key, item]) => (
              <option key={key} value={key}>
                {item.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4C6280]" />
        </div>
      </div>

      {/* Responsive Recharts Area/Line Chart */}
      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 12, right: 16, left: -16, bottom: 2 }}
          >
            <defs>
              <linearGradient id="applicationsAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#126BC5" stopOpacity={0.26} />
                <stop offset="100%" stopColor="#126BC5" stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#EAF0F8"
              strokeDasharray="0"
              vertical={true}
              horizontal={true}
            />

            <XAxis
              dataKey="month"
              axisLine={{ stroke: '#E2ECF7' }}
              tickLine={false}
              tick={{ fill: '#3B5270', fontSize: 12, fontWeight: 500 }}
              dy={8}
            />

            <YAxis
              domain={[0, Math.ceil(maxApplications / 5) * 5]}
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#546B88', fontSize: 12, fontWeight: 500 }}
            />

            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: '#126BC5', strokeWidth: 1, strokeDasharray: '3 3' }}
            />

            <Area
              type="linear"
              dataKey="applications"
              stroke="#126BC5"
              strokeWidth={2.6}
              fill="url(#applicationsAreaFill)"
              dot={{
                r: 4.5,
                fill: '#126BC5',
                stroke: '#FFFFFF',
                strokeWidth: 2,
              }}
              activeDot={{
                r: 6,
                fill: '#126BC5',
                stroke: '#FFFFFF',
                strokeWidth: 2.5,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
