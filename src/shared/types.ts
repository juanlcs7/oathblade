export interface Vector2D {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export interface Rect extends Vector2D, Size {}

export type ViewportProfile = 'mobile' | 'tablet' | 'desktop'

const TARGET_FPS = 60

export const GAME_CONFIG = {
  TARGET_FPS,
  FIXED_DT: 1 / TARGET_FPS,
} as const
