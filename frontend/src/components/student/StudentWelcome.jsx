import { Hand } from 'lucide-react'
import { mockStudent } from '../../data/studentMockData'

export default function StudentWelcome({ student = mockStudent }) {
  return (
    <section
      aria-label="Welcome banner"
      className="relative overflow-hidden rounded-2xl border border-[#DCE8FA] bg-gradient-to-r from-[#EBF3FF] via-[#F2F7FF] to-[#DFEEFF] px-5 py-6 shadow-[0_6px_22px_rgba(8,43,89,0.05)] sm:px-7 sm:py-7"
    >
      {/* Sweeping blue & yellow decorative wave backdrop matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <svg
          className="absolute right-0 top-0 h-full w-[58%] min-w-[260px] opacity-30 sm:w-[62%] sm:min-w-[360px] sm:opacity-100"
          viewBox="0 0 640 180"
          preserveAspectRatio="none"
          fill="none"
        >
          {/* Soft translucent blue diagonal plane */}
          <path
            d="M150 0L640 0V180H60L150 0Z"
            fill="url(#stuWelcomeSoft)"
            fillOpacity="0.4"
          />
          {/* Accent yellow organic wave crest */}
          <path
            d="M125 180C160 112 228 96 295 112C350 125 390 154 430 180H125Z"
            fill="#FFD21F"
          />
          {/* Vibrant primary blue sweeping wave */}
          <path
            d="M275 180C325 102 400 32 500 0H640V180H275Z"
            fill="url(#stuWelcomeBlue)"
          />
          {/* Subtle lighter blue highlight stripe */}
          <path
            d="M365 180C415 118 495 58 640 16V180H365Z"
            fill="url(#stuWelcomeHighlight)"
            fillOpacity="0.55"
          />
          <defs>
            <linearGradient id="stuWelcomeSoft" x1="120" y1="0" x2="620" y2="180" gradientUnits="userSpaceOnUse">
              <stop stopColor="#CBE2FF" />
              <stop offset="1" stopColor="#89C0FF" />
            </linearGradient>
            <linearGradient id="stuWelcomeBlue" x1="290" y1="20" x2="640" y2="180" gradientUnits="userSpaceOnUse">
              <stop stopColor="#268BF4" />
              <stop offset="1" stopColor="#126BC5" />
            </linearGradient>
            <linearGradient id="stuWelcomeHighlight" x1="380" y1="40" x2="640" y2="180" gradientUnits="userSpaceOnUse">
              <stop stopColor="#46A6FF" />
              <stop offset="1" stopColor="#0E56A3" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        {/* Left Greeting Text */}
        <div className="max-w-xl">
          <h1 className="flex flex-wrap items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight text-[#082B59] sm:text-[1.85rem]">
            <span>Welcome back, {student.name}!</span>
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FFD21F]/25 text-[#D99B00]"
            >
              <Hand className="h-5 w-5" strokeWidth={2.3} />
            </span>
          </h1>
          <p className="mt-1.5 text-sm font-medium text-[#102A50]/80 sm:text-[15px]">
            Track your applications and continue your learning journey.
          </p>
        </div>

        {/* Right Education Illustration: Graduation Cap on Stacked Books + Desk Plant */}
        <div
          aria-hidden="true"
          className="hidden shrink-0 items-end justify-end pr-1 md:flex"
        >
          <svg
            viewBox="0 0 240 120"
            className="h-[106px] w-[212px] drop-shadow-[0_10px_18px_rgba(8,43,89,0.22)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Soft ground ellipse shadow */}
            <ellipse cx="105" cy="108" rx="82" ry="8" fill="#082B59" fillOpacity="0.24" />
            <ellipse cx="204" cy="106" rx="22" ry="6" fill="#082B59" fillOpacity="0.2" />

            {/* Bottom stacked book (light blue cover, crisp white pages) */}
            <path d="M26 88L95 72L168 88L98 106L26 88Z" fill="#0E4A8F" />
            <path d="M26 88L98 106V112L26 94V88Z" fill="#DCEBFF" />
            <path d="M98 106L168 88V94L98 112V106Z" fill="#126BC5" />
            <path d="M28 87L95 71L165 87L98 103L28 87Z" fill="#3294F5" />

            {/* Top stacked book (white & sky-blue pages with yellow bookmark ribbon) */}
            <path d="M36 72L100 57L160 72L97 88L36 72Z" fill="#1874D2" />
            <path d="M36 72L97 88V95L36 79V72Z" fill="#FFFFFF" />
            <path d="M97 88L160 72V79L97 95V88Z" fill="#0E56A3" />
            <path d="M39 71L100 56L157 71L97 85L39 71Z" fill="#63B4FF" />
            <path d="M138 78L146 76V87L142 84L138 88V78Z" fill="#FFD21F" />

            {/* Mortarboard Graduation Cap Base */}
            <path
              d="M72 42V66C72 72 86 77 104 77C122 77 136 72 136 66V42H72Z"
              fill="url(#capBaseGrad)"
            />
            {/* Mortarboard Top Diamond Board */}
            <path
              d="M44 37L104 16L164 37L104 58L44 37Z"
              fill="url(#capTopGrad)"
              stroke="#1E4B85"
              strokeWidth="1.5"
            />
            {/* Cap Top Button + Golden Tassel */}
            <circle cx="104" cy="36" r="3.5" fill="#FFD21F" />
            <path
              d="M104 36L137 48V74"
              stroke="#FFD21F"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M133 74C133 71 141 71 141 74L143 86H131L133 74Z"
              fill="#FFD21F"
            />

            {/* Small Green Potted Plant on Right matching reference */}
            <path d="M192 78H216L213 103C212.5 105.5 210.5 107 208 107H200C197.5 107 195.5 105.5 195 103L192 78Z" fill="url(#potGrad)" />
            <rect x="190" y="75" width="28" height="5" rx="2.5" fill="#2A8AF0" />
            {/* Lush green leaves */}
            <path d="M204 75C198 62 188 53 183 43C192 45 201 56 204 75Z" fill="#22A858" />
            <path d="M204 75C201 57 199 42 204 30C209 42 208 58 204 75Z" fill="#2EC46B" />
            <path d="M204 75C210 61 219 52 225 43C216 45 208 56 204 75Z" fill="#1D944D" />
            <path d="M204 75C195 68 187 64 180 61C187 58 197 63 204 75Z" fill="#35D073" />
            <path d="M204 75C213 68 220 64 227 60C220 57 211 63 204 75Z" fill="#22A858" />

            <defs>
              <linearGradient id="capBaseGrad" x1="72" y1="42" x2="136" y2="77" gradientUnits="userSpaceOnUse">
                <stop stopColor="#163E75" />
                <stop offset="1" stopColor="#082B59" />
              </linearGradient>
              <linearGradient id="capTopGrad" x1="44" y1="16" x2="164" y2="58" gradientUnits="userSpaceOnUse">
                <stop stopColor="#1D4E8E" />
                <stop offset="1" stopColor="#082B59" />
              </linearGradient>
              <linearGradient id="potGrad" x1="192" y1="78" x2="216" y2="107" gradientUnits="userSpaceOnUse">
                <stop stopColor="#3B9BFF" />
                <stop offset="1" stopColor="#126BC5" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
    </section>
  )
}
