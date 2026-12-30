import api from './api'

export const COURSE_CATEGORIES = [
  'Programming',
  'Backend Development',
  'Frontend Development',
  'Full-Stack Development',
  'Data Science',
  'Mobile Development',
  'UI/UX Design',
  'DevOps & Cloud',
]

export const COURSE_LEVELS = ['Beginner', 'Intermediate', 'Advanced']

export function formatCoursePricePKR(fee) {
  if (fee === null || fee === undefined || fee === '') {
    return 'Contact for Fee'
  }
  const numeric = Number(fee)
  if (!Number.isFinite(numeric)) {
    return 'Contact for Fee'
  }
  if (numeric === 0) {
    return 'Free'
  }
  return `PKR ${numeric.toLocaleString('en-PK', {
    maximumFractionDigits: 0,
  })}`
}

export function buildCourseFormData(formValues) {
  const formData = new FormData()
  formData.append('title', String(formValues.title || '').trim())
  formData.append(
    'short_description',
    String(formValues.shortDescription || '').trim(),
  )
  formData.append('description', String(formValues.description || '').trim())
  formData.append(
    'category',
    String(formValues.category || 'Programming').trim(),
  )
  formData.append('duration', String(formValues.duration || '').trim())
  formData.append('level', String(formValues.level || 'Beginner').trim())
  formData.append(
    'learning_path',
    String(formValues.learningPath || '').trim(),
  )
  formData.append(
    'fee',
    formValues.fee === '' || formValues.fee === null || formValues.fee === undefined
      ? ''
      : String(formValues.fee).trim(),
  )
  formData.append('is_published', formValues.isPublished ? 'true' : 'false')
  formData.append('is_featured', formValues.isFeatured ? 'true' : 'false')
  formData.append(
    'curriculum',
    JSON.stringify(Array.isArray(formValues.curriculum) ? formValues.curriculum : []),
  )
  formData.append(
    'learning_outcomes',
    JSON.stringify(
      Array.isArray(formValues.learningOutcomes)
        ? formValues.learningOutcomes
        : [],
    ),
  )
  formData.append(
    'prerequisites',
    JSON.stringify(
      Array.isArray(formValues.prerequisites) ? formValues.prerequisites : [],
    ),
  )

  if (formValues.imageFile instanceof File) {
    formData.append('image', formValues.imageFile)
  } else if (formValues.removeImage) {
    formData.append('remove_image', 'true')
  }

  return formData
}

export async function fetchPublishedCourses(params = {}) {
  const { data } = await api.get('/api/courses/', { params })
  return data
}

export async function fetchCourseBySlug(slug) {
  const { data } = await api.get(`/api/courses/${encodeURIComponent(slug)}/`)
  return data
}

export async function fetchAdminCourses(params = {}) {
  const { data } = await api.get('/api/admin/courses/', { params })
  return data
}

export async function createAdminCourse(formValues) {
  const payload =
    formValues instanceof FormData ? formValues : buildCourseFormData(formValues)
  const { data } = await api.post('/api/admin/courses/', payload)
  return data
}

export async function updateAdminCourse(id, formValues) {
  const payload =
    formValues instanceof FormData ? formValues : buildCourseFormData(formValues)
  const { data } = await api.patch(`/api/admin/courses/${id}/`, payload)
  return data
}

export async function patchAdminCourseFlags(id, flags) {
  const { data } = await api.patch(`/api/admin/courses/${id}/`, flags)
  return data
}

export async function deleteAdminCourse(id) {
  const { data } = await api.delete(`/api/admin/courses/${id}/`)
  return data
}
