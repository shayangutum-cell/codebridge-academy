import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  Mail,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import { CodeBridgeLogo } from '../../components/BrandMark'
import FormField from '../../components/auth/FormField'
import PasswordInput from '../../components/auth/PasswordInput'
import { useAuth } from '../../context/AuthContext'
import { extractApiError } from '../../services/api'
import { isValidEmail, loginAdmin } from '../../services/authService'

export default function AdminLogin() {
  const navigate = useNavigate()
  const { adminUser, studentUser, authChecked, setAdminUser, setStudentUser } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F8FF] text-sm font-semibold text-[#082B59]">
        Checking administrator session...
      </div>
    )
  }

  // Already authenticated as Admin -> redirect directly to /admin/dashboard
  if (adminUser && adminUser.role === 'ADMIN') {
    return <Navigate to="/admin/dashboard" replace />
  }

  // Authenticated as Student -> deny access to Admin Login / Dashboard
  if (studentUser && !adminUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F8FF] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#FECACA] bg-white p-8 text-center shadow-[0_16px_40px_rgba(8,43,89,0.1)]">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF2F2] text-[#DC2626]">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#082B59]">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4A6280]">
            You are currently signed in with a student account. Student accounts
            are not authorized to access the Admin Portal.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              to="/student/dashboard"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#126BC5] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0E56A3]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Student Dashboard</span>
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-full border border-[#CBD8EA] bg-white px-5 py-2.5 text-xs font-bold text-[#082B59] hover:border-[#126BC5] hover:text-[#126BC5]"
            >
              Public Site
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    if (!email.trim() || !isValidEmail(email)) {
      setError('Please enter a valid administrator email address.')
      return
    }
    if (!password) {
      setError('Please enter your administrator password.')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const data = await loginAdmin({ email, password })
      setStudentUser(null)
      setAdminUser(data.user)
      navigate('/admin/dashboard', { replace: true })
    } catch (err) {
      const parsed = extractApiError(err, 'Invalid administrator credentials.')
      setError(parsed.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#061D42] via-[#082B59] to-[#0E468D] px-4 py-10">
      <div className="w-full max-w-[440px] overflow-hidden rounded-[24px] border border-white/15 bg-white shadow-[0_24px_60px_rgba(3,14,34,0.45)]">
        {/* Top Navy Accent Banner */}
        <div className="relative bg-gradient-to-r from-[#082B59] to-[#126BC5] px-7 py-6 text-white">
          <CodeBridgeLogo variant="dark" compact />
          <div className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FFD21F]">
            <ShieldCheck className="h-4 w-4" />
            <span>Administrator Portal</span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-white">
            Admin Sign In
          </h1>
          <p className="mt-1 text-xs text-[#DCEBFF]/85">
            Authorized CodeBridge Academy administrators only.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-7 py-7">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]"
            >
              {error}
            </div>
          )}

          <FormField id="admin-email" label="Administrator Email" required>
            <div className="relative">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#126BC5]"
              />
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (error) setError('')
                }}
                placeholder="admin@example.com"
                className="w-full rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] py-2.5 pl-10 pr-3.5 text-sm text-[#082B59] placeholder-[#7B92B0] focus:border-[#126BC5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#126BC5]/15"
              />
            </div>
          </FormField>

          <FormField id="admin-password" label="Password" required>
            <PasswordInput
              id="admin-password"
              name="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (error) setError('')
              }}
              placeholder="Enter administrator password"
              autoComplete="current-password"
              hasLeadingIcon
            />
          </FormField>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#082B59] to-[#126BC5] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(8,43,89,0.28)] transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>Sign In to Admin Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <div className="border-t border-[#EDF3FC] pt-4 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A6280] transition-colors hover:text-[#126BC5]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to CodeBridge Academy Website</span>
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
