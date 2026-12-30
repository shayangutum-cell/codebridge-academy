import {
  Briefcase,
  Compass,
  GraduationCap,
  Trophy,
} from 'lucide-react'

const highlights = [
  {
    title: 'Practical Learning',
    subtitle: 'Hands-on coding focus',
    icon: GraduationCap,
    iconColor: 'text-[#126BC5]',
    iconBg: 'bg-[#EAF3FF]',
  },
  {
    title: 'Expert Guidance',
    subtitle: 'Mentor-led instruction',
    icon: Compass,
    iconColor: 'text-[#126BC5]',
    iconBg: 'bg-[#EAF3FF]',
  },
  {
    title: 'Real-World Projects',
    subtitle: 'Portfolio-ready builds',
    icon: Trophy,
    iconColor: 'text-[#D99B00]',
    iconBg: 'bg-[#FFF7D6]',
  },
  {
    title: 'Career Development',
    subtitle: 'Job-ready skills path',
    icon: Briefcase,
    iconColor: 'text-[#126BC5]',
    iconBg: 'bg-[#EAF3FF]',
  },
]

export default function Highlights() {
  return (
    <section
      aria-label="Academy highlights"
      className="relative z-20 mx-auto mt-4 max-w-7xl px-4 sm:px-6 lg:-mt-7 lg:px-8"
    >
      <div className="rounded-2xl border border-[#DCE8FA] bg-white px-5 py-6 shadow-[0_14px_38px_rgba(8,43,89,0.08)] sm:px-6 lg:px-4">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#E1ECFC]">
          {highlights.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="flex items-center gap-4 px-2 transition-transform duration-200 hover:-translate-y-0.5 lg:justify-center lg:px-5"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}
                >
                  <Icon className={`h-6 w-6 ${item.iconColor}`} strokeWidth={2.1} />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-[15.5px] font-extrabold leading-snug text-[#082B59]">
                    {item.title}
                  </h2>
                  <p className="text-[13px] font-medium text-[#102A50]/70">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
