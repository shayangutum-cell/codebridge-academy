import { CheckCircle2, Clock } from 'lucide-react'

export default function ApplicationSuccess({ submissionResult, onClose }) {
  return (
    <div className="flex flex-col items-center justify-center py-4 text-center sm:py-6">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#DCFCE7] text-[#16A34A] ring-8 ring-[#DCFCE7]/45">
        <CheckCircle2 className="h-9 w-9" strokeWidth={2.2} />
      </div>

      <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#082B59]">
        Enrollment Submitted Successfully!
      </h3>

      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#4A6280]">
        Thank you for enrolling at CodeBridge Academy. We have sent a
        confirmation email to your address. Once our administration approves
        your application, your student account will be created automatically
        and you will receive a secure, single-use login link to access your
        Student Portal — no password needed.
      </p>

      {/* Summary Details Card */}
      <div className="mt-6 w-full max-w-md overflow-hidden rounded-2xl border border-[#DCE8FA] bg-[#F8FBFF] text-left">
        <div className="divide-y divide-[#E6EFFC] text-sm">
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="text-xs font-semibold text-[#5A708D]">
              Reference Number
            </span>
            <span className="font-mono text-xs font-bold text-[#082B59]">
              {submissionResult?.referenceNumber}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="text-xs font-semibold text-[#5A708D]">
              Applicant
            </span>
            <span className="text-xs font-bold text-[#082B59]">
              {submissionResult?.applicantName}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="text-xs font-semibold text-[#5A708D]">
              Email Address
            </span>
            <span className="text-xs font-semibold text-[#082B59]">
              {submissionResult?.email}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="text-xs font-semibold text-[#5A708D]">
              Selected Course
            </span>
            <span className="text-xs font-bold text-[#126BC5]">
              {submissionResult?.course}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="text-xs font-semibold text-[#5A708D]">
              Application Status
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FEF3C7] px-2.5 py-0.5 text-[11.5px] font-bold text-[#92400E]">
              <Clock className="h-3 w-3" />
              {submissionResult?.status || 'Pending'}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 w-full max-w-md">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex w-full cursor-pointer items-center justify-center rounded-xl bg-[#FFD21F] px-5 py-3 text-sm font-extrabold text-[#082B59] shadow-sm transition-all hover:bg-[#F2C40F] active:scale-[0.98]"
        >
          Close
        </button>
      </div>
    </div>
  )
}
