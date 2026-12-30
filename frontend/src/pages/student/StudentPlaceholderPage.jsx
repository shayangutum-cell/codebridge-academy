import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import StudentLayout from '../../layouts/StudentLayout'
import { useAuth } from '../../context/AuthContext'

export default function StudentPlaceholderPage({ title, description }) {
  const [searchParams] = useSearchParams()
  const selectedAppId = searchParams.get('application')
  const { studentUser } = useAuth()

  const studentViewModel = {
    name: studentUser?.full_name || 'Student',
    initials: studentUser?.initials || 'ST',
    programTrack: studentUser?.email || 'Student Portal',
  }

  return (
    <StudentLayout student={studentViewModel}>
      <div className="flex min-h-[65vh] items-center justify-center py-8">
        <div className="w-full max-w-lg rounded-2xl border border-[#DCE8FA] bg-white p-8 text-center shadow-[0_8px_28px_rgba(8,43,89,0.06)]">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#126BC5]">
            <Compass className="h-6 w-6" />
          </div>
          <span className="inline-flex rounded-full bg-[#FFF7D6] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#082B59]">
            Student Portal Module
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-[#082B59]">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4A6280]">
            {description}
          </p>

          {selectedAppId && (
            <p className="mt-3 inline-flex rounded-lg border border-[#DCE8FA] bg-[#F4F8FF] px-3 py-1.5 text-xs font-semibold text-[#126BC5]">
              Selected Application Reference: {selectedAppId}
            </p>
          )}

          <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Link
              to="/student/dashboard"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#126BC5] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#0E56A3]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Dashboard</span>
            </Link>
            <Link
              to="/courses"
              className="inline-flex items-center justify-center rounded-full border border-[#CBD8EA] bg-white px-5 py-2.5 text-xs font-bold text-[#082B59] transition-colors hover:border-[#126BC5] hover:bg-[#F4F8FF] hover:text-[#126BC5]"
            >
              Browse Courses
            </Link>
          </div>
        </div>
      </div>
    </StudentLayout>
  )
}
