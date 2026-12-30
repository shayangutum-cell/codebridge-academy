import axios from 'axios'

const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || ''

export function getCookie(name) {
  if (typeof document === 'undefined' || !document.cookie) return ''
  const cookies = document.cookie.split(';')
  for (const rawCookie of cookies) {
    const cookie = rawCookie.trim()
    if (cookie.startsWith(`${name}=`)) {
      return decodeURIComponent(cookie.slice(name.length + 1))
    }
  }
  return ''
}

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  xsrfCookieName: 'csrftoken',
  xsrfHeaderName: 'X-CSRFToken',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

let csrfPromise = null

/**
 * Ensures the Django CSRF cookie is present before mutating requests.
 */
export async function ensureCsrfToken() {
  const existing = getCookie('csrftoken')
  if (existing) return existing

  if (!csrfPromise) {
    csrfPromise = api
      .get('/api/auth/csrf/')
      .then(() => getCookie('csrftoken'))
      .finally(() => {
        csrfPromise = null
      })
  }
  return csrfPromise
}

// Attach X-CSRFToken header automatically on all state-changing HTTP methods
api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase()
  const isMutating = ['post', 'put', 'patch', 'delete'].includes(method)

  config.headers = config.headers || {}

  // Allow browser to set multipart/form-data boundary automatically on FormData uploads
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }

  if (isMutating) {
    const token = getCookie('csrftoken') || (await ensureCsrfToken())
    if (token) {
      config.headers['X-CSRFToken'] = token
    }
  }

  return config
})

/**
 * Normalizes Django REST Framework error responses into a clean UI-friendly shape.
 */
export function extractApiError(error, fallbackMessage = 'Request failed. Please try again.') {
  const status = error?.response?.status || 0
  const data = error?.response?.data

  if (!data) {
    if (error?.code === 'ERR_NETWORK') {
      return {
        status: 0,
        code: 'network_error',
        message: 'Cannot reach the Django backend server. Make sure the backend is running.',
        fieldErrors: {},
      }
    }
    return {
      status,
      code: '',
      message: error?.message || fallbackMessage,
      fieldErrors: {},
    }
  }

  if (typeof data === 'string') {
    return { status, code: '', message: data, fieldErrors: {} }
  }

  const fieldErrors = {}
  let detailMessage = ''
  const code = typeof data.code === 'string' ? data.code : ''

  for (const [key, val] of Object.entries(data)) {
    if (key === 'code') continue
    const firstMsg = Array.isArray(val) ? String(val[0]) : String(val)
    if (key === 'detail' || key === 'non_field_errors' || key === 'message') {
      if (!detailMessage) detailMessage = firstMsg
    } else {
      fieldErrors[key] = firstMsg
    }
  }

  if (!detailMessage) {
    const firstFieldMsg = Object.values(fieldErrors)[0]
    detailMessage = firstFieldMsg || fallbackMessage
  }

  return {
    status,
    code,
    message: detailMessage,
    fieldErrors,
  }
}

export default api
