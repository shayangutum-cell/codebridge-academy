import { useEffect, useState } from 'react'
import { FileText, Loader2, Plus } from 'lucide-react'
import StudentLayout from '../../layouts/StudentLayout'
import { useAuth } from '../../context/AuthContext'
import { useAdmissionModal } from '../../hooks/useAdmissionModal'
import { extractApiError } from '../../services/api'
import { fetchStudentApplications } from '../../services/admissionService'

const statusBadgeMap = {
  Pending: 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]',
  'Under Review': 'border-[#BFDBFE] bg-[#DBEAFE] text-[#1D4ED8]',
  Approved: 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]',
  Rejected: 'border-[#FECACA] bg-[#FEE2E2] text-[#B91C1C]',
}

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function StudentApplications() {
  const { studentUser } = useAuth()
  const { openModal } = useAdmissionModal()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchStudentApplications()
      .then((data) => {
        if (!cancelled) setApplications(Array.isArray(data) ? data : [])
      })
      .catch((err) => {
        if (!cancelled) {
          setError(extractApiError(err, 'Unable to load your applications.').message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const studentViewModel = {
    name: studentUser?.full_name || 'Student',
    initials: studentUser?.initials || 'ST',
    programTrack: studentUser?.email || 'Student Portal',
  }

  return (
    <StudentLayout student={studentViewModel}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4EDF8] bg-white px-5 py-4 shadow-[0_4px_18px_rgba(8,43,89,0.04)]">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3FF] text-[#126BC5]">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-xl font-extrabold text-[#082B59]">
                My Applications
              </h1>
              <p className="text-xs text-[#4A6280]">
                Track all admission applications linked to your verified account.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FFD21F] px-4 py-2 text-xs font-extrabold text-[#082B59] shadow-xs transition-colors hover:bg-[#F2C40F]"
          >
            <Plus className="h-4 w-4" />
            <span>New Application</span>
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#B91C1C]"
          >
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-[#E4EDF8] bg-white shadow-[0_4px_18px_rgba(8,43,89,0.04)]">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-sm font-semibold text-[#4A6280]">
              <Loader2 className="h-4 w-4 animate-spin text-[#126BC5]" />
              <span>Loading your applications...</span>
            </div>
          ) : applications.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="font-display text-base font-bold text-[#082B59]">
                No Applications Yet
              </p>
              <p className="mt-1 text-xs text-[#4A6280]">
                Submit an admission application to enroll in a CodeBridge Academy course.
              </p>
              <button
                type="button"
                onClick={() => openModal()}
                className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#126BC5] px-5 py-2 text-xs font-bold text-white hover:bg-[#0E56A3]"
              >
                Enroll Now
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E8F0FB] bg-[#F4F8FF] text-xs font-bold uppercase tracking-wider text-[#465D7A]">
                    <th className="px-5 py-3.5">Reference</th>
                    <th className="px-5 py-3.5">Course</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Applied On</th>
                    <th className="px-5 py-3.5">Review Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4FB] text-sm">
                  {applications.map((app) => {
                    const label = app.status_display || app.status
                    const badge =
                      statusBadgeMap[label] || statusBadgeMap['Under Review']
                    return (
                      <tr key={app.id} className="hover:bg-[#F9FBFF]">
                        <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-bold text-[#126BC5]">
                          {app.reference_number}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-[#082B59]">
                          {app.course_title}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <span
                            className={`inline-flex rounded-full border px-3 py-0.5 text-xs font-semibold ${badge}`}
                          >
                            {label}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-xs text-[#4A6280]">
                          {formatDate(app.created_at)}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[#4A6280]">
                          {app.rejection_reason
                            ? app.rejection_reason
                            : app.reviewed_at
                              ? `Reviewed on ${formatDate(app.reviewed_at)}`
                              : 'Pending admissions review'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </StudentLayout>
  )
}
