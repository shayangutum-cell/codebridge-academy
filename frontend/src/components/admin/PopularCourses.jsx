import { Link } from 'react-router-dom'
import { ArrowRight, Code2, Trophy } from 'lucide-react'
import { PythonLogo, ReactLogo } from '../BrandMark'
import { popularCourses } from '../../data/adminMockData'

function CourseTechIcon({ tech }) {
  switch (tech) {
    case 'python':
      return (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F8FF]">
          <PythonLogo className="h-7 w-7" />
        </div>
      )
    case 'django':
      return (
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#092E20] shadow-xs"
          aria-label="Django"
        >
          <span className="font-display text-[11px] font-extrabold tracking-tight text-white">
            django
          </span>
        </div>
      )
    case 'react':
      return (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF9FF]">
          <ReactLogo className="h-7 w-7" />
        </div>
      )
    case 'webdev':
    default:
      return (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1A73E8] to-[#082B59] text-white shadow-xs">
          <Code2 className="h-5 w-5" strokeWidth={2.4} />
        </div>
      )
  }
}

export default function PopularCourses({ liveCourses = null }) {
  const items = Array.isArray(liveCourses) ? liveCourses : popularCourses
  return (
    <section className="flex h-full flex-col rounded-2xl border border-[#E4EDF8] bg-white p-5 shadow-[0_2px_10px_rgba(8,43,89,0.04)]">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF7D6] text-[#D99B00]">
            <Trophy className="h-4.5 w-4.5" />
          </span>
          <h2 className="font-display text-[16px] font-bold text-[#082B59]">
            Popular Courses
          </h2>
        </div>

        <Link
          to="/admin/courses"
          className="inline-flex items-center gap-1 text-xs font-bold text-[#126BC5] transition-colors hover:text-[#082B59]"
        >
          <span>View All</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Course List */}
      <ul className="flex flex-1 flex-col justify-between divide-y divide-[#EEF4FB]">
        {items.map((course) => (
          <li key={course.id} className="py-3 first:pt-1 last:pb-0">
            <Link
              to={course.to}
              className="group flex items-center justify-between gap-3 rounded-xl px-1.5 py-0.5 transition-colors hover:bg-[#F7FAFF]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <CourseTechIcon tech={course.tech} />
                <span className="truncate text-[14px] font-semibold text-[#082B59] transition-colors group-hover:text-[#126BC5]">
                  {course.name}
                </span>
              </div>

              <span className="shrink-0 rounded-lg bg-[#EAF3FF] px-2.5 py-1 text-xs font-bold text-[#126BC5]">
                {course.enrolled} {Array.isArray(liveCourses) ? 'Apps' : 'Enrolled'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
