import { useEffect, useState } from 'react'
import {
  AlertCircle,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import CourseThumbnail from '../courses/CourseThumbnail'
import { extractApiError } from '../../services/api'
import {
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  createAdminCourse,
  updateAdminCourse,
} from '../../services/courseService'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

function linesToArray(text) {
  return String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

function arrayToLines(arr) {
  if (!Array.isArray(arr)) return ''
  return arr.join('\n')
}

function buildInitialState(course) {
  const existingModules = Array.isArray(course?.curriculum)
    ? course.curriculum.map((mod) => ({
        title: mod?.title || '',
        topicsText: arrayToLines(mod?.topics || []),
      }))
    : []

  return {
    title: course?.title || '',
    category: course?.category || 'Programming',
    level: course?.level || 'Beginner',
    duration: course?.duration || '',
    fee:
      course?.fee === null || course?.fee === undefined ? '' : String(course.fee),
    learningPath: course?.learning_path || '',
    shortDescription: course?.short_description || '',
    description: course?.description || '',
    isPublished: course ? Boolean(course.is_published) : true,
    isFeatured: course ? Boolean(course.is_featured) : false,
    outcomesText: arrayToLines(course?.learning_outcomes),
    prerequisitesText: arrayToLines(course?.prerequisites),
    modules:
      existingModules.length > 0
        ? existingModules
        : [{ title: '', topicsText: '' }],
    imageFile: null,
    removeImage: false,
  }
}

function validateCourseValues(values) {
  const errors = {}
  if (!values.title.trim() || values.title.trim().length < 3) {
    errors.title = 'Course title must be at least 3 characters.'
  }
  if (!values.duration.trim()) {
    errors.duration = 'Duration is required (e.g., 3 Months).'
  }
  if (!values.level.trim()) {
    errors.level = 'Difficulty level is required.'
  }
  if (!values.description.trim() || values.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters.'
  }
  if (values.fee !== '') {
    const parsedFee = Number(values.fee)
    if (!Number.isFinite(parsedFee) || parsedFee < 0) {
      errors.fee = 'Price must be a valid non-negative number in PKR.'
    }
  }
  return errors
}

const serverFieldMap = {
  title: 'title',
  short_description: 'shortDescription',
  description: 'description',
  category: 'category',
  duration: 'duration',
  level: 'level',
  fee: 'fee',
  image: 'image',
  curriculum: 'curriculum',
}

export default function CourseFormModal({ course = null, onClose, onSaved }) {
  const isEditing = Boolean(course?.id)
  const [values, setValues] = useState(() => buildInitialState(course))
  const [previewUrl, setPreviewUrl] = useState('')
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && !isSaving) onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isSaving, onClose])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const handleFieldChange = (field) => (event) => {
    const nextVal =
      event.target.type === 'checkbox'
        ? event.target.checked
        : event.target.value
    setValues((prev) => ({ ...prev, [field]: nextVal }))
    setSubmitError('')
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const handleImagePick = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        image: 'Thumbnail image must be 5 MB or smaller.',
      }))
      return
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(URL.createObjectURL(file))
    setValues((prev) => ({ ...prev, imageFile: file, removeImage: false }))
    setErrors((prev) => {
      const next = { ...prev }
      delete next.image
      return next
    })
  }

  const handleRemoveImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl('')
    }
    setValues((prev) => ({ ...prev, imageFile: null, removeImage: true }))
  }

  const handleModuleChange = (idx, key, val) => {
    setValues((prev) => ({
      ...prev,
      modules: prev.modules.map((mod, i) =>
        i === idx ? { ...mod, [key]: val } : mod,
      ),
    }))
  }

  const handleAddModule = () => {
    setValues((prev) => ({
      ...prev,
      modules: [...prev.modules, { title: '', topicsText: '' }],
    }))
  }

  const handleRemoveModule = (idx) => {
    setValues((prev) => ({
      ...prev,
      modules:
        prev.modules.length <= 1
          ? [{ title: '', topicsText: '' }]
          : prev.modules.filter((_, i) => i !== idx),
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSaving) return

    const validationErrors = validateCourseValues(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    const curriculum = values.modules
      .map((mod) => ({
        title: mod.title.trim(),
        topics: linesToArray(mod.topicsText),
      }))
      .filter((mod) => mod.title || mod.topics.length > 0)

    const payload = {
      title: values.title,
      shortDescription: values.shortDescription,
      description: values.description,
      category: values.category,
      duration: values.duration,
      level: values.level,
      learningPath: values.learningPath,
      fee: values.fee,
      isPublished: values.isPublished,
      isFeatured: values.isFeatured,
      curriculum,
      learningOutcomes: linesToArray(values.outcomesText),
      prerequisites: linesToArray(values.prerequisitesText),
      imageFile: values.imageFile,
      removeImage: values.removeImage,
    }

    setIsSaving(true)
    setSubmitError('')

    try {
      const saved = isEditing
        ? await updateAdminCourse(course.id, payload)
        : await createAdminCourse(payload)
      onSaved(saved, isEditing)
    } catch (err) {
      const parsed = extractApiError(
        err,
        'Unable to save course. Please check the fields and try again.',
      )
      const mapped = {}
      for (const [serverKey, msg] of Object.entries(parsed.fieldErrors)) {
        mapped[serverFieldMap[serverKey] || serverKey] = msg
      }
      if (Object.keys(mapped).length > 0) {
        setErrors((prev) => ({ ...prev, ...mapped }))
      }
      setSubmitError(parsed.message)
    } finally {
      setIsSaving(false)
    }
  }

  const existingImage = !values.removeImage ? course?.image_url || course?.image : ''
  const effectiveImage = previewUrl || existingImage

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#082B59]/55 p-3 backdrop-blur-[2px] sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-form-modal-title"
      onClick={() => {
        if (!isSaving) onClose()
      }}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="flex items-center justify-between border-b border-[#E6EFFC] px-6 py-4">
          <div>
            <h2
              id="course-form-modal-title"
              className="font-display text-xl font-extrabold text-[#082B59]"
            >
              {isEditing ? `Edit Course: ${course.title}` : 'Add New Course'}
            </h2>
            <p className="text-xs text-[#4A6280]">
              Changes sync immediately with the CodeBridge Academy database and public catalog.
            </p>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close course form"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5A708D] hover:bg-[#F4F8FF] hover:text-[#082B59]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="admin-course-form"
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 space-y-5 overflow-y-auto px-6 py-5"
        >
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#B91C1C]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Thumbnail Upload + Preview */}
          <div className="grid grid-cols-1 items-center gap-4 rounded-2xl border border-[#E4EDF8] bg-[#F8FBFF] p-4 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#DCE8FA] bg-white">
                {effectiveImage ? (
                  <img
                    src={effectiveImage}
                    alt="Course thumbnail preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <CourseThumbnail
                    course={{
                      title: values.title || 'New Course',
                      slug: course?.slug || '',
                      category: values.category,
                    }}
                    className="h-full w-full"
                  />
                )}
              </div>
            </div>

            <div className="space-y-2.5 sm:col-span-7">
              <div>
                <p className="text-xs font-extrabold text-[#082B59]">
                  Course Thumbnail
                </p>
                <p className="text-[11.5px] text-[#5A708D]">
                  Recommended 16:10 ratio (JPG, PNG, or WEBP up to 5 MB). Optional — branded artwork displays automatically if omitted.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#126BC5] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#0E56A3]">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>{effectiveImage ? 'Change Thumbnail' : 'Upload Thumbnail'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImagePick}
                    className="hidden"
                  />
                </label>

                {effectiveImage && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#FECACA] bg-white px-3 py-2 text-xs font-bold text-[#DC2626] hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
              {errors.image && (
                <p className="text-[11px] font-medium text-[#DC2626]">
                  {errors.image}
                </p>
              )}
            </div>
          </div>

          {/* Core Course Information */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="course-title"
                className="block text-xs font-bold text-[#082B59]"
              >
                Course Title <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="course-title"
                type="text"
                value={values.title}
                onChange={handleFieldChange('title')}
                placeholder="e.g., Full-Stack Python & React"
                className={`mt-1 w-full rounded-xl border bg-[#FAFCFF] px-3.5 py-2 text-xs text-[#082B59] focus:bg-white focus:outline-none ${
                  errors.title
                    ? 'border-[#EF4444]'
                    : 'border-[#DCE6F5] focus:border-[#126BC5]'
                }`}
              />
              {errors.title && (
                <p className="mt-1 text-[11px] font-medium text-[#DC2626]">
                  {errors.title}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="course-category"
                className="block text-xs font-bold text-[#082B59]"
              >
                Category <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="course-category"
                value={values.category}
                onChange={handleFieldChange('category')}
                className="mt-1 w-full rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3.5 py-2 text-xs font-semibold text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
              >
                {values.category &&
                  !COURSE_CATEGORIES.includes(values.category) && (
                    <option value={values.category}>{values.category}</option>
                  )}
                {COURSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="course-level"
                className="block text-xs font-bold text-[#082B59]"
              >
                Difficulty Level <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="course-level"
                value={values.level}
                onChange={handleFieldChange('level')}
                className="mt-1 w-full rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3.5 py-2 text-xs font-semibold text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
              >
                {COURSE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="course-duration"
                className="block text-xs font-bold text-[#082B59]"
              >
                Duration <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="course-duration"
                type="text"
                value={values.duration}
                onChange={handleFieldChange('duration')}
                placeholder="e.g., 3 Months or 12 Weeks"
                className={`mt-1 w-full rounded-xl border bg-[#FAFCFF] px-3.5 py-2 text-xs text-[#082B59] focus:bg-white focus:outline-none ${
                  errors.duration
                    ? 'border-[#EF4444]'
                    : 'border-[#DCE6F5] focus:border-[#126BC5]'
                }`}
              />
              {errors.duration && (
                <p className="mt-1 text-[11px] font-medium text-[#DC2626]">
                  {errors.duration}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="course-fee"
                className="block text-xs font-bold text-[#082B59]"
              >
                Price (PKR) <span className="font-normal text-[#5A708D]">(Optional)</span>
              </label>
              <input
                id="course-fee"
                type="number"
                min="0"
                step="1"
                value={values.fee}
                onChange={handleFieldChange('fee')}
                placeholder="e.g., 15000 (blank = Contact for Fee, 0 = Free)"
                className={`mt-1 w-full rounded-xl border bg-[#FAFCFF] px-3.5 py-2 text-xs text-[#082B59] focus:bg-white focus:outline-none ${
                  errors.fee
                    ? 'border-[#EF4444]'
                    : 'border-[#DCE6F5] focus:border-[#126BC5]'
                }`}
              />
              {errors.fee && (
                <p className="mt-1 text-[11px] font-medium text-[#DC2626]">
                  {errors.fee}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="course-learning-path"
                className="block text-xs font-bold text-[#082B59]"
              >
                Learning Path Tag <span className="font-normal text-[#5A708D]">(Optional)</span>
              </label>
              <input
                id="course-learning-path"
                type="text"
                value={values.learningPath}
                onChange={handleFieldChange('learningPath')}
                placeholder="e.g., Python Basics → Django → React"
                className="mt-1 w-full rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3.5 py-2 text-xs text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="course-short-desc"
                className="block text-xs font-bold text-[#082B59]"
              >
                Short Description{' '}
                <span className="font-normal text-[#5A708D]">(Shown on course cards)</span>
              </label>
              <input
                id="course-short-desc"
                type="text"
                maxLength={280}
                value={values.shortDescription}
                onChange={handleFieldChange('shortDescription')}
                placeholder="Concise 1–2 sentence overview displayed on the public catalog cards..."
                className="mt-1 w-full rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3.5 py-2 text-xs text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="course-description"
                className="block text-xs font-bold text-[#082B59]"
              >
                Full Course Description <span className="text-[#DC2626]">*</span>
              </label>
              <textarea
                id="course-description"
                rows={3}
                value={values.description}
                onChange={handleFieldChange('description')}
                placeholder="Detailed course overview displayed on the course detail page..."
                className={`mt-1 w-full rounded-xl border bg-[#FAFCFF] px-3.5 py-2 text-xs text-[#082B59] focus:bg-white focus:outline-none ${
                  errors.description
                    ? 'border-[#EF4444]'
                    : 'border-[#DCE6F5] focus:border-[#126BC5]'
                }`}
              />
              {errors.description && (
                <p className="mt-1 text-[11px] font-medium text-[#DC2626]">
                  {errors.description}
                </p>
              )}
            </div>
          </div>

          {/* Curriculum Builder */}
          <div className="space-y-3 rounded-2xl border border-[#E4EDF8] bg-[#FAFCFF] p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-extrabold text-[#082B59]">
                  Course Curriculum Modules
                </h3>
                <p className="text-[11px] text-[#5A708D]">
                  Add modules and list topics (one topic per line).
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddModule}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#EAF3FF] px-3 py-1.5 text-xs font-bold text-[#126BC5] hover:bg-[#D8E9FE]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Module</span>
              </button>
            </div>

            <div className="space-y-3">
              {values.modules.map((mod, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#DCE8FA] bg-white p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#126BC5] text-[11px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={mod.title}
                      onChange={(e) =>
                        handleModuleChange(idx, 'title', e.target.value)
                      }
                      placeholder={`Module ${idx + 1} Title (e.g., Fundamentals & Setup)`}
                      className="flex-1 rounded-lg border border-[#DCE6F5] bg-[#FAFCFF] px-3 py-1.5 text-xs font-semibold text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveModule(idx)}
                      aria-label={`Remove module ${idx + 1}`}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#DC2626] hover:bg-[#FEF2F2]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={mod.topicsText}
                    onChange={(e) =>
                      handleModuleChange(idx, 'topicsText', e.target.value)
                    }
                    placeholder="Enter module topics, one per line..."
                    className="mt-2 w-full rounded-lg border border-[#DCE6F5] bg-[#FAFCFF] px-3 py-1.5 text-xs text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Learning Outcomes & Prerequisites */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="course-outcomes"
                className="block text-xs font-bold text-[#082B59]"
              >
                Learning Outcomes{' '}
                <span className="font-normal text-[#5A708D]">(One per line)</span>
              </label>
              <textarea
                id="course-outcomes"
                rows={4}
                value={values.outcomesText}
                onChange={handleFieldChange('outcomesText')}
                placeholder="Build full-stack web apps&#10;Write clean, tested code&#10;Deploy projects to production"
                className="mt-1 w-full rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3.5 py-2 text-xs text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="course-prerequisites"
                className="block text-xs font-bold text-[#082B59]"
              >
                Prerequisites{' '}
                <span className="font-normal text-[#5A708D]">(One per line)</span>
              </label>
              <textarea
                id="course-prerequisites"
                rows={4}
                value={values.prerequisitesText}
                onChange={handleFieldChange('prerequisitesText')}
                placeholder="No prior coding required&#10;A laptop for practice exercises"
                className="mt-1 w-full rounded-xl border border-[#DCE6F5] bg-[#FAFCFF] px-3.5 py-2 text-xs text-[#082B59] focus:border-[#126BC5] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Visibility & Featured Toggles */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#DCE8FA] bg-[#F8FBFF] px-4 py-3">
              <div>
                <p className="text-xs font-extrabold text-[#082B59]">
                  Publish Course
                </p>
                <p className="text-[11px] text-[#5A708D]">
                  Visible on public Courses page &amp; enrollment dropdown.
                </p>
              </div>
              <input
                type="checkbox"
                checked={values.isPublished}
                onChange={handleFieldChange('isPublished')}
                className="h-4 w-4 accent-[#16A34A]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#FDE68A] bg-[#FFFBEB]/70 px-4 py-3">
              <div>
                <p className="flex items-center gap-1 text-xs font-extrabold text-[#082B59]">
                  <Star className="h-3.5 w-3.5 fill-[#FFD21F] text-[#B45309]" />
                  <span>Mark as Featured</span>
                </p>
                <p className="text-[11px] text-[#5A708D]">
                  Highlighted with a yellow Featured badge at the top.
                </p>
              </div>
              <input
                type="checkbox"
                checked={values.isFeatured}
                onChange={handleFieldChange('isFeatured')}
                className="h-4 w-4 accent-[#126BC5]"
              />
            </label>
          </div>
        </form>

        {/* Sticky Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-[#E6EFFC] bg-[#FAFCFF] px-6 py-4">
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-[#CBD8EA] bg-white px-4 py-2.5 text-xs font-bold text-[#082B59] hover:bg-[#F4F8FF] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="admin-course-form"
            disabled={isSaving}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#126BC5] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#0E56A3] disabled:opacity-60"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Saving Course...</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>{isEditing ? 'Save Changes' : 'Create Course'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
