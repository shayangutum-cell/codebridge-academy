import { useState } from 'react'
import StudentSidebar from '../components/student/StudentSidebar'
import StudentTopbar from '../components/student/StudentTopbar'
import { useAuth } from '../context/AuthContext'

export default function StudentLayout({ children, student }) {
  const { studentUser } = useAuth()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const resolvedStudent = student || {
    name: studentUser?.full_name || 'Student',
    initials: studentUser?.initials || 'ST',
    email: studentUser?.email || '',
    programTrack: studentUser?.email || 'Student Portal',
  }

  return (
    <div className="min-h-screen bg-[#F4F8FF] text-[#102A50]">
      <StudentSidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div
        className={`flex min-h-screen flex-col transition-[padding-left] duration-200 ease-out ${
          sidebarCollapsed ? 'lg:pl-[78px]' : 'lg:pl-[232px]'
        }`}
      >
        <StudentTopbar
          student={resolvedStudent}
          onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
          onToggleMobile={() => setMobileMenuOpen((prev) => !prev)}
        />

        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-7">
          <div className="mx-auto w-full max-w-[1380px]">{children}</div>
        </main>
      </div>
    </div>
  )
}
