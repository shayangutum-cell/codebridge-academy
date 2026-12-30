export const adminProfile = {
  name: 'Admin',
  role: 'Academy Administrator',
  email: 'admin@codebridge.academy',
  initials: 'A',
}

export const adminNavItems = [
  { id: 'dashboard', label: 'Dashboard', to: '/admin/dashboard', icon: 'home' },
  { id: 'applications', label: 'Applications', to: '/admin/applications', icon: 'applications' },
  { id: 'courses', label: 'Courses', to: '/admin/courses', icon: 'courses' },
  { id: 'students', label: 'Students', to: '/admin/students', icon: 'students' },
  { id: 'reports', label: 'Reports', to: '/admin/reports', icon: 'reports' },
  { id: 'settings', label: 'Settings', to: '/admin/settings', icon: 'settings' },
]

export const adminNotifications = [
  {
    id: 'n-1',
    title: 'New application received',
    description: 'Ali Raza applied for Web Development.',
    time: '12 mins ago',
    unread: true,
  },
  {
    id: 'n-2',
    title: 'Application approved',
    description: 'Ayesha Khan was approved for Python Programming.',
    time: '2 hours ago',
    unread: true,
  },
  {
    id: 'n-3',
    title: 'Monthly summary ready',
    description: 'December application trend data is available.',
    time: '1 day ago',
    unread: false,
  },
]

export const dashboardStats = [
  {
    id: 'total-applications',
    label: 'Total Applications',
    value: 125,
    trend: '12%',
    trendDirection: 'up',
    accent: 'blue',
    icon: 'users',
  },
  {
    id: 'pending-review',
    label: 'Pending Review',
    value: 48,
    trend: '5%',
    trendDirection: 'up',
    accent: 'yellow',
    icon: 'clock',
  },
  {
    id: 'approved',
    label: 'Approved',
    value: 62,
    trend: '8%',
    trendDirection: 'up',
    accent: 'green',
    icon: 'check',
  },
  {
    id: 'rejected',
    label: 'Rejected',
    value: 15,
    trend: '2%',
    trendDirection: 'up',
    accent: 'red',
    icon: 'x',
  },
]

export const applicationTrendsByRange = {
  '6m': {
    label: 'Last 6 Months',
    data: [
      { month: 'Jul', fullMonth: 'July', applications: 24 },
      { month: 'Aug', fullMonth: 'August', applications: 41 },
      { month: 'Sep', fullMonth: 'September', applications: 54 },
      { month: 'Oct', fullMonth: 'October', applications: 66 },
      { month: 'Nov', fullMonth: 'November', applications: 81 },
      { month: 'Dec', fullMonth: 'December', applications: 65 },
    ],
  },
  '3m': {
    label: 'Last 3 Months',
    data: [
      { month: 'Oct', fullMonth: 'October', applications: 66 },
      { month: 'Nov', fullMonth: 'November', applications: 81 },
      { month: 'Dec', fullMonth: 'December', applications: 65 },
    ],
  },
}

export const popularCourses = [
  {
    id: 'python',
    name: 'Python Programming',
    enrolled: 38,
    tech: 'python',
    to: '/admin/courses',
  },
  {
    id: 'django',
    name: 'Django Framework',
    enrolled: 32,
    tech: 'django',
    to: '/admin/courses',
  },
  {
    id: 'react',
    name: 'React Development',
    enrolled: 29,
    tech: 'react',
    to: '/admin/courses',
  },
  {
    id: 'webdev',
    name: 'Web Development',
    enrolled: 27,
    tech: 'webdev',
    to: '/admin/courses',
  },
]

export const quickActions = [
  {
    id: 'add-course',
    label: 'Add Course',
    to: '/admin/courses',
    icon: 'plus',
    primary: true,
  },
  {
    id: 'view-applications',
    label: 'View All Applications',
    to: '/admin/applications',
    icon: 'list',
    primary: false,
  },
  {
    id: 'manage-courses',
    label: 'Manage Courses',
    to: '/admin/courses',
    icon: 'book',
    primary: false,
  },
  {
    id: 'view-reports',
    label: 'View Reports',
    to: '/admin/reports',
    icon: 'chart',
    primary: false,
  },
]

export const recentApplications = [
  {
    id: 'APP-2026-101',
    student: 'Ali Raza',
    course: 'Web Development',
    status: 'Pending',
    date: 'Dec 26, 2026',
    actionLabel: 'Review',
    to: '/admin/applications',
  },
  {
    id: 'APP-2026-102',
    student: 'Ayesha Khan',
    course: 'Python Programming',
    status: 'Approved',
    date: 'Dec 24, 2026',
    actionLabel: 'View',
    to: '/admin/applications',
  },
  {
    id: 'APP-2026-103',
    student: 'Hamza Ahmed',
    course: 'React Development',
    status: 'Pending',
    date: 'Dec 24, 2026',
    actionLabel: 'Review',
    to: '/admin/applications',
  },
]

// Demo status indicators only until real backend monitoring is connected.
export const systemStatusItems = [
  { id: 'website', label: 'Website', status: 'Online', icon: 'website' },
  { id: 'database', label: 'Database', status: 'Connected', icon: 'database' },
  { id: 'server', label: 'Server', status: 'Running', icon: 'server' },
]

export const adminFooterLinks = [
  { label: 'Privacy Policy', to: '/admin/settings' },
  { label: 'Terms of Service', to: '/admin/settings' },
  { label: 'Support', to: '/contact' },
]
