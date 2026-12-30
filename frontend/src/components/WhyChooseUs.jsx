import { Briefcase, Laptop, Rocket, Users } from 'lucide-react'

const reasons = [
  {
    title: 'Beginner-Friendly Training',
    description: 'Start from scratch with structured, easy-to-follow courses.',
    icon: Rocket,
  },
  {
    title: 'Practical Projects',
    description: 'Work on real-world projects and build your portfolio.',
    icon: Laptop,
  },
  {
    title: 'Interactive Learning',
    description: 'Learn with expert mentors and live guided sessions.',
    icon: Users,
  },
  {
    title: 'Career-Focused Skills',
    description: 'Gain practical skills that modern employers value.',
    icon: Briefcase,
  },
]

export default function WhyChooseUs() {
  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading flanked by subtle horizontal lines */}
        <div className="mb-10 flex items-center justify-center gap-4">
          <span
            aria-hidden="true"
            className="hidden h-px flex-1 max-w-[180px] bg-gradient-to-r from-transparent to-[#B8D4F5] sm:block"
          />
          <h2 className="text-center font-display text-2xl font-extrabold tracking-tight text-[#082B59] sm:text-3xl">
            Why Choose CodeBridge Academy?
          </h2>
          <span
            aria-hidden="true"
            className="hidden h-px flex-1 max-w-[180px] bg-gradient-to-l from-transparent to-[#B8D4F5] sm:block"
          />
        </div>

        {/* Four Feature Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {reasons.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="group flex flex-col items-center rounded-2xl border border-[#DCE8FA] bg-white px-6 py-8 text-center shadow-[0_8px_28px_rgba(8,43,89,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#B5D2F6] hover:shadow-[0_14px_34px_rgba(18,107,197,0.12)]"
              >
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF3FF] text-[#126BC5] transition-colors duration-300 group-hover:bg-[#126BC5] group-hover:text-white">
                  <Icon className="h-7 w-7" strokeWidth={2} />
                </div>
                <h3 className="font-display text-[17px] font-bold leading-snug text-[#082B59]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#102A50]/75">
                  {item.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
