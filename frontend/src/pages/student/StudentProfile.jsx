import { useEffect, useState } from 'react'
import {
  AtSign,
  Building2,
  FileText,
  GraduationCap,
  Landmark,
  Loader2,
  Mail,
  Phone,
  User,
} from 'lucide-react'
import StudentLayout from '../../layouts/StudentLayout'
import { useAuth } from '../../context/AuthContext'
import { fetchStudentApplications } from '../../services/admissionService'

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function StudentProfile() {
  const { studentUser } = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetchStudentApplications()
      .then((data) => {
        if (!cancelled) setApplications(Array.isArray(data) ? data : [])
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const profile = studentUser?.student_profile || {}
  const primaryApp =
    applications.find((a) => a.status === 'APPROVED') || applications[0] || null

  const studentViewModel = {
    name: studentUser?.full_name || 'Student',
    initials: studentUser?.initials || 'ST',
    programTrack: primaryApp?.course_title || studentUser?.email || 'Student',
  }

  return (
    <StudentLayout student={studentViewModel}>
      <div className="space-y-5">
        {/* Profile Header Card */}
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-[#E4EDF8] bg-white p-6 shadow-[0_4px_18px_rgba(8,43,89,0.04)] sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1A73E8] to-[#082B59] font-display text-xl font-extrabold text-white shadow-sm">
            {studentViewModel.initials}
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#082B59]">
              {studentUser?.full_name}
            </h1>
            <p className="mt-0.5 text-sm font-medium text-[#4A6280]">
              {studentUser?.username ? `@${studentUser.username} • ` : ''}
              {studentUser?.email}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Account & Academic Info */}
          <section className="rounded-2xl border border-[#E4EDF8] bg-white p-5 shadow-[0_4px_18px_rgba(8,43,89,0.04)]">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF3FF] text-[#126BC5]">
                <User className="h-4 w-4" />
              </span>
              <h2 className="font-display text-base font-bold text-[#082B59]">
                Student Information
              </h2>
            </div>

            <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-[#F8FBFF] p-3">
                <dt className="flex items-center gap-1.5 font-semibold text-[#5A708D]">
                  <AtSign className="h-3.5 w-3.5 text-[#126BC5]" /> Username
                </dt>
                <dd className="mt-1 font-mono font-bold text-[#082B59]">
                  {studentUser?.username || '—'}
                </dd>
              </div>
              <div className="rounded-xl bg-[#F8FBFF] p-3">
                <dt className="flex items-center gap-1.5 font-semibold text-[#5A708D]">
                  <Mail className="h-3.5 w-3.5 text-[#126BC5]" /> Email
                </dt>
                <dd className="mt-1 truncate font-bold text-[#082B59]">
                  {studentUser?.email || '—'}
                </dd>
              </div>
              <div className="rounded-xl bg-[#F8FBFF] p-3">
                <dt className="flex items-center gap-1.5 font-semibold text-[#5A708D]">
                  <Phone className="h-3.5 w-3.5 text-[#126BC5]" /> Phone
                </dt>
                <dd className="mt-1 font-bold text-[#082B59]">
                  {studentUser?.phone || primaryApp?.phone || '—'}
                </dd>
              </div>
              <div className="rounded-xl bg-[#F8FBFF] p-3">
                <dt className="flex items-center gap-1.5 font-semibold text-[#5A708D]">
                  <Building2 className="h-3.5 w-3.5 text-[#126BC5]" /> City
                </dt>
                <dd className="mt-1 font-bold text-[#082B59]">
                  {profile.city || primaryApp?.city || '—'}
                </dd>
              </div>
              <div className="rounded-xl bg-[#F8FBFF] p-3">
                <dt className="flex items-center gap-1.5 font-semibold text-[#5A708D]">
                  <GraduationCap className="h-3.5 w-3.5 text-[#126BC5]" /> Education Level
                </dt>
                <dd className="mt-1 font-bold text-[#082B59]">
                  {profile.education_level || primaryApp?.education_level || '—'}
                </dd>
              </div>
              <div className="rounded-xl bg-[#F8FBFF] p-3">
                <dt className="flex items-center gap-1.5 font-semibold text-[#5A708D]">
                  <Landmark className="h-3.5 w-3.5 text-[#126BC5]" /> Institution
                </dt>
                <dd className="mt-1 font-bold text-[#082B59]">
                  {profile.institution_name || primaryApp?.institution_name || '—'}
                </dd>
              </div>
            </dl>
          </section>

          {/* Linked Admission Application Summary */}
          <section className="rounded-2xl border border-[#E4EDF8] bg-white p-5 shadow-[0_4px_18px_rgba(8,43,89,0.04)]">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF3FF] text-[#126BC5]">
                <FileText className="h-4 w-4" />
              </span>
              <h2 className="font-display text-base font-bold text-[#082B59]">
                Admission Record
              </h2>
            </div>

            {loading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-xs font-semibold text-[#4A6280]">
                <Loader2 className="h-4 w-4 animate-spin text-[#126BC5]" />
                <span>Loading admission details...</span>
              </div>
            ) : !primaryApp ? (
              <p className="py-8 text-center text-xs text-[#4A6280]">
                No linked admission record found.
              </p>
            ) : (
              <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                <div className="rounded-xl bg-[#F8FBFF] p-3">
                  <dt className="font-semibold text-[#5A708D]">Application ID</dt>
                  <dd className="mt-1 font-mono font-bold text-[#126BC5]">
                    {primaryApp.reference_number}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#F8FBFF] p-3">
                  <dt className="font-semibold text-[#5A708D]">Status</dt>
                  <dd className="mt-1 font-bold text-[#15803D]">
                    {primaryApp.status_display || primaryApp.status}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#F8FBFF] p-3 sm:col-span-2">
                  <dt className="font-semibold text-[#5A708D]">Enrolled Course</dt>
                  <dd className="mt-1 font-bold text-[#082B59]">
                    {primaryApp.course_title}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#F8FBFF] p-3">
                  <dt className="font-semibold text-[#5A708D]">Submitted On</dt>
                  <dd className="mt-1 font-bold text-[#082B59]">
                    {formatDate(primaryApp.created_at)}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#F8FBFF] p-3">
                  <dt className="font-semibold text-[#5A708D]">Approved On</dt>
                  <dd className="mt-1 font-bold text-[#082B59]">
                    {formatDate(primaryApp.approved_at || primaryApp.reviewed_at)}
                  </dd>
                </div>
              </dl>
            )}
          </section>
        </div>
      </div>
    </StudentLayout>
  )
}
