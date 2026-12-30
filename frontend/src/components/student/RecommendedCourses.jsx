import { Link } from 'react-router-dom'
import { ArrowRight, Trophy } from 'lucide-react'
import { PythonLogo, ReactLogo } from '../BrandMark'
import { recommendedCourses } from '../../data/studentMockData'

function CourseTechIcon({ tech }) {
  if (tech === 'python') {
    return <PythonLogo className="h-11 w-11" />
  }

  if (tech === 'django') {
    return (
      <div
        className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#092E20] shadow-xs"
        aria-label="Django"
      >
        <span className="font-display text-xl font-extrabold tracking-tight text-white">
          dj
        </span>
      </div>
    )
  }

  return <ReactLogo className="h-11 w-11" color="#38BDF8" />
}

export default function RecommendedCourses({ courses = recommendedCourses }) {
  return (
    <section className="flex h-full flex-col rounded-2xl border border-[#E4EDF8] bg-white p-5 shadow-[0_4px_18px_rgba(8,43,89,0.04)]">
      {/* Header */}
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF7D6] text-[#D99B00]">
          <Trophy className="h-4 w-4" strokeWidth={2.2} />
        </span>
        <h2 className="font-display text-[17px] font-bold text-[#082B59]">
          Recommended Courses
        </h2>
      </div>

      {/* Three Compact Course Cards */}
      <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
        {courses.map((course) => (
          <article
            key={course.id}
            className="group flex flex-col items-center rounded-xl border border-[#E6EFFA] bg-[#FBFCFF] px-3 py-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B5D2F6] hover:bg-white hover:shadow-[0_10px_22px_rgba(18,107,197,0.1)]"
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center">
              <CourseTechIcon tech={course.tech} />
            </div>

            <h3 className="font-display text-[13.5px] font-extrabold leading-snug text-[#082B59]">
              {course.title}
            </h3>

            <p className="mt-1 text-[11.5px] leading-relaxed text-[#4A6280]">
              {course.description}
            </p>

            <div className="mt-auto pt-3.5 w-full">
              <Link
                to={`/courses/${course.slug}`}
                className="inline-flex w-full items-center justify-center gap-1 rounded-full border border-[#96C0F0] bg-white px-3 py-1.5 text-xs font-bold text-[#082B59] transition-all hover:border-[#126BC5] hover:bg-[#126BC5] hover:text-white active:scale-[0.98]"
              >
                <span>Explore</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
