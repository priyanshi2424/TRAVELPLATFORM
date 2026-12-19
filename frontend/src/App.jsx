

import Navbar from './components/layout/Navbar.jsx'
import Footer from './components/layout/Footer.jsx'

import HeroSection from './components/home/HeroSection.jsx'
import CategoriesSection from './components/home/CategoriesSection.jsx'
import DestinationsSection from './components/home/DestinationsSection.jsx'
import FeaturedStaysSection from './components/home/FeaturedStaysSection.jsx'
import AITravelSection from './components/home/AITravelSection.jsx'
import HostSection from './components/home/HostSection.jsx'

function App() {
  return (
    <>
      <Navbar />

      <main>
        <HeroSection />
        <CategoriesSection />
        <DestinationsSection />
        <FeaturedStaysSection />
        <AITravelSection />
        <HostSection />
      </main>

      <Footer />
    </>
  )
}

export default App
