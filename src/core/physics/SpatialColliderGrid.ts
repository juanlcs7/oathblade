import type { WallCollider } from './Collision'

/**
 * Grade Espacial (Spatial Hash Grid) 100% pura e determinística para consultas O(1)
 * de colisores próximos em mapas contínuos de grande escala (como a Vila de Bruma-Alta).
 */
export class SpatialColliderGrid {
  readonly cellSize: number
  private readonly cells = new Map<string, WallCollider[]>()
  private colliderCount = 0

  constructor(cellSize = 256) {
    this.cellSize = Math.max(32, Math.floor(cellSize))
  }

  get size(): number {
    return this.colliderCount
  }

  clear(): void {
    this.cells.clear()
    this.colliderCount = 0
  }

  private key(cx: number, cy: number): string {
    return `${cx},${cy}`
  }

  insert(wall: WallCollider): void {
    const { x, y, width, height } = wall.bounds
    const minCx = Math.floor(x / this.cellSize)
    const maxCx = Math.floor((x + width) / this.cellSize)
    const minCy = Math.floor(y / this.cellSize)
    const maxCy = Math.floor((y + height) / this.cellSize)

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const k = this.key(cx, cy)
        let bucket = this.cells.get(k)
        if (!bucket) {
          bucket = []
          this.cells.set(k, bucket)
        }
        bucket.push(wall)
      }
    }
    this.colliderCount++
  }

  buildFromColliders(walls: readonly WallCollider[]): void {
    this.clear()
    for (let i = 0; i < walls.length; i++) {
      this.insert(walls[i])
    }
  }

  queryNearbyColliders(x: number, y: number, radius: number): WallCollider[] {
    const pad = Math.max(0, radius)
    const minCx = Math.floor((x - pad) / this.cellSize)
    const maxCx = Math.floor((x + pad) / this.cellSize)
    const minCy = Math.floor((y - pad) / this.cellSize)
    const maxCy = Math.floor((y + pad) / this.cellSize)

    const result: WallCollider[] = []
    const seen = new Set<WallCollider>()

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const bucket = this.cells.get(this.key(cx, cy))
        if (!bucket) continue
        for (let i = 0; i < bucket.length; i++) {
          const wall = bucket[i]
          if (!seen.has(wall)) {
            seen.add(wall)
            result.push(wall)
          }
        }
      }
    }

    return result
  }
}
