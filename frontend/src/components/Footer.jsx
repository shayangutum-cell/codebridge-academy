import { Link } from 'react-router-dom'
import { Globe, Mail, MapPin, Phone, Share2, Tv, Users } from 'lucide-react'
import { CodeBridgeLogo } from './BrandMark'

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'Courses', to: '/courses' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

const courseLinks = [
  { label: 'Python Programming', to: '/courses/python-programming' },
  { label: 'Django Framework', to: '/courses/django-framework' },
  { label: 'React Development', to: '/courses/react-development' },
  { label: 'Complete Web Development', to: '/courses/complete-web-development' },
]

const socialPlaceholders = [
  { label: 'Facebook (Placeholder)', href: '#facebook', icon: Globe, bg: 'bg-[#1877F2]' },
  { label: 'YouTube (Placeholder)', href: '#youtube', icon: Tv, bg: 'bg-[#E52D27]' },
  { label: 'LinkedIn (Placeholder)', href: '#linkedin', icon: Users, bg: 'bg-[#0A66C2]' },
  { label: 'X / Social (Placeholder)', href: '#social', icon: Share2, bg: 'bg-[#111827] ring-1 ring-white/25' },
]

export default function Footer() {
  return (
    <footer className="bg-[#082B59] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Brand & Social Placeholders */}
          <div className="lg:col-span-3">
            <Link to="/" className="inline-block focus:outline-none">
              <CodeBridgeLogo variant="dark" />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-[#DCEBFF]/85">
              Learn to Code | Build Real Projects
              <br />
              Launch Your Career
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#B7D2F5]/75">
              Practical programming training designed to take you from core
              fundamentals to real-world software development.
            </p>

            {/* Social Media Placeholder Links */}
            <div className="mt-5 flex items-center gap-2.5">
              {socialPlaceholders.map((item) => {
                const Icon = item.icon
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    aria-label={item.label}
                    title={item.label}
                    onClick={(e) => e.preventDefault()}
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-white transition-transform duration-200 hover:-translate-y-0.5 hover:opacity-95 ${item.bg}`}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                )
              })}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2 lg:border-l lg:border-white/15 lg:pl-7">
            <h3 className="font-display text-[15px] font-bold tracking-wide text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#DCEBFF]/80">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="transition-colors hover:text-[#FFD21F]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Our Courses */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-[15px] font-bold tracking-wide text-white">
              Our Courses
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#DCEBFF]/80">
              {courseLinks.map((course) => (
                <li key={course.label}>
                  <Link
                    to={course.to}
                    className="transition-colors hover:text-[#FFD21F]"
                  >
                    {course.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Information Placeholders */}
          <div className="lg:col-span-3 lg:border-l lg:border-white/15 lg:pl-7">
            <h3 className="font-display text-[15px] font-bold tracking-wide text-white">
              Contact Us
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#DCEBFF]/80">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD21F]" />
                <span>Admissions Email (Placeholder)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD21F]" />
                <span>Support Phone (Placeholder)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD21F]" />
                <span>Campus Location (Placeholder)</span>
              </li>
              <li className="pt-1">
                <Link
                  to="/contact"
                  className="inline-flex items-center font-semibold text-[#FFD21F] transition-opacity hover:opacity-85"
                >
                  Get in Touch
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Yellow Vertical Accent Slogan matching reference */}
          <div className="flex items-center lg:col-span-2">
            <div className="border-l-[3px] border-[#FFD21F] pl-5 py-1">
              <p className="font-display text-xl font-extrabold leading-snug text-[#FFD21F]">
                Build Better.
                <br />
                Code Smarter.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/12 bg-[#062044]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-[#DCEBFF]/75 sm:flex-row sm:px-6 lg:px-8">
          <p>&copy; 2026 CodeBridge Academy. All rights reserved.</p>
          <p className="flex items-center gap-2 font-medium tracking-wide text-[#DCEBFF]/80">
            <span>Learn</span>
            <span className="text-[#FFD21F]">&bull;</span>
            <span>Build</span>
            <span className="text-[#FFD21F]">&bull;</span>
            <span>Grow</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
