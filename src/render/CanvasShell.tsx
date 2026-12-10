import { useLayoutEffect, useRef } from 'react'
import type { WorldManager } from '../core/world/WorldManager'
import { EngineRunner, type ConsumeTickInput, type FrameStats, type LocationInfo } from './EngineRunner'

interface CanvasShellProps {
  world: WorldManager
  connectInput: (canvas: HTMLCanvasElement) => { consumeTick: ConsumeTickInput; detach(): void }
  onStats: (stats: FrameStats) => void
  onLocation: (location: LocationInfo) => void
  onAutoSave?: () => void
}

export function CanvasShell({ world, connectInput, onStats, onLocation, onAutoSave }: CanvasShellProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const { width, height } = canvas.getBoundingClientRect()
    const controls = connectInput(canvas)
    const runner = new EngineRunner(ctx, { width, height }, onStats, controls.consumeTick, onLocation, world, onAutoSave)

    function syncResolution() {
      if (!canvas || !ctx) return
      const bounds = canvas.getBoundingClientRect()
      if (bounds.width === 0 || bounds.height === 0) return
      const width = Math.round(bounds.width * window.devicePixelRatio)
      const height = Math.round(bounds.height * window.devicePixelRatio)
      if (canvas.width !== width) canvas.width = width
      if (canvas.height !== height) canvas.height = height
      ctx.setTransform(width / bounds.width, 0, 0, height / bounds.height, 0, 0)
      runner.setViewport({ width: bounds.width, height: bounds.height })
    }

    const observer = new ResizeObserver(syncResolution)
    observer.observe(canvas)

    // O DPR pode mudar entre monitores mesmo com o mesmo tamanho em CSS.
    let resolutionQuery: MediaQueryList
    function watchResolution() {
      resolutionQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
      resolutionQuery.addEventListener('change', watchResolution, { once: true })
      syncResolution()
    }
    watchResolution()
    runner.start()

    return () => {
      runner.stop()
      controls.detach()
      observer.disconnect()
      resolutionQuery.removeEventListener('change', watchResolution)
    }
  }, [world, connectInput, onStats, onLocation, onAutoSave])

  return <canvas ref={canvasRef} aria-label="Área de jogo de Oathblade" />
}
