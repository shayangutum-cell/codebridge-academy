import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import Highlights from '../components/Highlights'
import PopularCourses from '../components/PopularCourses'
import WhyChooseUs from '../components/WhyChooseUs'
import LearningJourney from '../components/LearningJourney'
import CallToAction from '../components/CallToAction'
import Footer from '../components/Footer'

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip page-ambient-bg text-[#102A50]">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Highlights />
        <PopularCourses />
        <WhyChooseUs />
        <LearningJourney />
        <CallToAction />
      </main>
      <Footer />
    </div>
  )
}
