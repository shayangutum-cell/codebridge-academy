import { Code2 } from 'lucide-react'
import codeBackdropImg from '../../assets/code-backdrop.jpg'
import courseWebdevImg from '../../assets/course-webdev.jpg'
import { PythonLogo, ReactLogo } from '../BrandMark'

export default function CourseThumbnail({ course, className = '' }) {
  const imageSrc = course?.image_url || course?.image || ''
  const slug = String(course?.slug || '').toLowerCase()
  const title = String(course?.title || 'CodeBridge Course')

  if (imageSrc) {
    return (
      <div className={`relative overflow-hidden bg-[#082B59] ${className}`}>
        <img
          src={imageSrc}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    )
  }

  if (slug.includes('python')) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-[#0A3875] ${className}`}
      >
        <img
          src={codeBackdropImg}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover opacity-55 mix-blend-luminosity transition-transform duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#126BC5]/80 via-[#0C4C96]/70 to-[#082B59]/85"
        />
        <PythonLogo className="relative z-10 h-16 w-16 drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-105" />
      </div>
    )
  }

  if (slug.includes('django')) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-[#092E20] ${className}`}
      >
        <img
          src={codeBackdropImg}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover opacity-45 mix-blend-luminosity transition-transform duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#0F5132]/85 via-[#0B3D28]/80 to-[#062418]/90"
        />
        <span className="relative z-10 font-display text-4xl font-extrabold tracking-tight text-white drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-105">
          django
        </span>
      </div>
    )
  }

  if (slug.includes('react')) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-[#082B59] ${className}`}
      >
        <img
          src={codeBackdropImg}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover opacity-50 transition-transform duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#0B3B78]/85 via-[#082B59]/80 to-[#051B3B]/90"
        />
        <ReactLogo className="relative z-10 h-16 w-16 drop-shadow-[0_0_20px_rgba(97,218,251,0.45)] transition-transform duration-300 group-hover:scale-105" />
      </div>
    )
  }

  if (slug.includes('web')) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-[#DCEBFF] ${className}`}
      >
        <img
          src={courseWebdevImg}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center pb-4 pl-3"
        >
          <Code2
            className="h-10 w-10 text-white drop-shadow-[0_4px_12px_rgba(8,43,89,0.5)]"
            strokeWidth={2.5}
          />
        </div>
      </div>
    )
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#082B59] via-[#0E4A8F] to-[#126BC5] ${className}`}
    >
      <img
        src={codeBackdropImg}
        alt={title}
        className="absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-luminosity transition-transform duration-500 group-hover:scale-105"
      />
      <div className="relative z-10 flex flex-col items-center gap-1.5 text-center text-white">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-xs">
          <Code2 className="h-6 w-6 text-[#FFD21F]" strokeWidth={2.3} />
        </span>
        <span className="px-4 text-xs font-bold tracking-wide text-white/90">
          {course?.category || 'CodeBridge Academy'}
        </span>
      </div>
    </div>
  )
}
