import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, Clock, Star } from 'lucide-react'

export default function CourseCard({ course }) {
  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-white p-3.5 shadow-[0_8px_28px_rgba(8,43,89,0.06)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_38px_rgba(18,107,197,0.14)] ${
        course.featured
          ? 'border-[#126BC5]/45 ring-1 ring-[#126BC5]/15'
          : 'border-[#DCE8FA] hover:border-[#B5D2F6]'
      }`}
    >
      {/* Course Banner / Illustration Header */}
      <div className="relative h-[142px] w-full overflow-hidden rounded-xl">
        {course.renderBanner()}

        {course.featured && (
          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#FFD21F] px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide text-[#082B59] shadow-sm">
            <Star className="h-3 w-3 fill-[#082B59]" />
            Flagship
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-4">
        <h3 className="font-display text-[17.5px] font-extrabold leading-snug text-[#082B59] transition-colors group-hover:text-[#126BC5]">
          {course.title}
        </h3>

        <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#102A50]/75">
          {course.description}
        </p>

        {/* Flagship Learning Path Pill when present */}
        {course.learningPath && (
          <div className="mt-2.5 inline-flex items-center self-start rounded-lg bg-[#EAF3FF] px-2.5 py-1 text-[11.5px] font-bold text-[#126BC5] ring-1 ring-[#126BC5]/15">
            {course.learningPath}
          </div>
        )}

        {/* Metadata Row + Action Button pinned cleanly to bottom */}
        <div className="mt-auto pt-4">
          <div className="mb-3.5 flex items-center justify-between gap-2 border-t border-[#EDF3FC] pt-3 text-[12.5px] font-semibold text-[#102A50]/80">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#126BC5]" />
              {course.duration}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BarChart3 className="h-3.5 w-3.5 text-[#126BC5]" />
              {course.level}
            </span>
          </div>

          <Link
            to={`/courses/${course.slug}`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#126BC5] to-[#0E5AA8] px-4 py-2.5 text-[13.5px] font-bold text-white shadow-[0_6px_16px_rgba(18,107,197,0.22)] transition-all hover:from-[#1676D8] hover:to-[#126BC5] hover:shadow-[0_10px_20px_rgba(18,107,197,0.3)] active:scale-[0.98]"
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  )
}
