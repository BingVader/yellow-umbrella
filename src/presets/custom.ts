import type { Particle, PresetDefinition } from '../types';
import { clamp, drawGlyphParticle, pickColor, pickGlyph, rand, wrapHorizontal } from './utils';

const CUSTOM_COLORS = ['#38bdf8', '#a855f7', '#f472b6', '#fbbf24', '#34d399'];

export const customPreset: PresetDefinition = {
  id: 'custom',
  label: 'Custom',
  baseDensity: 240,
  maxParticlesMobile: 1500,
  maxParticlesDesktop: 5500,
  defaultColors: CUSTOM_COLORS,
  createParticle(width, height, options, spawnInside = true): Particle {
    const depth = rand(0.3, 1.0);
    return {
      x: rand(0, width),
      y: spawnInside ? rand(0, height) : rand(-50, -10),
      vx: rand(-16, 16) * depth,
      vy: rand(30, 70) * (0.45 + 0.55 * depth),
      fx: 0,
      fy: 0,
      size: rand(1.0, 2.4) * (0.55 + 0.45 * depth),
      opacity: clamp(0.32 + depth * 0.4, 0.28, 0.75),
      baseOpacity: 0.72,
      rotation: rand(0, Math.PI * 2),
      rotationSpeed: rand(-1.5, 1.5),
      tilt: rand(0, Math.PI * 2),
      tiltSpeed: rand(1.5, 3.5),
      depth,
      color: pickColor(options, CUSTOM_COLORS),
      phase: rand(0, Math.PI * 2),
      phaseSpeed: rand(1.2, 2.5),
      variant: 'custom',
      glyph: pickGlyph(options),
    };
  },
  updateParticle(p, dt, width, height, time, options): void {
    const speed = options.speed;
    const sway = Math.sin(time * p.phaseSpeed + p.phase) * 20 * p.depth;
    p.x += (p.vx + sway + options.wind * p.depth + p.fx) * dt * speed;
    p.y += (p.vy + p.fy) * dt * speed;
    p.rotation += p.rotationSpeed * dt * speed;
    p.tilt += p.tiltSpeed * dt * speed;

    wrapHorizontal(p, width, 40);
    if (p.y > height + 35) {
      p.y = -25;
      p.x = rand(0, width);
      p.fx = 0;
      p.fy = 0;
    }
  },
  drawParticle(ctx, p): void {
    if (drawGlyphParticle(ctx, p)) return;

    ctx.globalAlpha = clamp(p.opacity, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
    ctx.fill();
  },
};
