import { useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  Send,
  ShieldCheck,
} from 'lucide-react'
import { useAdmissionModal } from '../../hooks/useAdmissionModal'
import { extractApiError } from '../../services/api'
import {
  requestStudentLoginLink,
  validateMagicLoginRequest,
} from '../../services/authService'
import FormField from './FormField'

export default function LoginForm() {
  const { openModal } = useAdmissionModal()
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [successInfo, setSuccessInfo] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    setEmail(event.target.value)
    setSubmitError('')
    setSuccessInfo(null)
    if (errors.email) {
      setErrors({})
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const validationErrors = validateMagicLoginRequest({ email })
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    setSubmitError('')
    setSuccessInfo(null)

    try {
      const data = await requestStudentLoginLink(email)
      setSuccessInfo({
        message: data.message,
        email: email.trim().toLowerCase(),
        deliveryMode: data.email_delivery_mode,
      })
    } catch (error) {
      const parsed = extractApiError(
        error,
        'Unable to send a login link right now. Please try again.',
      )
      setSubmitError(parsed.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-[420px]">
      <div className="mb-7 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#126BC5]">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#082B59]">
          Student Login
        </h1>
        <p className="mt-1.5 text-sm font-medium text-[#4A6280]">
          Enter your enrolled email address to receive a secure, single-use
          login link — no password required.
        </p>
      </div>

      {successInfo ? (
        <div className="space-y-4 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-5 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#DCFCE7] text-[#16A34A]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#082B59]">
              Check Your Email
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#2C4566]">
              {successInfo.message}
            </p>
            <p className="mt-2 text-[11.5px] font-semibold text-[#15803D]">
              Sent for: {successInfo.email}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSuccessInfo(null)}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#BBF7D0] bg-white px-4 py-2.5 text-xs font-bold text-[#082B59] transition-colors hover:bg-[#F8FFFA]"
          >
            <span>Send Another Login Link</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-xs font-semibold text-[#B91C1C]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-[13px] font-bold">{submitError}</p>
            </div>
          )}

          <FormField id="login-email" error={errors.email}>
            <div className="relative">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#126BC5]"
                strokeWidth={2.2}
              />
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={handleChange}
                placeholder="Enter your enrolled email address"
                aria-label="Email Address"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'login-email-error' : undefined}
                className={`w-full rounded-xl border bg-[#FAFCFF] py-3 pl-10 pr-3.5 text-sm text-[#082B59] placeholder-[#7B92B0] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                  errors.email
                    ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/15'
                    : 'border-[#DCE6F5] hover:border-[#B6CEF0] focus:border-[#126BC5] focus:ring-[#126BC5]/15'
                }`}
              />
            </div>
          </FormField>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1A73E8] to-[#126BC5] px-6 py-3 text-[15px] font-bold text-white shadow-[0_8px_20px_rgba(18,107,197,0.28)] transition-all hover:from-[#207EF4] hover:to-[#126BC5] hover:shadow-[0_10px_24px_rgba(18,107,197,0.34)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Sending Login Link...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" strokeWidth={2.3} />
                <span>Send Login Link</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.3} />
              </>
            )}
          </button>

          <p className="text-center text-[11.5px] leading-relaxed text-[#5A708D]">
            Login links are single-use, expire automatically after 15 minutes,
            and are only issued for approved student enrollments.
          </p>
        </form>
      )}

      {/* Enroll CTA for new visitors */}
      <div className="mt-6 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB]/75 p-4 text-center">
        <p className="text-xs font-semibold text-[#082B59]">
          Haven&apos;t enrolled in a course yet?
        </p>
        <p className="mt-0.5 text-[11.5px] text-[#4A6280]">
          Submit your enrollment once — your student account is created
          automatically upon approval.
        </p>
        <button
          type="button"
          onClick={() => openModal()}
          className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FFD21F] px-5 py-2 text-xs font-extrabold text-[#082B59] shadow-xs transition-colors hover:bg-[#F2C40F]"
        >
          <span>Enroll Now</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
