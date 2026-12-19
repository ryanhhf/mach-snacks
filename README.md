# Mach Crunch Experience

A scroll-driven, 3D flavor showcase built with **Vite**, **Three.js**, **GSAP + ScrollTrigger**, **Lenis**, and **@fontsource** fonts (`Archivo Variable`, `Inter`, `JetBrains Mono`, `Pacifico`).

## Features

- **Preloader (`src/ui/preloader.js`)**: Real-time Three.js hero chip spinning and seasoning particle shower while pack textures and shop snapshots prepare.
- **Single Fixed WebGL Canvas (`src/three/scene.js`)**: Concentric flavor-colored rings shader with outward feathered transitions, 9 pillow-shaped 3D bags with crimped seals (`src/three/bag.js`), floating 3D flavor ingredients (`src/three/ingredients.js`), and a floating chip field + storm transition (`src/three/chipfield.js`).
- **Scroll Story (`src/ui/story.js`)**: Pinned 4-chapter choreography (*The Bag*, *The Potato*, *The Cook*, *The Seasoning*) with interactive chapter rail and floating hotspots.
- **Shop Wall & Build-a-Box (`src/ui/shop.js`)**: Cut-out 3D bag renders straight from WebGL, 3D card tilt + ingredient pop-out, and an interactive 3-pack tray with drag-and-drop and bundle pricing.
- **The Rack (`src/ui/rack.js`)**: Hanging bags on a metallic rail with spring-swing physics, click-to-spin, and a draggable wheel scrubber.
- **Custom Pack Art (`tools/prep_packs.py`)**: Drop 1024×1536 pack images named `<flavor-id>.jpg` into `public/packs/` to automatically replace the procedural pack textures.

## Run

```bash
npm install
npm run dev
```
