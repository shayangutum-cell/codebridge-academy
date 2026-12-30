import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Loader2,
  Mail,
  Pencil,
  Save,
  Search,
  Send,
  Trash2,
  X,
  XCircle,
} from 'lucide-react'
import AdminLayout from '../../components/admin/AdminLayout'
import {
  ACADEMY_COURSES,
  EDUCATION_LEVELS,
  PAKISTANI_CITIES,
} from '../../data/courses'
import { extractApiError } from '../../services/api'
import {
  bulkDeleteAdminApplications,
  deleteAdminApplication,
  fetchAdminApplications,
  updateAdminApplicationDetails,
  updateAdminApplicationStatus,
} from '../../services/admissionService'
import { fetchPublishedCourses } from '../../services/courseService'

const DEFAULT_APPROVAL_SUBJECT =
  'Congratulations! Your CodeBridge Academy Enrollment Is Approved'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const statusStyles = {
  PENDING: 'border-[#FBE390] bg-[#FFF3C4] text-[#92610A]',
  UNDER_REVIEW: 'border-[#BFDBFE] bg-[#DBEAFE] text-[#1D4ED8]',
  APPROVED: 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]',
  REJECTED: 'border-[#FECACA] bg-[#FEE2E2] text-[#B91C1C]',
}

function isValidPakistanPhone(rawPhone) {
  const cleaned = String(rawPhone || '').replace(/[\s()-]/g, '')
  return /^(?:03\d{9}|(?:\+?92)3\d{9})$/.test(cleaned)
}

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function buildEditValuesFromApp(app) {
  return {
    fullName: app?.full_name || '',
    email: app?.email || '',
    phone: app?.phone || '',
    city: app?.city || '',
    educationLevel: app?.education_level || '',
    institutionName: app?.institution_name || '',
    course: app?.course_title || '',
    motivation: app?.motivation || '',
  }
}

function validateEditForm(values) {
  const errs = {}
  if (!values.fullName.trim() || values.fullName.trim().length < 3) {
    errs.fullName = 'Full name must be at least 3 characters.'
  }
  if (!values.email.trim()) {
    errs.email = 'Email address is required.'
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errs.email = 'Please enter a valid email address.'
  }
  if (!values.phone.trim()) {
    errs.phone = 'Phone number is required.'
  } else if (!isValidPakistanPhone(values.phone)) {
    errs.phone = 'Enter a valid Pakistani phone number (e.g., 03001234567).'
  }
  if (!values.educationLevel.trim()) {
    errs.educationLevel = 'Education level is required.'
  }
  if (!values.course.trim()) {
    errs.course = 'Please select a course.'
  }
  return errs
}

const serverFieldMap = {
  full_name: 'fullName',
  email: 'email',
  phone: 'phone',
  phone_number: 'phone',
  city: 'city',
  education_level: 'educationLevel',
  institution_name: 'institutionName',
  course: 'course',
  motivation: 'motivation',
}

