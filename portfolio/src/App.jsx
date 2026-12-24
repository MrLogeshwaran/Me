import BackToTop from './components/BackToTop/BackToTop.jsx'
import Drawer from './components/Drawer/Drawer.jsx'
import Footer from './components/Footer/Footer.jsx'
import Lightbox from './components/Lightbox/Lightbox.jsx'
import ProgressBar from './components/ProgressBar/ProgressBar.jsx'
import SkipLink from './components/SkipLink/SkipLink.jsx'
import SoundMenu from './components/SoundMenu/SoundMenu.jsx'
import Topbar from './components/Topbar/Topbar.jsx'
import Wipe from './components/Wipe/Wipe.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Playground from './pages/Playground.jsx'
import Portfolio from './pages/Portfolio.jsx'
import Projects from './pages/Projects.jsx'

// All five pages stay mounted; lib/router.js shows the one that matches the #hash.
export default function App() {
  return (
    <>
      <SkipLink />
      <Wipe />
      <ProgressBar />
      <Topbar />
      <Drawer />
      <main id="main" tabIndex={-1}>
        <Portfolio />
        <About />
        <Projects />
        <Playground />
        <Contact />
      </main>
      <Footer />
      <Lightbox />
      <BackToTop />
      <SoundMenu />
    </>
  )
}
