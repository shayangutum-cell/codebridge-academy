import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Code2, Compass } from 'lucide-react'
import courseWebdevImg from '../../assets/course-webdev.jpg'
import { mockStudent } from '../../data/studentMockData'

export default function LearningProgress({ student = mockStudent }) {
  const enrolledCourse = student.isEnrolled ? student.enrolledCourse : null
  const progress = enrolledCourse
    ? Math.max(0, Math.min(100, enrolledCourse.progressPercent))
    : 0

  // SVG circular gauge geometry
  const radius = 44
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (progress / 100) * circumference

  return (
    <section className="flex h-full flex-col rounded-2xl border border-[#E4EDF8] bg-white p-5 shadow-[0_4px_18px_rgba(8,43,89,0.04)]">
      {/* Card Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF3FF] text-[#126BC5]">
            <BookOpen className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <h2 className="font-display text-[17px] font-bold text-[#082B59]">
            My Learning Progress
          </h2>
        </div>

        <Link
          to="/student/courses"
          className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#126BC5] transition-colors hover:text-[#082B59]"
        >
          <span>View My Courses</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Conditional Content: Only show progress when student is enrolled */}
      {enrolledCourse ? (
        <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-xl border border-[#E6F0FC] bg-gradient-to-r from-[#F9FBFF] via-[#F2F7FF] to-[#DFEEFF] sm:flex-row sm:items-center">
          {/* Left & Center Progress Content */}
          <div className="relative z-10 flex flex-1 flex-col items-center gap-5 p-5 sm:flex-row sm:items-center sm:p-5">
            {/* Circular Progress Indicator */}
            <div className="flex shrink-0 flex-col items-center">
              <div className="relative h-[108px] w-[108px]">
                <svg
                  viewBox="0 0 108 108"
                  className="h-full w-full -rotate-90"
                  role="img"
                  aria-label={`${progress}% overall progress`}
                >
                  <circle
                    cx="54"
                    cy="54"
                    r={radius}
                    fill="none"
                    stroke="#DCE8F9"
                    strokeWidth="9"
                  />
                  <circle
                    cx="54"
                    cy="54"
                    r={radius}
                    fill="none"
                    stroke="#126BC5"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-[stroke-dashoffset] duration-700 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-display text-[1.45rem] font-extrabold text-[#082B59]">
                    {progress}%
                  </span>
                </div>
              </div>
              <span className="mt-1.5 text-xs font-semibold text-[#3C5578]">
                Overall Progress
              </span>
            </div>

            {/* Course Details + Horizontal Bar + Continue CTA */}
            <div className="w-full min-w-0 text-center sm:text-left">
              <h3 className="font-display text-[18px] font-extrabold text-[#082B59]">
                {enrolledCourse.name}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#4A6280] sm:text-[13px]">
                {enrolledCourse.subtitle}
              </p>

              {/* Horizontal Progress Bar */}
              <div className="mt-3.5 flex items-center gap-3">
                <div
                  className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#DCE8F9]"
                  role="progressbar"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${enrolledCourse.name} completion`}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#1A78E5] to-[#126BC5] transition-all duration-700"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="shrink-0 text-xs font-bold text-[#082B59]">
                  {progress}%
                </span>
              </div>

              <div className="mt-4">
                <Link
                  to="/student/courses"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#1A73E8] to-[#126BC5] px-5 py-2 text-[13px] font-bold text-white shadow-[0_6px_16px_rgba(18,107,197,0.26)] transition-all hover:-translate-y-0.5 hover:from-[#207EF4] hover:to-[#126BC5] active:scale-[0.98]"
                >
                  <span>Continue Learning</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right-Side Laptop & Plant Visual matching reference card */}
          <div className="relative hidden h-full min-h-[188px] w-[190px] shrink-0 overflow-hidden md:block xl:w-[215px]">
            <img
              src={courseWebdevImg}
              alt="Laptop workspace for Web Development course"
              className="h-full w-full object-cover object-center"
            />
            {/* Soft left gradient fade so visual blends seamlessly into card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#EBF3FF] via-[#EBF3FF]/25 to-transparent"
            />
            {/* Subtle blue tint + crisp </> icon on the laptop screen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center pb-6 pl-4"
            >
              <Code2
                className="h-8 w-8 text-white drop-shadow-[0_3px_10px_rgba(8,43,89,0.5)]"
                strokeWidth={2.5}
              />
            </div>
          </div>
        </div>
      ) : (
        /* Clean empty state when student is not enrolled in any course */
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#C7DCF6] bg-[#F8FBFF] px-6 py-10 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#126BC5]">
            <Compass className="h-6 w-6" />
          </div>
          <h3 className="font-display text-base font-bold text-[#082B59]">
            Not Enrolled in a Course Yet
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#4A6280]">
            Once your admission is approved and you enroll in a program, your
            learning progress will appear here.
          </p>
          <Link
            to="/courses"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#126BC5] px-5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#0E56A3]"
          >
            <span>Explore Courses</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </section>
  )
}
