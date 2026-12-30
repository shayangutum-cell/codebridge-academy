import { Code2 } from 'lucide-react'
import codeBackdropImg from '../assets/code-backdrop.jpg'
import courseWebdevImg from '../assets/course-webdev.jpg'
import { PythonLogo, ReactLogo } from './BrandMark'
import CourseCard from './CourseCard'

const courses = [
  {
    slug: 'python-programming',
    title: 'Python Programming',
    description:
      'Master Python from core fundamentals to practical scripting and problem solving.',
    duration: '3 Months',
    level: 'Beginner',
    featured: false,
    renderBanner: () => (
      <div className="relative flex h-full w-full items-center justify-center bg-[#0A3875]">
        <img
          src={codeBackdropImg}
          alt="Python code background"
          className="absolute inset-0 h-full w-full object-cover opacity-55 mix-blend-luminosity transition-transform duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#126BC5]/80 via-[#0C4C96]/70 to-[#082B59]/85"
        />
        <PythonLogo className="relative z-10 h-20 w-20 drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-105" />
      </div>
    ),
  },
  {
    slug: 'django-framework',
    title: 'Django Framework',
    description:
      'Build powerful, secure backend web applications and REST APIs with Django.',
    duration: '3 Months',
    level: 'Intermediate',
    featured: false,
    renderBanner: () => (
      <div className="relative flex h-full w-full items-center justify-center bg-[#092E20]">
        <img
          src={codeBackdropImg}
          alt="Django backend code background"
          className="absolute inset-0 h-full w-full object-cover opacity-45 mix-blend-luminosity transition-transform duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#0F5132]/85 via-[#0B3D28]/80 to-[#062418]/90"
        />
        <span className="relative z-10 font-display text-[2.35rem] font-extrabold tracking-tight text-white drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-105">
          django
        </span>
      </div>
    ),
  },
  {
    slug: 'react-development',
    title: 'React Development',
    description:
      'Create modern, responsive, and dynamic frontend web apps with React.',
    duration: '3 Months',
    level: 'Intermediate',
    featured: false,
    renderBanner: () => (
      <div className="relative flex h-full w-full items-center justify-center bg-[#082B59]">
        <img
          src={codeBackdropImg}
          alt="React frontend code background"
          className="absolute inset-0 h-full w-full object-cover opacity-50 transition-transform duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#0B3B78]/85 via-[#082B59]/80 to-[#051B3B]/90"
        />
        <ReactLogo className="relative z-10 h-20 w-20 drop-shadow-[0_0_20px_rgba(97,218,251,0.45)] transition-transform duration-300 group-hover:scale-105" />
      </div>
    ),
  },
  {
    slug: 'complete-web-development',
    title: 'Complete Web Development',
    description:
      'Our flagship full-stack track guiding you from fundamentals to production apps.',
    learningPath: 'Python Basics \u2192 Django \u2192 React',
    duration: '6 Months',
    level: 'Beginner',
    featured: true,
    renderBanner: () => (
      <div className="relative flex h-full w-full items-center justify-center bg-[#DCEBFF]">
        <img
          src={courseWebdevImg}
          alt="Complete Web Development laptop workspace"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center pb-6 pl-4"
        >
          <Code2
            className="h-11 w-11 text-white drop-shadow-[0_4px_12px_rgba(8,43,89,0.5)]"
            strokeWidth={2.5}
          />
        </div>
      </div>
    ),
  },
]

export default function PopularCourses() {
  return (
    <section id="courses" className="pb-12 pt-14 sm:pb-14 sm:pt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header with subtle flanking horizontal lines matching reference */}
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-[1.5px] w-10 bg-gradient-to-r from-transparent to-[#126BC5]/60 sm:w-14"
            />
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#126BC5] sm:text-sm">
              Our Courses
            </span>
            <span
              aria-hidden="true"
              className="h-[1.5px] w-10 bg-gradient-to-l from-transparent to-[#126BC5]/60 sm:w-14"
            />
          </div>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#082B59] sm:text-3xl lg:text-[2.1rem]">
            Popular Programming Courses
          </h2>
        </div>

        {/* Four Responsive Course Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((course) => (
            <CourseCard key={course.slug} course={course} />
          ))}
        </div>
      </div>
    </section>
  )
}
