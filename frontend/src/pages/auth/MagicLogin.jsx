import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Mail } from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import { useAuth } from '../../context/AuthContext'
import { useAdmissionModal } from '../../hooks/useAdmissionModal'
import { extractApiError } from '../../services/api'
import { verifyMagicLoginToken } from '../../services/authService'

// Deduplicate single-use token verification across React StrictMode double mounts
const pendingTokenVerifications = new Map()

function redeemTokenOnce(token) {
  if (!pendingTokenVerifications.has(token)) {
    const promise = verifyMagicLoginToken(token).finally(() => {
      setTimeout(() => pendingTokenVerifications.delete(token), 5000)
    })
    pendingTokenVerifications.set(token, promise)
  }
  return pendingTokenVerifications.get(token)
}

export default function MagicLogin() {
  const { token = '' } = useParams()
  const navigate = useNavigate()
  const { setStudentUser, setAdminUser } = useAuth()
  const { openModal } = useAdmissionModal()

  const trimmedToken = token.trim()
  const [status, setStatus] = useState(trimmedToken ? 'verifying' : 'error')
  const [errorMessage, setErrorMessage] = useState(
    trimmedToken
      ? ''
      : 'Missing login token. Please request a fresh login link.',
  )

  useEffect(() => {
    if (!trimmedToken) return

    let cancelled = false
    redeemTokenOnce(trimmedToken)
      .then((data) => {
        if (cancelled) return
        setAdminUser(null)
        setStudentUser(data.user)
        setStatus('success')
        navigate('/student/dashboard', { replace: true })
      })
      .catch((err) => {
        if (cancelled) return
        const parsed = extractApiError(
          err,
          'This login link is invalid, has expired, or has already been used.',
        )
        setErrorMessage(parsed.message)
        setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [trimmedToken, navigate, setAdminUser, setStudentUser])

  return (
    <AuthLayout variant="login">
      <div className="mx-auto w-full max-w-[420px] py-6 text-center">
        {status === 'verifying' && (
          <div className="space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#126BC5]">
              <Loader2 className="h-7 w-7 animate-spin" />
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[#082B59]">
              Verifying Your Login Link
            </h1>
            <p className="text-sm text-[#4A6280]">
              Please wait while we verify your email and open your Student Portal...
            </p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DCFCE7] text-[#16A34A]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[#082B59]">
              Welcome to CodeBridge Academy!
            </h1>
            <p className="text-sm text-[#4A6280]">
              Redirecting you to your Student Dashboard...
            </p>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
              <AlertCircle className="h-8 w-8" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[#082B59]">
                Login Link Expired or Invalid
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#4A6280]">
                {errorMessage}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              <Link
                to="/login"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1A73E8] to-[#126BC5] px-5 py-3 text-sm font-bold text-white shadow-sm hover:from-[#207EF4] hover:to-[#126BC5]"
              >
                <Mail className="h-4 w-4" />
                <span>Request a New Login Link</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <button
                type="button"
                onClick={() => openModal()}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#FFD21F] px-5 py-2.5 text-xs font-extrabold text-[#082B59] hover:bg-[#F2C40F]"
              >
                <span>Need to Enroll? Enroll Now</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </AuthLayout>
  )
}
