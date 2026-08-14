import { About } from './sections/About'
import { Header } from './components/header/Header'
import { Hero } from './sections/Hero'
import { Manifesto } from './sections/Manifesto'
import { Preloader } from './components/preloader/Preloader'
import { Process } from './sections/Process'
import { Services } from './sections/Services'
import { Trust } from './sections/Trust'
import { Work } from './sections/Work'

/**
 * Application shell. Composes sections in narrative order.
 */
export function App() {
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
      </main>
    </div>
  )
}
