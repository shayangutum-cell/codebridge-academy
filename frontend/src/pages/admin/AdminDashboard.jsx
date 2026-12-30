import { useEffect, useState } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import ApplicationsChart from '../../components/admin/ApplicationsChart'
import PopularCourses from '../../components/admin/PopularCourses'
import QuickActions from '../../components/admin/QuickActions'
import RecentApplications from '../../components/admin/RecentApplications'
import StatCard from '../../components/admin/StatCard'
import SystemStatus from '../../components/admin/SystemStatus'
import WelcomeBanner from '../../components/admin/WelcomeBanner'
import { extractApiError } from '../../services/api'
import { fetchAdminDashboard } from '../../services/admissionService'

function formatDate(isoString) {
  if (!isoString) return '—'
  return new Date(isoString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function mapTech(slug = '') {
  if (slug.includes('python')) return 'python'
  if (slug.includes('django')) return 'django'
  if (slug.includes('react')) return 'react'
  return 'webdev'
}

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchAdminDashboard()
      .then((data) => {
        if (!cancelled) {
          setDashboard(data)
          setError('')
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(extractApiError(err, 'Unable to load admin dashboard statistics.').message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const stats = dashboard?.stats || {
    total_applications: 0,
    pending_applications: 0,
    approved_applications: 0,
    rejected_applications: 0,
    total_students: 0,
  }

  const statCards = [
    {
      id: 'total-applications',
      label: 'Total Applications',
      value: loading ? '—' : stats.total_applications,
      trend: `${stats.total_students} registered students`,
      trendType: 'positive',
      tone: 'blue',
      icon: 'applications',
    },
    {
      id: 'pending-applications',
      label: 'Pending Review',
      value: loading ? '—' : stats.pending_applications,
      trend: 'Pending & under review',
      trendType: 'neutral',
      tone: 'yellow',
      icon: 'pending',
    },
    {
      id: 'approved-applications',
      label: 'Approved',
      value: loading ? '—' : stats.approved_applications,
      trend: 'Confirmed admissions',
      trendType: 'positive',
      tone: 'green',
      icon: 'approved',
    },
    {
      id: 'rejected-applications',
      label: 'Rejected',
      value: loading ? '—' : stats.rejected_applications,
      trend: 'Declined applications',
      trendType: 'neutral',
      tone: 'red',
      icon: 'rejected',
    },
  ]

  const liveTrends = (dashboard?.application_trends || []).map((point) => ({
    month: point.month,
    fullMonth: point.month,
    applications: point.applications,
  }))

  const livePopularCourses = (dashboard?.popular_courses || []).map((course) => ({
    id: course.id,
    name: course.title,
    enrolled: course.applications_count,
    tech: mapTech(course.slug),
    to: `/admin/applications?course=${encodeURIComponent(course.slug)}`,
  }))

  const liveRecentApplications = (dashboard?.recent_applications || []).map(
    (app) => ({
      id: app.id,
      student: app.full_name,
      course: app.course_title,
      status: app.status_display || app.status,
      date: formatDate(app.created_at),
      actionLabel: app.status === 'PENDING' || app.status === 'UNDER_REVIEW' ? 'Review' : 'View',
      to: `/admin/applications?id=${app.id}`,
    }),
  )

  return (
    <AdminLayout>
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
        <WelcomeBanner />

        {/* Section 2: 4 Live SQLite KPI Statistics Cards */}
        <section
          aria-label="Key admission statistics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {statCards.map((stat) => (
            <StatCard key={stat.id} stat={stat} />
          ))}
        </section>

        {/* Row 1 */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7 xl:col-span-5">
            <ApplicationsChart liveData={liveTrends} />
          </div>
          <div className="lg:col-span-5 xl:col-span-4">
            <PopularCourses liveCourses={livePopularCourses} />
          </div>
          <div className="lg:col-span-12 xl:col-span-3">
            <QuickActions />
          </div>
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="xl:col-span-9">
            <RecentApplications liveApplications={liveRecentApplications} />
          </div>
          <div className="xl:col-span-3">
            <SystemStatus />
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
