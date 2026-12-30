import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Clock,
  Filter,
  Search,
  Sparkles,
  Star,
  Tag,
  X,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CourseThumbnail from '../components/courses/CourseThumbnail'
import { useAdmissionModal } from '../hooks/useAdmissionModal'
import { extractApiError } from '../services/api'
import {
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  fetchPublishedCourses,
  formatCoursePricePKR,
} from '../services/courseService'

export default function Courses() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { openModal } = useAdmissionModal()

  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const urlQuery = searchParams.get('q') || ''
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery)
  const [search, setSearch] = useState(urlQuery)
  const [category, setCategory] = useState(() => searchParams.get('category') || 'All')
  const [level, setLevel] = useState(() => searchParams.get('level') || 'All')
  const [featuredOnly, setFeaturedOnly] = useState(false)

  // Keep search input synced when visitor uses the Navbar search bar
  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery)
    setSearch(urlQuery)
  }

  useEffect(() => {
    let cancelled = false
    fetchPublishedCourses()
      .then((data) => {
        if (!cancelled) {
          setCourses(Array.isArray(data) ? data : [])
          setError('')
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            extractApiError(
              err,
              'Unable to load courses right now. Please try again shortly.',
            ).message,
          )
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const availableCategories = useMemo(() => {
    const set = new Set(COURSE_CATEGORIES)
    courses.forEach((c) => {
      if (c.category) set.add(c.category)
    })
    return ['All', ...Array.from(set)]
  }, [courses])

  const filteredCourses = useMemo(() => {
    const term = search.trim().toLowerCase()
    return courses.filter((course) => {
      if (category !== 'All' && (course.category || '').toLowerCase() !== category.toLowerCase()) {
        return false
      }
      if (level !== 'All' && (course.level || '').toLowerCase() !== level.toLowerCase()) {
        return false
      }
      if (featuredOnly && !course.is_featured) {
        return false
      }
      if (term) {
        const haystack = [
          course.title,
          course.short_description,
          course.description,
          course.category,
          course.learning_path,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(term)) return false
      }
      return true
    })
  }, [courses, search, category, level, featuredOnly])

  const hasActiveFilters =
    Boolean(search.trim()) || category !== 'All' || level !== 'All' || featuredOnly

  const clearFilters = () => {
    setSearch('')
    setCategory('All')
    setLevel('All')
    setFeaturedOnly(false)
    if (searchParams.toString()) {
      setSearchParams({})
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F8FF]">
      <Navbar />

      {/* Branded Navy-Blue Catalog Header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#082B59] via-[#0E4A8F] to-[#126BC5] py-12 text-white sm:py-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#FFD21F]/10 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#60A5FA]/15 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-1 text-xs font-bold tracking-wide text-[#FFD21F] ring-1 ring-white/20">
              <Sparkles className="h-3.5 w-3.5" />
              <span>CodeBridge Academy Catalog</span>
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
              Explore Our Programming Courses
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#DCEBFF] sm:text-base">
              Build practical software engineering skills through project-driven training,
              structured curricula, and expert mentor guidance.
            </p>

            {/* Primary Search Input */}
            <div className="mx-auto mt-7 max-w-2xl">
              <div className="flex items-center rounded-2xl border border-white/20 bg-white p-1.5 shadow-[0_14px_34px_rgba(4,20,46,0.28)]">
                <Search className="ml-3 h-5 w-5 shrink-0 text-[#126BC5]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search courses by name, topic, or technology (e.g., Python, Django, React)..."
                  aria-label="Search courses by name"
                  className="w-full bg-transparent px-3 py-2 text-sm text-[#082B59] placeholder-[#647B99] focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search query"
                    className="mr-1.5 inline-flex h-8 w-8 items-center justify-center rounded-xl text-[#5A708D] hover:bg-[#F4F8FF] hover:text-[#082B59]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {/* Filter Controls Card */}
        <div className="mb-8 rounded-2xl border border-[#DCE8FA] bg-white p-4 shadow-[0_6px_24px_rgba(8,43,89,0.05)] sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#465D7A]">
                <Filter className="h-3.5 w-3.5 text-[#126BC5]" />
                <span>Filter By</span>
              </span>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className="rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3.5 py-2 text-xs font-bold text-[#082B59] transition-colors focus:border-[#126BC5] focus:bg-white focus:outline-none"
              >
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>

              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                aria-label="Filter by difficulty level"
                className="rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3.5 py-2 text-xs font-bold text-[#082B59] transition-colors focus:border-[#126BC5] focus:bg-white focus:outline-none"
              >
                <option value="All">All Levels</option>
                {COURSE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setFeaturedOnly((prev) => !prev)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                  featuredOnly
                    ? 'border-[#F5C518] bg-[#FFF8DB] text-[#082B59]'
                    : 'border-[#DCE6F5] bg-[#FAFCFF] text-[#4A6280] hover:border-[#B6CEF0] hover:text-[#082B59]'
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 ${
                    featuredOnly ? 'fill-[#FFD21F] text-[#B45309]' : 'text-[#5A708D]'
                  }`}
                />
                <span>Featured</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 lg:justify-end">
              <p className="text-xs font-semibold text-[#4A6280]">
                Showing{' '}
                <span className="font-extrabold text-[#082B59]">
                  {filteredCourses.length}
                </span>{' '}
                course{filteredCourses.length === 1 ? '' : 's'}
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#EAF3FF] px-2.5 py-1.5 text-xs font-bold text-[#126BC5] hover:bg-[#D8E9FE]"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="mb-8 flex items-center gap-2.5 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-5 py-4 text-sm font-semibold text-[#B91C1C]"
          >
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl border border-[#DCE8FA] bg-white p-4"
              >
                <div className="aspect-[16/10] w-full rounded-xl bg-[#E6EFFC]" />
                <div className="mt-4 h-5 w-2/3 rounded bg-[#E6EFFC]" />
                <div className="mt-2 h-4 w-full rounded bg-[#F0F5FD]" />
                <div className="mt-1.5 h-4 w-4/5 rounded bg-[#F0F5FD]" />
                <div className="mt-6 h-10 w-full rounded-xl bg-[#E6EFFC]" />
              </div>
            ))}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="rounded-3xl border border-[#DCE8FA] bg-white px-6 py-16 text-center shadow-[0_8px_28px_rgba(8,43,89,0.05)]">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#126BC5]">
              <BookOpen className="h-7 w-7" />
            </div>
            <h2 className="font-display text-xl font-extrabold text-[#082B59]">
              No Matching Courses Found
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#4A6280]">
              Try adjusting your search keywords, category, or difficulty level to explore
              other available CodeBridge Academy courses.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#126BC5] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#0E56A3]"
              >
                Show All Published Courses
              </button>
            )}
          </div>
        ) : (
          /* Responsive Courses Grid */
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => {
              const summary = course.short_description || course.description
              const priceLabel = formatCoursePricePKR(course.fee)
              return (
                <article
                  key={course.id}
                  className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-white p-4 shadow-[0_8px_28px_rgba(8,43,89,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(18,107,197,0.14)] ${
                    course.is_featured
                      ? 'border-[#126BC5]/45 ring-1 ring-[#126BC5]/15'
                      : 'border-[#DCE8FA] hover:border-[#B5D2F6]'
                  }`}
                >
                  {/* Consistent 16:10 Course Thumbnail */}
                  <Link
                    to={`/courses/${course.slug}`}
                    className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl"
                  >
                    <CourseThumbnail course={course} className="h-full w-full" />

                    {/* Category & Featured Badges */}
                    <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#082B59]/85 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                        <Tag className="h-3 w-3 text-[#FFD21F]" />
                        {course.category || 'Programming'}
                      </span>
                    </div>

                    {course.is_featured && (
                      <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#FFD21F] px-2.5 py-1 text-[11px] font-extrabold text-[#082B59] shadow-sm">
                        <Star className="h-3 w-3 fill-[#082B59]" />
                        Featured
                      </span>
                    )}
                  </Link>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col px-1 pt-4">
                    <Link to={`/courses/${course.slug}`} className="focus:outline-none">
                      <h2 className="font-display text-lg font-extrabold leading-snug text-[#082B59] transition-colors group-hover:text-[#126BC5]">
                        {course.title}
                      </h2>
                    </Link>

                    <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-[#4A6280]">
                      {summary}
                    </p>

                    {course.learning_path && (
                      <div className="mt-3 inline-flex self-start rounded-lg bg-[#EAF3FF] px-2.5 py-1 text-[11.5px] font-bold text-[#126BC5]">
                        {course.learning_path}
                      </div>
                    )}

                    {/* Metadata + Price + CTAs pinned to bottom */}
                    <div className="mt-auto pt-4">
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EDF3FC] pt-3 text-xs font-semibold text-[#102A50]/80">
                        <div className="flex items-center gap-3.5">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#126BC5]" />
                            {course.duration}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <BarChart3 className="h-3.5 w-3.5 text-[#126BC5]" />
                            {course.level}
                          </span>
                        </div>
                        <span className="rounded-lg bg-[#F4F8FF] px-2.5 py-1 text-xs font-extrabold text-[#082B59]">
                          {priceLabel}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <Link
                          to={`/courses/${course.slug}`}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#CBD8EA] bg-white px-3 py-2.5 text-xs font-bold text-[#082B59] transition-colors hover:border-[#126BC5] hover:bg-[#F4F8FF] hover:text-[#126BC5]"
                        >
                          <span>View Details</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => openModal(course.title)}
                          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#FFD21F] px-3 py-2.5 text-xs font-extrabold text-[#082B59] shadow-xs transition-colors hover:bg-[#F2C40F] active:scale-[0.98]"
                        >
                          <span>Enroll Now</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
