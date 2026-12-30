import { Link, Navigate } from 'react-router-dom'
import { ArrowLeft, ShieldAlert } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function AdminProtectedRoute({ children }) {
  const { adminUser, studentUser, authChecked } = useAuth()

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F8FF] text-sm font-semibold text-[#082B59]">
        Verifying administrator authorization...
      </div>
    )
  }

  // Explicitly block authenticated STUDENT accounts from accessing admin routes
  if (!adminUser && studentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F8FF] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#FECACA] bg-white p-8 text-center shadow-[0_14px_38px_rgba(8,43,89,0.1)]">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF2F2] text-[#DC2626]">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#082B59]">
            Unauthorized Access
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4A6280]">
            Administrator privileges are required for this area. Student
            accounts cannot access the CodeBridge Academy Admin Dashboard.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              to="/student/dashboard"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#126BC5] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0E56A3]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Go to Student Dashboard</span>
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-full border border-[#CBD8EA] bg-white px-5 py-2.5 text-xs font-bold text-[#082B59] transition-colors hover:border-[#126BC5] hover:text-[#126BC5]"
            >
              Public Homepage
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!adminUser || adminUser.role !== 'ADMIN') {
    return <Navigate to="/admin/login" replace />
  }

  return children
}
