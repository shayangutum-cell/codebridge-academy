import { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminSidebar from './AdminSidebar'
import AdminTopbar from './AdminTopbar'
import { adminFooterLinks } from '../../data/adminMockData'

export default function AdminLayout({ children }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#F4F8FF] text-[#102A50]">
      <AdminSidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div
        className={`flex min-h-screen flex-col transition-[padding-left] duration-200 ease-out ${
          sidebarCollapsed ? 'lg:pl-[78px]' : 'lg:pl-[232px]'
        }`}
      >
        <AdminTopbar
          onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
          onToggleMobile={() => setMobileMenuOpen((prev) => !prev)}
        />

        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-7">
          <div className="mx-auto w-full max-w-[1380px]">{children}</div>
        </main>

        <footer className="mt-auto border-t border-[#E4EDF8] bg-white/90 px-4 py-4 sm:px-6 lg:px-7">
          <div className="mx-auto flex w-full max-w-[1380px] flex-col items-center justify-between gap-2 text-xs text-[#4C6280] sm:flex-row">
            <p>&copy; 2026 CodeBridge Academy. All rights reserved.</p>
            <nav aria-label="Admin footer links" className="flex items-center gap-3">
              {adminFooterLinks.map((link, index) => (
                <span key={link.label} className="inline-flex items-center gap-3">
                  <Link
                    to={link.to}
                    className="font-medium text-[#3C5578] transition-colors hover:text-[#126BC5]"
                  >
                    {link.label}
                  </Link>
                  {index < adminFooterLinks.length - 1 && (
                    <span className="text-[#CBD8EA]" aria-hidden="true">
                      |
                    </span>
                  )}
                </span>
              ))}
            </nav>
          </div>
        </footer>
      </div>
    </div>
  )
}
