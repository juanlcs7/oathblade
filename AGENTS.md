# Oathblade

## Stack

Use Vite, React, TypeScript com `strict: true`, HTML5 Canvas 2D e Vitest. A meta de desempenho é 60 fps.

## Separação de camadas

- `src/core/` contém lógica 100% pura e determinística de engine, física, combate, atributos, varinha, economia e save. É proibido importar `react` ou `react-dom` e acessar `window`, `document` ou `HTMLCanvasElement` nessa camada.
- `src/render/` cuida exclusivamente da renderização em HTML5 Canvas 2D, da câmera e dos efeitos visuais. Pode ler o estado de `src/core/`. As regras de negócio pertencem ao núcleo e nunca devem ser alteradas pela renderização.
- `src/ui/` contém apenas componentes React para o shell, o HUD, os controles touch e as telas do Castelo.
- `src/shared/` contém tipos matemáticos básicos, como `Vector2D` e `Rect`, e constantes globais compartilhadas.

## Mobile e qualidade

Toda interface deve funcionar sem overflow ou sobreposição indesejada em viewports a partir de 390 × 844 pixels CSS. Sempre execute `npm run build` e `npm test` antes de finalizar qualquer entrega e valide que ambos terminam sem erros ou warnings.
