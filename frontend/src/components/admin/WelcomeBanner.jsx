export default function WelcomeBanner() {
  return (
    <section
      aria-label="Admin welcome banner"
      className="relative overflow-hidden rounded-2xl border border-[#DCE8FA] bg-gradient-to-r from-[#EBF3FF] via-[#EFF6FF] to-[#DFEEFF] px-6 py-6 shadow-[0_2px_12px_rgba(8,43,89,0.04)] sm:px-8 sm:py-7"
    >
      {/* Right-side decorative geometric shapes & programming illustration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-[60%] lg:w-[46%]"
      >
        <svg
          viewBox="0 0 460 156"
          fill="none"
          preserveAspectRatio="xMaxYMid slice"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="wb-blue-main" x1="120" y1="0" x2="450" y2="156" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3B9DFF" />
              <stop offset="100%" stopColor="#126BC5" />
            </linearGradient>
            <linearGradient id="wb-blue-soft" x1="60" y1="20" x2="420" y2="156" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9ED1FF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#268BF5" stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id="wb-screen" x1="255" y1="22" x2="345" y2="122" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0E448A" />
              <stop offset="100%" stopColor="#06224A" />
            </linearGradient>
          </defs>

          {/* Sweeping diagonal blue & accent yellow backdrop ribbons */}
          <path d="M180 0H460V156H95L180 0Z" fill="url(#wb-blue-soft)" />
          <path d="M235 0H460V156H155L235 0Z" fill="url(#wb-blue-main)" opacity="0.88" />
          <path
            d="M110 156C125 118 162 100 198 110C224 117 240 138 258 156H110Z"
            fill="#FFD21F"
            opacity="0.72"
          />
          <path
            d="M150 156C178 122 225 104 282 114C340 124 396 108 460 88V156H150Z"
            fill="#CBE5FF"
            opacity="0.58"
          />

          {/* Soft desk shadow beneath laptop & plant */}
          <ellipse cx="305" cy="140" rx="92" ry="7" fill="#082B59" opacity="0.18" />
          <ellipse cx="410" cy="142" rx="22" ry="4.5" fill="#082B59" opacity="0.16" />

          {/* Stylized Modern Coding Laptop */}
          <g className="hidden sm:inline">
            {/* Laptop Lid Outer Frame */}
            <path
              d="M254 20C254 16.7 256.8 14 260.1 14H360.5C363.9 14 366.5 16.9 366.1 20.3L354.8 119.5C354.5 122.4 352.0 124.5 349.1 124.5H245.5C242.1 124.5 239.5 121.6 239.9 118.2L254 20Z"
              fill="#082B59"
              stroke="#53A8FF"
              strokeWidth="1.5"
            />
            {/* Laptop Display Area */}
            <path
              d="M259.5 22H357.5L347.5 116.5H247.8L259.5 22Z"
              fill="url(#wb-screen)"
            />
            {/* Crisp </> Code Emblem on Laptop Screen */}
            <path
              d="M292 56L278 68.5L292 81"
              stroke="#FFFFFF"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M311 49L299 88"
              stroke="#FFD21F"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M318 56L332 68.5L318 81"
              stroke="#FFFFFF"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Laptop Base / Keyboard Deck */}
            <path
              d="M192 128.5L241 123H350L335 137.5C333.6 138.8 331.7 139.5 329.8 139.5H197C192.6 139.5 189.2 135.2 192 128.5Z"
              fill="#2B5EA3"
            />
            <path
              d="M191 134H336L333 139.5H196L191 134Z"
              fill="#082B59"
            />
            <path
              d="M225 129.5H318"
              stroke="#7EC0FF"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.55"
            />
          </g>

          {/* Minimalist Potted Plant on Right */}
          <g className="hidden md:inline">
            {/* Leaves */}
            <path
              d="M410 100C402 80 388 66 384 54C398 60 409 73 412 96Z"
              fill="#22A95C"
            />
            <path
              d="M411 100C410 74 414 54 419 42C424 58 422 80 414 100Z"
              fill="#198F4C"
            />
            <path
              d="M413 100C422 80 434 65 442 57C437 72 427 86 415 100Z"
              fill="#2EC16B"
            />
            <path
              d="M408 100C396 89 384 82 378 78C388 86 398 94 407 101Z"
              fill="#2EC16B"
            />
            {/* Ceramic Pot */}
            <path
              d="M393 100H427L423.5 139.5C423.3 141.5 421.6 143 419.5 143H400.5C398.4 143 396.7 141.5 396.5 139.5L393 100Z"
              fill="#FFFFFF"
            />
            <rect x="391" y="96" width="38" height="6.5" rx="3" fill="#F1F6FC" />
          </g>
        </svg>
      </div>

      {/* Left Foreground Greeting Copy */}
      <div className="relative z-10 max-w-lg">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#082B59] sm:text-[1.75rem]">
          Welcome back, Admin!
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#2C4566] sm:text-[15px]">
          Here&apos;s what&apos;s happening with CodeBridge Academy today.
        </p>
      </div>
    </section>
  )
}
