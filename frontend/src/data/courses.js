export const ACADEMY_COURSES = [
  {
    id: 'python-programming',
    slug: 'python-programming',
    name: 'Python Programming',
    duration: '3 Months',
    level: 'Beginner',
  },
  {
    id: 'django-framework',
    slug: 'django-framework',
    name: 'Django Framework',
    duration: '3 Months',
    level: 'Intermediate',
  },
  {
    id: 'react-development',
    slug: 'react-development',
    name: 'React Development',
    duration: '3 Months',
    level: 'Intermediate',
  },
  {
    id: 'complete-web-development',
    slug: 'complete-web-development',
    name: 'Complete Web Development',
    duration: '6 Months',
    level: 'Beginner',
  },
]

export const PAKISTANI_CITIES = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Gujranwala',
  'Sialkot',
  'Hyderabad',
  'Bahawalpur',
  'Abbottabad',
  'Sargodha',
  'Other',
]

export const EDUCATION_LEVELS = [
  'Matric',
  'Intermediate',
  "Bachelor's",
  "Master's",
  'Other',
]

/**
 * Resolves a course slug, id, or exact name to its canonical course name
 * for form prefilling. Returns empty string if no match is found.
 */
export function resolveCourseName(courseIdentifier) {
  if (!courseIdentifier || typeof courseIdentifier !== 'string') return ''
  const normalized = courseIdentifier.trim().toLowerCase()
  const match = ACADEMY_COURSES.find(
    (c) =>
      c.slug.toLowerCase() === normalized ||
      c.id.toLowerCase() === normalized ||
      c.name.toLowerCase() === normalized,
  )
  return match ? match.name : ''
}
