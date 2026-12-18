# Feature: `visualizador-3d`

Motor 3D interativo em **Three.js** compartilhado entre o **Cardápio Público (`/[slug]`)** e o **Montador do Lojista (`/painel/montador`)**.

## Arquivos
- `catalog.ts`: catálogo oficial de camadas (`BURGER_LAYERS`) e normalizador seguro para JSONB (`normalizeBurgerLayers`).
- `engine/layer-builders.ts`: construção procedural de cada ingrediente (pão brioche com gergelim, pão australiano, blend 180g com textura de parrilla, cheddar derretido, bacon, alface crespa, tomate, cebolas, picles, ovo, onion rings e molhos).
- `engine/scene-controller.ts`: controle de cena, iluminação de estúdio quente, queda escalonada das camadas, arrastar para girar com inércia, giro automático e `dispose()` completo de recursos WebGL.
- `hooks/useBurgerScene.ts`: ciclo de vida do canvas, detecção de WebGL e `prefers-reduced-motion`.
- `components/BurgerViewer3D.tsx`: componente final encapsulado com `ViewerErrorBoundary` e fallback 2D (`BurgerFallback2D`).
