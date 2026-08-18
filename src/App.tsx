import { Suspense, lazy, useEffect, useState } from 'react'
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

// The WebGL runtime is the largest thing on the page by an order of magnitude.
// Splitting it here means the headline, CTAs and layout are interactive while
// Three.js is still arriving.
const Stage = lazy(() => import('./components/three/Stage'))

// The rail carries the only Framer Motion on the page. It is chrome, not
// content, and it cannot appear before the preloader has left — so its runtime
// has no business sitting in the critical path either.
const ActRail = lazy(() => import('./components/ui/ActRail'))

/**
 * Application shell.
 *
 * Deliberately thin: it owns the global concerns (smooth scrolling, the
 * preloader handoff, the cursor, the 3D stage) and then composes sections in
 * narrative order — open, explain, prove, invite, close. All content and
 * behaviour lives inside the sections themselves.
 *
 * The stage is mounted *here* rather than inside the hero. That is the whole
 * architecture of this page: one persistent WebGL context behind the entire
 * document, flown between six installations by scroll, instead of a canvas per
 * section each paying its own context and compile cost.
 */
export function App() {
  const { hasFinePointer, allowMotion, isReady, allow3D } = useExperience()
  const [stageMounted, setStageMounted] = useState(false)

  useSmoothScroll(allowMotion)

  // Mount WebGL only after the preloader has handed off, so the two never
  // compete for the main thread during the most fragile moment of the load.
  useEffect(() => {
    if (!isReady || !allow3D) return
    const id = window.setTimeout(() => setStageMounted(true), 120)
    return () => window.clearTimeout(id)
  }, [isReady, allow3D])

  return (
    /* `isolate` is load-bearing, not decoration. The stage sits at -z-10, and
       without a stacking context here the body's opaque background paints
       *after* the root's negative-z-index children and buries the canvas. */
    <div className="grain relative isolate">
      <Preloader />

      {stageMounted && (
        <Suspense fallback={null}>
          <Stage />
        </Suspense>
      )}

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

      {/* A map of the flight, mounted once the preloader has handed over. */}
      {isReady && (
        <Suspense fallback={null}>
          <ActRail />
        </Suspense>
      )}

      {/* Pointer-driven, so it is mounted only where it can mean something. */}
      {hasFinePointer && allowMotion && <Cursor />}
    </div>
  )
}
