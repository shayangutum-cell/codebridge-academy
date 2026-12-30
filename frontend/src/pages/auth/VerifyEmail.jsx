import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  MailCheck,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import { extractApiError } from '../../services/api'
import {
  isValidEmail,
  resendVerificationEmail,
  verifyEmailToken,
} from '../../services/authService'

export default function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const urlToken = searchParams.get('token') || ''

  const [tokenInput, setTokenInput] = useState(urlToken)
  const [statusState, setStatusState] = useState(urlToken ? 'verifying' : 'idle')
  const [resultMessage, setResultMessage] = useState('')
  const [linkedCount, setLinkedCount] = useState(0)
  const [errorMessage, setErrorMessage] = useState('')

  const [resendEmail, setResendEmail] = useState('')
  const [resendStatus, setResendStatus] = useState('')
  const [isResending, setIsResending] = useState(false)

  const runVerification = async (rawToken) => {
    const cleaned = rawToken.trim()
    if (!cleaned) {
      setErrorMessage('Please enter the verification token from the Django terminal.')
      return
    }
    setStatusState('verifying')
    setErrorMessage('')

    try {
      const data = await verifyEmailToken(cleaned)
      setStatusState('success')
      setResultMessage(data.message)
      setLinkedCount(data.linked_applications_count || 0)
    } catch (err) {
      const parsed = extractApiError(err, 'Verification token is invalid or expired.')
      setStatusState('error')
      setErrorMessage(parsed.message)
    }
  }

  useEffect(() => {
    if (!urlToken) return
    let cancelled = false
    verifyEmailToken(urlToken.trim())
      .then((data) => {
        if (!cancelled) {
          setStatusState('success')
          setResultMessage(data.message)
          setLinkedCount(data.linked_applications_count || 0)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          const parsed = extractApiError(err, 'Verification token is invalid or expired.')
          setStatusState('error')
          setErrorMessage(parsed.message)
        }
      })
    return () => {
      cancelled = true
    }
  }, [urlToken])

  const handleResend = async (e) => {
    e.preventDefault()
    if (!isValidEmail(resendEmail)) {
      setResendStatus('Please enter a valid email address.')
      return
    }
    setIsResending(true)
    setResendStatus('')
    try {
      const data = await resendVerificationEmail(resendEmail)
      setResendStatus(data.message)
    } catch (err) {
      const parsed = extractApiError(err, 'Could not resend verification link.')
      setResendStatus(parsed.message)
    } finally {
      setIsResending(false)
    }
  }

  return (
    <AuthLayout
      variant="register"
      mobileTitle="Verify Your Email"
      mobileSubtitle="Confirm email ownership to activate your student account."
    >
      <div className="mx-auto w-full max-w-[440px] text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#126BC5]">
          {statusState === 'verifying' && <Loader2 className="h-7 w-7 animate-spin" />}
          {statusState === 'success' && <CheckCircle2 className="h-7 w-7 text-[#16A34A]" />}
          {statusState === 'error' && <XCircle className="h-7 w-7 text-[#DC2626]" />}
          {statusState === 'idle' && <MailCheck className="h-7 w-7" />}
        </div>

        <h1 className="font-display text-2xl font-extrabold text-[#082B59] sm:text-3xl">
          Email Verification
        </h1>

        {statusState === 'verifying' && (
          <p className="mt-3 text-sm text-[#4A6280]">
            Verifying your email ownership token...
          </p>
        )}

        {statusState === 'success' && (
          <div className="mt-4 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-5">
            <p className="text-sm font-semibold text-[#15803D]">{resultMessage}</p>
            {linkedCount > 0 && (
              <p className="mt-2 text-xs font-medium text-[#166534]">
                {linkedCount} previously submitted admission application
                {linkedCount === 1 ? '' : 's'} matched your verified email and{' '}
                {linkedCount === 1 ? 'was' : 'were'} linked to your student account.
              </p>
            )}
            <Link
              to="/login"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1A73E8] to-[#126BC5] px-5 py-3 text-sm font-bold text-white shadow-sm hover:from-[#207EF4] hover:to-[#126BC5]"
            >
              <span>Proceed to Student Login</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {statusState !== 'success' && statusState !== 'verifying' && (
          <div className="mt-4 space-y-5 text-left">
            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]"
              >
                {errorMessage}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault()
                runVerification(tokenInput)
              }}
              className="space-y-3 rounded-2xl border border-[#DCE8FA] bg-[#F8FBFF] p-4"
            >
              <label
                htmlFor="verify-token-input"
                className="block text-xs font-bold text-[#082B59]"
              >
                Verification Token
              </label>
              <input
                id="verify-token-input"
                type="text"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Paste verification token from Django console"
                className="w-full rounded-xl border border-[#DCE6F5] bg-white px-3.5 py-2.5 text-xs text-[#082B59] placeholder-[#7B92B0] focus:border-[#126BC5] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#126BC5] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0E56A3]"
              >
                <span>Verify Email</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>

            <form
              onSubmit={handleResend}
              className="space-y-2.5 rounded-2xl border border-[#E4EDF8] bg-white p-4"
            >
              <p className="text-xs font-bold text-[#082B59]">
                Need a new verification link?
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  value={resendEmail}
                  onChange={(e) => setResendEmail(e.target.value)}
                  placeholder="Enter your student email"
                  className="flex-1 rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3 py-2 text-xs text-[#082B59] focus:border-[#126BC5] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isResending}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#126BC5] bg-white px-3.5 py-2 text-xs font-bold text-[#126BC5] transition-colors hover:bg-[#F4F8FF] disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isResending ? 'animate-spin' : ''}`} />
                  <span>Resend</span>
                </button>
              </div>
              {resendStatus && (
                <p className="text-[11.5px] font-medium text-[#3C5578]">
                  {resendStatus}
                </p>
              )}
            </form>

            <p className="text-center text-xs font-medium text-[#4A6280]">
              Already verified?{' '}
              <Link to="/login" className="font-bold text-[#126BC5] hover:underline">
                Back to Login
              </Link>
            </p>
          </div>
        )}
      </div>
    </AuthLayout>
  )
}