export default function AdminApplications() {
  const [searchParams] = useSearchParams()
  const deepLinkId = searchParams.get('id')
  const openedDeepLinkRef = useRef(false)

  const [applications, setApplications] = useState([])
  const [courses, setCourses] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [courseFilter, setCourseFilter] = useState(
    searchParams.get('course') || '',
  )
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [pageFeedback, setPageFeedback] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  // Selection & Delete confirmation state
  const [selectedIds, setSelectedIds] = useState([])
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const [selectedApp, setSelectedApp] = useState(null)
  const [recipientEmail, setRecipientEmail] = useState('')
  const [emailSubject, setEmailSubject] = useState(DEFAULT_APPROVAL_SUBJECT)
  const [approvalMessage, setApprovalMessage] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [modalFeedback, setModalFeedback] = useState('')
  const [modalError, setModalError] = useState('')

  // Inline Edit Form state
  const [isEditing, setIsEditing] = useState(false)
  const [editValues, setEditValues] = useState(() => buildEditValuesFromApp(null))
  const [editErrors, setEditErrors] = useState({})
  const [isSavingEdit, setIsSavingEdit] = useState(false)

  const openApplicationModal = (app) => {
    setSelectedApp(app)
    setRecipientEmail(app.email || '')
    setEmailSubject(DEFAULT_APPROVAL_SUBJECT)
    setApprovalMessage(app.approval_message || '')
    setModalFeedback('')
    setModalError('')
    setIsEditing(false)
    setEditValues(buildEditValuesFromApp(app))
    setEditErrors({})
  }

  useEffect(() => {
    let cancelled = false
    const params = {}
    if (search.trim()) params.search = search.trim()
    if (statusFilter) params.status = statusFilter
    if (courseFilter) params.course = courseFilter

    fetchAdminApplications(params)
      .then((data) => {
        if (!cancelled) {
          const list = Array.isArray(data) ? data : []
          setApplications(list)
          setPageError('')

          if (deepLinkId && !openedDeepLinkRef.current) {
            const matched = list.find((item) => String(item.id) === String(deepLinkId))
            if (matched) {
              openedDeepLinkRef.current = true
              openApplicationModal(matched)
            }
          }
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setPageError(extractApiError(err, 'Unable to load applications.').message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [search, statusFilter, courseFilter, deepLinkId, refreshKey])

  useEffect(() => {
    fetchPublishedCourses()
      .then((list) => setCourses(Array.isArray(list) ? list : []))
      .catch(() => {})
  }, [])

  const courseOptions =
    courses.length > 0
      ? courses.map((c) => ({ id: c.slug || String(c.id), title: c.title }))
      : ACADEMY_COURSES.map((c) => ({ id: c.slug, title: c.name }))

  const handleStartEdit = () => {
    if (!selectedApp) return
    setEditValues(buildEditValuesFromApp(selectedApp))
    setEditErrors({})
    setModalFeedback('')
    setModalError('')
    setIsEditing(true)
  }

  const handleCancelEdit = () => {
    if (selectedApp) {
      setEditValues(buildEditValuesFromApp(selectedApp))
    }
    setEditErrors({})
    setModalError('')
    setIsEditing(false)
  }

  const handleEditFieldChange = (field) => (event) => {
    const val = event.target.value
    setEditValues((prev) => ({ ...prev, [field]: val }))
    setModalError('')
    if (editErrors[field]) {
      setEditErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const handleSaveEdit = async (event) => {
    event.preventDefault()
    if (!selectedApp || isSavingEdit) return

    const validationErrors = validateEditForm(editValues)
    if (Object.keys(validationErrors).length > 0) {
      setEditErrors(validationErrors)
      return
    }

    setIsSavingEdit(true)
    setModalFeedback('')
    setModalError('')

    try {
      const data = await updateAdminApplicationDetails(selectedApp.id, editValues)
      const updated = data.application
      setApplications((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      )
      setSelectedApp(updated)
      setRecipientEmail(updated.email || '')
      setEditValues(buildEditValuesFromApp(updated))
      setEditErrors({})
      setIsEditing(false)
      setModalFeedback(data.message || 'Application information updated successfully.')
    } catch (err) {
      const parsed = extractApiError(
        err,
        'Unable to save changes. Please verify the entered information.',
      )
      const mapped = {}
      for (const [serverKey, msg] of Object.entries(parsed.fieldErrors)) {
        const clientKey = serverFieldMap[serverKey] || serverKey
        mapped[clientKey] = msg
      }
      if (Object.keys(mapped).length > 0) {
        setEditErrors((prev) => ({ ...prev, ...mapped }))
      }
      setModalError(parsed.message)
    } finally {
      setIsSavingEdit(false)
    }
  }

  const handleStatusChange = async (
    app,
    nextStatus,
    { resendEmail = false } = {},
  ) => {
    if (updatingId === app.id) return

    if (nextStatus === 'APPROVED') {
      const trimmedRecipient = recipientEmail.trim()
      if (!trimmedRecipient || !EMAIL_REGEX.test(trimmedRecipient)) {
        setModalError(
          'Please enter a valid recipient email address before sending the approval email.',
        )
        setModalFeedback('')
        return
      }
    }

    setUpdatingId(app.id)
    setModalFeedback('')
    setModalError('')

    try {
      const data = await updateAdminApplicationStatus(app.id, {
        status: nextStatus,
        recipientEmail: nextStatus === 'APPROVED' ? recipientEmail : '',
        emailSubject: nextStatus === 'APPROVED' ? emailSubject : '',
        approvalMessage: nextStatus === 'APPROVED' ? approvalMessage : '',
        resendEmail,
      })
      const updated = data.application
      setApplications((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      )
      setSelectedApp(updated)
      setModalFeedback(data.message)
    } catch (err) {
      // If approval succeeded in DB but email delivery failed (HTTP 502),
      // sync updated application state while showing the delivery error clearly.
      const updatedFromErr = err?.response?.data?.application
      if (updatedFromErr) {
        setApplications((prev) =>
          prev.map((item) =>
            item.id === updatedFromErr.id ? updatedFromErr : item,
          ),
        )
        setSelectedApp(updatedFromErr)
      }
      setModalError(
        extractApiError(err, 'Unable to update application status.').message,
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const visibleSelectedIds = applications
    .filter((app) => selectedIds.includes(app.id))
    .map((app) => app.id)

  const allVisibleSelected =
    applications.length > 0 && visibleSelectedIds.length === applications.length

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(applications.map((a) => a.id))
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)))
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        applications.forEach((a) => next.add(a.id))
        return Array.from(next)
      })
    }
  }

  const handleRequestSingleDelete = (app) => {
    setPageError('')
    setPageFeedback('')
    setDeleteConfirm({
      mode: 'single',
      ids: [app.id],
      referenceNumber: app.reference_number,
      applicantName: app.full_name,
    })
  }

  const handleRequestBulkDelete = () => {
    if (visibleSelectedIds.length === 0) return
    setPageError('')
    setPageFeedback('')
    setDeleteConfirm({
      mode: 'bulk',
      ids: visibleSelectedIds,
    })
  }

  const handleConfirmDelete = async () => {
    if (!deleteConfirm || isDeleting) return

    setIsDeleting(true)
    setPageError('')
    setPageFeedback('')

    try {
      const data =
        deleteConfirm.mode === 'single'
          ? await deleteAdminApplication(deleteConfirm.ids[0])
          : await bulkDeleteAdminApplications(deleteConfirm.ids)

      const deletedSet = new Set(data.deleted_ids || deleteConfirm.ids)
      setSelectedIds((prev) => prev.filter((id) => !deletedSet.has(id)))
      if (selectedApp && deletedSet.has(selectedApp.id)) {
        setSelectedApp(null)
      }
      setDeleteConfirm(null)
      setPageFeedback(
        data.message ||
          `${deleteConfirm.ids.length} application${deleteConfirm.ids.length === 1 ? '' : 's'} deleted successfully.`,
      )
      setRefreshKey((k) => k + 1)
    } catch (err) {
      setDeleteConfirm(null)
      setPageError(
        extractApiError(
          err,
          'Unable to delete the selected application(s). Please try again.',
        ).message,
      )
    } finally {
      setIsDeleting(false)
    }
  }

  const isAlreadyApprovedWithEmail = Boolean(
    selectedApp &&
      selectedApp.status === 'APPROVED' &&
      selectedApp.approval_email_sent_at,
  )

  return (
    <AdminLayout>
      <div className="space-y-5">
        {/* Page Header + Search & Filter Controls */}
        <div className="rounded-2xl border border-[#E4EDF8] bg-white p-5 shadow-[0_2px_10px_rgba(8,43,89,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3FF] text-[#126BC5]">
                <FileText className="h-5 w-5" />
              </span>
              <div>
                <h1 className="font-display text-xl font-extrabold text-[#082B59]">
                  Applications Management
                </h1>
                <p className="text-xs text-[#4A6280]">
                  Search, review, edit applicant details, approve with email
                  notifications, or reject applications.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {visibleSelectedIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleRequestBulkDelete}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#DC2626] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#B91C1C]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Selected ({visibleSelectedIds.length})</span>
                </button>
              )}
              <span className="rounded-full bg-[#EAF3FF] px-3 py-1 text-xs font-bold text-[#126BC5]">
                {applications.length} Application{applications.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A708D]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, or application ID..."
                className="w-full rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] py-2 pl-9 pr-3 text-xs text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
              />
            </div>

            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              aria-label="Filter by course"
              className="rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3 py-2 text-xs font-semibold text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
            >
              <option value="">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.title}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3 py-2 text-xs font-semibold text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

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
              aria-label="Dismiss notification"
              className="rounded p-0.5 hover:bg-[#DCFCE7]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Applications Table */}
        <div className="overflow-hidden rounded-2xl border border-[#E4EDF8] bg-white shadow-[0_2px_10px_rgba(8,43,89,0.04)]">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-sm font-semibold text-[#4A6280]">
              <Loader2 className="h-4 w-4 animate-spin text-[#126BC5]" />
              <span>Loading applications...</span>
            </div>
          ) : applications.length === 0 ? (
            <div className="px-6 py-14 text-center text-sm text-[#4A6280]">
              No admission applications match the current filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[840px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E9F1FA] bg-[#F8FBFF] text-xs font-bold uppercase tracking-wider text-[#465D7A]">
                    <th className="w-10 px-4 py-3">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        onChange={toggleSelectAll}
                        aria-label="Select all applications"
                        className="h-4 w-4 cursor-pointer rounded border-[#B6CEF0] accent-[#126BC5]"
                      />
                    </th>
                    <th className="px-4 py-3">Application ID</th>
                    <th className="px-4 py-3">Applicant</th>
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4FB] text-sm">
                  {applications.map((app) => {
                    const isChecked = selectedIds.includes(app.id)
                    return (
                      <tr
                        key={app.id}
                        className={
                          isChecked ? 'bg-[#F0F7FF]' : 'hover:bg-[#F9FBFF]'
                        }
                      >
                        <td className="px-4 py-3.5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectOne(app.id)}
                            aria-label={`Select application ${app.reference_number}`}
                            className="h-4 w-4 cursor-pointer rounded border-[#B6CEF0] accent-[#126BC5]"
                          />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-bold text-[#126BC5]">
                          {app.reference_number}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-[#082B59]">
                            {app.full_name}
                          </p>
                          <p className="text-xs text-[#5A708D]">{app.email}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-semibold text-[#2C4566]">
                          {app.course_title}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <div className="flex flex-col items-start gap-1">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                statusStyles[app.status] || statusStyles.PENDING
                              }`}
                            >
                              {app.status_display || app.status}
                            </span>
                            {app.status === 'APPROVED' && (
                              <span className="text-[10.5px] font-semibold text-[#126BC5]">
                                {app.student_linked
                                  ? 'Account Created'
                                  : 'Approved'}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#4A6280]">
                          {formatDate(app.created_at)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleRequestSingleDelete(app)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-xs font-bold text-[#DC2626] transition-colors hover:bg-[#FEE2E2]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openApplicationModal(app)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#126BC5] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#0E56A3]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>Review</span>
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

      {/* Application Detail, Edit & Review Modal */}
      {selectedApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#082B59]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedApp(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#EDF3FC] pb-4">
              <div>
                <p className="font-mono text-xs font-bold text-[#126BC5]">
                  {selectedApp.reference_number}
                </p>
                <h2 className="mt-0.5 font-display text-xl font-extrabold text-[#082B59]">
                  {isEditing ? 'Edit Application Details' : selectedApp.full_name}
                </h2>
                <p className="text-xs text-[#4A6280]">
                  {isEditing
                    ? 'Update applicant details below. Editing does not change application status.'
                    : selectedApp.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                aria-label="Close review modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5A708D] hover:bg-[#F4F8FF] hover:text-[#082B59]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {modalError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            {modalFeedback && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2.5 text-xs font-semibold text-[#15803D]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{modalFeedback}</span>
              </div>
            )}

            {isEditing ? (
              /* Inline Editable Form (status-safe) */
              <form onSubmit={handleSaveEdit} noValidate className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="edit-full-name"
                      className="block text-xs font-bold text-[#082B59]"
                    >
                      Full Name <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="edit-full-name"
                      type="text"
                      value={editValues.fullName}
                      onChange={handleEditFieldChange('fullName')}
                      className={`mt-1 w-full rounded-xl border bg-[#FAFCFF] px-3 py-2 text-xs text-[#082B59] focus:bg-white focus:outline-none ${
                        editErrors.fullName
                          ? 'border-[#EF4444]'
                          : 'border-[#DCE6F5] focus:border-[#126BC5]'
                      }`}
                    />
                    {editErrors.fullName && (
                      <p className="mt-1 text-[11px] font-medium text-[#DC2626]">
                        {editErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="edit-email"
                      className="block text-xs font-bold text-[#082B59]"
                    >
                      Email Address <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="edit-email"
                      type="email"
                      value={editValues.email}
                      onChange={handleEditFieldChange('email')}
                      className={`mt-1 w-full rounded-xl border bg-[#FAFCFF] px-3 py-2 text-xs text-[#082B59] focus:bg-white focus:outline-none ${
                        editErrors.email
                          ? 'border-[#EF4444]'
                          : 'border-[#DCE6F5] focus:border-[#126BC5]'
                      }`}
                    />
                    {editErrors.email && (
                      <p className="mt-1 text-[11px] font-medium text-[#DC2626]">
                        {editErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="edit-phone"
                      className="block text-xs font-bold text-[#082B59]"
                    >
                      Phone Number <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="edit-phone"
                      type="tel"
                      value={editValues.phone}
                      onChange={handleEditFieldChange('phone')}
                      placeholder="03XXXXXXXXX"
                      className={`mt-1 w-full rounded-xl border bg-[#FAFCFF] px-3 py-2 text-xs text-[#082B59] focus:bg-white focus:outline-none ${
                        editErrors.phone
                          ? 'border-[#EF4444]'
                          : 'border-[#DCE6F5] focus:border-[#126BC5]'
                      }`}
                    />
                    {editErrors.phone && (
                      <p className="mt-1 text-[11px] font-medium text-[#DC2626]">
                        {editErrors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="edit-city"
                      className="block text-xs font-bold text-[#082B59]"
                    >
                      City
                    </label>
                    <select
                      id="edit-city"
                      value={editValues.city}
                      onChange={handleEditFieldChange('city')}
                      className="mt-1 w-full rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3 py-2 text-xs text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
                    >
                      <option value="">Select City</option>
                      {editValues.city &&
                        !PAKISTANI_CITIES.includes(editValues.city) && (
                          <option value={editValues.city}>
                            {editValues.city}
                          </option>
                        )}
                      {PAKISTANI_CITIES.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="edit-education-level"
                      className="block text-xs font-bold text-[#082B59]"
                    >
                      Education Level <span className="text-[#DC2626]">*</span>
                    </label>
                    <select
                      id="edit-education-level"
                      value={editValues.educationLevel}
                      onChange={handleEditFieldChange('educationLevel')}
                      className={`mt-1 w-full rounded-xl border bg-[#FAFCFF] px-3 py-2 text-xs text-[#082B59] focus:bg-white focus:outline-none ${
                        editErrors.educationLevel
                          ? 'border-[#EF4444]'
                          : 'border-[#DCE6F5] focus:border-[#126BC5]'
                      }`}
                    >
                      <option value="">Select Level</option>
                      {editValues.educationLevel &&
                        !EDUCATION_LEVELS.includes(editValues.educationLevel) && (
                          <option value={editValues.educationLevel}>
                            {editValues.educationLevel}
                          </option>
                        )}
                      {EDUCATION_LEVELS.map((level) => (
                        <option key={level} value={level}>
                          {level}
                        </option>
                      ))}
                    </select>
                    {editErrors.educationLevel && (
                      <p className="mt-1 text-[11px] font-medium text-[#DC2626]">
                        {editErrors.educationLevel}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="edit-institution"
                      className="block text-xs font-bold text-[#082B59]"
                    >
                      Institution Name
                    </label>
                    <input
                      id="edit-institution"
                      type="text"
                      value={editValues.institutionName}
                      onChange={handleEditFieldChange('institutionName')}
                      placeholder="Enter institution name"
                      className="mt-1 w-full rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3 py-2 text-xs text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="edit-course"
                      className="block text-xs font-bold text-[#082B59]"
                    >
                      Selected Course <span className="text-[#DC2626]">*</span>
                    </label>
                    <select
                      id="edit-course"
                      value={editValues.course}
                      onChange={handleEditFieldChange('course')}
                      className={`mt-1 w-full rounded-xl border bg-[#FAFCFF] px-3 py-2 text-xs text-[#082B59] focus:bg-white focus:outline-none ${
                        editErrors.course
                          ? 'border-[#EF4444]'
                          : 'border-[#DCE6F5] focus:border-[#126BC5]'
                      }`}
                    >
                      <option value="">Choose a Course</option>
                      {courseOptions.map((c) => (
                        <option key={c.id} value={c.title}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                    {editErrors.course && (
                      <p className="mt-1 text-[11px] font-medium text-[#DC2626]">
                        {editErrors.course}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="edit-motivation"
                      className="block text-xs font-bold text-[#082B59]"
                    >
                      Motivation Statement (Optional)
                    </label>
                    <textarea
                      id="edit-motivation"
                      rows={2}
                      value={editValues.motivation}
                      onChange={handleEditFieldChange('motivation')}
                      className="mt-1 w-full rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3 py-2 text-xs text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#EDF3FC] pt-4">
                  <button
                    type="button"
                    disabled={isSavingEdit}
                    onClick={handleCancelEdit}
                    className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-[#CBD8EA] bg-white px-4 py-2.5 text-xs font-bold text-[#082B59] transition-colors hover:bg-[#F4F8FF] disabled:opacity-60"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingEdit}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#126BC5] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#0E56A3] disabled:opacity-60"
                  >
                    {isSavingEdit ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Saving Changes...</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-3.5 w-3.5" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              /* Read-Only Applicant Summary + Approval Email Panel + Action Row */
              <>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-[#F8FBFF] p-3">
                    <dt className="font-semibold text-[#5A708D]">Course</dt>
                    <dd className="mt-0.5 font-bold text-[#082B59]">
                      {selectedApp.course_title}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#F8FBFF] p-3">
                    <dt className="font-semibold text-[#5A708D]">
                      Current Status
                    </dt>
                    <dd className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          statusStyles[selectedApp.status] ||
                          statusStyles.PENDING
                        }`}
                      >
                        {selectedApp.status_display || selectedApp.status}
                      </span>
                      {selectedApp.approval_email_sent_at && (
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#15803D]">
                          <Mail className="h-3 w-3" /> Email sent{' '}
                          {formatDate(selectedApp.approval_email_sent_at)}
                        </span>
                      )}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#F8FBFF] p-3">
                    <dt className="font-semibold text-[#5A708D]">Phone</dt>
                    <dd className="mt-0.5 font-bold text-[#082B59]">
                      {selectedApp.phone}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#F8FBFF] p-3">
                    <dt className="font-semibold text-[#5A708D]">City</dt>
                    <dd className="mt-0.5 font-bold text-[#082B59]">
                      {selectedApp.city || '—'}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#F8FBFF] p-3">
                    <dt className="font-semibold text-[#5A708D]">Education</dt>
                    <dd className="mt-0.5 font-bold text-[#082B59]">
                      {selectedApp.education_level}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#F8FBFF] p-3">
                    <dt className="font-semibold text-[#5A708D]">
                      Institution
                    </dt>
                    <dd className="mt-0.5 font-bold text-[#082B59]">
                      {selectedApp.institution_name || '—'}
                    </dd>
                  </div>
                </dl>

                {selectedApp.motivation && (
                  <div className="mt-3 rounded-xl bg-[#F8FBFF] p-3 text-xs">
                    <p className="font-semibold text-[#5A708D]">
                      Motivation Statement
                    </p>
                    <p className="mt-1 leading-relaxed text-[#082B59]">
                      {selectedApp.motivation}
                    </p>
                  </div>
                )}

                {selectedApp.reviewed_by_name && (
                  <p className="mt-3 text-[11.5px] text-[#5A708D]">
                    Last reviewed by{' '}
                    <span className="font-semibold text-[#082B59]">
                      {selectedApp.reviewed_by_name}
                    </span>{' '}
                    on {formatDate(selectedApp.reviewed_at)}
                  </p>
                )}

                {/* Approval Email Configuration Panel */}
                <div className="mt-4 space-y-3 border-t border-[#EDF3FC] pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#15803D]">
                      <Mail className="h-3.5 w-3.5" />
                      <span>Approval Email Notification</span>
                    </h3>
                    {isAlreadyApprovedWithEmail && (
                      <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[10.5px] font-bold text-[#15803D]">
                        Already Sent
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="admin-approval-recipient"
                        className="block text-xs font-bold text-[#082B59]"
                      >
                        Recipient Email
                      </label>
                      <input
                        id="admin-approval-recipient"
                        type="email"
                        value={recipientEmail}
                        onChange={(e) => {
                          setRecipientEmail(e.target.value)
                          setModalError('')
                        }}
                        placeholder="applicant@example.com"
                        className="mt-1 w-full rounded-xl border border-[#BBF7D0] bg-[#F8FFFA] px-3 py-2 text-xs text-[#082B59] placeholder-[#647B99] focus:border-[#16A34A] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-approval-subject"
                        className="block text-xs font-bold text-[#082B59]"
                      >
                        Email Subject
                      </label>
                      <input
                        id="admin-approval-subject"
                        type="text"
                        value={emailSubject}
                        onChange={(e) => setEmailSubject(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#BBF7D0] bg-[#F8FFFA] px-3 py-2 text-xs text-[#082B59] placeholder-[#647B99] focus:border-[#16A34A] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-approval-message"
                      className="block text-xs font-bold text-[#082B59]"
                    >
                      Additional Note (Optional — included in approval email)
                    </label>
                    <textarea
                      id="admin-approval-message"
                      rows={2}
                      value={approvalMessage}
                      onChange={(e) => setApprovalMessage(e.target.value)}
                      placeholder="Optional custom note (e.g., Welcome to the upcoming batch! Orientation starts Monday at 10 AM.)"
                      className="mt-1 w-full rounded-xl border border-[#BBF7D0] bg-[#F8FFFA] px-3 py-2 text-xs text-[#082B59] placeholder-[#647B99] focus:border-[#16A34A] focus:bg-white focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-[#5A708D]">
                      Approving automatically creates the student account and
                      emails the applicant their course confirmation and secure,
                      single-use Student Portal login link.
                    </p>
                  </div>

                  {/* Action Buttons (Edit Form positioned beside Approve) */}
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      disabled={updatingId === selectedApp.id}
                      onClick={() =>
                        handleStatusChange(selectedApp, 'UNDER_REVIEW')
                      }
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2.5 text-xs font-bold text-[#1D4ED8] hover:bg-[#DBEAFE] disabled:opacity-60"
                    >
                      <Clock className="h-3.5 w-3.5" />
                      <span>Under Review</span>
                    </button>

                    <button
                      type="button"
                      disabled={updatingId === selectedApp.id}
                      onClick={handleStartEdit}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#126BC5] bg-white px-3 py-2.5 text-xs font-bold text-[#126BC5] transition-colors hover:bg-[#EAF3FF] disabled:opacity-60"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit Form</span>
                    </button>

                    {isAlreadyApprovedWithEmail ? (
                      <button
                        type="button"
                        disabled={updatingId === selectedApp.id}
                        onClick={() =>
                          handleStatusChange(selectedApp, 'APPROVED', {
                            resendEmail: true,
                          })
                        }
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#16A34A] bg-[#F0FDF4] px-3 py-2.5 text-xs font-bold text-[#15803D] hover:bg-[#DCFCE7] disabled:opacity-60"
                      >
                        {updatingId === selectedApp.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        <span>Resend Approval Email</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={updatingId === selectedApp.id}
                        onClick={() =>
                          handleStatusChange(selectedApp, 'APPROVED')
                        }
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#16A34A] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#15803D] disabled:opacity-60"
                      >
                        {updatingId === selectedApp.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {selectedApp.status === 'APPROVED'
                            ? 'Send Approval Email'
                            : 'Approve & Send Email'}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={updatingId === selectedApp.id}
                      onClick={() => handleStatusChange(selectedApp, 'REJECTED')}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#DC2626] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#B91C1C] disabled:opacity-60"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      {/* Delete Confirmation Dialog */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#082B59]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
          onClick={() => {
            if (!isDeleting) setDeleteConfirm(null)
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
                  id="delete-confirm-title"
                  className="font-display text-lg font-extrabold text-[#082B59]"
                >
                  Confirm Application Deletion
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4A6280]">
                  Are you sure you want to permanently delete{' '}
                  <strong className="text-[#082B59]">
                    {deleteConfirm.ids.length} application
                    {deleteConfirm.ids.length === 1 ? '' : 's'}
                  </strong>
                  {deleteConfirm.mode === 'single' && deleteConfirm.referenceNumber
                    ? ` (${deleteConfirm.referenceNumber} — ${deleteConfirm.applicantName})`
                    : ''}
                  ?
                </p>
                <p className="mt-2 rounded-xl border border-[#E4EDF8] bg-[#F8FBFF] px-3 py-2 text-[11.5px] text-[#4A6280]">
                  This action cannot be undone. Associated student accounts will{' '}
                  <strong className="text-[#082B59]">not</strong> be deleted.
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteConfirm(null)}
                className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-[#CBD8EA] bg-white px-4 py-2 text-xs font-bold text-[#082B59] transition-colors hover:bg-[#F4F8FF] disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#DC2626] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#B91C1C] disabled:opacity-60"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>
                      Delete {deleteConfirm.ids.length} Application
                      {deleteConfirm.ids.length === 1 ? '' : 's'}
                    </span>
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
