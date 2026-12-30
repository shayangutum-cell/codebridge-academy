import { Fragment } from 'react'
import { ArrowDown, ArrowRight, BookOpen, FilePenLine, Rocket } from 'lucide-react'

const steps = [
  {
    number: '01',
    title: 'Explore Courses',
    description: 'Discover our courses and find your ideal learning path.',
    icon: BookOpen,
  },
  {
    number: '02',
    title: 'Enroll Now',
    description: 'Fill out the enrollment form in just a few simple clicks.',
    icon: FilePenLine,
  },
  {
    number: '03',
    title: 'Start Learning',
    description: 'Begin your coding journey with practical, expert guidance.',
    icon: Rocket,
  },
]

export default function LearningJourney() {
  return (
    <section className="pb-16 pt-6 sm:pb-20 sm:pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading flanked by subtle horizontal lines */}
        <div className="mb-10 flex items-center justify-center gap-4">
          <span
            aria-hidden="true"
            className="hidden h-px flex-1 max-w-[200px] bg-gradient-to-r from-transparent to-[#B8D4F5] sm:block"
          />
          <h2 className="text-center font-display text-2xl font-extrabold tracking-tight text-[#082B59] sm:text-3xl">
            Your Learning Journey
          </h2>
          <span
            aria-hidden="true"
            className="hidden h-px flex-1 max-w-[200px] bg-gradient-to-l from-transparent to-[#B8D4F5] sm:block"
          />
        </div>

        {/* Three Step Cards with Connecting Arrows */}
        <div className="flex flex-col items-stretch justify-center gap-4 lg:flex-row lg:items-center lg:gap-4">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <Fragment key={step.number}>
                <div className="group flex flex-1 items-start gap-4 rounded-2xl border border-[#DCE8FA] bg-white p-6 shadow-[0_8px_28px_rgba(8,43,89,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#B5D2F6] hover:shadow-[0_14px_34px_rgba(18,107,197,0.12)]">
                  {/* Circular Step Badge */}
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1A7CE0] to-[#126BC5] font-display text-lg font-extrabold text-white shadow-[0_6px_16px_rgba(18,107,197,0.3)]">
                    {step.number}
                  </div>

                  {/* Step Content */}
                  <div className="min-w-0">
                    <div className="mb-1.5 inline-flex items-center text-[#126BC5]">
                      <Icon className="h-5 w-5" strokeWidth={2.1} />
                    </div>
                    <h3 className="font-display text-[17px] font-bold text-[#082B59]">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#102A50]/75">
                      {step.description}
                    </p>
                  </div>
                </div>

                {/* Connecting Arrow between steps */}
                {index < steps.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="flex shrink-0 items-center justify-center py-0.5 text-[#126BC5]"
                  >
                    <ArrowRight className="hidden h-6 w-6 lg:block" strokeWidth={2.2} />
                    <ArrowDown className="h-5 w-5 lg:hidden" strokeWidth={2.2} />
                  </div>
                )}
              </Fragment>
            )
          })}
        </div>
      </div>
    </section>
  )
}
