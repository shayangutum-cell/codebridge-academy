import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  ExternalLink,
  LogOut,
  Menu,
  Settings,
  User,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { adminNotifications, adminProfile } from '../../data/adminMockData'

export default function AdminTopbar({ onToggleSidebar, onToggleMobile }) {
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const profileRef = useRef(null)
  const notifRef = useRef(null)
  const navigate = useNavigate()
  const { adminUser, signOutAdmin } = useAuth()

  const displayName = adminUser?.full_name || adminProfile.name
  const displayInitials = adminUser?.initials || adminProfile.initials

  const unreadCount = adminNotifications.filter((n) => n.unread).length

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setProfileOpen(false)
        setNotifOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <header className="sticky top-0 z-20 flex h-[64px] shrink-0 items-center justify-between border-b border-[#E4EDF8] bg-white px-4 sm:px-6">
      {/* Left: Sidebar Toggle Buttons (Mobile Drawer + Desktop Collapse) */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleMobile}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#082B59] transition-colors hover:bg-[#F4F8FF] hover:text-[#126BC5] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          className="hidden h-9 w-9 items-center justify-center rounded-lg text-[#082B59] transition-colors hover:bg-[#F4F8FF] hover:text-[#126BC5] lg:inline-flex"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Right: Notification Bell + Admin Profile Dropdown */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev)
              setProfileOpen(false)
            }}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#082B59] transition-colors hover:bg-[#F4F8FF] hover:text-[#126BC5]"
          >
            <Bell className="h-[19px] w-[19px]" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-white" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#E2ECF8] bg-white shadow-[0_14px_34px_rgba(8,43,89,0.12)]">
              <div className="flex items-center justify-between border-b border-[#EEF4FB] px-4 py-3">
                <span className="font-display text-sm font-bold text-[#082B59]">
                  Notifications
                </span>
                <span className="rounded-full bg-[#EAF3FF] px-2 py-0.5 text-[11px] font-semibold text-[#126BC5]">
                  {unreadCount} New
                </span>
              </div>
              <ul className="divide-y divide-[#F0F5FC]">
                {adminNotifications.map((item) => (
                  <li
                    key={item.id}
                    className="px-4 py-3 transition-colors hover:bg-[#F8FBFF]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-[#082B59]">
                        {item.title}
                      </p>
                      {item.unread && (
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#126BC5]" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[#4A6280]">
                      {item.description}
                    </p>
                    <p className="mt-1 text-[11px] text-[#7A90AD]">
                      {item.time}
                    </p>
                  </li>
                ))}
              </ul>
              <div className="border-t border-[#EEF4FB] bg-[#F9FBFF] px-4 py-2.5 text-center">
                <Link
                  to="/admin/applications"
                  onClick={() => setNotifOpen(false)}
                  className="text-xs font-semibold text-[#126BC5] hover:underline"
                >
                  View all applications
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown Trigger */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev)
              setNotifOpen(false)
            }}
            aria-expanded={profileOpen}
            className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-[#F4F8FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#126BC5]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#126BC5] text-sm font-bold text-white shadow-sm">
              {displayInitials}
            </span>
            <span className="hidden text-sm font-semibold text-[#082B59] sm:inline">
              {displayName}
            </span>
            <ChevronDown
              className={`h-4 w-4 text-[#5A708D] transition-transform ${
                profileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-[#E2ECF8] bg-white shadow-[0_14px_34px_rgba(8,43,89,0.12)]">
              <div className="border-b border-[#EEF4FB] px-4 py-3">
                <p className="text-sm font-bold text-[#082B59]">
                  {displayName}
                </p>
                <p className="text-xs text-[#5A708D]">
                  {adminUser?.email || adminProfile.role}
                </p>
              </div>

              <div className="p-1.5">
                <Link
                  to="/admin/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#102A50] transition-colors hover:bg-[#F4F8FF] hover:text-[#126BC5]"
                >
                  <User className="h-4 w-4 text-[#5A708D]" />
                  <span>Admin Profile</span>
                </Link>
                <Link
                  to="/admin/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#102A50] transition-colors hover:bg-[#F4F8FF] hover:text-[#126BC5]"
                >
                  <Settings className="h-4 w-4 text-[#5A708D]" />
                  <span>Portal Settings</span>
                </Link>
                <Link
                  to="/"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#102A50] transition-colors hover:bg-[#F4F8FF] hover:text-[#126BC5]"
                >
                  <ExternalLink className="h-4 w-4 text-[#5A708D]" />
                  <span>View Public Site</span>
                </Link>
              </div>

              <div className="border-t border-[#EEF4FB] p-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    setProfileOpen(false)
                    await signOutAdmin()
                    navigate('/admin/login', { replace: true })
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#DC2626] transition-colors hover:bg-[#FEF2F2]"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
