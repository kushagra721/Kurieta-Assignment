import { Header } from './components/header/Header'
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
        <div className="min-h-svh" />
      </main>
    </div>
  )
}
