import { Link } from 'react-router-dom'
import { ArrowLeft, Layers } from 'lucide-react'
import AdminLayout from '../../components/admin/AdminLayout'

export default function AdminPlaceholderPage({ title, description }) {
  return (
    <AdminLayout>
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="w-full max-w-lg rounded-2xl border border-[#E4EDF8] bg-white p-8 text-center shadow-[0_6px_24px_rgba(8,43,89,0.06)]">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF3FF] text-[#126BC5]">
            <Layers className="h-6 w-6" />
          </div>
          <span className="inline-flex rounded-full bg-[#FFF7D6] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#082B59]">
            Planned Module
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-[#082B59]">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#465D7A]">
            {description}
          </p>
          <div className="mt-6">
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-[#126BC5] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0E56A3]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
