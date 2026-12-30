import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import heroStudentsImg from '../assets/hero-students.jpg'
import { DjangoBadge, PythonLogo, ReactLogo } from './BrandMark'
import { useAdmissionModal } from '../hooks/useAdmissionModal'

export default function Hero() {
  const { openModal } = useAdmissionModal()
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-[#F4F9FF] via-[#FFFFFF] to-[#E6F1FF]">
      {/* Subtle luminous ambient background behind the hero composition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="animate-hero-glow absolute -left-24 top-8 h-[340px] w-[380px] rounded-full bg-[#1A73E8]/[0.06] blur-3xl" />
        <div
          className="animate-hero-glow absolute right-[10%] top-4 h-[320px] w-[380px] rounded-full bg-[#2596FF]/[0.16] blur-3xl"
          style={{ animationDelay: '1.8s' }}
        />

        {/* Right-edge full-bleed blue accent backdrop for ultra-wide screens */}
        <div className="absolute inset-y-0 right-0 hidden w-[34%] bg-gradient-to-l from-[#0C63E4]/85 via-[#2586F7]/30 to-transparent xl:block" />
      </div>

      {/* Seamless Two-Column Hero Composition */}
      {/* Mobile: Banner image appears FIRST, followed by headline & CTA buttons */}
      {/* Desktop: Left text/buttons + Right seamless students composition */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-5 lg:min-h-[450px] lg:grid-cols-12 lg:gap-0">
          {/* Left Column (Order 2 on mobile so image appears first, Order 1 on desktop) */}
          <div className="order-2 relative z-20 pb-8 pt-1 lg:order-1 lg:col-span-5 lg:pb-14 lg:pt-12">
            <div className="inline-flex items-center rounded-full bg-[#D7ECFF] px-4 py-1.5 text-xs font-bold tracking-wide text-[#0A1D42] sm:text-[13px]">
              Learn to Code | Build Real Projects
            </div>

            <div className="relative mt-4 inline-block">
              <h1 className="font-display text-[2.25rem] font-extrabold leading-[1.09] tracking-[-0.025em] text-[#0A1D42] sm:text-5xl lg:text-[2.95rem] xl:text-[3.3rem]">
                Turn Your Passion
                <br />
                for <span className="text-[#1565D8]">Technology</span>
                <br />
                Into a <span className="text-[#1565D8]">Career.</span>
              </h1>

              {/* Animated Yellow Spark Rays matching reference */}
              <svg
                aria-hidden="true"
                viewBox="0 0 46 44"
                className="animate-spark-pulse pointer-events-none absolute -right-12 top-0 hidden h-11 w-11 sm:block"
                fill="none"
              >
                <path
                  d="M6 14L24 4"
                  stroke="#FFD014"
                  strokeWidth="4.6"
                  strokeLinecap="round"
                />
                <path
                  d="M8 24L35 19"
                  stroke="#FFD014"
                  strokeWidth="4.6"
                  strokeLinecap="round"
                />
                <path
                  d="M7 34L27 39"
                  stroke="#FFD014"
                  strokeWidth="4.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#0F2347]/85 sm:text-[16px]">
              Join CodeBridge Academy and learn in-demand skills through
              practical training and expert guidance.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/courses"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#146CE0] to-[#0D58C5] px-6 py-3 text-[14.5px] font-bold text-white shadow-[0_8px_20px_rgba(20,108,224,0.28)] transition-all hover:-translate-y-0.5 hover:from-[#1A78F0] hover:to-[#1262D4] hover:shadow-[0_12px_24px_rgba(20,108,224,0.34)] sm:w-auto"
              >
                <span>Explore Courses</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
              </Link>

              <button
                type="button"
                onClick={() => openModal()}
                className="inline-flex w-full cursor-pointer items-center justify-center rounded-full border-[1.5px] border-[#5D93DB] bg-white px-6 py-3 text-[14.5px] font-bold text-[#0A1D42] shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#1A73E8] hover:bg-[#F4F8FF] hover:text-[#1A73E8] sm:w-auto"
              >
                Enroll Now
              </button>
            </div>
          </div>

          {/* Right Column (Order 1 on mobile so banner image appears first, Order 2 on desktop) */}
          <div className="order-1 relative -mx-4 self-end sm:mx-0 lg:order-2 lg:col-span-7 lg:-mr-10 xl:-mr-16">
            <div className="relative mx-auto flex items-end justify-center lg:justify-end">
              {/* Flush Borderless Students Banner Image */}
              <div className="relative w-full overflow-hidden">
                <img
                  src={heroStudentsImg}
                  alt="CodeBridge Academy students collaborating with laptops in a modern coding classroom"
                  className="hero-image-blend relative z-10 h-[250px] w-full object-cover object-[center_20%] sm:h-[340px] lg:h-[460px] xl:h-[485px]"
                />
              </div>

              {/* Floating Python Logo positioned matching reference */}
              <div
                className="animate-float-slow absolute right-[24%] top-3 z-30 drop-shadow-[0_8px_18px_rgba(8,43,89,0.26)] sm:right-[26%] sm:top-5"
                title="Python Programming"
              >
                <PythonLogo className="h-10 w-10 sm:h-14 sm:w-14 lg:h-16 lg:w-16" />
              </div>

              {/* Floating Django Pill Badge positioned matching reference */}
              <div
                className="animate-float-medium absolute right-3 top-5 z-30 sm:right-6 sm:top-9"
                title="Django Framework"
              >
                <DjangoBadge className="rounded-xl bg-[#0A3526] px-3 py-1 text-sm shadow-[0_10px_22px_rgba(8,43,89,0.3)] sm:px-4 sm:py-1.5" />
              </div>

              {/* Floating Glowing White/Cyan React Atom positioned matching reference */}
              <div
                className="animate-float-delayed absolute right-4 top-[36%] z-30 sm:right-7 sm:top-[38%]"
                title="React Development"
              >
                <div className="drop-shadow-[0_0_16px_rgba(120,224,255,0.95)]">
                  <ReactLogo
                    color="#E8F9FF"
                    className="animate-react-spin h-10 w-10 sm:h-14 sm:w-14 lg:h-16 lg:w-16"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
