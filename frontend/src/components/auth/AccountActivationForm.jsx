import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  User,
  UserPlus,
} from 'lucide-react'
import { useAdmissionModal } from '../../hooks/useAdmissionModal'
import { extractApiError } from '../../services/api'
import {
  activateStudentAccount,
  fetchActivationDetails,
  validateActivationForm,
} from '../../services/authService'
import FormField from './FormField'
import PasswordInput from './PasswordInput'

const serverFieldMap = {
  full_name: 'fullName',
  password: 'password',
  confirm_password: 'confirmPassword',
}

export default function AccountActivationForm({ token }) {
  const { openModal } = useAdmissionModal()

  const [tokenState, setTokenState] = useState('loading') // loading | valid | invalid
  const [tokenError, setTokenError] = useState('')
  const [activationInfo, setActivationInfo] = useState(null)

  const [values, setValues] = useState({
    fullName: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [activationResult, setActivationResult] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetchActivationDetails(token)
      .then((data) => {
        if (!cancelled) {
          setActivationInfo(data)
          setValues({
            fullName: data.full_name || '',
            password: '',
            confirmPassword: '',
          })
          setTokenState('valid')
        }
      })
      .catch((err) => {
        if (!cancelled) {
          const parsed = extractApiError(
            err,
            'This account activation link is invalid, expired, or has already been used.',
          )
          setTokenError(parsed.message)
          setTokenState('invalid')
        }
      })

    return () => {
      cancelled = true
    }
  }, [token])

  const hasExistingAccount = Boolean(activationInfo?.has_existing_account)

  const handleChange = (field) => (event) => {
    setValues((prev) => ({ ...prev, [field]: event.target.value }))
    setSubmitError('')

    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const validationErrors = validateActivationForm(values, hasExistingAccount)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    setSubmitError('')

    try {
      const result = await activateStudentAccount(token, values)
      setActivationResult(result)
    } catch (err) {
      const parsed = extractApiError(
        err,
        'Unable to activate your student account right now. Please try again.',
      )
      const mappedFields = {}
      for (const [serverKey, msg] of Object.entries(parsed.fieldErrors)) {
        const clientKey = serverFieldMap[serverKey] || serverKey
        mappedFields[clientKey] = msg
      }
      if (Object.keys(mappedFields).length > 0) {
        setErrors((prev) => ({ ...prev, ...mappedFields }))
      }
      setSubmitError(parsed.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (tokenState === 'loading') {
    return (
      <div className="mx-auto flex w-full max-w-[420px] flex-col items-center py-12 text-center">
        <Loader2 className="h-9 w-9 animate-spin text-[#126BC5]" />
        <p className="mt-4 font-display text-base font-bold text-[#082B59]">
          Verifying your activation link...
        </p>
        <p className="mt-1 text-xs text-[#4A6280]">
          Please wait while we load your approved admission details.
        </p>
      </div>
    )
  }

  if (tokenState === 'invalid') {
    return (
      <div className="mx-auto w-full max-w-[420px] text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF2F2] text-[#DC2626]">
          <AlertCircle className="h-7 w-7" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[#082B59]">
          Activation Link Unavailable
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#4A6280]">
          {tokenError}
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Link
            to="/login"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1A73E8] to-[#126BC5] px-5 py-3 text-sm font-bold text-white shadow-sm hover:from-[#207EF4] hover:to-[#126BC5]"
          >
            <span>Go to Login</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex flex-1 cursor-pointer items-center justify-center rounded-xl border border-[#CBD8EA] bg-white px-5 py-3 text-sm font-bold text-[#082B59] transition-colors hover:border-[#126BC5] hover:text-[#126BC5]"
          >
            Enroll Now
          </button>
        </div>
      </div>
    )
  }

  if (activationResult) {
    return (
      <div className="mx-auto w-full max-w-[430px] text-center">
        <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-6">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#DCFCE7] text-[#16A34A]">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <h1 className="font-display text-2xl font-extrabold text-[#082B59]">
            {activationResult.created_new_account
              ? 'Account Created Successfully!'
              : 'Course Linked Successfully!'}
          </h1>

          <p className="mt-2 text-xs leading-relaxed text-[#3C5578]">
            {activationResult.message}
          </p>

          <div className="mt-4 rounded-xl border border-[#DCFCE7] bg-white px-4 py-3 text-left text-xs">
            <div className="flex justify-between py-1">
              <span className="font-semibold text-[#5A708D]">Student Name</span>
              <span className="font-bold text-[#082B59]">
                {activationResult.user?.full_name}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#F0F5FC] py-1">
              <span className="font-semibold text-[#5A708D]">Verified Email</span>
              <span className="font-bold text-[#126BC5]">
                {activationResult.user?.email}
              </span>
            </div>
          </div>

          <Link
            to="/login"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1A73E8] to-[#126BC5] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(18,107,197,0.28)] transition-all hover:from-[#207EF4] hover:to-[#126BC5]"
          >
            <span>Log In to Student Portal</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[430px]">
      <div className="mb-5 text-center">
        <h1 className="font-display text-[1.75rem] font-extrabold tracking-tight text-[#082B59] sm:text-3xl">
          {hasExistingAccount ? 'Link Approved Course' : 'Complete Registration'}
        </h1>
        <p className="mt-1 text-sm font-medium text-[#4A6280]">
          {hasExistingAccount
            ? 'Verify your existing password to add this course to your account.'
            : 'Confirm your name and create a password to activate your account.'}
        </p>
      </div>

      {/* Approved Admission Summary Pill */}
      <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#DCE8FA] bg-[#F4F8FF] px-4 py-3 text-xs">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#126BC5]">
            Approved Course
          </p>
          <p className="truncate font-display text-sm font-extrabold text-[#082B59]">
            {activationInfo?.course_title}
          </p>
        </div>
        <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-[#082B59] ring-1 ring-[#DCE8FA]">
          {activationInfo?.reference_number}
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {submitError && (
          <div
            role="alert"
            className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]"
          >
            {submitError}
          </div>
        )}

        {/* 1. Full Name (pre-filled from approved application, editable) */}
        <FormField
          id="activate-full-name"
          label="Full Name"
          required={!hasExistingAccount}
          icon={User}
          error={errors.fullName}
        >
          <input
            id="activate-full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            value={values.fullName}
            onChange={handleChange('fullName')}
            placeholder="Your full name"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'activate-full-name-error' : undefined}
            className={`w-full rounded-xl border bg-[#FAFCFF] px-3.5 py-2.5 text-sm text-[#082B59] placeholder-[#7B92B0] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
              errors.fullName
                ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/15'
                : 'border-[#DCE6F5] hover:border-[#B6CEF0] focus:border-[#126BC5] focus:ring-[#126BC5]/15'
            }`}
          />
        </FormField>

        {/* 2. Verified Email Address (Read-Only) */}
        <FormField
          id="activate-email"
          label="Email Address"
          icon={Mail}
          hint="Verified from your approved admission application (cannot be changed)"
        >
          <div className="relative">
            <input
              id="activate-email"
              name="email"
              type="email"
              value={activationInfo?.email || ''}
              readOnly
              aria-readonly="true"
              className="w-full cursor-not-allowed rounded-xl border border-[#DCE6F5] bg-[#EFF5FF] py-2.5 pl-3.5 pr-24 text-sm font-semibold text-[#3C5578] focus:outline-none"
            />
            <span className="pointer-events-none absolute right-2.5 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10.5px] font-bold text-[#15803D]">
              <BadgeCheck className="h-3 w-3" />
              Verified
            </span>
          </div>
        </FormField>

        {/* 3. Create Password */}
        <FormField
          id="activate-password"
          label={hasExistingAccount ? 'Existing Account Password' : 'Create Password'}
          required
          icon={Lock}
          hint={
            hasExistingAccount
              ? 'Enter your current password to verify account ownership'
              : 'Min 8 characters with uppercase, lowercase, and a number'
          }
          error={errors.password}
        >
          <PasswordInput
            id="activate-password"
            name="password"
            value={values.password}
            onChange={handleChange('password')}
            placeholder={
              hasExistingAccount
                ? 'Enter your existing password'
                : 'Create a strong password'
            }
            autoComplete={hasExistingAccount ? 'current-password' : 'new-password'}
            hasError={Boolean(errors.password)}
            describedBy={errors.password ? 'activate-password-error' : undefined}
          />
        </FormField>

        {/* 4. Confirm Password (for new student accounts) */}
        {!hasExistingAccount && (
          <FormField
            id="activate-confirm-password"
            label="Confirm Password"
            required
            icon={Lock}
            error={errors.confirmPassword}
          >
            <PasswordInput
              id="activate-confirm-password"
              name="confirmPassword"
              value={values.confirmPassword}
              onChange={handleChange('confirmPassword')}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              hasError={Boolean(errors.confirmPassword)}
              describedBy={
                errors.confirmPassword
                  ? 'activate-confirm-password-error'
                  : undefined
              }
            />
          </FormField>
        )}

        {/* Primary Create Account Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1A73E8] to-[#126BC5] px-6 py-3 text-[15px] font-bold text-white shadow-[0_8px_20px_rgba(18,107,197,0.28)] transition-all hover:from-[#207EF4] hover:to-[#126BC5] hover:shadow-[0_10px_24px_rgba(18,107,197,0.34)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>
                {hasExistingAccount ? 'Linking Course...' : 'Creating Account...'}
              </span>
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" strokeWidth={2.3} />
              <span>
                {hasExistingAccount ? 'Link Approved Course' : 'Create Account'}
              </span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.3} />
            </>
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-[13px] font-medium text-[#4A6280]">
        Already activated your account?{' '}
        <Link
          to="/login"
          className="font-bold text-[#126BC5] transition-colors hover:text-[#082B59] hover:underline"
        >
          Login Here
        </Link>
      </p>
    </div>
  )
}
