import type { ViewportProfile } from '../shared/types'

export const ENGINE_VERSION = '1.1.0'

export function classifyViewport(width: number): ViewportProfile {
  if (width < 768) return 'mobile'
  if (width < 1024) return 'tablet'
  return 'desktop'
}
