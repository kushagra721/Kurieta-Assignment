import { createContext } from 'react'
import type { DeviceProfile } from '../lib/device'

export interface ExperienceValue extends DeviceProfile {
  /** True once the preloader has handed off and the page is interactive. */
  isReady: boolean
  /** Signals the preloader is finished; called once. */
  setReady: () => void
  /** Convenience: motion is allowed at all. */
  allowMotion: boolean
  /** Convenience: the WebGL scene should render. */
  allow3D: boolean
}

export const ExperienceContext = createContext<ExperienceValue | null>(null)
