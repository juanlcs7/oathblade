import type { InteractiveProp, RoomPortal } from '../../core/world/RoomTypes'

const propSpriteCache = new Map<string, HTMLCanvasElement>()

function buildCachedPropCanvas(
  key: string,
  width: number,
  height: number,
  drawFn: (ctx: CanvasRenderingContext2D) => void,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const cached = propSpriteCache.get(key)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.imageSmoothingEnabled = false
  drawFn(ctx)
  propSpriteCache.set(key, canvas)
  return canvas
}

function getHearthSprite(frame: 0 | 1): HTMLCanvasElement | null {
  return buildCachedPropCanvas(`prop_hearth_${frame}`, 28, 17, ctx => {
    // Estrutura de pedra esculpida
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(0, 0, 28, 17)
    ctx.fillStyle = '#475569'
    ctx.fillRect(1, 1, 26, 15)
    ctx.fillStyle = '#64748b'
    ctx.fillRect(2, 1, 24, 2)
    ctx.fillRect(1, 1, 2, 15)
    ctx.fillRect(25, 1, 2, 15)
    // Braseiro interno escuro
    ctx.fillStyle = '#0c151c'
    ctx.fillRect(5, 4, 18, 10)
    // Runas laterais
    ctx.fillStyle = frame === 0 ? '#10b981' : '#22d3ee'
    ctx.fillRect(2, 6, 2, 2)
    ctx.fillRect(24, 6, 2, 2)
    // Chamas ciano/esmeralda animadas
    ctx.fillStyle = frame === 0 ? '#10b981' : '#06b6d4'
    ctx.fillRect(8, 7, 12, 6)
    ctx.fillRect(10, 5, 8, 3)
    ctx.fillRect(frame === 0 ? 11 : 13, 3, 4, 3)
    ctx.fillStyle = frame === 0 ? '#34d399' : '#22d3ee'
    ctx.fillRect(10, 8, 8, 4)
    ctx.fillRect(12, 6, 4, 3)
    ctx.fillStyle = '#a5f3fc'
    ctx.fillRect(12, 9, 4, 3)
  })
}

function getWorkbenchSprite(): HTMLCanvasElement | null {
  return buildCachedPropCanvas('prop_wand_workbench', 54, 28, ctx => {
    // Mesa de artesão pixel-art
    ctx.fillStyle = '#140e0b'
    ctx.fillRect(0, 0, 54, 28)
    ctx.fillStyle = '#6b4630'
    ctx.fillRect(1, 1, 52, 24)
    ctx.fillStyle = '#8b5e3c'
    ctx.fillRect(2, 2, 50, 4)
    ctx.fillStyle = '#4a2f20'
    ctx.fillRect(1, 23, 52, 4)
    // Pano de veludo para varinha
    ctx.fillStyle = '#1e3a5f'
    ctx.fillRect(4, 5, 28, 16)
    ctx.fillStyle = '#38bdf8'
    ctx.fillRect(5, 6, 26, 1)
    // Suporte e varinha sobre a bancada
    ctx.fillStyle = '#d97706'
    ctx.fillRect(9, 13, 2, 4)
    ctx.fillRect(24, 10, 2, 4)
    ctx.fillStyle = '#e0bc86'
    ctx.fillRect(8, 12, 18, 2)
    ctx.fillStyle = '#7dd3fc'
    ctx.fillRect(25, 11, 3, 3)
    // Ferramentas e frascos à direita
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(36, 7, 12, 2)
    ctx.fillRect(38, 11, 8, 2)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(37, 16, 4, 4)
    ctx.fillStyle = '#34d399'
    ctx.fillRect(44, 16, 4, 4)
  })
}

