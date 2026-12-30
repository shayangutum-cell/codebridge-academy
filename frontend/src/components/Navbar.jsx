import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Home,
  Info,
  LogIn,
  Mail,
  Menu,
  Search,
  X,
} from 'lucide-react'
import { CodeBridgeLogo } from './BrandMark'
import { useAdmissionModal } from '../hooks/useAdmissionModal'

const navLinks = [
  { label: 'Home', to: '/', hasHomeIcon: true, mobileIcon: Home },
  { label: 'Courses', to: '/courses', hasDropdown: true, mobileIcon: BookOpen },
  { label: 'About Us', to: '/about', mobileIcon: Info },
  { label: 'Contact', to: '/contact', mobileIcon: Mail },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const { openModal } = useAdmissionModal()

  // Lock body scroll and listen for Escape key while the mobile side panel is open
  useEffect(() => {
    if (!mobileOpen) return

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileOpen])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    setSearchOpen(false)
    setMobileOpen(false)
    navigate(trimmed ? `/courses?q=${encodeURIComponent(trimmed)}` : '/courses')
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E4ECF6] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Compact Vertically Centered Brand Logo */}
          <Link
            to="/"
            className="flex shrink-0 items-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#126BC5]"
            onClick={() => setMobileOpen(false)}
          >
            <CodeBridgeLogo variant="light" compact />
          </Link>

          {/* Center: Compact Horizontal Navigation Links (Desktop / Tablet) */}
          <nav className="hidden items-center gap-7 md:flex lg:gap-8" aria-label="Main navigation">
            {navLinks.map((item) => {
              const isActive =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to)

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`relative inline-flex h-16 items-center gap-1.5 text-[14px] font-semibold transition-colors ${
                    isActive
                      ? 'text-[#126BC5]'
                      : 'text-[#102A50] hover:text-[#126BC5]'
                  }`}
                >
                  {item.hasHomeIcon && (
                    <Home
                      className={`h-3.5 w-3.5 ${
                        isActive ? 'text-[#126BC5]' : 'text-[#126BC5]/80'
                      }`}
                    />
                  )}
                  <span>{item.label}</span>
                  {item.hasDropdown && (
                    <ChevronDown className="h-3.5 w-3.5 text-[#102A50]/65" />
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-t-full bg-[#126BC5]" />
                  )}
                </NavLink>
              )
            })}
          </nav>

          {/* Right: Search Icon + Login + Yellow Enroll Now (Desktop / Tablet) */}
          <div className="hidden items-center gap-2.5 md:flex">
            {searchOpen ? (
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center rounded-full border border-[#C6DCF7] bg-[#F4F8FF] py-1 pl-3 pr-1.5 transition-all"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search courses..."
                  aria-label="Search courses"
                  autoFocus
                  className="w-32 bg-transparent text-xs text-[#102A50] placeholder-[#102A50]/50 focus:outline-none lg:w-40"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="rounded-full p-0.5 text-[#102A50]/60 hover:text-[#082B59]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search courses"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#082B59] transition-colors hover:bg-[#F4F8FF] hover:text-[#126BC5]"
              >
                <Search className="h-[17px] w-[17px]" />
              </button>
            )}

            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-full border border-[#CBD8EA] bg-white px-4 py-1.5 text-[13.5px] font-semibold text-[#082B59] transition-colors hover:border-[#126BC5] hover:bg-[#F4F8FF] hover:text-[#126BC5]"
            >
              Login
            </Link>

            <button
              type="button"
              onClick={() => openModal()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FFD21F] px-4 py-1.5 text-[13.5px] font-bold text-[#082B59] transition-colors hover:bg-[#F2C40F] active:scale-[0.98]"
            >
              <span>Enroll Now</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Mobile Hamburger Button (3 lines) */}
          <div className="flex items-center md:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation side panel"
              aria-expanded={mobileOpen}
              aria-controls="mobile-side-panel"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE8FA] bg-[#F4F8FF] text-[#082B59] transition-colors hover:bg-[#E6F0FD] active:scale-95"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Side Panel & Backdrop Overlay */}
      <div
        className={`fixed inset-0 z-50 md:hidden ${
          mobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        {/* Dim Backdrop */}
        <div
          onClick={() => setMobileOpen(false)}
          className={`absolute inset-0 bg-[#082B59]/45 backdrop-blur-[2px] transition-opacity duration-300 ${
            mobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Slide-In Right Side Panel */}
        <aside
          id="mobile-side-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className={`absolute bottom-0 right-0 top-0 flex w-[82%] max-w-[320px] flex-col bg-white shadow-[-10px_0_32px_rgba(8,43,89,0.18)] transition-transform duration-300 ease-out ${
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Side Panel Top Bar */}
          <div className="flex h-16 items-center justify-between border-b border-[#E4ECF6] px-4">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="focus:outline-none"
            >
              <CodeBridgeLogo variant="light" compact />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation side panel"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4ECF6] bg-[#F4F8FF] text-[#082B59] transition-colors hover:bg-[#E6F0FD]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Side Panel Scrollable Content */}
          <div className="flex flex-1 flex-col overflow-y-auto px-4 py-5">
            {/* Search Box inside Side Panel */}
            <form onSubmit={handleSearchSubmit} className="mb-5">
              <div className="flex items-center rounded-full border border-[#C6DCF7] bg-[#F4F8FF] px-3.5 py-2.5">
                <Search className="mr-2 h-4 w-4 shrink-0 text-[#126BC5]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search courses..."
                  aria-label="Search programming courses"
                  className="w-full bg-transparent text-sm text-[#102A50] placeholder-[#102A50]/50 focus:outline-none"
                />
              </div>
            </form>

            {/* Section Label */}
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[#102A50]/50">
              Navigation
            </p>

            {/* Primary Links */}
            <nav className="flex flex-col space-y-1.5" aria-label="Mobile side panel navigation">
              {navLinks.map((item) => {
                const Icon = item.mobileIcon
                const isActive =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to)

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-[15px] font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#EAF3FF] text-[#126BC5]'
                        : 'text-[#102A50] hover:bg-[#F4F8FF]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-3">
                      <Icon
                        className={`h-4 w-4 ${
                          isActive ? 'text-[#126BC5]' : 'text-[#126BC5]/75'
                        }`}
                      />
                      {item.label}
                    </span>
                    {item.hasDropdown && (
                      <ChevronDown className="h-4 w-4 text-[#102A50]/45" />
                    )}
                  </NavLink>
                )
              })}
            </nav>

            {/* Account & Admission Actions pinned cleanly at bottom */}
            <div className="mt-auto border-t border-[#E6EFFC] pt-5">
              <p className="mb-3 px-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#102A50]/50">
                Get Started
              </p>
              <div className="flex flex-col gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#CBD8EA] bg-white px-5 py-2.5 text-sm font-semibold text-[#082B59] transition-colors hover:border-[#126BC5] hover:bg-[#F4F8FF] hover:text-[#126BC5]"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Login</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    openModal()
                  }}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#FFD21F] px-5 py-2.5 text-sm font-bold text-[#082B59] shadow-sm transition-colors hover:bg-[#F2C40F]"
                >
                  <span>Enroll Now</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}
