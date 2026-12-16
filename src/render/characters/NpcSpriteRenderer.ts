import type { VillageShopId } from '../../core/economy/VillageShopsSystem'

const merchantCache = new Map<string, HTMLCanvasElement | null>()

function buildMerchantSprite(
  key: string,
  draw: (ctx: CanvasRenderingContext2D) => void,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  if (merchantCache.has(key)) return merchantCache.get(key) ?? null
  const c = document.createElement('canvas')
  c.width = 28
  c.height = 32
  const ctx = c.getContext('2d')
  if (!ctx) return null
  ctx.imageSmoothingEnabled = false
  draw(ctx)
  merchantCache.set(key, c)
  return c
}

/**
 * 4 Mercadores Exclusivos de Bruma-Alta em Pixel-Art (28×32, imageSmoothingEnabled = false)
 */
export function drawVillageMerchantSprite(
  ctx: CanvasRenderingContext2D,
  shopId: VillageShopId,
  cx: number,
  cy: number,
  timeSec: number,
): void {
  const frame = (Math.floor(timeSec * 2.2) % 2) as 0 | 1
  const sprite = buildMerchantSprite(`merchant_${shopId}_${frame}`, c => {
    // Sombra de contato
    c.fillStyle = 'rgba(6, 10, 18, 0.5)'
    c.fillRect(6, 27, 16, 4)

    if (shopId === 'tres_caldeiroes') {
      // Estalajadeira Clara: cabelo ruivo trançado, vestido esmeralda, avental branco rendado, caneca espumante
      c.fillStyle = '#1c0f0a'
      c.fillRect(7, 3, 14, 24)
      // Cabelo ruivo + trança lateral
      c.fillStyle = '#c2410c'
      c.fillRect(8, 3, 12, 6)
      c.fillRect(6, 6, 3, 11)
      c.fillStyle = '#f97316'
      c.fillRect(9, 4, 9, 3)
      // Rosto
      c.fillStyle = '#fed7aa'
      c.fillRect(9, 8, 10, 6)
      c.fillStyle = '#1e293b'
      c.fillRect(11, 10, 2, 2)
      c.fillRect(15, 10, 2, 2)
      // Vestido esmeralda + avental branco
      c.fillStyle = '#047857'
      c.fillRect(8, 14, 12, 13)
      c.fillStyle = '#10b981'
      c.fillRect(9, 14, 10, 3)
      c.fillStyle = '#f8fafc'
      c.fillRect(10, 17, 8, 9)
      c.fillStyle = '#cbd5e1'
      c.fillRect(10, 25, 8, 1)
      // Caneca espumante na mão direita (anima limpando/erguendo)
      const mugY = frame === 0 ? 15 : 14
      c.fillStyle = '#b45309'
      c.fillRect(20, mugY + 2, 5, 6)
      c.fillStyle = '#fbbf24'
      c.fillRect(21, mugY + 3, 3, 4)
      c.fillStyle = '#ffffff'
      c.fillRect(20, mugY, 5, 2)
    } else if (shopId === 'confeitaria_lua_de_mel') {
      // Mestre Ambrosio: chapéu alto de confeiteiro, bigode branco, colete listrado ouro-framboesa, pote brilhante
      c.fillStyle = '#f8fafc'
      c.fillRect(8, 1, 12, 7)
      c.fillStyle = '#e2e8f0'
      c.fillRect(7, 6, 14, 2)
      // Rosto simpático + bigode branco curvado
      c.fillStyle = '#fed7aa'
      c.fillRect(8, 8, 12, 7)
      c.fillStyle = '#1e293b'
      c.fillRect(10, 10, 2, 2)
      c.fillRect(16, 10, 2, 2)
      c.fillStyle = '#ffffff'
      c.fillRect(9, 13, 10, 2)
      c.fillRect(8, 12, 2, 2)
      c.fillRect(18, 12, 2, 2)
      // Colete robusto listrado framboesa e ouro
      c.fillStyle = '#be185d'
      c.fillRect(6, 15, 16, 12)
      c.fillStyle = '#fbbf24'
      c.fillRect(9, 15, 2, 12)
      c.fillRect(13, 15, 2, 12)
      c.fillRect(17, 15, 2, 12)
      // Pote de açúcar mágico brilhante
      c.fillStyle = '#f472b6'
      c.fillRect(21, 16 - frame, 5, 6)
      c.fillStyle = '#fef08a'
      c.fillRect(22, 17 - frame, 3, 3)
    } else if (shopId === 'oficina_engrenagem_runa') {
      // Artífice Vespera: óculos de latão na testa, avental azul-profundo, manopla rúnica ciano
      c.fillStyle = '#1e1b4b'
      c.fillRect(9, 4, 10, 5)
      // Óculos de latão com lentes ciano na testa
      c.fillStyle = '#d97706'
      c.fillRect(8, 6, 12, 3)
      c.fillStyle = '#38bdf8'
      c.fillRect(9, 7, 4, 2)
      c.fillRect(15, 7, 4, 2)
      // Rosto
      c.fillStyle = '#fde68a'
      c.fillRect(10, 9, 8, 5)
      c.fillStyle = '#0f172a'
      c.fillRect(11, 11, 2, 2)
      c.fillRect(15, 11, 2, 2)
      // Avental de couro azul-profundo + ferramentas de latão
      c.fillStyle = '#1e3a8a'
      c.fillRect(9, 14, 10, 13)
      c.fillStyle = '#3b82f6'
      c.fillRect(10, 15, 8, 4)
      c.fillStyle = '#fbbf24'
      c.fillRect(10, 20, 8, 2)
      // Manopla rúnica brilhando em ciano
      c.fillStyle = frame === 0 ? '#38bdf8' : '#7dd3fc'
      c.fillRect(20, 15, 5, 5)
      c.fillStyle = '#ffffff'
      c.fillRect(22, 17, 2, 2)
    } else {
      // Velho Gorin: tapa-olho, barba grisalha desgrenhada, manto escuro remendado
      c.fillStyle = '#111827'
      c.fillRect(7, 5, 14, 22)
      // Cabelo & barba grisalha
      c.fillStyle = '#64748b'
      c.fillRect(8, 5, 12, 4)
      c.fillStyle = '#fed7aa'
      c.fillRect(9, 9, 10, 4)
      // Tapa-olho negro no olho esquerdo + olho direito desconfiado
      c.fillStyle = '#0f172a'
      c.fillRect(9, 9, 5, 3)
      c.fillStyle = '#ef4444'
      c.fillRect(16, 10, 2, 2)
      // Barba desgrenhada
      c.fillStyle = '#94a3b8'
      c.fillRect(8, 13, 12, 5)
      c.fillStyle = '#cbd5e1'
      c.fillRect(10, 13, 8, 3)
      // Manto escuro remendado
      c.fillStyle = '#1f2937'
      c.fillRect(7, 17, 14, 10)
      c.fillStyle = '#374151'
      c.fillRect(15, 20, 4, 4)
      // Adaga/garrafa suspeita
      c.fillStyle = frame === 0 ? '#b91c1c' : '#ef4444'
      c.fillRect(21, 18, 4, 6)
    }
  })

  if (!sprite) return
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(sprite, Math.round(cx - 18), Math.round(cy - 22), 36, 42)
  ctx.restore()
}
