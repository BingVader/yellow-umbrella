# ☂️ yellow-umbrella

Zero-dependency TypeScript library for interactive, high-performance holiday and seasonal visual effects across the entire browser viewport — plus an optional standalone desktop overlay for Windows & macOS.

- **Zero runtime dependencies** — pure Canvas 2D + TypeScript.
- **Framework-agnostic core + optional React wrapper** (`yellow-umbrella/react` with `react` as an optional peer dependency).
- **100% SSR-safe** — guards `window` and `document` for Next.js, Remix, and Astro.
- **Responsive & Retina-ready** — scales cleanly with `devicePixelRatio` (capped at `2`), handles `resize` / `ResizeObserver` without resetting active particles, and scales particle density by viewport area with mobile caps.
- **Interactive force field** — push (`repel`), pull (`attract`), or `swirl` particles with mouse or touch while keeping the canvas `pointer-events: none`.
- **Battery & accessibility friendly** — pauses automatically when `document.hidden` is true and respects `prefers-reduced-motion: reduce` by default.

---

## Installation (Web Apps)

```bash
npm install yellow-umbrella
```

---

## Vanilla JS / TypeScript Usage

```ts
import { createScreenEffect } from 'yellow-umbrella';

const fx = createScreenEffect({
  preset: 'snow',
  intensity: 1,
  interaction: 'repel',
  showControls: true,
});

// Control programmatically at any time:
fx.setPreset('sakura');
fx.updateOptions({ interaction: 'swirl', intensity: 1.4 });
fx.stop();
fx.start();
fx.destroy();
```

---

## React / Next.js Usage

Import from `yellow-umbrella/react` (`react` is an optional peer dependency):

```tsx
import { ScreenEffect, useScreenEffect } from 'yellow-umbrella/react';

export function HolidayBanner() {
  return (
    <ScreenEffect
      preset="christmas"
      interaction="repel"
      intensity={1.1}
      showControls
    />
  );
}

// Or use the hook for imperative control:
export function CustomController() {
  const fx = useScreenEffect({ preset: 'fireflies', interaction: 'attract' });

  return (
    <button onClick={() => fx.setPreset('new-year')}>
      Celebrate New Year
    </button>
  );
}
```

---

## Built-in Presets

| Preset | Aliases | Description |
| --- | --- | --- |
| `snow` | `christmas` | Delicate snowflakes with sinusoidal drift (`christmas` adds festive sparkles) |
| `confetti` | `new-year` | Micro confetti ribbons & rectangles with occasional celebratory bursts |
| `halloween` | — | Floating miniature bats, ghosts, pumpkins, and glowing embers |
| `valentines` | — | Soft-edged hearts with gentle drift and scale pulse |
| `diwali` | `festival-lights` | Warm rising lanterns and golden bokeh sparkles |
| `sakura` | — | Cherry blossom petals with 3D-like fluttering tumble and breeze |
| `autumn` | — | Maple and oak leaves swaying down with air resistance |
| `fireflies` | — | Warm bioluminescent orbs wandering organically with pulsing glow |
| `rain` | — | Crisp angled raindrops with subtle bottom-edge splash ripples |
| `custom` | — | Custom colors, emoji/text `characters`, or `drawParticle` hook |

---

## Custom Particles Example

```ts
import { createScreenEffect } from 'yellow-umbrella';

// Emoji / character particles
createScreenEffect({
  preset: 'custom',
  characters: ['✨', '🍋', '☂️'],
  interaction: 'swirl',
});

// Custom Canvas 2D draw hook
createScreenEffect({
  preset: 'custom',
  drawParticle(ctx, p) {
    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    ctx.restore();
  },
});
```

---

## Configuration Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `preset` | `PresetName` | `'snow'` | Built-in or `'custom'` effect preset |
| `intensity` | `number` | `1` | Particle density multiplier (`0.05` – `5`) |
| `speed` | `number` | `1` | Animation speed multiplier (`0.05` – `5`) |
| `colors` | `string[]` | `undefined` | Override the preset's color palette |
| `characters` | `string[]` | `undefined` | Render custom emojis/characters as particles |
| `drawParticle` | `(ctx, particle) => void` | `undefined` | Custom Canvas 2D particle renderer |
| `interaction` | `'repel' \| 'attract' \| 'swirl' \| 'none'` | `'repel'` | Pointer/touch force-field mode |
| `interactionRadius` | `number` | `140` | Pointer influence radius in CSS pixels |
| `interactionStrength` | `number` | `1` | Force strength multiplier |
| `zIndex` | `number` | `9999` | CSS `z-index` for the fixed canvas (`0` or `-1` to render behind content) |
| `container` | `HTMLElement \| null` | `document.body` | Mount element for the canvas |
| `autoStart` | `boolean` | `true` | Start animation immediately on creation |
| `respectReducedMotion` | `boolean` | `true` | Pause when `prefers-reduced-motion: reduce` matches |
| `showControls` | `boolean` | `false` | Show the draggable glassmorphic control pill |
| `controlsPosition` | `'bottom-right' \| 'bottom-left' \| 'top-right' \| 'top-left'` | `'bottom-right'` | Initial corner for the control pill |
| `maxParticles` | `number` | `undefined` | Optional hard cap on active particles |
| `wind` | `number` | `0` | Global horizontal wind bias in CSS px/s |

---

## System-Wide Desktop Overlay (Windows / macOS)

Run `yellow-umbrella` across your entire OS desktop (above your apps, completely click-through, with a system tray menu) directly from the npm package:

```bash
# Run immediately with npx (downloads Electron once on first run)
npx yellow-umbrella

# Or install globally and run anywhere
npm install -g yellow-umbrella
yellow-umbrella --preset sakura --interaction swirl
```

#### Changing Themes & Settings After Launch
- **System Tray (Desktop Overlay):** Click or right-click the **yellow-umbrella** icon in your **Windows System Tray** (bottom-right taskbar, inside the `^` overflow menu if hidden) or **macOS Menu Bar** to switch:
  - **Preset:** `Snow`, `Christmas`, `New Year`, `Halloween`, `Valentine's`, `Diwali`, `Sakura`, `Autumn`, `Fireflies`, `Rain`
  - **Pointer Interaction:** `Repel`, `Attract`, `Swirl`, `None`
  - **Density:** `0.5x`, `1x`, `1.5x`, `2x`
  - **Pause / Resume** or **Quit**
- **Web Apps:** Pass `showControls: true` to show the draggable on-screen control pill, or call `fx.setPreset('sakura')` / `fx.updateOptions({ interaction: 'swirl' })` programmatically.

Or download the standalone `.exe` / `.dmg` from **GitHub Releases** (no Node.js required), or build it locally from source:

```bash
# 1. Build the library from the repo root
npm run build

# 2. Install Electron + electron-builder in overlay/ and launch or package
cd overlay
npm install
npm start           # Run the transparent overlay directly
npm run build:win   # Package Windows .exe installer & portable app into overlay/release/
npm run build:mac   # Package macOS .dmg into overlay/release/ (run on macOS)
```

---

## Development & Publishing

```bash
# Install devDependencies
npm install

# Type-check with TypeScript strict mode
npm run typecheck

# Build dual ESM + CJS + .d.ts into dist/
npm run build

# Launch the interactive browser playground (http://localhost:4173)
npm run demo

# Publish to npm (runs typecheck & build automatically via prepublishOnly)
npm publish --access public
```
