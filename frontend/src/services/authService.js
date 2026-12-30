import api from './api'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim())
}

export function isValidPakistanPhone(rawPhone) {
  const cleaned = String(rawPhone || '').replace(/[\s()-]/g, '')
  return /^(?:03\d{9}|(?:\+?92)3\d{9})$/.test(cleaned)
}

export function validateLoginForm(values) {
  const errors = {}
  const identifier = (values.identifier ?? values.email ?? '').trim()

  if (!identifier) {
    errors.identifier = 'Username or email address is required.'
  }

  if (!values.password) {
    errors.password = 'Password is required.'
  }

  return errors
}

export function validateRegistrationForm(values) {
  const errors = {}

  if (!values.fullName.trim()) {
    errors.fullName = 'Full name is required.'
  } else if (values.fullName.trim().length < 3) {
    errors.fullName = 'Please enter your full name (at least 3 characters).'
  }

  if (!values.email.trim()) {
    errors.email = 'Email address is required.'
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!values.phone.trim()) {
    errors.phone = 'Phone number is required.'
  } else if (!isValidPakistanPhone(values.phone)) {
    errors.phone = 'Enter a valid Pakistani phone number (e.g., 03001234567).'
  }

  if (!values.city) {
    errors.city = 'Please select your city.'
  }

  if (!values.educationLevel) {
    errors.educationLevel = 'Please select your education level.'
  }

  if (!values.institutionName.trim()) {
    errors.institutionName = 'Institution name is required.'
  }

  if (!values.password) {
    errors.password = 'Password is required.'
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.'
  } else if (
    !/[A-Z]/.test(values.password) ||
    !/[a-z]/.test(values.password) ||
    !/\d/.test(values.password)
  ) {
    errors.password =
      'Include at least one uppercase letter, one lowercase letter, and one number.'
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.'
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  if (!values.termsAccepted) {
    errors.termsAccepted = 'You must agree to the terms and conditions.'
  }

  return errors
}

export function validateActivationForm(values, hasExistingAccount = false) {
  const errors = {}

  if (!hasExistingAccount) {
    const trimmedName = (values.fullName || '').trim()
    if (!trimmedName) {
      errors.fullName = 'Full name is required.'
    } else if (trimmedName.length < 3) {
      errors.fullName = 'Please enter your full name (at least 3 characters).'
    }
  }

  if (!values.password) {
    errors.password = 'Password is required.'
  } else if (!hasExistingAccount) {
    if (values.password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.'
    } else if (
      !/[A-Z]/.test(values.password) ||
      !/[a-z]/.test(values.password) ||
      !/\d/.test(values.password)
    ) {
      errors.password =
        'Include at least one uppercase letter, one lowercase letter, and one number.'
    }
  }

  if (!hasExistingAccount) {
    if (!values.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.'
    } else if (values.confirmPassword !== values.password) {
      errors.confirmPassword = 'Passwords do not match.'
    }
  }

  return errors
}

export async function fetchActivationDetails(token) {
  const { data } = await api.get(
    `/api/auth/activate-account/${encodeURIComponent(token.trim())}/`,
  )
  return data
}

export async function activateStudentAccount(
  token,
  { fullName, password, confirmPassword },
) {
  const payload = {
    full_name: (fullName || '').trim(),
    password,
    confirm_password: confirmPassword || '',
  }
  const { data } = await api.post(
    `/api/auth/activate-account/${encodeURIComponent(token.trim())}/`,
    payload,
  )
  return data
}

export async function registerStudent(formValues) {
  const payload = {
    full_name: formValues.fullName.trim(),
    email: formValues.email.trim().toLowerCase(),
    phone: formValues.phone.trim(),
    city: formValues.city,
    education_level: formValues.educationLevel,
    institution_name: formValues.institutionName.trim(),
    password: formValues.password,
    confirm_password: formValues.confirmPassword,
  }

  const { data } = await api.post('/api/auth/register/', payload)
  return data
}

export async function verifyEmailToken(token) {
  const { data } = await api.post('/api/auth/verify-email/', { token })
  return data
}

export async function resendVerificationEmail(email) {
  const { data } = await api.post('/api/auth/resend-verification/', {
    email: email.trim().toLowerCase(),
  })
  return data
}

export function validateMagicLoginRequest(values) {
  const errors = {}
  const email = String(values.email || '').trim()

  if (!email) {
    errors.email = 'Email address is required.'
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.'
  }

  return errors
}

export async function requestStudentLoginLink(email) {
  const { data } = await api.post('/api/auth/request-login-link/', {
    email: String(email || '').trim().toLowerCase(),
  })
  return data
}

export async function verifyMagicLoginToken(token) {
  const { data } = await api.post('/api/auth/magic-login/', {
    token: String(token || '').trim(),
  })
  return data
}

export async function loginStudent({ identifier, email, password, rememberMe = false }) {
  const rawIdentifier = (identifier ?? email ?? '').trim().toLowerCase()
  const { data } = await api.post('/api/auth/login/', {
    identifier: rawIdentifier,
    password,
    remember_me: Boolean(rememberMe),
  })
  return data
}

export async function fetchStudentMe() {
  const { data } = await api.get('/api/auth/me/')
  return data.user
}

export async function logoutStudent() {
  const { data } = await api.post('/api/auth/logout/')
  return data
}

export async function forgotPassword(email) {
  const { data } = await api.post('/api/auth/forgot-password/', {
    email: email.trim().toLowerCase(),
  })
  return data
}

export async function loginAdmin({ email, password }) {
  const { data } = await api.post('/api/auth/admin/login/', {
    email: email.trim().toLowerCase(),
    password,
  })
  return data
}

export async function fetchAdminMe() {
  const { data } = await api.get('/api/auth/admin/me/')
  return data.user
}

export async function logoutAdmin() {
  const { data } = await api.post('/api/auth/admin/logout/')
  return data
}