function getBoardSprite(isLadder: boolean): HTMLCanvasElement | null {
  return buildCachedPropCanvas(isLadder ? 'prop_duel_ladder' : 'prop_quest_board', 32, 18, ctx => {
    // Painel de madeira com moldura
    ctx.fillStyle = '#17110d'
    ctx.fillRect(0, 0, 32, 18)
    ctx.fillStyle = '#5c3c29'
    ctx.fillRect(1, 1, 30, 16)
    ctx.fillStyle = '#8b6343'
    ctx.fillRect(2, 2, 28, 2)
    // Pergaminhos pregados
    const papers = [
      { x: 4, y: 5, w: 6, h: 8, bg: '#e8d8b0' },
      { x: 13, y: 4, w: 7, h: 10, bg: '#f3e5c3' },
      { x: 22, y: 5, w: 6, h: 8, bg: '#dfd0a8' },
    ]
    for (const p of papers) {
      ctx.fillStyle = p.bg
      ctx.fillRect(p.x, p.y, p.w, p.h)
      ctx.fillStyle = '#7c5d49'
      ctx.fillRect(p.x + 1, p.y + 2, p.w - 2, 1)
      ctx.fillRect(p.x + 1, p.y + 4, p.w - 2, 1)
      // Selo dourado / carmesim
      ctx.fillStyle = isLadder ? '#dc2626' : '#f59e0b'
      ctx.fillRect(p.x + 2, p.y + p.h - 3, 2, 2)
    }
    // Emblema dourado central no topo
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(15, 1, 3, 2)
  })
}

function getChestSprite(opened: boolean): HTMLCanvasElement | null {
  return buildCachedPropCanvas(`prop_chest_${opened ? 'open' : 'closed'}`, 26, 15, ctx => {
    ctx.fillStyle = '#120d0a'
    ctx.fillRect(0, 0, 26, 15)
    ctx.fillStyle = '#6b4226'
    ctx.fillRect(1, 1, 24, 13)
    // Faixas de ferro / bronze
    ctx.fillStyle = '#b4905a'
    ctx.fillRect(1, 1, 24, 2)
    ctx.fillRect(4, 1, 2, 13)
    ctx.fillRect(20, 1, 2, 13)
    if (opened) {
      // Tampa recuada + interior escuro com brilho suave
      ctx.fillStyle = '#8b5a36'
      ctx.fillRect(2, 1, 22, 3)
      ctx.fillStyle = '#1a1622'
      ctx.fillRect(3, 4, 20, 7)
      ctx.fillStyle = '#524339'
      ctx.fillRect(6, 6, 14, 3)
    } else {
      // Fechadura dourada brilhante
      ctx.fillStyle = '#8a5836'
      ctx.fillRect(2, 3, 22, 5)
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(11, 6, 4, 4)
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(12, 7, 2, 2)
    }
  })
}

function getSecretAltarSprite(frame: 0 | 1): HTMLCanvasElement | null {
  return buildCachedPropCanvas(`prop_secret_altar_${frame}`, 28, 18, ctx => {
    // Pedestal rúnico
    ctx.fillStyle = '#0c1415'
    ctx.fillRect(0, 0, 28, 18)
    ctx.fillStyle = '#253c3a'
    ctx.fillRect(1, 1, 26, 16)
    ctx.fillStyle = '#3b5c57'
    ctx.fillRect(2, 2, 24, 14)
    // Espelho arcano central
    ctx.fillStyle = '#0f2926'
    ctx.fillRect(7, 3, 14, 12)
    ctx.fillStyle = frame === 0 ? '#10b981' : '#34d399'
    ctx.fillRect(9, 4, 10, 10)
    ctx.fillStyle = frame === 0 ? '#a7f3d0' : '#fef08a'
    ctx.fillRect(11, 5, 6, 6)
    // Runas douradas nos cantos
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(3, 3, 2, 2)
    ctx.fillRect(23, 3, 2, 2)
    ctx.fillRect(3, 13, 2, 2)
    ctx.fillRect(23, 13, 2, 2)
  })
}

