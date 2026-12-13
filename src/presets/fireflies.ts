import type { Particle, PresetDefinition } from '../types';
import { clamp, drawGlyphParticle, pickColor, pickGlyph, rand } from './utils';

const FIREFLY_COLORS = ['#d9f99d', '#fde047', '#bef264', '#fef08a'];

export const firefliesPreset: PresetDefinition = {
  id: 'fireflies',
  label: 'Fireflies',
  baseDensity: 220,
  maxParticlesMobile: 1400,
  maxParticlesDesktop: 5000,
  defaultColors: FIREFLY_COLORS,
  createParticle(width, height, options): Particle {
    const depth = rand(0.35, 1.0);
    return {
      x: rand(0, width),
      y: rand(0, height),
      vx: rand(-18, 18),
      vy: rand(-18, 18),
      fx: 0,
      fy: 0,
      size: rand(0.9, 2.2) * (0.6 + 0.4 * depth),
      opacity: rand(0.15, 0.72),
      baseOpacity: rand(0.45, 0.8),
      rotation: 0,
      rotationSpeed: 0,
      tilt: rand(0, Math.PI * 2),
      tiltSpeed: rand(0.5, 1.5),
      depth,
      color: pickColor(options, FIREFLY_COLORS),
      phase: rand(0, Math.PI * 2),
      phaseSpeed: rand(1.4, 3.2),
      variant: 'orb',
      glyph: pickGlyph(options),
    };
  },
  updateParticle(p, dt, width, height, time, options): void {
    const speed = options.speed;
    const angleNoise =
      Math.sin(time * 0.7 + p.phase) * 1.4 + Math.cos(time * 1.1 + p.phase * 1.7) * 1.1;
    p.vx += Math.cos(angleNoise) * 22 * dt;
    p.vy += Math.sin(angleNoise) * 22 * dt;

    const maxV = 34 * p.depth;
    const vMag = Math.hypot(p.vx, p.vy);
    if (vMag > maxV) {
      p.vx = (p.vx / vMag) * maxV;
      p.vy = (p.vy / vMag) * maxV;
    }

    p.x += (p.vx + options.wind * 0.35 * p.depth + p.fx) * dt * speed;
    p.y += (p.vy + p.fy) * dt * speed;

    p.opacity = p.baseOpacity * (0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(time * p.phaseSpeed + p.phase), 2));

    const margin = 30;
    if (p.x < -margin) p.x = width + margin;
    else if (p.x > width + margin) p.x = -margin;
    if (p.y < -margin) p.y = height + margin;
    else if (p.y > height + margin) p.y = -margin;
  },
  drawParticle(ctx, p): void {
    if (drawGlyphParticle(ctx, p)) return;

    const alpha = clamp(p.opacity, 0, 1);
    ctx.globalAlpha = alpha * 0.25;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 0.75, 0, Math.PI * 2);
    ctx.fill();
  },
};
