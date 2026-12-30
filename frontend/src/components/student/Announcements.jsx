import { useState } from 'react'
import { ArrowRight, Megaphone, X } from 'lucide-react'
import { studentAnnouncements } from '../../data/studentMockData'

export default function Announcements({ items = studentAnnouncements }) {
  const [showAllModal, setShowAllModal] = useState(false)

  return (
    <>
      <section className="flex h-full flex-col rounded-2xl border border-[#E4EDF8] bg-white p-5 shadow-[0_4px_18px_rgba(8,43,89,0.04)]">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF3FF] text-[#126BC5]">
              <Megaphone className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <h2 className="font-display text-[17px] font-bold text-[#082B59]">
              Announcements
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowAllModal(true)}
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#126BC5] transition-colors hover:text-[#082B59]"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Announcements List */}
        <ul className="flex flex-1 flex-col divide-y divide-[#EDF3FC]">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-3 py-3.5 first:pt-2 last:pb-1"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span
                  aria-hidden="true"
                  className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                    item.accent === 'yellow' ? 'bg-[#FFD21F]' : 'bg-[#126BC5]'
                  }`}
                />
                <div className="min-w-0">
                  <h3 className="text-[13.5px] font-bold leading-snug text-[#082B59]">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#4A6280]">
                    {item.description}
                  </p>
                </div>
              </div>

              <span className="shrink-0 whitespace-nowrap pt-0.5 text-[11.5px] font-medium text-[#647B99]">
                {item.date}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Clean View-All Announcements Modal */}
      {showAllModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#082B59]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="All academy announcements"
          onClick={() => setShowAllModal(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#DCE8FA] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EDF3FC] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF3FF] text-[#126BC5]">
                  <Megaphone className="h-4 w-4" />
                </span>
                <h3 className="font-display text-base font-bold text-[#082B59]">
                  Academy Announcements
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAllModal(false)}
                aria-label="Close announcements"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5A708D] hover:bg-[#F4F8FF] hover:text-[#082B59]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ul className="divide-y divide-[#EDF3FC] px-5 py-2">
              {items.map((item) => (
                <li key={item.id} className="py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          item.accent === 'yellow'
                            ? 'bg-[#FFD21F]'
                            : 'bg-[#126BC5]'
                        }`}
                      />
                      <p className="text-sm font-bold text-[#082B59]">
                        {item.title}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[#647B99]">
                      {item.date}
                    </span>
                  </div>
                  <p className="mt-1 pl-5 text-xs leading-relaxed text-[#4A6280]">
                    {item.description}
                  </p>
                </li>
              ))}
            </ul>

            <div className="border-t border-[#EDF3FC] bg-[#F8FBFF] px-5 py-3 text-right">
              <button
                type="button"
                onClick={() => setShowAllModal(false)}
                className="rounded-full bg-[#126BC5] px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#0E56A3]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
