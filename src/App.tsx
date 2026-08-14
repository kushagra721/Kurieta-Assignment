import { Header } from './components/header/Header'
import { Preloader } from './components/preloader/Preloader'
import { Cursor } from './components/ui/Cursor'
import { useExperience } from './hooks/useExperience'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { Footer } from './sections/Footer'
import { Hero } from './sections/Hero'
import { Manifesto } from './sections/Manifesto'
import { Process } from './sections/Process'
import { Services } from './sections/Services'
import { Trust } from './sections/Trust'
import { Work } from './sections/Work'

/**
 * Application shell.
 *
 * Deliberately thin: it owns the global concerns (smooth scrolling, the
 * preloader handoff, the cursor) and then composes sections in narrative
 * order — open, explain, prove, invite, close. All content and behaviour
 * lives inside the sections themselves.
 */
export function App() {
  const { hasFinePointer, allowMotion } = useExperience()

  useSmoothScroll(allowMotion)

  return (
    <div className="grain relative">
      <Preloader />
      <Header />

      <main id="main">
        <Hero />
        <About />
        <Manifesto />
        <Services />
        <Work />
        <Process />
        <Trust />
        <Contact />
      </main>

      <Footer />

      {/* Pointer-driven, so it is mounted only where it can mean something. */}
      {hasFinePointer && allowMotion && <Cursor />}
    </div>
  )
}
