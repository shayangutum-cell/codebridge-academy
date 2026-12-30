import { ArrowRight } from 'lucide-react'
import ctaLaptopImg from '../assets/cta-laptop.jpg'
import { useAdmissionModal } from '../hooks/useAdmissionModal'

export default function CallToAction() {
  const { openModal } = useAdmissionModal()
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-[#082B59] via-[#0E4A8F] to-[#126BC5]">
      {/* Geometric Diagonal Blue & Yellow Corner Accents matching the reference */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* Top-left bright yellow diagonal wedge */}
        <div
          className="absolute -left-10 -top-10 h-28 w-52 -rotate-12 bg-[#FFD21F] opacity-95 sm:w-64"
          style={{ clipPath: 'polygon(0 0, 100% 0, 62% 100%, 0 100%)' }}
        />

        {/* Subtle blue diagonal ribbons */}
        <div
          className="absolute inset-y-0 left-[22%] w-[46%] -skew-x-12 bg-[#082B59]/55"
        />
        <div
          className="absolute inset-y-0 right-0 w-[34%] -skew-x-12 bg-[#1D80E3]/45"
        />

        {/* Bottom-right bright yellow diagonal wedge */}
        <div
          className="absolute -bottom-8 -right-8 h-24 w-48 -rotate-12 bg-[#FFD21F] opacity-95 sm:w-60"
          style={{ clipPath: 'polygon(30% 0, 100% 0, 100% 100%, 0 100%)' }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Visual: Laptop & Potted Plant matching reference */}
          <div className="flex justify-center lg:col-span-3 lg:justify-start">
            <div className="relative w-full max-w-[260px] overflow-hidden rounded-2xl border border-white/15 bg-[#082B59] shadow-[0_18px_40px_rgba(4,18,40,0.45)]">
              <img
                src={ctaLaptopImg}
                alt="Developer laptop displaying code beside a small plant"
                className="h-40 w-full object-cover object-center sm:h-44"
              />
            </div>
          </div>

          {/* Center Copy & Yellow Action Button */}
          <div className="text-center lg:col-span-7">
            <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-[2.15rem]">
              Your{' '}
              <span className="text-[#FFD21F]">
                Journey Into Technology Starts Here.
              </span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-[#E3F0FF]/90 sm:text-base">
              Take your first step towards becoming a skilled developer.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => openModal()}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FFD21F] px-8 py-3.5 text-[15px] font-extrabold text-[#082B59] shadow-[0_10px_24px_rgba(0,0,0,0.22)] transition-all hover:-translate-y-0.5 hover:bg-[#F2C40F] hover:shadow-[0_14px_28px_rgba(0,0,0,0.28)] active:scale-[0.98] sm:w-auto"
              >
                <span>Enroll Now</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Decorative Translucent Code Brackets matching reference */}
          <div
            aria-hidden="true"
            className="hidden items-center justify-end lg:col-span-2 lg:flex"
          >
            <svg
              viewBox="0 0 120 80"
              className="h-20 w-28 text-white/30"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M36 18L14 40L36 62"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M84 18L106 40L84 62"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M68 12L52 68"
                stroke="currentColor"
                strokeWidth="7.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  )
}
