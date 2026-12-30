import api from './api'

export function buildAdmissionPayload(formValues) {
  return {
    full_name: formValues.fullName.trim(),
    email: formValues.email.trim().toLowerCase(),
    phone_number: formValues.phone.trim(),
    city: formValues.city || '',
    education_level: formValues.educationLevel,
    institution_name: formValues.institutionName.trim(),
    course: formValues.course,
    motivation: formValues.motivation.trim(),
    terms_accepted: Boolean(formValues.termsAccepted),
  }
}

export async function submitAdmissionApplication(formValues) {
  const payload = buildAdmissionPayload(formValues)
  const { data } = await api.post('/api/admissions/', payload)
  const app = data.application

  return {
    isDemo: false,
    id: app.id,
    referenceNumber: app.reference_number,
    course: app.course_title,
    status: app.status_display || app.status,
    applicantName: app.full_name,
    email: app.email,
    studentLinked: app.student_linked,
  }
}

export async function fetchStudentDashboard() {
  const { data } = await api.get('/api/student/dashboard/')
  return data
}

export async function fetchStudentApplications() {
  const { data } = await api.get('/api/student/applications/')
  return data
}

export async function fetchStudentApplicationDetail(id) {
  const { data } = await api.get(`/api/student/applications/${id}/`)
  return data
}

export async function fetchAdminDashboard() {
  const { data } = await api.get('/api/admin/dashboard/')
  return data
}

export async function fetchAdminApplications(params = {}) {
  const { data } = await api.get('/api/admin/applications/', { params })
  return data
}

export async function fetchAdminApplicationDetail(id) {
  const { data } = await api.get(`/api/admin/applications/${id}/`)
  return data
}

export async function updateAdminApplicationDetails(id, formValues) {
  const payload = {
    full_name: String(formValues.fullName || '').trim(),
    email: String(formValues.email || '').trim().toLowerCase(),
    phone: String(formValues.phone || '').trim(),
    city: String(formValues.city || '').trim(),
    education_level: String(formValues.educationLevel || '').trim(),
    institution_name: String(formValues.institutionName || '').trim(),
    course: formValues.course,
    motivation: String(formValues.motivation || '').trim(),
  }
  const { data } = await api.patch(`/api/admin/applications/${id}/`, payload)
  return data
}

export async function updateAdminApplicationStatus(
  id,
  {
    status,
    recipientEmail = '',
    emailSubject = '',
    approvalMessage = '',
    resendEmail = false,
  },
) {
  const payload = {
    status,
    approval_message: approvalMessage,
  }
  if (recipientEmail) {
    payload.recipient_email = recipientEmail.trim().toLowerCase()
  }
  if (emailSubject) {
    payload.email_subject = emailSubject.trim()
  }
  if (resendEmail) {
    payload.resend_email = true
  }
  const { data } = await api.patch(`/api/admin/applications/${id}/status/`, payload)
  return data
}

export async function deleteAdminApplication(id) {
  const { data } = await api.delete(`/api/admin/applications/${id}/`)
  return data
}

export async function bulkDeleteAdminApplications(ids) {
  const { data } = await api.post('/api/admin/applications/bulk-delete/', { ids })
  return data
}
