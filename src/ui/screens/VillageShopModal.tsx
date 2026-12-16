import { useMemo, useState } from 'react'
import {
  VILLAGE_SHOPS,
  type VillageShopId,
} from '../../core/economy/VillageShopsSystem'
import { PatronosPixelIcon } from '../icons/HudArtworkAtlas'

export interface VillageShopModalProps {
  shopId: VillageShopId
  coins: number
  patronos: number
  onBuy: (itemId: string) => { ok: boolean; message?: string }
  onClose: () => void
}

const SHOP_EMBLEMS: Record<VillageShopId, string> = {
  tres_caldeiroes: '🍺',
  confeitaria_lua_de_mel: '🍬',
  oficina_engrenagem_runa: '⚙',
  estalagem_javali_caolho: '🐗',
}

export function VillageShopModal({
  shopId,
  coins,
  patronos,
  onBuy,
  onClose,
}: VillageShopModalProps) {
  const shop = VILLAGE_SHOPS[shopId]
  const categories = useMemo(
    () => ['Todos', ...Array.from(new Set(shop.items.map(i => i.category)))],
    [shop],
  )
  const [activeCategory, setActiveCategory] = useState('Todos')
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null)

  const visibleItems = useMemo(
    () =>
      activeCategory === 'Todos'
        ? shop.items
        : shop.items.filter(item => item.category === activeCategory),
    [shop.items, activeCategory],
  )

  return (
    <div className="village-shop-shell" style={{ borderColor: `${shop.accentColor}88` }}>
      <header className="village-shop-header">
        <div className="village-shop-merchant">
          <span
            className="village-shop-emblem"
            style={{ borderColor: shop.accentColor, color: shop.accentColor }}
            aria-hidden="true"
          >
            {SHOP_EMBLEMS[shopId]}
          </span>
          <div>
            <h2 id="interaction-title">{shop.name}</h2>
            <small className="village-shop-merchant-role">
              {shop.merchantName} · {shop.merchantRole}
            </small>
            <p className="village-shop-greeting">“{shop.greeting}”</p>
          </div>
        </div>
        <div className="village-shop-header-right">
          <div className="village-shop-wallet">
            <span className="wallet-pill-gold">🪙 {coins}</span>
            <span className="wallet-pill-patronos">
              <PatronosPixelIcon size={13} /> {patronos}
            </span>
          </div>
          <button type="button" className="hearth-close-btn" autoFocus onClick={onClose}>
            Fechar
          </button>
        </div>
      </header>

      <nav className="village-shop-tabs" aria-label="Categorias da Loja">
        {categories.map(cat => (
          <button
            key={cat}
            type="button"
            className={activeCategory === cat ? 'village-shop-tab active' : 'village-shop-tab'}
            aria-pressed={activeCategory === cat}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </nav>

      {feedback && (
        <div
          className={`relic-feedback-banner ${feedback.ok ? 'is-ok' : 'is-error'}`}
          role="status"
          aria-live="polite"
        >
          {feedback.text}
        </div>
      )}

      <div className="village-shop-grid">
        {visibleItems.map(item => {
          const usesPatronos = (item.pricePatronos ?? 0) > 0
          const canAfford = usesPatronos
            ? patronos >= (item.pricePatronos ?? 0)
            : coins >= item.priceCoins
          return (
            <article
              key={item.id}
              className="village-shop-card"
              style={{ borderColor: `${item.accentColor}55` }}
            >
              <div className="village-shop-card-top">
                <span className="village-shop-cat" style={{ color: item.accentColor }}>
                  {item.category}
                </span>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
              </div>
              <button
                type="button"
                className="village-shop-buy-btn"
                disabled={!canAfford}
                onClick={() => {
                  const res = onBuy(item.id)
                  if (res.message) setFeedback({ ok: res.ok, text: res.message })
                }}
              >
                {usesPatronos ? (
                  <>
                    <PatronosPixelIcon size={13} /> Comprar ({item.pricePatronos} Patronos)
                  </>
                ) : (
                  <>Comprar ({item.priceCoins} Moedas)</>
                )}
              </button>
            </article>
          )
        })}
      </div>
    </div>
  )
}
