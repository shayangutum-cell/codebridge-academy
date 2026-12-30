import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  GraduationCap,
  Layers,
  ListChecks,
  Star,
  Tag,
  Users,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CourseThumbnail from '../components/courses/CourseThumbnail'
import { useAdmissionModal } from '../hooks/useAdmissionModal'
import { extractApiError } from '../services/api'
import {
  fetchCourseBySlug,
  formatCoursePricePKR,
} from '../services/courseService'

export default function CourseDetail() {
  const { slug } = useParams()
  const { openModal } = useAdmissionModal()

  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openModuleIdx, setOpenModuleIdx] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchCourseBySlug(slug)
      .then((data) => {
        if (!cancelled) {
          setCourse(data)
          setError('')
          setOpenModuleIdx(0)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCourse(null)
          setError(
            err?.response?.status === 404
              ? 'This course is no longer available or has not been published yet.'
              : extractApiError(err, 'Unable to load course details.').message,
          )
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [slug])

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F4F8FF]">
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6">
            <div className="h-56 rounded-3xl bg-[#DCE8FA]" />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <div className="h-44 rounded-2xl bg-white" />
                <div className="h-60 rounded-2xl bg-white" />
              </div>
              <div className="h-80 rounded-2xl bg-white lg:col-span-4" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (!course) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F4F8FF]">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 py-20">
          <div className="w-full max-w-lg rounded-3xl border border-[#DCE8FA] bg-white p-8 text-center shadow-[0_14px_40px_rgba(8,43,89,0.08)]">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF2F2] text-[#DC2626]">
              <AlertCircle className="h-7 w-7" />
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[#082B59]">
              Course Not Found
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6280]">
              {error}
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/courses"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#126BC5] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#0E56A3]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Browse All Courses</span>
              </Link>
              <button
                type="button"
                onClick={() => openModal()}
                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#FFD21F] px-6 py-2.5 text-sm font-extrabold text-[#082B59] hover:bg-[#F2C40F]"
              >
                Enroll Now
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const curriculum = Array.isArray(course.curriculum) ? course.curriculum : []
  const outcomes = Array.isArray(course.learning_outcomes)
    ? course.learning_outcomes
    : []
  const prerequisites = Array.isArray(course.prerequisites)
    ? course.prerequisites
    : []
  const priceLabel = formatCoursePricePKR(course.fee)

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F8FF]">
      <Navbar />

      {/* Navy Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#082B59] via-[#0E4A8F] to-[#126BC5] py-10 text-white sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#CBE2FF]"
          >
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-white/50" />
            <Link to="/courses" className="hover:text-white">
              Courses
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-white/50" />
            <span className="text-white">{course.title}</span>
          </nav>

          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white ring-1 ring-white/20">
                <Tag className="h-3 w-3 text-[#FFD21F]" />
                {course.category || 'Programming'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white ring-1 ring-white/20">
                <BarChart3 className="h-3 w-3 text-[#FFD21F]" />
                {course.level}
              </span>
              {course.is_featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD21F] px-3 py-1 text-xs font-extrabold text-[#082B59]">
                  <Star className="h-3 w-3 fill-[#082B59]" />
                  Featured Course
                </span>
              )}
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {course.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[#E3F0FF] sm:text-base">
              {course.short_description || course.description}
            </p>

            {/* Key Stats Row */}
            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs font-semibold text-[#E3F0FF] sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#FFD21F]" />
                Duration: <strong className="text-white">{course.duration}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BarChart3 className="h-4 w-4 text-[#FFD21F]" />
                Level: <strong className="text-white">{course.level}</strong>
              </span>
              {course.enrolled_students_count > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-[#FFD21F]" />
                  <strong className="text-white">
                    {course.enrolled_students_count}
                  </strong>{' '}
                  Enrolled Student{course.enrolled_students_count === 1 ? '' : 's'}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Two-Column Course Detail Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Main Content (8 cols) */}
          <div className="space-y-6 lg:col-span-8">
            {/* Course Overview */}
            <section className="rounded-2xl border border-[#DCE8FA] bg-white p-6 shadow-[0_6px_24px_rgba(8,43,89,0.04)] sm:p-7">
              <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-[#082B59]">
                <BookOpen className="h-5 w-5 text-[#126BC5]" />
                <span>Course Overview</span>
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#2C4566]">
                {course.description}
              </p>
              {course.learning_path && (
                <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#EAF3FF] px-3.5 py-2 text-xs font-bold text-[#126BC5]">
                  <Layers className="h-4 w-4" />
                  <span>Learning Path: {course.learning_path}</span>
                </div>
              )}
            </section>

            {/* Learning Outcomes */}
            {outcomes.length > 0 && (
              <section className="rounded-2xl border border-[#DCE8FA] bg-white p-6 shadow-[0_6px_24px_rgba(8,43,89,0.04)] sm:p-7">
                <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-[#082B59]">
                  <Award className="h-5 w-5 text-[#126BC5]" />
                  <span>What You Will Learn</span>
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {outcomes.map((item, idx) => (
                    <li
                      key={`${idx}-${item}`}
                      className="flex items-start gap-2.5 rounded-xl border border-[#EDF3FC] bg-[#FAFCFF] p-3.5 text-sm text-[#102A50]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#126BC5]" />
                      <span className="leading-snug">{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Structured Curriculum Accordion */}
            <section className="rounded-2xl border border-[#DCE8FA] bg-white p-6 shadow-[0_6px_24px_rgba(8,43,89,0.04)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-[#082B59]">
                  <ListChecks className="h-5 w-5 text-[#126BC5]" />
                  <span>Course Curriculum</span>
                </h2>
                {curriculum.length > 0 && (
                  <span className="rounded-full bg-[#EAF3FF] px-3 py-1 text-xs font-bold text-[#126BC5]">
                    {curriculum.length} Module{curriculum.length === 1 ? '' : 's'}
                  </span>
                )}
              </div>

              {curriculum.length === 0 ? (
                <p className="mt-3 text-sm text-[#4A6280]">
                  Detailed curriculum syllabus will be shared during orientation.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {curriculum.map((mod, idx) => {
                    const isOpen = openModuleIdx === idx
                    const topics = Array.isArray(mod.topics) ? mod.topics : []
                    return (
                      <div
                        key={`${idx}-${mod.title}`}
                        className="overflow-hidden rounded-xl border border-[#DCE8FA] bg-[#FAFCFF]"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setOpenModuleIdx(isOpen ? -1 : idx)
                          }
                          aria-expanded={isOpen}
                          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#F0F6FF]"
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#126BC5] text-xs font-extrabold text-white">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="font-display text-sm font-bold text-[#082B59] sm:text-[15px]">
                              {mod.title}
                            </span>
                          </div>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-[#126BC5] transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {isOpen && topics.length > 0 && (
                          <ul className="space-y-2 border-t border-[#E6EFFC] bg-white px-5 py-4 text-sm text-[#2C4566]">
                            {topics.map((topic, tIdx) => (
                              <li
                                key={`${tIdx}-${topic}`}
                                className="flex items-start gap-2.5"
                              >
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#126BC5]" />
                                <span className="leading-relaxed">{topic}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </section>

            {/* Prerequisites */}
            {prerequisites.length > 0 && (
              <section className="rounded-2xl border border-[#DCE8FA] bg-white p-6 shadow-[0_6px_24px_rgba(8,43,89,0.04)] sm:p-7">
                <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-[#082B59]">
                  <GraduationCap className="h-5 w-5 text-[#126BC5]" />
                  <span>Prerequisites</span>
                </h2>
                <ul className="mt-3.5 space-y-2.5 text-sm text-[#2C4566]">
                  {prerequisites.map((req, idx) => (
                    <li
                      key={`${idx}-${req}`}
                      className="flex items-start gap-2.5"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                      <span className="leading-relaxed">{req}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Right Sticky Enrollment Summary Card (4 cols) */}
          <aside className="lg:sticky lg:top-24 lg:col-span-4">
            <div className="overflow-hidden rounded-2xl border border-[#DCE8FA] bg-white shadow-[0_14px_38px_rgba(8,43,89,0.09)]">
              <div className="aspect-[16/10] w-full overflow-hidden">
                <CourseThumbnail course={course} className="h-full w-full" />
              </div>

              <div className="p-6">
                <div className="flex items-baseline justify-between gap-2 border-b border-[#EDF3FC] pb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#5A708D]">
                    Course Fee
                  </span>
                  <span className="font-display text-2xl font-extrabold text-[#082B59]">
                    {priceLabel}
                  </span>
                </div>

                <dl className="mt-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <dt className="font-semibold text-[#5A708D]">Category</dt>
                    <dd className="font-bold text-[#082B59]">
                      {course.category || 'Programming'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="font-semibold text-[#5A708D]">Duration</dt>
                    <dd className="font-bold text-[#082B59]">
                      {course.duration}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="font-semibold text-[#5A708D]">
                      Difficulty Level
                    </dt>
                    <dd className="font-bold text-[#082B59]">{course.level}</dd>
                  </div>
                </dl>

                <div className="mt-5 space-y-2 rounded-xl bg-[#F4F8FF] p-3.5 text-xs text-[#2C4566]">
                  <p className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#126BC5]" />
                    <span>Hands-on real-world coding projects</span>
                  </p>
                  <p className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#126BC5]" />
                    <span>Instructor feedback &amp; Student Portal access</span>
                  </p>
                  <p className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#126BC5]" />
                    <span>Quick enrollment — no password setup needed</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openModal(course.title)}
                  className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FFD21F] px-6 py-3.5 text-sm font-extrabold text-[#082B59] shadow-[0_8px_20px_rgba(255,210,31,0.34)] transition-all hover:bg-[#F2C40F] active:scale-[0.99]"
                >
                  <span>Enroll Now</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
                </button>

                <Link
                  to="/courses"
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#CBD8EA] bg-white px-4 py-2.5 text-xs font-bold text-[#082B59] transition-colors hover:border-[#126BC5] hover:bg-[#F4F8FF] hover:text-[#126BC5]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to All Courses</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  )
}
