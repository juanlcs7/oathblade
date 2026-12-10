# Oathblade (`v1.1.0`)

RPG de ação e duelos arcanos em 2D top-down construído com **Vite**, **React**, **TypeScript (`strict: true`)**, **HTML5 Canvas 2D**, **Web Audio API** e **Vitest**, com simulação fixa a 60 FPS e suporte completo a desktop e mobile (`390×844` retrato e `844×390` paisagem).

## Arquitetura em Camadas

A separação estrita de responsabilidades é verificada automaticamente pelo teste [`architecture.test.ts`](src/core/__tests__/architecture.test.ts):

| Camada | Diretório | Responsabilidade |
| --- | --- | --- |
| **Núcleo puro** | `src/core/` | Engine fixa, física, combate, atributos, varinha, grimório, maestria, desafios de combo, casas/chapéu seletor, quests, IA de duelistas/boss, viagem rápida por andares e serialização/migração de save (`v1 -> v2`). **100% TypeScript puro**, sem React, `window`, `document`, `HTMLCanvasElement` ou `localStorage`. |
| **Tipos compartilhados** | `src/shared/` | Primitivas matemáticas (`Vector2D`, `Rect`, `Size`) e configurações globais (`GAME_CONFIG`). |
| **Renderização** | `src/render/` | Spritesheets pixel-art modulares, tilesets temáticos, partículas ambientais, iluminação dinâmica, vida arquitetônica (estudantes, velas flutuantes, retratos animados), câmera adaptativa e minimapa tático (`MinimapRenderer`). |
| **Interface (HUD & Modais)** | `src/ui/` | Shell React, controles touch, HUD responsiva com emblema da Casa e banner de ala, criação de personagem + Chapéu Seletor, Grimório, Mapa por andares e painéis do Castelo. |
| **Armazenamento Local** | `src/storage/` | Adaptador `localStorage` (`oathblade_save_v1`), exportação e importação JSON compatível com migração `v1 -> v2`. |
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
| **Ataque Supremo / Choque de Feixes** | `X` | Botão `Especial` |
| **Interagir** | `G` ou `Enter` | Botão contextual inferior |

## Novidades da `v1.1.0` & Sistemas Principais

- **Visual Pixel-Art & Atmosfera Viva:** Spritesheets pixel-art modulares (`20×24` para bruxo customizável, estudantes ambiente, duelistas rivais e bonecos de treino; `32×36` para Bosses), varinha visual dinâmica por raridade, tilesets temáticos (`32×32`) com água animada no Lago Negro, partículas ambientais em pool, iluminação dinâmica, velas flutuantes no Salão Principal e retratos mágicos animados.
- **Grimório Livre, 3 Supremos, Maestria & Desafios de Combo:** Montagem livre em **2 Decks** (`Deck I` / `Deck II`) com detector automático de **6 Reações Elementais** (*Estilhaçar*, *Impacto Balístico*, *Pira Ardente*, *Sobrecarga*, *Vapor Escaldante* e *Prisão Cristalina*), **3 Ataques Supremos** selecionáveis (*Feixe Soberano*, *Chuva de Meteoros* e *Égide da Fênix*), **Maestria Rúnica (`Nv. 1–5`)** com bônus *signature* no nível 5, **5 Desafios de Combo** e telemetria de DPS (`5s`).
- **Criação de Personagem & Cerimônia do Chapéu Seletor:** Personalização de nome, tom de pele, estilo/cor de cabelo e questionário de 5 perguntas do Chapéu Seletor para as **4 Casas** (**Ignisval**, **Aethelgard**, **Viperion** e **Terravale**), com desempate interativo e uniforme/cachecol refletidos no sprite em tempo real.
- **Castelo Multi-Andar & Área Externa (17 Salas):** Navegação interligada e Mapa por Andares cobrindo **2º Andar** (*Dormitórios Ignisval e Aethelgard*), **1º Andar** (*Escadaria Monumental*, *Biblioteca*, *Sala de Feitiços*), **Térreo** (*Pátio Central*, *Salão Principal*, *Clube de Duelos*, *Oficina do Artesão*, *Dormitório Terravale*), **Masmorras** (*Masmorra de Poções*, *Dormitório Viperion*, *Câmara do Guardião*, *Câmara Oculta*) e **Área Externa** (*Jardins da Academia*, *Ponte & Lago Negro*, *Estufas de Herbologia*).
- **Combate, Varinha `+1` a `+99`, Ranking & Bosses:** Parry em janela de `180 ms`, atributos em curva lenta, varinha modular com despertar/transferência/fusão/ressonância, Clube de Duelos Ranqueado (*Rank #1* ao *#6*), Boss **Archon Vael** e Provação Secreta contra **Vesper**.
- **Save Versionado (`schemaVersion = 2`) com Migração `v1 -> v2`:** Auto-save local, exportação/importação JSON e migração transparente de saves da `v1.0.0-rc1` preservando integralmente o progresso anterior.

## Scripts de Desenvolvimento

```bash
npm install
npm run dev      # Inicia o servidor Vite em modo desenvolvimento
npm test         # Executa toda a suíte Vitest (incluindo architecture.test.ts)
npm run build    # Valida TypeScript (tsc -b) e gera o bundle de produção (dist/)
```
