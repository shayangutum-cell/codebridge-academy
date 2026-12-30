import { useEffect, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Building2,
  ChevronDown,
  GraduationCap,
  HelpCircle,
  Landmark,
  Loader2,
  Mail,
  Phone,
  Send,
  User,
} from 'lucide-react'
import {
  ACADEMY_COURSES,
  EDUCATION_LEVELS,
  PAKISTANI_CITIES,
} from '../../data/courses'
import { useAuth } from '../../context/AuthContext'
import { extractApiError } from '../../services/api'
import { submitAdmissionApplication } from '../../services/admissionService'
import { fetchPublishedCourses } from '../../services/courseService'
import FormField from './FormField'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function isValidPakistanPhone(rawPhone) {
  const cleaned = rawPhone.replace(/[\s()-]/g, '')
  return /^(?:03\d{9}|(?:\+?92)3\d{9})$/.test(cleaned)
}

function validateAdmissionForm(values) {
  const errors = {}

  if (!values.fullName.trim()) {
    errors.fullName = 'Full name is required.'
  } else if (values.fullName.trim().length < 3) {
    errors.fullName = 'Please enter your full name (at least 3 characters).'
  }

  if (!values.email.trim()) {
    errors.email = 'Email address is required.'
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!values.phone.trim()) {
    errors.phone = 'Phone number is required.'
  } else if (!isValidPakistanPhone(values.phone)) {
    errors.phone = 'Enter a valid Pakistani phone number (e.g., 03001234567).'
  }

  if (!values.educationLevel) {
    errors.educationLevel = 'Please select your education level.'
  }

  if (!values.course) {
    errors.course = 'Please select a course to enroll in.'
  }

  if (!values.termsAccepted) {
    errors.termsAccepted =
      'You must agree to the terms and confirm your details are accurate.'
  }

  return errors
}

function getInitialValues(preselectedCourse = '', studentUser = null) {
  const profile = studentUser?.student_profile
  return {
    fullName: studentUser?.full_name || '',
    email: studentUser?.email || '',
    phone: studentUser?.phone || '',
    city: profile?.city || '',
    educationLevel: profile?.education_level || '',
    institutionName: profile?.institution_name || '',
    course: preselectedCourse || '',
    motivation: '',
    termsAccepted: false,
  }
}

const serverFieldMap = {
  full_name: 'fullName',
  email: 'email',
  phone_number: 'phone',
  phone: 'phone',
  city: 'city',
  education_level: 'educationLevel',
  institution_name: 'institutionName',
  course: 'course',
  terms_accepted: 'termsAccepted',
}

