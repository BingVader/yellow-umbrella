import type { Particle, PresetDefinition } from '../types';
import { clamp, drawGlyphParticle, pickColor, pickGlyph, rand, wrapHorizontal } from './utils';

const SAKURA_COLORS = ['#ffb7c5', '#ffc8d6', '#ff9eb5', '#ffdce5', '#f472b6'];

export const sakuraPreset: PresetDefinition = {
  id: 'sakura',
  label: 'Sakura',
  baseDensity: 260,
  maxParticlesMobile: 1600,
  maxParticlesDesktop: 6000,
  defaultColors: SAKURA_COLORS,
  createParticle(width, height, options, spawnInside = true): Particle {
    const depth = rand(0.3, 1.0);
    return {
      x: rand(0, width),
      y: spawnInside ? rand(0, height) : rand(-50, -10),
      vx: rand(12, 34) * depth,
      vy: rand(28, 56) * (0.45 + 0.55 * depth),
      fx: 0,
      fy: 0,
      size: rand(1.5, 3.0) * (0.55 + 0.45 * depth),
      opacity: clamp(0.32 + depth * 0.4, 0.28, 0.72),
      baseOpacity: 0.7,
      rotation: rand(0, Math.PI * 2),
      rotationSpeed: rand(-1.8, 1.8),
      tilt: rand(0, Math.PI * 2),
      tiltSpeed: rand(2.2, 4.5),
      depth,
      color: pickColor(options, SAKURA_COLORS),
      phase: rand(0, Math.PI * 2),
      phaseSpeed: rand(1.4, 2.8),
      variant: 'petal',
      glyph: pickGlyph(options),
    };
  },
  updateParticle(p, dt, width, height, time, options): void {
    const speed = options.speed;
    const breeze = Math.sin(time * p.phaseSpeed + p.phase) * 26 * p.depth;
    p.x += (p.vx + breeze + options.wind * p.depth + p.fx) * dt * speed;
    p.y += (p.vy + Math.cos(time * p.phaseSpeed + p.phase) * 8 + p.fy) * dt * speed;
    p.rotation += p.rotationSpeed * dt * speed;
    p.tilt += p.tiltSpeed * dt * speed;

    wrapHorizontal(p, width, 35);
    if (p.y > height + 30) {
      p.y = -25;
      p.x = rand(0, width);
      p.fx = 0;
      p.fy = 0;
    }
  },
  drawParticle(ctx, p): void {
    if (drawGlyphParticle(ctx, p)) return;

    ctx.save();
    ctx.globalAlpha = clamp(p.opacity, 0, 1);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    const scaleX = Math.cos(p.tilt);
    ctx.scale(Math.abs(scaleX) < 0.2 ? 0.2 : scaleX, 1);

    const s = p.size;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.9);
    ctx.bezierCurveTo(s * 0.85, -s * 0.55, s * 0.8, s * 0.55, 0, s * 0.95);
    ctx.bezierCurveTo(-s * 0.8, s * 0.55, -s * 0.85, -s * 0.55, 0, -s * 0.9);
    ctx.lineTo(s * 0.14, -s * 0.68);
    ctx.lineTo(0, -s * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },
};
