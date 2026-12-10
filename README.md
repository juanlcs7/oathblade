# Oathblade (`v1.0.0-rc1`)

RPG de ação e duelos arcanos em 2D top-down construído com **Vite**, **React**, **TypeScript (`strict: true`)**, **HTML5 Canvas 2D**, **Web Audio API** e **Vitest**, com simulação fixa a 60 FPS e suporte completo a desktop e mobile (`390×844` retrato e `844×390` paisagem).

## Arquitetura em Camadas

A separação estrita de responsabilidades é verificada automaticamente pelo teste [`architecture.test.ts`](src/core/__tests__/architecture.test.ts):

| Camada | Diretório | Responsabilidade |
| --- | --- | --- |
| **Núcleo puro** | `src/core/` | Engine fixa, física, combate, atributos, varinha, quests, IA de duelistas/boss, viagem rápida e serialização de save. **100% TypeScript puro**, sem React, `window`, `document`, `HTMLCanvasElement` ou `localStorage`. |
| **Tipos compartilhados** | `src/shared/` | Primitivas matemáticas (`Vector2D`, `Rect`, `Size`) e configurações globais (`GAME_CONFIG`). |
| **Renderização** | `src/render/` | Renderização em Canvas 2D das salas, bruxo, rivais, boss, projéteis, câmera adaptativa e minimapa tático (`MinimapRenderer`). |
| **Interface (HUD & Modais)** | `src/ui/` | Shell React, controles touch, HUD responsiva, minimapa, tela inicial e painéis do Castelo. |
| **Armazenamento Local** | `src/storage/` | Adaptador `localStorage` (`oathblade_save_v1`), exportação e importação JSON. |
| **Áudio Procedural** | `src/audio/` | Sintetizador Web Audio API sem arquivos externos, com persistência de mudo (`oathblade_audio_muted`). |

## Controles

| Ação | PC (Teclado & Mouse) | Mobile (`390×844` / `844×390`) |
| --- | --- | --- |
| **Mover** | `W` `A` `S` `D` ou Setas | Joystick virtual (lado esquerdo) |
| **Mirar** | Cursor do mouse | Mira assistida automática + arrasto |
| **Disparo Primário** | Clique Esquerdo | Botão `Ataque` |
| **Escudo / Parry (180 ms)** | Clique Direito | Botão `Escudo` |
| **Feitiços (Slots 1–4)** | `Q`, `E`, `R`, `F` | Arco de Feitiços (`1`–`4`) |
| **Dash (Esquiva)** | `Espaço` | Botão `Dash` |
| **Especial / Choque de Feixes** | `X` | Botão `Especial` |
| **Interagir** | `G` ou `Enter` | Botão contextual inferior |

## Sistemas Principais

- **Combate com Parry & Reações Elementais:** Deflexão em janela de `180 ms`, quebra de estabilidade/guarda, choque de feixes (*Beam Clash*) e reações elementais (*Estilhaçar*, *Impacto Balístico*, *Pira Ardente* e *Sobrecarga*).
- **Atributos em Curva Lenta:** Treinamento de *Vida*, *Ataque*, *Defesa*, *Magia*, *Dano Crítico* e *Ganho de Ouro* com cálculo unificado de **Poder de Combate (PC)**.
- **Varinha Modular (`+1` a `+99`):** Quatro encaixes (*Madeira*, *Núcleo*, *Empunhadura*, *Ponta*), despertar em marcos de 10 níveis, transferência de refino, fusão na oficina e bônus de **Ressonância**.
- **Clube de Duelos Ranqueado:** Escada sequencial de 6 duelistas (*Rank #1* ao *#6*) recompensando moedas, runas e estilhaços raros.
- **Boss & Provação Secreta:** Enfrentamento de **Archon Vael** (com fase de fúria abaixo de 40% de HP e zonas de erupção) na *Câmara do Guardião* e a provação oculta contra **Vesper** na *Câmara Oculta* com recompensa lendária exclusiva.
- **Lareiras, Viagem Rápida & Save Versionado:** Descoberta automática de salas, viagem rápida entre lareiras (bloqueada durante encontros ativos), auto-save local (`schemaVersion = 1`) e backup/restauração por JSON.
- **Áudio Procedural & Minimapa Tático:** Efeitos sintetizados em tempo real via Web Audio API e minimapa proporcional em tempo real no canto superior direito.

## Scripts de Desenvolvimento

```bash
npm install
npm run dev      # Inicia o servidor Vite em modo desenvolvimento
npm test         # Executa toda a suíte Vitest (incluindo architecture.test.ts)
npm run build    # Valida TypeScript (tsc -b) e gera o bundle de produção (dist/)
```
