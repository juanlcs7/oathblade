import { useEffect, useRef } from 'react'
import type { WorldManager } from '../../core/world/WorldManager'
import { renderRoomMinimap } from '../../render/MinimapRenderer'

export function RoomMinimap({
  world,
  compact,
  roomName,
}: {
  world: WorldManager
  compact: boolean
  roomName: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const width = compact ? 156 : 212
  const height = compact ? 86 : 108

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let frameId = 0
    const draw = (timestamp: number) => {
      const dpr = window.devicePixelRatio || 1
      const targetWidth = Math.round(width * dpr)
      const targetHeight = Math.round(height * dpr)
      if (canvas.width !== targetWidth) canvas.width = targetWidth
      if (canvas.height !== targetHeight) canvas.height = targetHeight
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      renderRoomMinimap(ctx, world, { width, height }, timestamp / 1000)
      frameId = requestAnimationFrame(draw)
    }

    frameId = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frameId)
  }, [world, width, height])

  return (
    <div className="room-minimap" aria-label={`Minimapa de ${roomName}`}>
      <canvas
        ref={canvasRef}
        style={{ width, height }}
        aria-hidden="true"
      />
    </div>
  )
}
