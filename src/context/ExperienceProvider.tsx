import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getDeviceProfile, type DeviceProfile } from '../lib/device'
import { ExperienceContext, type ExperienceValue } from './experienceContext'

/**
 * Resolves device capability and motion preference once, then exposes them to
 * the whole tree. This is genuinely global, rarely-changing state — exactly
 * what context is for — so nothing here re-renders on scroll or pointer move.
 */
export function ExperienceProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<DeviceProfile>(getDeviceProfile)
  const [isReady, setIsReady] = useState(false)

  // Users can flip the OS motion preference mid-session; honour it live.
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')

    const sync = () => setProfile(getDeviceProfile())

    motionQuery.addEventListener('change', sync)
    pointerQuery.addEventListener('change', sync)
    return () => {
      motionQuery.removeEventListener('change', sync)
      pointerQuery.removeEventListener('change', sync)
    }
  }, [])

  const setReady = useCallback(() => setIsReady(true), [])

  const value = useMemo<ExperienceValue>(
    () => ({
      ...profile,
      isReady,
      setReady,
      allowMotion: !profile.prefersReducedMotion,
      // Reduced motion keeps the 3D scene, but frozen — see HeroScene. It is
      // dropped entirely only when WebGL is unavailable, or when the visitor
      // has told us not to spend their bandwidth on it.
      allow3D: profile.supportsWebGL && !profile.prefersLightPayload,
    }),
    [profile, isReady, setReady],
  )

  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>
}
