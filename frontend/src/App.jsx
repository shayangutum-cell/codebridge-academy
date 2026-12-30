import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import PlaceholderPage from './pages/PlaceholderPage'
import { AuthProvider } from './context/AuthContext'
import { AdmissionModalProvider } from './hooks/useAdmissionModal'
import AdmissionModal from './components/admission/AdmissionModal'
import StudentProtectedRoute from './components/auth/StudentProtectedRoute'
import AdminProtectedRoute from './components/auth/AdminProtectedRoute'

const Courses = lazy(() => import('./pages/Courses'))
const CourseDetail = lazy(() => import('./pages/CourseDetail'))
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminApplications = lazy(() => import('./pages/admin/AdminApplications'))
const AdminCourses = lazy(() => import('./pages/admin/AdminCourses'))
const AdminPlaceholderPage = lazy(() => import('./pages/admin/AdminPlaceholderPage'))
const StudentDashboard = lazy(() => import('./pages/student/StudentDashboard'))
const StudentApplications = lazy(() => import('./pages/student/StudentApplications'))
const StudentProfile = lazy(() => import('./pages/student/StudentProfile'))
const StudentPlaceholderPage = lazy(() => import('./pages/student/StudentPlaceholderPage'))
const Login = lazy(() => import('./pages/auth/Login'))
const Register = lazy(() => import('./pages/auth/Register'))
const ActivateAccount = lazy(() => import('./pages/auth/ActivateAccount'))
const MagicLogin = lazy(() => import('./pages/auth/MagicLogin'))
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'))

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F8FF] text-sm font-semibold text-[#082B59]">
      Loading Portal...
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AdmissionModalProvider>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* Public Website Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/courses/:slug" element={<CourseDetail />} />
              <Route
                path="/about"
                element={
                  <PlaceholderPage
                    title="About CodeBridge Academy"
                    subtitle="Learn more about our mission, teaching philosophy, and practical training approach in an upcoming update."
                  />
                }
              />
              <Route
                path="/contact"
                element={
                  <PlaceholderPage
                    title="Contact CodeBridge Academy"
                    subtitle="Our inquiry form and official campus contact channels will be available on this page soon."
                  />
                }
              />
              <Route
                path="/admission"
                element={
                  <PlaceholderPage
                    title="Enroll Now"
                    subtitle="Click Enroll Now below to open the CodeBridge Academy Enrollment Application form."
                  />
                }
              />

              {/* Student Passwordless Authentication & Legacy Activation Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/auth/magic-login/:token" element={<MagicLogin />} />
              <Route path="/activate-account/:token" element={<ActivateAccount />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* Admin Authentication & Protected Admin Portal Routes */}
              {/* /admin shows AdminLogin when unauthenticated, redirects to /admin/dashboard when admin, blocks students */}
              <Route path="/admin" element={<AdminLogin />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/admin/dashboard"
                element={
                  <AdminProtectedRoute>
                    <AdminDashboard />
                  </AdminProtectedRoute>
                }
              />
              <Route
                path="/admin/applications"
                element={
                  <AdminProtectedRoute>
                    <AdminApplications />
                  </AdminProtectedRoute>
                }
              />
              <Route
                path="/admin/courses"
                element={
                  <AdminProtectedRoute>
                    <AdminCourses />
                  </AdminProtectedRoute>
                }
              />
              <Route
                path="/admin/students"
                element={
                  <AdminProtectedRoute>
                    <AdminPlaceholderPage
                      title="Students Directory"
                      description="Enrolled student profiles, cohort assignments, and progress tracking will be expanded here in a future milestone."
                    />
                  </AdminProtectedRoute>
                }
              />
              <Route
                path="/admin/reports"
                element={
                  <AdminProtectedRoute>
                    <AdminPlaceholderPage
                      title="Analytics & Reports"
                      description="Exportable admission metrics, enrollment breakdowns, and academy reports will be implemented here soon."
                    />
                  </AdminProtectedRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <AdminProtectedRoute>
                    <AdminPlaceholderPage
                      title="Admin Settings"
                      description="Portal preferences, notification rules, and academy configuration options will be available here soon."
                    />
                  </AdminProtectedRoute>
                }
              />

              {/* Protected Student Portal Routes */}
              <Route path="/student" element={<Navigate to="/student/dashboard" replace />} />
              <Route
                path="/student/dashboard"
                element={
                  <StudentProtectedRoute>
                    <StudentDashboard />
                  </StudentProtectedRoute>
                }
              />
              <Route
                path="/student/applications"
                element={
                  <StudentProtectedRoute>
                    <StudentApplications />
                  </StudentProtectedRoute>
                }
              />
              <Route
                path="/student/courses"
                element={
                  <StudentProtectedRoute>
                    <StudentPlaceholderPage
                      title="My Courses"
                      description="Access your enrolled courses, lesson modules, and hands-on coding assignments here in an upcoming update."
                    />
                  </StudentProtectedRoute>
                }
              />
              <Route
                path="/student/profile"
                element={
                  <StudentProtectedRoute>
                    <StudentProfile />
                  </StudentProtectedRoute>
                }
              />
              <Route
                path="/student/settings"
                element={
                  <StudentProtectedRoute>
                    <StudentPlaceholderPage
                      title="Account Settings"
                      description="Configure notification preferences, password security, and student portal settings here soon."
                    />
                  </StudentProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          <AdmissionModal />
        </AdmissionModalProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