const inputBaseClass =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-[13.5px] text-[#082B59] placeholder-[#7B92B0] transition-colors focus:outline-none focus:ring-2'

function getControlClass(hasError) {
  return `${inputBaseClass} ${
    hasError
      ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/15'
      : 'border-[#DCE6F5] hover:border-[#B6CEF0] focus:border-[#126BC5] focus:ring-[#126BC5]/15'
  }`
}

export default function AdmissionForm({ preselectedCourse = '', onSuccess }) {
  const { studentUser } = useAuth()
  const isLoggedInStudent = Boolean(studentUser && studentUser.role === 'STUDENT')

  const [values, setValues] = useState(() =>
    getInitialValues(preselectedCourse, studentUser),
  )
  const [courseOptions, setCourseOptions] = useState(ACADEMY_COURSES)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchPublishedCourses()
      .then((list) => {
        if (!cancelled && Array.isArray(list) && list.length > 0) {
          setCourseOptions(
            list.map((c) => ({
              id: c.slug || String(c.id),
              name: c.title,
            })),
          )
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const handleChange = (field) => (event) => {
    const nextValue =
      event.target.type === 'checkbox' ? event.target.checked : event.target.value

    setValues((prev) => ({ ...prev, [field]: nextValue }))
    setSubmitError('')

    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const validationErrors = validateAdmissionForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    setSubmitError('')

    try {
      const result = await submitAdmissionApplication(values)
      onSuccess(result)
    } catch (error) {
      const parsed = extractApiError(
        error,
        'Unable to submit your application. Please try again.',
      )
      const mappedFields = {}
      for (const [serverKey, msg] of Object.entries(parsed.fieldErrors)) {
        const clientKey = serverFieldMap[serverKey] || serverKey
        mappedFields[clientKey] = msg
      }
      if (Object.keys(mappedFields).length > 0) {
        setErrors((prev) => ({ ...prev, ...mappedFields }))
      }
      setSubmitError(parsed.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]"
        >
          {submitError}
        </div>
      )}

      {/* Two-Column Responsive Form Grid (Admission Information Only — No Registration Fields) */}
      <div className="grid grid-cols-1 gap-x-4 gap-y-3.5 sm:grid-cols-2">
        {/* 1. Full Name */}
        <FormField
          id="admission-full-name"
          label="Full Name"
          required
          icon={User}
          error={errors.fullName}
        >
          <input
            id="admission-full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            value={values.fullName}
            onChange={handleChange('fullName')}
            placeholder="Enter your full name"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'admission-full-name-error' : undefined}
            className={getControlClass(Boolean(errors.fullName))}
          />
        </FormField>

        {/* 2. Email Address */}
        <FormField
          id="admission-email"
          label="Email Address"
          required
          icon={Mail}
          error={errors.email}
        >
          <input
            id="admission-email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            readOnly={isLoggedInStudent}
            onChange={handleChange('email')}
            placeholder="Enter your email address"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'admission-email-error' : undefined}
            className={`${getControlClass(Boolean(errors.email))} ${
              isLoggedInStudent ? 'cursor-not-allowed bg-[#F4F8FF] text-[#4A6280]' : ''
            }`}
          />
        </FormField>

        {/* 3. Phone Number */}
        <FormField
          id="admission-phone"
          label="Phone Number"
          required
          icon={Phone}
          error={errors.phone}
        >
          <input
            id="admission-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={handleChange('phone')}
            placeholder="03XXXXXXXXX"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'admission-phone-error' : undefined}
            className={getControlClass(Boolean(errors.phone))}
          />
        </FormField>

        {/* 4. City */}
        <FormField
          id="admission-city"
          label="City"
          icon={Building2}
          error={errors.city}
        >
          <div className="relative">
            <select
              id="admission-city"
              name="city"
              value={values.city}
              onChange={handleChange('city')}
              className={`${getControlClass(Boolean(errors.city))} appearance-none pr-9 ${
                !values.city ? 'text-[#7B92B0]' : 'text-[#082B59]'
              }`}
            >
              <option value="">Select City</option>
              {PAKISTANI_CITIES.map((city) => (
                <option key={city} value={city} className="text-[#082B59]">
                  {city}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A6280]"
            />
          </div>
        </FormField>

        {/* 5. Education Level */}
        <FormField
          id="admission-education-level"
          label="Education Level"
          required
          icon={GraduationCap}
          error={errors.educationLevel}
        >
          <div className="relative">
            <select
              id="admission-education-level"
              name="educationLevel"
              value={values.educationLevel}
              onChange={handleChange('educationLevel')}
              aria-invalid={Boolean(errors.educationLevel)}
              aria-describedby={
                errors.educationLevel ? 'admission-education-level-error' : undefined
              }
              className={`${getControlClass(Boolean(errors.educationLevel))} appearance-none pr-9 ${
                !values.educationLevel ? 'text-[#7B92B0]' : 'text-[#082B59]'
              }`}
            >
              <option value="">Select Level</option>
              {EDUCATION_LEVELS.map((level) => (
                <option key={level} value={level} className="text-[#082B59]">
                  {level}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A6280]"
            />
          </div>
        </FormField>

        {/* 6. Institution Name (Optional) */}
        <FormField
          id="admission-institution"
          label="Institution Name"
          optionalTag
          icon={Landmark}
          error={errors.institutionName}
        >
          <input
            id="admission-institution"
            name="institutionName"
            type="text"
            value={values.institutionName}
            onChange={handleChange('institutionName')}
            placeholder="Enter institution name"
            className={getControlClass(Boolean(errors.institutionName))}
          />
        </FormField>

        {/* 7. Course Selection */}
        <FormField
          id="admission-course"
          label="Course Selection"
          required
          icon={BookOpen}
          error={errors.course}
        >
          <div className="relative">
            <select
              id="admission-course"
              name="course"
              value={values.course}
              onChange={handleChange('course')}
              aria-invalid={Boolean(errors.course)}
              aria-describedby={errors.course ? 'admission-course-error' : undefined}
              className={`${getControlClass(Boolean(errors.course))} appearance-none pr-9 ${
                !values.course ? 'text-[#7B92B0]' : 'text-[#082B59]'
              }`}
            >
              <option value="">Choose a Course</option>
              {courseOptions.map((course) => (
                <option
                  key={course.id}
                  value={course.name}
                  className="text-[#082B59]"
                >
                  {course.name}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A6280]"
            />
          </div>
        </FormField>

        {/* 8. Why do you want to join? (Optional) */}
        <FormField
          id="admission-motivation"
          label="Why do you want to join?"
          optionalTag
          icon={HelpCircle}
          error={errors.motivation}
        >
          <textarea
            id="admission-motivation"
            name="motivation"
            rows={2}
            value={values.motivation}
            onChange={handleChange('motivation')}
            placeholder="Tell us about your interest..."
            className={`${getControlClass(Boolean(errors.motivation))} min-h-[44px] resize-none leading-snug`}
          />
        </FormField>
      </div>

      {/* Required Terms & Conditions Consent Checkbox */}
      <div className="pt-0.5">
        <label
          htmlFor="admission-terms"
          className="flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-snug text-[#102A50]"
        >
          <input
            id="admission-terms"
            name="termsAccepted"
            type="checkbox"
            checked={values.termsAccepted}
            onChange={handleChange('termsAccepted')}
            aria-invalid={Boolean(errors.termsAccepted)}
            aria-describedby={errors.termsAccepted ? 'admission-terms-error' : undefined}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#B6CEF0] accent-[#126BC5] focus:ring-2 focus:ring-[#126BC5]/30"
          />
          <span>
            I agree to the{' '}
            <span className="font-semibold text-[#126BC5]">
              terms and conditions
            </span>{' '}
            and confirm that the information provided is accurate.
          </span>
        </label>
        {errors.termsAccepted && (
          <p
            id="admission-terms-error"
            role="alert"
            className="mt-1 pl-6 text-[11.5px] font-medium text-[#DC2626]"
          >
            {errors.termsAccepted}
          </p>
        )}
      </div>

      {/* Yellow Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FFD21F] px-6 py-3.5 text-[15px] font-extrabold text-[#082B59] shadow-[0_8px_20px_rgba(255,210,31,0.32)] transition-all hover:bg-[#F2C40F] hover:shadow-[0_10px_24px_rgba(255,210,31,0.42)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
      >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Submitting Enrollment...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" strokeWidth={2.3} />
              <span>Submit Enrollment</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
            </>
          )}
      </button>
    </form>
  )
}
