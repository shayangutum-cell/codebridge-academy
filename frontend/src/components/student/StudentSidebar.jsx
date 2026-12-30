import { useEffect } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  FileText,
  GraduationCap,
  Home,
  LogOut,
  Settings,
  User,
  X,
} from 'lucide-react'
import { CodeBridgeLogo } from '../BrandMark'
import { useAuth } from '../../context/AuthContext'
import { studentNavItems } from '../../data/studentMockData'

const navIconMap = {
  home: Home,
  applications: FileText,
  courses: BookOpen,
  profile: User,
  settings: Settings,
}

export default function StudentSidebar({
  collapsed,
  mobileOpen,
  onCloseMobile,
}) {
  const location = useLocation()
  const navigate = useNavigate()
  const { signOutStudent } = useAuth()

  useEffect(() => {
    if (!mobileOpen) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCloseMobile()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileOpen, onCloseMobile])

  const handleLogout = async () => {
    onCloseMobile()
    await signOutStudent()
    navigate('/login', { replace: true })
  }

  const renderSidebarBody = (isCompact) => (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#082B59] text-white">
      {/* Subtle deep-navy wave depth matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[#126BC5]/22 blur-3xl" />
        <div className="absolute -right-20 top-1/3 h-64 w-64 rounded-full bg-[#041A3B]/60 blur-2xl" />
        <svg
          className="absolute bottom-0 left-0 h-44 w-full opacity-20"
          viewBox="0 0 240 180"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 110C60 70 140 135 240 65V180H0V110Z"
            fill="#126BC5"
          />
        </svg>
      </div>

      {/* Top Brand Logo Header */}
      <div
        className={`relative z-10 flex h-[64px] shrink-0 items-center ${
          isCompact ? 'justify-center px-2' : 'justify-between px-5'
        }`}
      >
        <Link
          to="/student/dashboard"
          onClick={onCloseMobile}
          title="CodeBridge Academy Student Portal"
          className="flex items-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD21F]"
        >
          <CodeBridgeLogo
            variant="dark"
            compact
            className={isCompact ? '[&>div]:hidden' : ''}
          />
        </Link>

        {/* Close button visible inside mobile drawer */}
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close student navigation menu"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Sidebar Navigation */}
      <nav
        aria-label="Student portal navigation"
        className={`relative z-10 mt-3 flex-1 space-y-1.5 overflow-y-auto ${
          isCompact ? 'px-2.5' : 'px-3.5'
        }`}
      >
        {studentNavItems.map((item) => {
          const Icon = navIconMap[item.icon] || Home
          const isActive = location.pathname === item.to

          return (
            <NavLink
              key={item.id}
              to={item.to}
              onClick={onCloseMobile}
              title={isCompact ? item.label : undefined}
              className={`group flex items-center rounded-xl py-2.5 text-[14px] font-medium transition-all ${
                isCompact ? 'justify-center px-2' : 'gap-3 px-3.5'
              } ${
                isActive
                  ? 'bg-gradient-to-r from-[#1A73E8] to-[#126BC5] font-semibold text-white shadow-[0_6px_16px_rgba(18,107,197,0.42)]'
                  : 'text-[#D4E4FA] hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <Icon
                className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'text-[#A9C7EE] group-hover:text-white'
                }`}
              />
              {!isCompact && <span className="truncate">{item.label}</span>}
            </NavLink>
          )
        })}

        {/* Logout Action */}
        <button
          type="button"
          onClick={handleLogout}
          title={isCompact ? 'Logout' : undefined}
          className={`group flex w-full items-center rounded-xl py-2.5 text-[14px] font-medium text-[#D4E4FA] transition-all hover:bg-white/[0.08] hover:text-white ${
            isCompact ? 'justify-center px-2' : 'gap-3 px-3.5'
          }`}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0 text-[#A9C7EE] transition-colors group-hover:text-white" />
          {!isCompact && <span className="truncate">Logout</span>}
        </button>
      </nav>

      {/* Bottom Academy Brand Panel */}
      <div className={`relative z-10 shrink-0 ${isCompact ? 'p-2.5' : 'p-4'}`}>
        {isCompact ? (
          <div
            title="CodeBridge Academy — Learn • Build • Grow"
            className="flex h-12 w-full items-center justify-center rounded-xl border border-white/15 bg-gradient-to-b from-[#1761C2] to-[#0E3F88] shadow-inner"
          >
            <GraduationCap className="h-5 w-5 text-[#FFD21F]" />
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-[#1764C6] via-[#114EA4] to-[#0C397E] px-3.5 py-5 text-center shadow-[0_10px_24px_rgba(4,20,46,0.35)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-8 left-1/2 h-20 w-28 -translate-x-1/2 rounded-full bg-[#62B5FF]/35 blur-xl"
            />
            {/* Compact Graduation Cap & Books Emblem matching reference */}
            <div className="relative mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#082B59]/45 ring-1 ring-white/15">
              <GraduationCap className="h-6 w-6 text-[#FFD21F]" />
            </div>
            <p className="relative font-display text-[14px] font-bold leading-tight tracking-tight text-white">
              CodeBridge
              <br />
              Academy
            </p>
            <p className="relative mt-1.5 text-[11px] font-medium tracking-wide text-[#CBE2FF]">
              Learn &bull; Build &bull; Grow
            </p>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <>
      {/* Fixed / Collapsible Desktop Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden shrink-0 border-r border-[#0D376F]/60 transition-[width] duration-200 ease-out lg:block ${
          collapsed ? 'w-[78px]' : 'w-[232px]'
        }`}
      >
        {renderSidebarBody(collapsed)}
      </aside>

      {/* Mobile & Tablet Slide-Over Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${
          mobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          onClick={onCloseMobile}
          className={`fixed inset-0 bg-[#082B59]/50 backdrop-blur-[1px] transition-opacity duration-200 ${
            mobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Student sidebar navigation"
          className={`fixed inset-y-0 left-0 w-[256px] max-w-[82vw] shadow-2xl transition-transform duration-200 ease-out ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {renderSidebarBody(false)}
        </aside>
      </div>
    </>
  )
}