function getBossAltarSprite(): HTMLCanvasElement | null {
  return buildCachedPropCanvas('prop_boss_altar', 32, 24, ctx => {
    ctx.fillStyle = '#0d101b'
    ctx.fillRect(0, 0, 32, 24)
    ctx.fillStyle = '#28324a'
    ctx.fillRect(1, 1, 30, 22)
    ctx.fillStyle = '#475569'
    ctx.fillRect(2, 2, 28, 2)
    ctx.fillStyle = '#151b2b'
    ctx.fillRect(5, 5, 22, 14)
    ctx.fillStyle = '#a855f7'
    ctx.fillRect(13, 7, 6, 10)
    ctx.fillRect(10, 10, 12, 4)
    ctx.fillStyle = '#e9d5ff'
    ctx.fillRect(15, 11, 2, 2)
  })
}

function getLecternSprite(): HTMLCanvasElement | null {
  return buildCachedPropCanvas('prop_grimoire_lectern', 28, 22, ctx => {
    ctx.fillStyle = '#150f0c'
    ctx.fillRect(0, 0, 28, 22)
    ctx.fillStyle = '#5c3c29'
    ctx.fillRect(1, 1, 26, 20)
    // Páginas abertas do grimório
    ctx.fillStyle = '#efe1bc'
    ctx.fillRect(4, 4, 9, 14)
    ctx.fillStyle = '#d7c69d'
    ctx.fillRect(14, 4, 10, 14)
    ctx.fillStyle = '#7c6e60'
    for (let y = 6; y <= 14; y += 3) {
      ctx.fillRect(6, y, 5, 1)
      ctx.fillRect(16, y, 6, 1)
    }
    // Fita marcadora bordô
    ctx.fillStyle = '#9f1239'
    ctx.fillRect(18, 4, 2, 10)
  })
}

export function drawPixelProp(
  ctx: CanvasRenderingContext2D,
  prop: InteractiveProp,
  state: { secretWallUnlocked: boolean; secretChestOpened: boolean },
  timeSec: number,
): boolean {
  const { x, y, width, height } = prop.bounds
  const animFrame: 0 | 1 = Math.floor(timeSec * 3.2) % 2 === 0 ? 0 : 1

  let sprite: HTMLCanvasElement | null = null
  switch (prop.kind) {
    case 'fast_travel_hearth':
      sprite = getHearthSprite(animFrame)
      break
    case 'wand_bench':
      sprite = getWorkbenchSprite()
      break
    case 'quest_board':
      sprite = getBoardSprite(false)
      break
    case 'duel_ladder':
      sprite = getBoardSprite(true)
      break
    case 'secret_chest':
      sprite = getChestSprite(state.secretChestOpened)
      break
    case 'secret_trial_altar':
      sprite = getSecretAltarSprite(animFrame)
      break
    case 'boss_altar':
      sprite = getBossAltarSprite()
      break
    case 'grimoire_lectern':
      sprite = getLecternSprite()
      break
    default:
      return false
  }

  ctx.save()
  // Sombra sutil sob o prop
  ctx.fillStyle = 'rgba(6, 10, 18, 0.45)'
  ctx.fillRect(x + 3, y + 5, width, height)

  ctx.imageSmoothingEnabled = false
  if (sprite) {
    ctx.drawImage(sprite, x, y, width, height)
  } else {
    ctx.fillStyle = '#475569'
    ctx.fillRect(x, y, width, height)
  }

  // Brilho animado adicional para lareira, bancada e altar secreto
  if (prop.kind === 'fast_travel_hearth') {
    const cx = x + width / 2
    const cy = y + height / 2
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34)
    glow.addColorStop(0, animFrame === 0 ? 'rgba(16, 185, 129, 0.28)' : 'rgba(34, 211, 238, 0.28)')
    glow.addColorStop(1, 'rgba(16, 185, 129, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(cx - 34, cy - 34, 68, 68)
  } else if (prop.kind === 'wand_bench') {
    // Cristal flutuante discreto sobre a bancada
    const floatY = Math.sin(timeSec * 3.5) * 2
    ctx.fillStyle = '#38bdf8'
    ctx.fillRect(Math.round(x + width * 0.48), Math.round(y - 6 + floatY), 4, 6)
    ctx.fillStyle = '#e0f2fe'
    ctx.fillRect(Math.round(x + width * 0.48 + 1), Math.round(y - 4 + floatY), 2, 2)
  } else if (prop.kind === 'secret_trial_altar') {
    const cx = x + width / 2
    const cy = y + height / 2
    ctx.strokeStyle = animFrame === 0 ? 'rgba(52, 211, 153, 0.65)' : 'rgba(253, 224, 71, 0.65)'
    ctx.lineWidth = 1.5
    ctx.strokeRect(x - 2, y - 2, width + 4, height + 4)
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 30)
    glow.addColorStop(0, 'rgba(52, 211, 153, 0.22)')
    glow.addColorStop(1, 'rgba(52, 211, 153, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(cx - 30, cy - 30, 60, 60)
  }

  ctx.restore()
  return true
}

