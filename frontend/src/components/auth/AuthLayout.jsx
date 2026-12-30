import Navbar from '../Navbar'
import { CodeBridgeLogo } from '../BrandMark'
import AuthBrandPanel from './AuthBrandPanel'

export default function AuthLayout({
  variant = 'login',
  mobileTitle,
  mobileSubtitle,
  children,
}) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#F4F8FF] text-[#102A50]">
      {/* Top Public Website Navigation */}
      <Navbar />

      {/* Subtle Diagonal Blue Ribbons & Corner Dot Matrix Background matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 top-16 z-0 overflow-hidden"
      >
        {/* Soft diagonal blue bands */}
        <div className="absolute -right-32 -top-24 h-[520px] w-[520px] rotate-12 rounded-full bg-[#126BC5]/[0.07] blur-3xl" />
        <div className="absolute -bottom-32 -left-24 h-[460px] w-[460px] -rotate-12 rounded-full bg-[#126BC5]/[0.08] blur-3xl" />

        <svg
          className="absolute right-0 top-0 hidden h-full w-[42%] opacity-35 lg:block"
          viewBox="0 0 500 900"
          preserveAspectRatio="none"
          fill="none"
        >
          <path d="M240 0L500 0V900H40L240 0Z" fill="#DCEBFF" />
          <path d="M360 0L500 0V520L240 900H140L360 0Z" fill="#C9E1FF" fillOpacity="0.6" />
        </svg>

        {/* Subtle corner dot grids */}
        <svg
          className="absolute left-6 top-8 hidden h-28 w-28 text-[#126BC5]/18 sm:block"
          viewBox="0 0 112 112"
          fill="currentColor"
        >
          {[12, 34, 56, 78, 100].map((cx) =>
            [12, 34, 56, 78].map((cy) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.5" />
            )),
          )}
        </svg>

        <svg
          className="absolute bottom-8 left-6 hidden h-28 w-28 text-[#126BC5]/18 sm:block"
          viewBox="0 0 112 112"
          fill="currentColor"
        >
          {[12, 34, 56, 78, 100].map((cx) =>
            [12, 34, 56, 78].map((cy) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.5" />
            )),
          )}
        </svg>
      </div>

      {/* Main Centered Two-Column Authentication Card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="w-full max-w-[960px] overflow-hidden rounded-[24px] border border-[#DFEAFA] bg-white shadow-[0_22px_58px_rgba(8,43,89,0.12)]">
          {/* Compact Mobile Branding Header Strip (replaces tall illustration panel on mobile) */}
          <div className="relative overflow-hidden bg-gradient-to-r from-[#082B59] via-[#0D3F86] to-[#126BC5] px-5 py-5 text-white lg:hidden">
            <div className="relative z-10 flex flex-col gap-1.5">
              <CodeBridgeLogo variant="dark" compact />
              {mobileTitle && (
                <p className="mt-2 font-display text-lg font-extrabold text-white">
                  {mobileTitle}
                </p>
              )}
              {mobileSubtitle && (
                <p className="text-xs text-[#DCEBFF]/85">{mobileSubtitle}</p>
              )}
            </div>
            <div
              aria-hidden="true"
              className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#FFD21F] via-[#FFD21F]/80 to-[#126BC5]"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Desktop Left Branding Panel */}
            <div className="hidden lg:col-span-5 lg:block">
              <AuthBrandPanel variant={variant} />
            </div>

            {/* Right Form Area */}
            <div className="flex flex-col justify-center bg-white px-5 py-7 sm:px-9 sm:py-9 lg:col-span-7 lg:px-10 lg:py-9">
              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
