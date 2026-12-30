import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import AdminLayout from '../../components/admin/AdminLayout'
import CourseFormModal from '../../components/admin/CourseFormModal'
import CourseThumbnail from '../../components/courses/CourseThumbnail'
import { extractApiError } from '../../services/api'
import {
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  deleteAdminCourse,
  fetchAdminCourses,
  formatCoursePricePKR,
  patchAdminCourseFlags,
} from '../../services/courseService'

export default function AdminCourses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [pageFeedback, setPageFeedback] = useState('')

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [levelFilter, setLevelFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [formModalState, setFormModalState] = useState({
    open: false,
    course: null,
  })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [togglingId, setTogglingId] = useState(null)

  const loadCourses = async () => {
    try {
      const data = await fetchAdminCourses()
      setCourses(Array.isArray(data) ? data : [])
      setPageError('')
    } catch (err) {
      setPageError(extractApiError(err, 'Unable to load courses.').message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    fetchAdminCourses()
      .then((data) => {
        if (!cancelled) {
          setCourses(Array.isArray(data) ? data : [])
          setPageError('')
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setPageError(extractApiError(err, 'Unable to load courses.').message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const stats = useMemo(() => {
    const published = courses.filter((c) => c.is_published).length
    const drafts = courses.length - published
    const featured = courses.filter((c) => c.is_featured).length
    const totalEnrolled = courses.reduce(
      (sum, c) => sum + (Number(c.enrolled_students_count) || 0),
      0,
    )
    return {
      total: courses.length,
      published,
      drafts,
      featured,
      totalEnrolled,
    }
  }, [courses])

  const allCategories = useMemo(() => {
    const set = new Set(COURSE_CATEGORIES)
    courses.forEach((c) => {
      if (c.category) set.add(c.category)
    })
    return Array.from(set)
  }, [courses])

  const filteredCourses = useMemo(() => {
    const term = search.trim().toLowerCase()
    return courses.filter((course) => {
      if (categoryFilter && (course.category || '').toLowerCase() !== categoryFilter.toLowerCase()) {
        return false
      }
      if (levelFilter && (course.level || '').toLowerCase() !== levelFilter.toLowerCase()) {
        return false
      }
      if (statusFilter === 'published' && !course.is_published) return false
      if (statusFilter === 'draft' && course.is_published) return false
      if (term) {
        const hay = `${course.title} ${course.category} ${course.short_description} ${course.description}`.toLowerCase()
        if (!hay.includes(term)) return false
      }
      return true
    })
  }, [courses, search, categoryFilter, levelFilter, statusFilter])

  const handleToggleFlag = async (course, field) => {
    if (togglingId === course.id) return
    setTogglingId(course.id)
    setPageError('')
    setPageFeedback('')

    const nextVal = !course[field]
    try {
      const updated = await patchAdminCourseFlags(course.id, {
        [field]: nextVal,
      })
      setCourses((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      )
      setPageFeedback(
        field === 'is_published'
          ? `"${updated.title}" is now ${updated.is_published ? 'Published' : 'Unpublished (Draft)'}.`
          : `"${updated.title}" ${updated.is_featured ? 'marked as Featured' : 'removed from Featured'}.`,
      )
    } catch (err) {
      setPageError(
        extractApiError(err, 'Unable to update course status.').message,
      )
    } finally {
      setTogglingId(null)
    }
  }

  const handleCourseSaved = (savedCourse, wasEditing) => {
    setFormModalState({ open: false, course: null })
    setPageError('')
    setPageFeedback(
      wasEditing
        ? `Course "${savedCourse.title}" updated successfully.`
        : `Course "${savedCourse.title}" created successfully.`,
    )
    loadCourses()
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return
    setIsDeleting(true)
    setPageError('')
    setPageFeedback('')

    try {
      const res = await deleteAdminCourse(deleteTarget.id)
      setCourses((prev) => prev.filter((item) => item.id !== deleteTarget.id))
      setPageFeedback(
        res?.message || `Course "${deleteTarget.title}" deleted successfully.`,
      )
      setDeleteTarget(null)
    } catch (err) {
      setDeleteTarget(null)
      setPageError(
        extractApiError(
          err,
          'Unable to delete course. If students have applied, unpublish it instead.',
        ).message,
      )
    } finally {
      setIsDeleting(false)
    }
  }

  const handleUnpublishInstead = async () => {
    if (!deleteTarget) return
    const target = deleteTarget
    setDeleteTarget(null)
    if (target.is_published) {
      await handleToggleFlag(target, 'is_published')
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-5">
        {/* KPI Summary Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#E4EDF8] bg-white p-4 shadow-[0_2px_10px_rgba(8,43,89,0.04)]">
            <p className="text-xs font-semibold text-[#5A708D]">Total Courses</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#082B59]">
              {loading ? '—' : stats.total}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E4EDF8] bg-white p-4 shadow-[0_2px_10px_rgba(8,43,89,0.04)]">
            <p className="text-xs font-semibold text-[#5A708D]">Published</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#15803D]">
              {loading ? '—' : stats.published}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E4EDF8] bg-white p-4 shadow-[0_2px_10px_rgba(8,43,89,0.04)]">
            <p className="text-xs font-semibold text-[#5A708D]">Draft / Hidden</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#92610A]">
              {loading ? '—' : stats.drafts}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E4EDF8] bg-white p-4 shadow-[0_2px_10px_rgba(8,43,89,0.04)]">
            <p className="text-xs font-semibold text-[#5A708D]">
              Enrolled Students
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#126BC5]">
              {loading ? '—' : stats.totalEnrolled}
            </p>
          </div>
        </div>

        {/* Header + Filters Card */}
        <div className="rounded-2xl border border-[#E4EDF8] bg-white p-5 shadow-[0_2px_10px_rgba(8,43,89,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3FF] text-[#126BC5]">
                <BookOpen className="h-5 w-5" />
              </span>
              <div>
                <h1 className="font-display text-xl font-extrabold text-[#082B59]">
                  Courses Management
                </h1>
                <p className="text-xs text-[#4A6280]">
                  Create, edit, publish, feature, and monitor enrollment across all academy courses.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFormModalState({ open: true, course: null })}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#126BC5] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#0E56A3]"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Course</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A708D]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses..."
                className="w-full rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] py-2 pl-9 pr-3 text-xs text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3 py-2 text-xs font-semibold text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
            >
              <option value="">All Categories</option>
              {allCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              aria-label="Filter by difficulty level"
              className="rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3 py-2 text-xs font-semibold text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
            >
              <option value="">All Levels</option>
              {COURSE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by publish status"
              className="rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3 py-2 text-xs font-semibold text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="published">Published Only</option>
              <option value="draft">Drafts Only</option>
            </select>
          </div>
        </div>

        {/* Notifications */}
        {pageError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#B91C1C]"
          >
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{pageError}</span>
            </span>
            <button
              type="button"
              onClick={() => setPageError('')}
              aria-label="Dismiss error"
              className="rounded p-0.5 hover:bg-[#FEE2E2]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {pageFeedback && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-xs font-semibold text-[#15803D]"
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{pageFeedback}</span>
            </span>
            <button
              type="button"
              onClick={() => setPageFeedback('')}
              aria-label="Dismiss message"
              className="rounded p-0.5 hover:bg-[#DCFCE7]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Courses Table */}
        <div className="overflow-hidden rounded-2xl border border-[#E4EDF8] bg-white shadow-[0_2px_10px_rgba(8,43,89,0.04)]">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-sm font-semibold text-[#4A6280]">
              <Loader2 className="h-4 w-4 animate-spin text-[#126BC5]" />
              <span>Loading courses...</span>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="font-display text-base font-bold text-[#082B59]">
                No Courses Found
              </p>
              <p className="mt-1 text-xs text-[#4A6280]">
                Adjust your filters or add a new course to the academy catalog.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E9F1FA] bg-[#F8FBFF] text-xs font-bold uppercase tracking-wider text-[#465D7A]">
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3">Category &amp; Level</th>
                    <th className="px-4 py-3">Price (PKR)</th>
                    <th className="px-4 py-3">Enrolled</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-center">Featured</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4FB] text-sm">
                  {filteredCourses.map((course) => {
                    const isBusy = togglingId === course.id
                    return (
                      <tr key={course.id} className="hover:bg-[#F9FBFF]">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-[#DCE8FA]">
                              <CourseThumbnail
                                course={course}
                                className="h-full w-full"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-[#082B59]">
                                {course.title}
                              </p>
                              <p className="text-[11.5px] text-[#5A708D]">
                                {course.duration} · /{course.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 text-xs">
                          <p className="font-semibold text-[#082B59]">
                            {course.category || 'Programming'}
                          </p>
                          <p className="text-[#5A708D]">{course.level}</p>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5 text-xs font-bold text-[#082B59]">
                          {formatCoursePricePKR(course.fee)}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5">
                          <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAF3FF] px-2.5 py-1 text-xs font-bold text-[#126BC5]">
                            <Users className="h-3.5 w-3.5" />
                            <span>{course.enrolled_students_count ?? 0}</span>
                          </div>
                          {course.applications_count > 0 && (
                            <p className="mt-0.5 text-[10.5px] text-[#5A708D]">
                              {course.applications_count} total app
                              {course.applications_count === 1 ? '' : 's'}
                            </p>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleToggleFlag(course, 'is_published')
                            }
                            title="Click to publish or unpublish"
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition-colors disabled:opacity-60 ${
                              course.is_published
                                ? 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0]'
                                : 'border-[#FBE390] bg-[#FFF3C4] text-[#92610A] hover:bg-[#FDE68A]'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                course.is_published
                                  ? 'bg-[#16A34A]'
                                  : 'bg-[#D97706]'
                              }`}
                            />
                            <span>
                              {course.is_published ? 'Published' : 'Draft'}
                            </span>
                          </button>
                        </td>

                        <td className="px-4 py-3.5 text-center">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleToggleFlag(course, 'is_featured')
                            }
                            aria-label={
                              course.is_featured
                                ? `Remove ${course.title} from featured`
                                : `Mark ${course.title} as featured`
                            }
                            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors disabled:opacity-60 ${
                              course.is_featured
                                ? 'border-[#F5C518] bg-[#FFF8DB] text-[#B45309]'
                                : 'border-[#DCE6F5] bg-white text-[#8FA4BF] hover:border-[#F5C518] hover:text-[#B45309]'
                            }`}
                          >
                            <Star
                              className={`h-4 w-4 ${
                                course.is_featured ? 'fill-[#FFD21F]' : ''
                              }`}
                            />
                          </button>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {course.is_published && (
                              <Link
                                to={`/courses/${course.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                title="View public course page"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE6F5] bg-white text-[#4A6280] hover:border-[#126BC5] hover:text-[#126BC5]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setFormModalState({ open: true, course })
                              }
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#126BC5] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0E56A3]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(course)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-xs font-bold text-[#DC2626] hover:bg-[#FEE2E2]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Course Modal */}
      {formModalState.open && (
        <CourseFormModal
          course={formModalState.course}
          onClose={() => setFormModalState({ open: false, course: null })}
          onSaved={handleCourseSaved}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#082B59]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-course-title"
          onClick={() => {
            if (!isDeleting) setDeleteTarget(null)
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626]">
                <Trash2 className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h2
                  id="delete-course-title"
                  className="font-display text-lg font-extrabold text-[#082B59]"
                >
                  Delete Course
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4A6280]">
                  Are you sure you want to delete{' '}
                  <strong className="text-[#082B59]">
                    {deleteTarget.title}
                  </strong>
                  ?
                </p>

                {deleteTarget.applications_count > 0 ? (
                  <div className="mt-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-[11.5px] leading-relaxed text-[#92400E]">
                    <strong>Protected Course:</strong> This course has{' '}
                    <strong>{deleteTarget.applications_count}</strong> linked
                    enrollment application
                    {deleteTarget.applications_count === 1 ? '' : 's'}. To
                    protect student records and historical enrollments, courses
                    with existing applications cannot be deleted — you can{' '}
                    <strong>Unpublish</strong> it instead to hide it from the
                    public website.
                  </div>
                ) : (
                  <p className="mt-2 rounded-xl border border-[#E4EDF8] bg-[#F8FBFF] px-3 py-2 text-[11.5px] text-[#4A6280]">
                    This permanently removes the course from the catalog.
                    Student accounts and unrelated records will not be affected.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-[#CBD8EA] bg-white px-4 py-2 text-xs font-bold text-[#082B59] hover:bg-[#F4F8FF] disabled:opacity-60"
              >
                Cancel
              </button>

              {deleteTarget.applications_count > 0 &&
                deleteTarget.is_published && (
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={handleUnpublishInstead}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#FFD21F] px-4 py-2 text-xs font-extrabold text-[#082B59] hover:bg-[#F2C40F]"
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>Unpublish Instead</span>
                  </button>
                )}

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#DC2626] px-4 py-2 text-xs font-bold text-white hover:bg-[#B91C1C] disabled:opacity-60"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Confirm Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
