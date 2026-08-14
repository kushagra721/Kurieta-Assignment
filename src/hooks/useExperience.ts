import { useContext } from 'react'
import { ExperienceContext, type ExperienceValue } from '../context/experienceContext'

/** Device capability, motion preference and preloader state. */
export function useExperience(): ExperienceValue {
  const value = useContext(ExperienceContext)
  if (!value) {
    throw new Error('useExperience must be used inside <ExperienceProvider>')
  }
  return value
}