export function drawDirectionalPortal(
  ctx: CanvasRenderingContext2D,
  portal: RoomPortal,
  accentColor: string,
  zoom: number,
  timeSec: number,
): void {
  const { x, y, width, height } = portal.bounds
  const cx = x + width / 2
  const cy = y + height / 2
  const pulse = 0.55 + 0.35 * Math.sin(timeSec * 3.2)

  ctx.save()
  ctx.translate(cx, cy)

  // Arco rúnico direcional
  ctx.save()
  if (height > width) ctx.rotate(Math.PI / 2)

  // Pilares laterais do arco
  ctx.fillStyle = '#1e293b'
  ctx.fillRect(-62, -16, 10, 32)
  ctx.fillRect(52, -16, 10, 32)
  ctx.strokeStyle = '#64748b'
  ctx.lineWidth = 1.2
  ctx.strokeRect(-62, -16, 10, 32)
  ctx.strokeRect(52, -16, 10, 32)

  // Halo pulsante na passagem
  const glow = ctx.createLinearGradient(0, -22, 0, 22)
  glow.addColorStop(0, 'rgba(56, 189, 248, 0)')
  glow.addColorStop(0.5, `rgba(56, 189, 248, ${(0.22 * pulse).toFixed(2)})`)
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(-52, -22, 104, 44)

  // Runas pulsantes ao longo do arco
  ctx.strokeStyle = accentColor
  ctx.globalAlpha = pulse
  ctx.lineWidth = 1.8
  ctx.beginPath()
  for (const side of [-1, 1]) {
    ctx.moveTo(side * 12, 0)
    ctx.lineTo(side * 48, 0)
    ctx.moveTo(side * 24, -6)
    ctx.lineTo(side * 30, 0)
    ctx.lineTo(side * 24, 6)
  }
  ctx.moveTo(0, -7)
  ctx.lineTo(7, 0)
  ctx.lineTo(0, 7)
  ctx.lineTo(-7, 0)
  ctx.closePath()
  ctx.stroke()
  ctx.restore()

  // Rótulo compacto e legível em pixels CSS constantes
  const labelOffsetY = height > width ? -height / 2 - 10 : cy < 0 ? height / 2 + 24 : -height / 2 - 12
  ctx.translate(0, labelOffsetY)
  ctx.scale(1 / zoom, 1 / zoom)
  ctx.font = '600 13px system-ui, sans-serif'
  ctx.textAlign = 'center'
  const labelWidth = ctx.measureText(portal.label).width + 18
  ctx.fillStyle = 'rgba(12, 19, 31, 0.88)'
  ctx.fillRect(-labelWidth / 2, -16, labelWidth, 22)
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)'
  ctx.lineWidth = 1
  ctx.strokeRect(-labelWidth / 2, -16, labelWidth, 22)
  ctx.fillStyle = '#e2e8f0'
  ctx.fillText(portal.label, 0, -1)
  ctx.restore()
}
