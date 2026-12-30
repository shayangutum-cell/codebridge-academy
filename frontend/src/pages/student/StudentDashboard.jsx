import { useEffect, useState } from 'react'
import { Check, ClipboardList, Clock, X } from 'lucide-react'
import StudentLayout from '../../layouts/StudentLayout'
import StudentWelcome from '../../components/student/StudentWelcome'
import ApplicationStatCard from '../../components/student/ApplicationStatCard'
import LearningProgress from '../../components/student/LearningProgress'
import Announcements from '../../components/student/Announcements'
import RecentApplications from '../../components/student/RecentApplications'
import RecommendedCourses from '../../components/student/RecommendedCourses'
import { useAuth } from '../../context/AuthContext'
import { studentAnnouncements } from '../../data/studentMockData'
import { extractApiError } from '../../services/api'
import { fetchStudentDashboard } from '../../services/admissionService'

function formatDate(isoString) {
  if (!isoString) return ''
  return new Date(isoString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function mapCourseTech(slug = '') {
  if (slug.includes('python')) return 'python'
  if (slug.includes('django')) return 'django'
  return 'react'
}

export default function StudentDashboard() {
  const { studentUser } = useAuth()
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchStudentDashboard()
      .then((data) => {
        if (!cancelled) {
          setDashboardData(data)
          setError('')
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(extractApiError(err, 'Unable to load your student dashboard.').message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const apiUser = dashboardData?.student || studentUser
  const enrolledCourses = dashboardData?.enrolled_courses || []
  const primaryCourse = enrolledCourses[0] || null

  const studentViewModel = {
    id: apiUser?.id,
    name: apiUser?.full_name || 'Student',
    initials: apiUser?.initials || 'ST',
    email: apiUser?.email || '',
    programTrack: primaryCourse?.title || 'CodeBridge Academy Student',
    isEnrolled: enrolledCourses.length > 0,
    enrolledCourse: primaryCourse
      ? {
          id: primaryCourse.id,
          slug: primaryCourse.slug,
          name: primaryCourse.title,
          subtitle:
            primaryCourse.description ||
            'Continue your enrolled course modules and build practical projects.',
          progressPercent: 0,
        }
      : null,
  }

  const stats = dashboardData?.stats || {
    total_applications: 0,
    pending_applications: 0,
    approved_applications: 0,
    rejected_applications: 0,
  }

  const statCards = [
    {
      label: 'Total Applications',
      value: stats.total_applications,
      trendText: 'Submitted total',
      trendDirection: 'up',
      variant: 'blue',
      icon: ClipboardList,
    },
    {
      label: 'Pending Applications',
      value: stats.pending_applications,
      trendText: 'Awaiting review',
      trendDirection: 'flat',
      variant: 'yellow',
      icon: Clock,
    },
    {
      label: 'Approved Applications',
      value: stats.approved_applications,
      trendText: 'Active enrollments',
      trendDirection: 'up',
      variant: 'green',
      icon: Check,
    },
    {
      label: 'Rejected Applications',
      value: stats.rejected_applications,
      trendText: 'Not approved',
      trendDirection: 'flat',
      variant: 'red',
      icon: X,
    },
  ]

  const mappedApplications = (dashboardData?.recent_applications || []).map(
    (app) => ({
      id: app.id,
      referenceNumber: app.reference_number,
      studentId: studentViewModel.id,
      course: app.course_title,
      courseSlug: app.course_slug,
      status: app.status_display || app.status,
      appliedOn: formatDate(app.created_at),
    }),
  )

  const mappedRecommended = (dashboardData?.recommended_courses || []).map(
    (course) => ({
      id: course.id,
      slug: course.slug,
      title: course.title,
      description: course.duration
        ? `${course.duration} • ${course.level}`
        : course.description,
      tech: mapCourseTech(course.slug),
    }),
  )

  return (
    <StudentLayout student={studentViewModel}>
      <div className="space-y-5">
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#B91C1C]"
          >
            {error}
          </div>
        )}

        {/* Section 1: Welcome Banner */}
        <StudentWelcome student={studentViewModel} />

        {/* Section 2: Application Statistics (4 Live SQLite Cards) */}
        <section
          aria-label="Application statistics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {statCards.map((stat) => (
            <ApplicationStatCard
              key={stat.label}
              {...stat}
              value={loading ? '—' : stat.value}
            />
          ))}
        </section>

        {/* Sections 3 & 4: My Learning Progress + Announcements */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <LearningProgress student={studentViewModel} />
          </div>
          <div className="lg:col-span-5">
            <Announcements items={studentAnnouncements} />
          </div>
        </div>

        {/* Sections 5 & 6: My Recent Applications + Recommended Courses */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <RecentApplications
              student={studentViewModel}
              applications={mappedApplications}
            />
          </div>
          <div className="lg:col-span-5">
            <RecommendedCourses
              courses={mappedRecommended.length > 0 ? mappedRecommended : undefined}
            />
          </div>
        </div>
      </div>
    </StudentLayout>
  )
}
