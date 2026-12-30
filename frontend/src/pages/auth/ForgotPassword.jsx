import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Info,
  Loader2,
  Mail,
} from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import FormField from '../../components/auth/FormField'
import { extractApiError } from '../../services/api'
import { forgotPassword, isValidEmail } from '../../services/authService'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    if (!email.trim()) {
      setError('Email address is required.')
      return
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const response = await forgotPassword(email)
      setResult(response)
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to process your request. Please try again.')
      setError(parsed.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      variant="forgot"
      mobileTitle="Reset Password"
      mobileSubtitle="Recover access to your CodeBridge Academy student account."
    >
      <div className="mx-auto w-full max-w-[420px]">
        <div className="mb-7 text-center">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#082B59]">
            Forgot Password
          </h1>
          <p className="mt-1.5 text-sm font-medium text-[#4A6280]">
            Enter the email address associated with your student account.
          </p>
        </div>

        {result ? (
          <div className="rounded-2xl border border-[#C6DCF7] bg-[#F4F8FF] p-5 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#DCFCE7] text-[#16A34A]">
              <CheckCircle2 className="h-6 w-6" />
            </div>

            {result.email_delivery_mode === 'console' && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-0.5 text-[11px] font-bold text-[#1D4ED8]">
                <Info className="h-3.5 w-3.5" />
                Console Email Backend Active
              </span>
            )}

            <h2 className="mt-3 font-display text-lg font-extrabold text-[#082B59]">
              Recovery Request Received
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4A6280]">
              {result.message}
            </p>
            <div className="mt-5">
              <Link
                to="/login"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1A73E8] to-[#126BC5] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:from-[#207EF4] hover:to-[#126BC5]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Student Login</span>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <FormField id="forgot-email" error={error}>
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#126BC5]"
                  strokeWidth={2.2}
                />
                <input
                  id="forgot-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="Enter your email address"
                  aria-label="Email Address"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'forgot-email-error' : undefined}
                  className={`w-full rounded-xl border bg-[#FAFCFF] py-3 pl-10 pr-3.5 text-sm text-[#082B59] placeholder-[#7B92B0] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                    error
                      ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/15'
                      : 'border-[#DCE6F5] hover:border-[#B6CEF0] focus:border-[#126BC5] focus:ring-[#126BC5]/15'
                  }`}
                />
              </div>
            </FormField>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1A73E8] to-[#126BC5] px-6 py-3 text-[15px] font-bold text-white shadow-[0_8px_20px_rgba(18,107,197,0.28)] transition-all hover:from-[#207EF4] hover:to-[#126BC5] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending Instructions...</span>
                </>
              ) : (
                <>
                  <span>Send Recovery Instructions</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <div className="pt-2 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#126BC5] transition-colors hover:text-[#082B59] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Login</span>
              </Link>
            </div>
          </form>
        )}
      </div>
    </AuthLayout>
  )
}
