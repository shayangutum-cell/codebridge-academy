// Centralized mock student data for UI demonstration.
// Replace with authenticated student API responses once backend integration is connected.

export const mockStudent = {
  id: 'stu-101',
  name: 'Shayan Ali',
  initials: 'SA',
  email: 'student.placeholder@codebridgeacademy.example',
  programTrack: 'Web Development Track',
  isEnrolled: true,
  enrolledCourse: {
    id: 'course-web-dev',
    slug: 'complete-web-development',
    name: 'Web Development',
    subtitle: 'Complete your course to unlock new opportunities.',
    progressPercent: 75,
    completedModules: 9,
    totalModules: 12,
  },
}

export const studentNavItems = [
  { id: 'dashboard', label: 'Dashboard', to: '/student/dashboard', icon: 'home' },
  { id: 'applications', label: 'My Applications', to: '/student/applications', icon: 'applications' },
  { id: 'courses', label: 'My Courses', to: '/student/courses', icon: 'courses' },
  { id: 'profile', label: 'My Profile', to: '/student/profile', icon: 'profile' },
  { id: 'settings', label: 'Settings', to: '/student/settings', icon: 'settings' },
]

export const studentNotifications = [
  {
    id: 'notif-1',
    title: 'Application Approved',
    description: 'Your Python Programming admission application was approved.',
    time: '2 hours ago',
    unread: true,
  },
  {
    id: 'notif-2',
    title: 'Upcoming Quiz Reminder',
    description: 'AI Fundamentals quiz is scheduled for Dec 25, 2026.',
    time: '1 day ago',
    unread: true,
  },
  {
    id: 'notif-3',
    title: 'Course Material Updated',
    description: 'New practice labs added to your Web Development module.',
    time: '3 days ago',
    unread: false,
  },
]

export const studentApplications = [
  {
    id: 'APP-2026-014',
    studentId: 'stu-101',
    course: 'Web Development',
    courseSlug: 'complete-web-development',
    status: 'Pending',
    appliedOn: 'Dec 26, 2026',
  },
  {
    id: 'APP-2026-009',
    studentId: 'stu-101',
    course: 'Python Programming',
    courseSlug: 'python-programming',
    status: 'Approved',
    appliedOn: 'Dec 20, 2026',
  },
  {
    id: 'APP-2026-005',
    studentId: 'stu-101',
    course: 'React Development',
    courseSlug: 'react-development',
    status: 'Approved',
    appliedOn: 'Dec 18, 2026',
  },
]

export const studentStatTrends = {
  total: { text: '1 new this month', direction: 'up' },
  pending: { text: '0 since last month', direction: 'up' },
  approved: { text: '1 this month', direction: 'up' },
  rejected: { text: 'No change', direction: 'flat' },
}

export const studentAnnouncements = [
  {
    id: 'ann-1',
    title: 'New Course: AI for Business',
    description: 'Start learning AI with practical projects.',
    date: 'Dec 20, 2026',
    accent: 'blue',
  },
  {
    id: 'ann-2',
    title: 'Upcoming Quiz',
    description: 'AI Fundamentals quiz on Dec 25, 2026.',
    date: 'Dec 18, 2026',
    accent: 'yellow',
  },
  {
    id: 'ann-3',
    title: 'Platform Update',
    description: 'New features are now available.',
    date: 'Dec 15, 2026',
    accent: 'blue',
  },
]

export const recommendedCourses = [
  {
    id: 'rec-python',
    slug: 'python-programming',
    title: 'Python Programming',
    description: 'Master Python skills.',
    tech: 'python',
  },
  {
    id: 'rec-django',
    slug: 'django-framework',
    title: 'Django Framework',
    description: 'Build powerful web apps.',
    tech: 'django',
  },
  {
    id: 'rec-react',
    slug: 'react-development',
    title: 'React Development',
    description: 'Create modern UIs.',
    tech: 'react',
  },
]
