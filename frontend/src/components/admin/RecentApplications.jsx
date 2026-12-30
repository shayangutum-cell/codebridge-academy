import { Link } from 'react-router-dom'
import { ArrowRight, Users } from 'lucide-react'
import { recentApplications } from '../../data/adminMockData'

const statusStyles = {
  Pending: 'bg-[#FFF3C4] text-[#92610A] border border-[#FBE390]',
  'Under Review': 'bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE]',
  Approved: 'bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]',
  Rejected: 'bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA]',
}

export default function RecentApplications({ liveApplications = null }) {
  const rows = Array.isArray(liveApplications) ? liveApplications : recentApplications
  return (
    <section className="h-full overflow-hidden rounded-2xl border border-[#E4EDF8] bg-white p-5 shadow-[0_2px_10px_rgba(8,43,89,0.04)]">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF3FF] text-[#126BC5]">
            <Users className="h-4.5 w-4.5" />
          </span>
          <h2 className="font-display text-[16px] font-bold text-[#082B59]">
            Recent Applications
          </h2>
        </div>

        <Link
          to="/admin/applications"
          className="inline-flex items-center gap-1 text-xs font-bold text-[#126BC5] transition-colors hover:text-[#082B59]"
        >
          <span>View All</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Responsive Table Wrapper */}
      <div className="-mx-5 overflow-x-auto px-5">
        <table className="w-full min-w-[580px] border-collapse text-left">
          <thead>
            <tr className="border-y border-[#E9F1FA] bg-[#F8FBFF]">
              <th className="py-2.5 pl-3 pr-4 text-xs font-bold uppercase tracking-wider text-[#465D7A]">
                Student
              </th>
              <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#465D7A]">
                Course
              </th>
              <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#465D7A]">
                Status
              </th>
              <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#465D7A]">
                Application Date
              </th>
              <th className="py-2.5 pl-4 pr-3 text-right text-xs font-bold uppercase tracking-wider text-[#465D7A]">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#EEF4FB] text-sm">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-8 text-center text-xs text-[#5A708D]"
                >
                  No admission applications submitted yet.
                </td>
              </tr>
            ) : (
              rows.map((app) => {
              const badgeClass =
                statusStyles[app.status] || statusStyles.Pending
              const isPrimaryAction = app.actionLabel === 'Review'

              return (
                <tr
                  key={app.id}
                  className="transition-colors hover:bg-[#F9FBFF]"
                >
                  <td className="whitespace-nowrap py-3.5 pl-3 pr-4 font-semibold text-[#082B59]">
                    {app.student}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#2C4566]">
                    {app.course}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span
                      className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#3B5270]">
                    {app.date}
                  </td>
                  <td className="whitespace-nowrap py-3.5 pl-4 pr-3 text-right">
                    <Link
                      to={app.to}
                      className={`inline-flex min-w-[78px] items-center justify-center rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                        isPrimaryAction
                          ? 'bg-[#126BC5] text-white shadow-xs hover:bg-[#0E56A3]'
                          : 'border border-[#126BC5]/45 bg-white text-[#126BC5] hover:border-[#126BC5] hover:bg-[#F4F8FF]'
                      }`}
                    >
                      {app.actionLabel}
                    </Link>
                  </td>
                </tr>
              )
            })
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
