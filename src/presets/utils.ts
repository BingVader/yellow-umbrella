import type { Particle, ResolvedScreenEffectOptions } from '../types';

/** Random float in `[min, max)`. */
export function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

/** Pick a random element from a non-empty array. */
export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)] as T;
}

/** Clamp a number between `min` and `max`. */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Pick a color from user-supplied `options.colors` or fallback to `defaults`. */
export function pickColor(
  options: ResolvedScreenEffectOptions,
  defaults: readonly string[]
): string {
  const palette = options.colors && options.colors.length > 0 ? options.colors : defaults;
  return pick(palette);
}

/** Pick an optional glyph if `options.characters` is provided. */
export function pickGlyph(options: ResolvedScreenEffectOptions): string | undefined {
  if (options.characters && options.characters.length > 0) {
    return pick(options.characters);
  }
  return undefined;
}

/**
 * Draw a glyph particle centered at `(p.x, p.y)` with rotation and 3D-like tilt.
 */
export function drawGlyphParticle(
  ctx: CanvasRenderingContext2D,
  p: Particle
): boolean {
  if (!p.glyph) return false;
  ctx.save();
  ctx.globalAlpha = clamp(p.opacity, 0, 1);
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  const scaleX = 0.45 + 0.55 * Math.abs(Math.cos(p.tilt));
  ctx.scale(scaleX, 1);
  ctx.font = `${Math.round(p.size * 3.2)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.color;
  ctx.fillText(p.glyph, 0, 0);
  ctx.restore();
  return true;
}

/**
 * Wrap a particle horizontally when it exits left/right bounds.
 */
export function wrapHorizontal(p: Particle, width: number, margin = 40): void {
  if (p.x < -margin) p.x = width + margin;
  else if (p.x > width + margin) p.x = -margin;
}
