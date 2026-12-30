import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useAdmissionModal } from '../hooks/useAdmissionModal'

export default function PlaceholderPage({ title, subtitle }) {
  const { slug } = useParams()
  const { openModal } = useAdmissionModal()
  return (
    <div className="flex min-h-screen flex-col page-ambient-bg">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-20 sm:px-6 lg:px-8">
        <div className="w-full max-w-xl rounded-3xl border border-[#DCE8FA] bg-white p-8 text-center shadow-[0_14px_40px_rgba(8,43,89,0.08)] sm:p-12">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#126BC5]">
            <Compass className="h-7 w-7" />
          </div>
          <span className="inline-flex rounded-full bg-[#FFF7D6] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#082B59]">
            Coming Soon
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-[#082B59]">
            {title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#102A50]/75">
            {subtitle}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#126BC5] px-6 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#0E56A3]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Homepage</span>
            </Link>
            <button
              type="button"
              onClick={() => openModal(slug || '')}
              className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#FFD21F] px-6 py-3 text-sm font-bold text-[#082B59] shadow-sm transition-all hover:bg-[#F2C40F]"
            >
              Enroll Now
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
