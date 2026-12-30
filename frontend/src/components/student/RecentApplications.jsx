import { Link } from 'react-router-dom'
import { ArrowRight, FileText } from 'lucide-react'
import { mockStudent, studentApplications } from '../../data/studentMockData'

const statusBadgeMap = {
  Pending: 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]',
  'Under Review': 'border-[#BFDBFE] bg-[#DBEAFE] text-[#1D4ED8]',
  Approved: 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]',
  Rejected: 'border-[#FECACA] bg-[#FEE2E2] text-[#B91C1C]',
}

export default function RecentApplications({
  student = mockStudent,
  applications = studentApplications,
}) {
  // Ensure students only ever see their own applications
  const ownApplications = applications.filter(
    (app) => app.studentId === student.id,
  )

  return (
    <section className="flex h-full flex-col rounded-2xl border border-[#E4EDF8] bg-white p-5 shadow-[0_4px_18px_rgba(8,43,89,0.04)]">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF3FF] text-[#126BC5]">
            <FileText className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <h2 className="font-display text-[17px] font-bold text-[#082B59]">
            My Recent Applications
          </h2>
        </div>

        <Link
          to="/student/applications"
          className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#126BC5] transition-colors hover:text-[#082B59]"
        >
          <span>View All</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Responsive Table */}
      <div className="flex-1 overflow-x-auto rounded-xl border border-[#EAF1FB]">
        <table className="w-full min-w-[520px] border-collapse text-left">
          <thead>
            <tr className="bg-[#F4F8FF] text-[12.5px] font-bold text-[#3C5578]">
              <th scope="col" className="px-4 py-3">
                Course
              </th>
              <th scope="col" className="px-4 py-3">
                Status
              </th>
              <th scope="col" className="px-4 py-3">
                Applied On
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#EEF4FB] text-[13.5px]">
            {ownApplications.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-8 text-center text-xs text-[#5A708D]"
                >
                  You have not submitted any admission applications yet.
                </td>
              </tr>
            ) : (
              ownApplications.map((app) => {
                const badgeClass =
                  statusBadgeMap[app.status] || statusBadgeMap['Under Review']

                return (
                  <tr
                    key={app.id}
                    className="transition-colors hover:bg-[#F9FBFF]"
                  >
                    <td className="px-4 py-3.5 font-semibold text-[#082B59]">
                      {app.course}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold ${badgeClass}`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-[#3C5578]">
                      {app.appliedOn}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <Link
                        to={`/student/applications?application=${encodeURIComponent(app.id)}`}
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-lg bg-[#126BC5] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#0E56A3] active:scale-[0.98]"
                      >
                        View Details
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
