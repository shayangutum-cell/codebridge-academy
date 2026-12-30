import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, MailCheck } from 'lucide-react'
import { useAdmissionModal } from '../../hooks/useAdmissionModal'

/**
 * Separate student registration is no longer required: submitting an enrollment
 * application and getting admin approval automatically creates the student
 * account and emails a secure passwordless login link.
 */
export default function RegistrationForm() {
  const { openModal } = useAdmissionModal()

  return (
    <div className="mx-auto w-full max-w-[430px]">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#126BC5]">
          <MailCheck className="h-6 w-6" />
        </div>
        <h1 className="font-display text-[1.75rem] font-extrabold tracking-tight text-[#082B59] sm:text-3xl">
          Simple Automatic Enrollment
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#4A6280]">
          You no longer need to create a separate account or password. Just
          submit your enrollment once — once approved, we create your student
          account automatically and email you a secure login link.
        </p>
      </div>

      <div className="space-y-2.5 rounded-2xl border border-[#DCE8FA] bg-[#F8FBFF] p-5 text-xs text-[#2C4566]">
        <p className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#126BC5]" />
          <span>Click <strong>Enroll Now</strong> and submit your course details.</span>
        </p>
        <p className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#126BC5]" />
          <span>Our administration reviews and approves your enrollment.</span>
        </p>
        <p className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#126BC5]" />
          <span>Open the secure, single-use login link in your approval email to enter your Student Portal.</span>
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-3">
        <button
          type="button"
          onClick={() => openModal()}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#FFD21F] px-5 py-3 text-sm font-extrabold text-[#082B59] shadow-sm transition-colors hover:bg-[#F2C40F]"
        >
          <span>Enroll Now</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <Link
          to="/login"
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#CBD8EA] bg-white px-5 py-2.5 text-sm font-bold text-[#082B59] transition-colors hover:border-[#126BC5] hover:bg-[#F4F8FF] hover:text-[#126BC5]"
        >
          <span>Already Approved? Request Login Link</span>
        </Link>
      </div>
    </div>
  )
}
