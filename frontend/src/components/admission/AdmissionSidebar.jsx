import { Check } from 'lucide-react'
import { CodeBridgeLogo } from '../BrandMark'

const highlights = [
  'Industry-Relevant Courses',
  'Expert Instructors',
  'Hands-on Projects',
  'Career Support',
]

export default function AdmissionSidebar() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#F1F7FF] via-[#EAF3FF] to-[#DFEEFF] px-7 pb-14 pt-8">
      {/* Subtle decorative tech grid / architectural dots in background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-10 top-24 h-44 w-44 rounded-full bg-[#126BC5]/[0.07] blur-2xl" />
        <div className="absolute right-2 top-36 h-36 w-36 rounded-full bg-[#62B5FF]/[0.14] blur-2xl" />
        {/* Soft subtle blue vertical dots pattern matching reference */}
        <svg
          className="absolute right-4 top-28 h-28 w-16 text-[#126BC5]/18"
          viewBox="0 0 64 112"
          fill="currentColor"
        >
          <rect x="6" y="8" width="8" height="8" rx="2" />
          <rect x="24" y="8" width="8" height="8" rx="2" />
          <rect x="42" y="8" width="8" height="8" rx="2" />
          <rect x="6" y="26" width="8" height="8" rx="2" />
          <rect x="24" y="26" width="8" height="8" rx="2" />
          <rect x="42" y="26" width="8" height="8" rx="2" />
          <rect x="6" y="44" width="8" height="8" rx="2" />
          <rect x="24" y="44" width="8" height="8" rx="2" />
          <rect x="42" y="44" width="8" height="8" rx="2" />
          <rect x="24" y="62" width="8" height="8" rx="2" />
          <rect x="42" y="62" width="8" height="8" rx="2" />
        </svg>
      </div>

      {/* Top Brand Logo & Academy Tagline */}
      <div className="relative z-10 text-center">
        <div className="flex justify-center">
          <CodeBridgeLogo variant="light" />
        </div>
        <p className="mt-3 text-[11px] font-bold tracking-tight text-[#082B59]">
          Learn to Code | Build Real Projects | Launch Your Career
        </p>
      </div>

      {/* Center Education Illustration: Graduation Cap on Stacked Blue & Yellow Books */}
      <div
        aria-hidden="true"
        className="relative z-10 my-5 flex items-center justify-center"
      >
        <svg
          viewBox="0 0 240 185"
          className="h-[162px] w-[210px] drop-shadow-[0_14px_24px_rgba(8,43,89,0.16)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Soft elliptical shadow */}
          <ellipse cx="120" cy="164" rx="82" ry="12" fill="#126BC5" fillOpacity="0.16" />

          {/* Bottom Book: Vibrant Yellow Cover with White Pages */}
          <path d="M40 124L118 98L198 126L118 156L40 124Z" fill="#EAB308" />
          <path d="M40 124L118 156V170L40 138V124Z" fill="#FFD21F" />
          <path d="M118 156L198 126V140L118 170V156Z" fill="#F8FAFC" />
          <path d="M118 160L196 131" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M118 165L196 136" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M44 122L118 97L194 124L118 152L44 122Z" fill="#FFD21F" />

          {/* Top Book: Vibrant Royal Blue Cover with White Pages */}
          <path d="M44 98L120 72L200 100L122 130L44 98Z" fill="#0E56A3" />
          <path d="M44 98L122 130V145L44 113V98Z" fill="#126BC5" />
          <path d="M122 130L200 100V115L122 145V130Z" fill="#FFFFFF" />
          <path d="M122 135L198 106" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M122 140L198 111" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M48 96L120 71L196 98L122 126L48 96Z" fill="url(#admBookBlue)" />

          {/* Dark Navy Mortarboard Graduation Cap Base */}
          <path
            d="M84 62V91C84 99 100 105 120 105C140 105 156 99 156 91V62H84Z"
            fill="url(#admCapBase)"
          />
          {/* Mortarboard Top Diamond */}
          <path
            d="M52 54L120 26L188 54L120 82L52 54Z"
            fill="url(#admCapTop)"
            stroke="#1C4E91"
            strokeWidth="1.5"
          />
          {/* Cap Top Button & Golden Tassel */}
          <circle cx="120" cy="53" r="4" fill="#FFD21F" />
          <path
            d="M120 53L162 68V97"
            stroke="#FFD21F"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M157 96C157 93 167 93 167 96L169 111H155L157 96Z"
            fill="#FFD21F"
          />

          <defs>
            <linearGradient id="admBookBlue" x1="48" y1="71" x2="196" y2="126" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3B9BFF" />
              <stop offset="1" stopColor="#126BC5" />
            </linearGradient>
            <linearGradient id="admCapBase" x1="84" y1="62" x2="156" y2="105" gradientUnits="userSpaceOnUse">
              <stop stopColor="#133D75" />
              <stop offset="1" stopColor="#082B59" />
            </linearGradient>
            <linearGradient id="admCapTop" x1="52" y1="26" x2="188" y2="82" gradientUnits="userSpaceOnUse">
              <stop stopColor="#1C54A0" />
              <stop offset="1" stopColor="#082B59" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Academy Feature Checklist */}
      <ul className="relative z-10 mx-auto w-full max-w-[235px] space-y-2.5 pb-4">
        {highlights.map((item) => (
          <li
            key={item}
            className="flex items-center gap-2.5 text-[13.5px] font-bold text-[#082B59]"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#126BC5] text-white shadow-xs">
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      {/* Bottom Dark Navy + Accent Yellow Decorative Wave matching reference */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 92"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[76px] w-full"
        fill="none"
      >
        {/* Accent yellow ribbon edge */}
        <path
          d="M0 32C95 2 182 54 275 50C312 48 338 35 360 22V92H0V32Z"
          fill="#FFD21F"
        />
        {/* Primary blue mid wave */}
        <path
          d="M0 38C96 8 184 62 278 58C316 56 342 42 360 32V92H0V38Z"
          fill="#126BC5"
        />
        {/* Deep dark navy foreground wave */}
        <path
          d="M0 44C98 16 188 74 288 68C322 66 344 58 360 50V92H0V44Z"
          fill="#082B59"
        />
      </svg>
    </div>
  )
}
