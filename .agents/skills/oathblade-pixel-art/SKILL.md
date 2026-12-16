---
name: oathblade-pixel-art
description: Padrão obrigatório de pixel-art 2.5D, paletas com hue-shifting, atlas offscreen em Canvas e sprites detalhados para salas, móveis, ícones, varinhas e personagens do Oathblade. Use sempre que criar ou melhorar visuais de salas, mobília, props, itens, ícones ou personagens em src/render/ e src/ui/.
---

# Padrão Oficial de Pixel-Art 2.5D — Oathblade

1. **Separação de Camadas:** Todo código de renderização vive exclusivamente em `src/render/` ou `src/ui/`. Nunca importe `window`, `document` ou `HTMLCanvasElement` dentro de `src/core/`.
2. **Pixel Nítido & Cache Offscreen (`*FurnitureAtlas.ts`):** Sempre defina `ctx.imageSmoothingEnabled = false`. Pré-renderize cada sprite em `HTMLCanvasElement` offscreen cacheado e desenhe com `ctx.drawImage(...)`.
3. **Proibição de Formas Geométricas Simplórias:** Nunca represente móveis, fontes, árvores, canteiros, caldeirões, camas, estantes ou portais com `ctx.arc(...)` chapado, retângulos lisos ou pontos de 2px soltos. Desenhe como grades de pixels (`16x16`, `24x24`, `32x32`, `48x32`).
4. **Perspectiva 2.5D & Hue-Shifting:** Todo móvel/pilar deve ter face superior + face frontal + sombra de contato projetada na base, com realces puxados para ouro quente e sombras para azul/violeta profundo.
5. **Integridade de Colisão:** Mantenha intactas as coordenadas de `WallCollider`, `props` e `exits` em `src/core/world/CastleRooms.ts` e valide com `npx tsc --noEmit`, `npm test` e `npm run build`.
