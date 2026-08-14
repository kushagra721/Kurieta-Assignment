import { Header } from './components/header/Header'
import { Hero } from './sections/Hero'
import { Preloader } from './components/preloader/Preloader'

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
      </main>
    </div>
  )
}
