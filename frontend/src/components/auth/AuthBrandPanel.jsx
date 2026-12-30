import heroStudentsImg from '../../assets/hero-students.jpg'
import { CodeBridgeLogo, PythonLogo, ReactLogo } from '../BrandMark'

const panelCopy = {
  login: {
    headingWhite: 'Welcome',
    headingYellow: 'Back!',
    description: 'Sign in to continue your learning journey with us.',
    imageObjectPos: 'object-[46%_40%]',
    imageAlt: 'CodeBridge Academy student coding on a laptop',
  },
  register: {
    headingWhite: 'Join Our',
    headingYellow: 'Academy',
    description: 'Build skills, achieve your goals and shape your future.',
    imageObjectPos: 'object-[68%_42%]',
    imageAlt: 'CodeBridge Academy student studying with a laptop',
  },
  forgot: {
    headingWhite: 'Reset',
    headingYellow: 'Password',
    description: 'Recover access to your CodeBridge Academy student account.',
    imageObjectPos: 'object-[46%_40%]',
    imageAlt: 'CodeBridge Academy student with laptop',
  },
}

export default function AuthBrandPanel({ variant = 'login' }) {
  const copy = panelCopy[variant] || panelCopy.login

  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#061F46] via-[#0A3574] to-[#126BC5] text-white">
      {/* Subtle diagonal navy/blue light depth matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -right-24 -top-16 h-64 w-64 rounded-full bg-[#3BA0FF]/20 blur-3xl" />
        <div className="absolute -left-20 top-1/3 h-64 w-64 rounded-full bg-[#041533]/55 blur-2xl" />
        <svg
          className="absolute inset-0 h-full w-full opacity-20"
          viewBox="0 0 400 620"
          preserveAspectRatio="none"
          fill="none"
        >
          <path d="M260 0L400 0V300L160 440L260 0Z" fill="#3CA2FF" />
          <path d="M0 360L400 180V620H0V360Z" fill="#0B4AA0" fillOpacity="0.55" />
        </svg>
      </div>

      {/* Top Brand Logo + Tagline + Dual-Tone Heading */}
      <div className="relative z-10 px-6 pt-7 sm:px-8 sm:pt-8">
        <CodeBridgeLogo variant="dark" />

        {/* Subtle golden accent bar matching reference */}
        <div
          aria-hidden="true"
          className="mt-3.5 h-[2px] w-28 rounded-full bg-gradient-to-r from-[#FFD21F] via-[#FFD21F]/70 to-transparent"
        />

        <p className="mt-3 text-[12.5px] font-medium leading-relaxed text-[#DCEBFF]/90">
          Learn to Code | Build Real Projects | Launch Your Career
        </p>

        <h2 className="mt-6 font-display text-[1.85rem] font-extrabold leading-tight tracking-tight sm:text-[2rem]">
          <span className="text-white">{copy.headingWhite} </span>
          <span className="text-[#FFD21F]">{copy.headingYellow}</span>
        </h2>

        <p className="mt-2 max-w-[270px] text-[13.5px] leading-relaxed text-[#DCEBFF]/85">
          {copy.description}
        </p>
      </div>

      {/* Bottom Student Photography + Floating Tech Icons + Yellow/Blue Wave */}
      <div className="relative z-10 mt-6 flex flex-1 flex-col justify-end">
        <div className="relative mx-auto w-full px-5 pb-9 pt-4">
          {/* Floating Python Badge (Left) */}
          <div
            aria-hidden="true"
            className="animate-float-slow absolute left-5 top-2 z-30 flex h-11 w-11 items-center justify-center rounded-xl bg-white/12 p-1.5 backdrop-blur-sm ring-1 ring-white/20 shadow-lg"
          >
            <PythonLogo className="h-full w-full" />
          </div>

          {/* Floating Django Badge (Top Right) */}
          <div
            aria-hidden="true"
            className="animate-float-medium absolute right-5 top-0 z-30 flex h-10 w-10 items-center justify-center rounded-xl bg-[#092E20] shadow-lg ring-1 ring-white/20"
          >
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              dj
            </span>
          </div>

          {/* Floating React Atom (Mid Right) */}
          <div
            aria-hidden="true"
            className="animate-float-delayed absolute right-4 top-16 z-30 drop-shadow-[0_0_14px_rgba(97,218,251,0.85)]"
          >
            <ReactLogo className="animate-react-spin h-11 w-11" color="#7DD3FC" />
          </div>

          {/* Framed Student Image blended gracefully into the blue panel */}
          <div className="relative mx-auto overflow-hidden rounded-2xl border border-white/15 bg-[#0A3574] shadow-[0_18px_40px_rgba(4,16,38,0.45)]">
            <img
              src={heroStudentsImg}
              alt={copy.imageAlt}
              className={`h-[215px] w-full object-cover ${copy.imageObjectPos} lg:h-[235px]`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#082B59]/50 via-transparent to-[#082B59]/15"
            />
          </div>
        </div>

        {/* Sweeping Bright Yellow + Royal Blue Bottom Wave matching reference */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 72"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 h-[56px] w-full"
          fill="none"
        >
          <path
            d="M0 10C92 52 218 58 400 18V72H0V10Z"
            fill="#FFD21F"
          />
          <path
            d="M0 24C104 62 232 64 400 28V72H0V24Z"
            fill="#126BC5"
          />
        </svg>
      </div>
    </div>
  )
}
