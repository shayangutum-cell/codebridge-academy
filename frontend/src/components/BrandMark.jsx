export function CodeBridgeLogo({ variant = 'light', compact = false, className = '' }) {
  const isDarkBg = variant === 'dark'
  const gradId = `cb-crescent-grad-${variant}-${compact ? 'sm' : 'lg'}`

  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      {/* Exact reference emblem: vibrant blue tapered crescent swoosh embracing bold </> */}
      <svg
        viewBox="0 0 60 44"
        className={`${compact ? 'h-[34px] w-[46px]' : 'h-[40px] w-[54px]'} shrink-0`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="6" y1="4" x2="32" y2="41" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isDarkBg ? '#56C8FF' : '#25A8F6'} />
            <stop offset="48%" stopColor={isDarkBg ? '#2B92F5' : '#1675E0'} />
            <stop offset="100%" stopColor={isDarkBg ? '#1562C9' : '#0E4BA8'} />
          </linearGradient>
        </defs>

        {/* Sleek C-shaped crescent arc tapering sharply at top & bottom right */}
        <path
          d="M36.5 4.2C28.8 1.2 19.2 1.8 11.8 6.8C5.2 11.3 1.5 16.9 1.5 22.3C1.5 28.4 5.8 34.4 13.1 38.4C19.8 42.1 28.9 42.6 35.8 39.6C29.4 40.3 22.8 38.8 17.8 35.2C12.4 31.3 9.7 26.8 9.7 22C9.7 17.1 12.6 12.4 18.2 8.7C23.4 5.2 30.1 3.7 36.5 4.2Z"
          fill={`url(#${gradId})`}
        />

        {/* Subtle inner highlight accent along upper crescent edge */}
        <path
          d="M27.5 4.4C20.2 4.3 12.6 8.3 8.8 14.3C6.8 17.4 6.2 20.3 6.5 22.8C6.9 18.4 9.5 13.7 14.2 10.1C18.3 7.0 23.1 5.1 27.5 4.4Z"
          fill="#7AD8FF"
          fillOpacity={isDarkBg ? '0.42' : '0.35'}
        />

        {/* Bold </> code symbol nestled inside the open crescent */}
        <path
          d="M25.2 14.2L16.2 22L25.2 29.8"
          stroke={isDarkBg ? '#FFFFFF' : '#0E295A'}
          strokeWidth="3.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M36.5 10.5L30.5 33.5"
          stroke={isDarkBg ? '#FFFFFF' : '#12346E'}
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M42 14.2L51 22L42 29.8"
          stroke={isDarkBg ? '#FFFFFF' : '#12346E'}
          strokeWidth="3.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="flex flex-col leading-[1.02]">
        <span
          className={`font-display ${
            compact ? 'text-[1.06rem]' : 'text-[1.22rem]'
          } font-extrabold tracking-[-0.02em] ${
            isDarkBg ? 'text-white' : 'text-[#0A1D42]'
          }`}
        >
          CodeBridge
        </span>
        <span
          className={`font-display ${
            compact ? 'text-[0.98rem]' : 'text-[1.12rem]'
          } font-bold tracking-[-0.015em] ${
            isDarkBg ? 'text-[#A8D1FF]' : 'text-[#164A9A]'
          }`}
        >
          Academy
        </span>
      </div>
    </div>
  )
}

export function PythonLogo({ className = 'h-12 w-12' }) {
  return (
    <svg viewBox="0 0 110 110" className={className} xmlns="http://www.w3.org/2000/svg" aria-label="Python">
      <defs>
        <linearGradient id="pyBlue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#387EB8" />
          <stop offset="100%" stopColor="#1D5C96" />
        </linearGradient>
        <linearGradient id="pyYellow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE052" />
          <stop offset="100%" stopColor="#FFC331" />
        </linearGradient>
      </defs>
      <path
        d="M54.3 9.5c-22.8 0-21.4 9.9-21.4 9.9l.03 10.25h21.8v3.08H24.3S9.7 31.1 9.7 54.1c0 23 12.7 22.2 12.7 22.2h7.6V65.6s-.41-12.7 12.5-12.7h21.6s12.1.2 12.1-11.7V21.5s1.84-12-21.9-12zm-12 6.9a3.9 3.9 0 1 1 0 7.8 3.9 3.9 0 0 1 0-7.8z"
        fill="url(#pyBlue)"
      />
      <path
        d="M55.7 100.5c22.8 0 21.4-9.9 21.4-9.9l-.03-10.25h-21.8v-3.08h30.43s14.6 1.63 14.6-21.37c0-23-12.7-22.2-12.7-22.2h-7.6v10.7s.41 12.7-12.5 12.7H45.9s-12.1-.2-12.1 11.7v19.7s-1.84 12 21.9 12zm12-6.9a3.9 3.9 0 1 1 0-7.8 3.9 3.9 0 0 1 0 7.8z"
        fill="url(#pyYellow)"
      />
    </svg>
  )
}

export function DjangoBadge({ className = '' }) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl bg-[#092E20] px-3.5 py-1.5 shadow-md ring-1 ring-white/15 ${className}`}
      aria-label="Django"
    >
      <span className="font-display text-lg font-extrabold tracking-tight text-white">
        django
      </span>
    </div>
  )
}

export function ReactLogo({ className = 'h-12 w-12', color = '#61DAFB' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="React">
      <circle cx="50" cy="50" r="8.2" fill={color} />
      <g stroke={color} strokeWidth="4.4">
        <ellipse cx="50" cy="50" rx="40" ry="15.5" />
        <ellipse cx="50" cy="50" rx="40" ry="15.5" transform="rotate(60 50 50)" />
        <ellipse cx="50" cy="50" rx="40" ry="15.5" transform="rotate(120 50 50)" />
      </g>
    </svg>
  )
}
