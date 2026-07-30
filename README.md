# THREE/JS PODIUM

A scroll-driven Three.js podium with a draggable can lineup and three
procedurally modelled Spider-Man interpretations. Use the global header to
switch between the four variations while preserving the original choreography.

## What is in the demo

- A persistent variation header for Can, Spider-Man, Amazing, and Marvel.
- Seven textured cans arranged as the original draggable horizontal lineup.
- Three Spider-Man-inspired suits built from native Three.js primitives.
- Seven subtly different poses for each character variation.
- Scroll-driven transitions between lineup, hero, burst, and finale states.
- Variant-specific copy, color accents, suit materials, and shareable query URLs.
- Responsive camera fitting so the active product or character stays visible.
- Mouse, trackpad, touch, button, and keyboard controls.

## Assets and texture generation

- **3D can:** [“Soda Can” by Jeremy](https://poly.pizza/m/cNjAaDY27fQ),
  downloaded from Poly Pizza and used under
  [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- **Can textures:** flat, cylindrical 2:1 demonstration label textures.
- **Characters:** original procedural fan art made only from Three.js geometry
  and materials; no third-party Spider-Man model files are included.
- **Rendering and interaction:** Three.js and Vite.

The label images are AI-generated demonstration graphics, not official
packaging artwork. Coca-Cola, 7UP, Dr Pepper, Sprite, Fanta, Pepsi, and Mountain
Dew are trademarks of their respective owners.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

The included GitHub Pages workflow builds the `main` branch automatically.
