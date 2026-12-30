import { useCallback, useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { useAdmissionModal } from '../../hooks/useAdmissionModal'
import { CodeBridgeLogo } from '../BrandMark'
import AdmissionSidebar from './AdmissionSidebar'
import AdmissionForm from './AdmissionForm'
import ApplicationSuccess from './ApplicationSuccess'

export default function AdmissionModal() {
  const { isOpen, preselectedCourse, closeModal } = useAdmissionModal()
  const [submissionResult, setSubmissionResult] = useState(null)

  const handleClose = useCallback(() => {
    setSubmissionResult(null)
    closeModal()
  }, [closeModal])

  // Prevent background scroll and allow Escape key to close while open
  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, handleClose])

  if (!isOpen) return null

  return (
    <div
      id="admission-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#082B59]/55 p-3 backdrop-blur-[2.5px] sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admission-modal-title"
      onClick={handleClose}
    >
      {/* Centered Two-Column Modal Card */}
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative grid max-h-[92vh] w-full max-w-[880px] grid-cols-1 overflow-hidden rounded-[22px] bg-white shadow-[0_28px_72px_rgba(8,43,89,0.34)] md:grid-cols-12"
      >
        {/* Left Branding & Education Illustration Panel (Desktop/Tablet) */}
        <div className="hidden md:col-span-5 md:flex">
          <AdmissionSidebar />
        </div>

        {/* Right Application Form / Confirmation Panel */}
        <div className="relative flex max-h-[92vh] flex-col overflow-y-auto bg-white md:col-span-7">
          {/* Compact Mobile Header (logo + accessible close button) */}
          <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#E6EFFC] bg-white/95 px-5 py-3.5 backdrop-blur-sm md:hidden">
            <CodeBridgeLogo variant="light" compact />
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close admission modal"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE8FA] bg-[#F4F8FF] text-[#082B59] transition-colors hover:bg-[#E6F0FD]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Desktop Close Button (top-right corner) */}
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close admission modal"
            className="absolute right-4 top-4 z-20 hidden h-9 w-9 items-center justify-center rounded-full text-[#082B59]/75 transition-colors hover:bg-[#F4F8FF] hover:text-[#082B59] md:inline-flex"
          >
            <X className="h-5 w-5" strokeWidth={2.4} />
          </button>

          {/* Main Right Content */}
          <div className="flex-1 px-5 py-5 sm:px-7 sm:py-6 md:px-8 md:py-7">
            {submissionResult ? (
              <ApplicationSuccess
                submissionResult={submissionResult}
                onClose={handleClose}
                onReset={() => setSubmissionResult(null)}
              />
            ) : (
              <>
                <div className="mb-5 pr-0 md:pr-8">
                  <h2
                    id="admission-modal-title"
                    className="font-display text-2xl font-extrabold tracking-tight text-[#082B59] sm:text-[1.75rem]"
                  >
                    Enroll Now
                  </h2>
                  <p className="mt-1 text-[13.5px] font-medium text-[#4A6280]">
                    Submit your enrollment details — no account or password required.
                  </p>
                </div>

                <AdmissionForm
                  key={preselectedCourse || 'default'}
                  preselectedCourse={preselectedCourse}
                  onSuccess={(result) => setSubmissionResult(result)}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
