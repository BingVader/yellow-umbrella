import type { Particle, PresetDefinition } from '../types';
import { clamp, drawGlyphParticle, pickColor, pickGlyph, rand, wrapHorizontal } from './utils';

const VALENTINE_COLORS = ['#ff4d6d', '#ff758f', '#ff8fa3', '#c9184a', '#ffb3c1'];

export const valentinesPreset: PresetDefinition = {
  id: 'valentines',
  label: "Valentine's",
  baseDensity: 220,
  maxParticlesMobile: 1400,
  maxParticlesDesktop: 5000,
  defaultColors: VALENTINE_COLORS,
  createParticle(width, height, options, spawnInside = true): Particle {
    const depth = rand(0.3, 1.0);
    const rising = Math.random() < 0.75;
    return {
      x: rand(0, width),
      y: spawnInside ? rand(0, height) : rising ? height + 30 : -30,
      vx: rand(-12, 12) * depth,
      vy: rising ? rand(-48, -22) * depth : rand(20, 42) * depth,
      fx: 0,
      fy: 0,
      size: rand(1.6, 3.2) * (0.5 + 0.5 * depth),
      opacity: clamp(0.28 + depth * 0.42, 0.24, 0.72),
      baseOpacity: clamp(0.28 + depth * 0.42, 0.24, 0.72),
      rotation: rand(-0.35, 0.35),
      rotationSpeed: rand(-0.4, 0.4),
      tilt: rand(0, Math.PI * 2),
      tiltSpeed: rand(1.5, 3.5),
      depth,
      color: pickColor(options, VALENTINE_COLORS),
      phase: rand(0, Math.PI * 2),
      phaseSpeed: rand(1.2, 2.8),
      variant: rising ? 'rise' : 'fall',
      glyph: pickGlyph(options),
    };
  },
  updateParticle(p, dt, width, height, time, options): void {
    const speed = options.speed;
    const sway = Math.sin(time * p.phaseSpeed + p.phase) * 18 * p.depth;
    p.x += (p.vx + sway + options.wind * p.depth + p.fx) * dt * speed;
    p.y += (p.vy + p.fy) * dt * speed;
    p.rotation = Math.sin(time * 1.2 + p.phase) * 0.25;
    p.tilt += p.tiltSpeed * dt * speed;

    wrapHorizontal(p, width, 40);
    if (p.vy < 0 && p.y < -35) {
      p.y = height + 30;
      p.x = rand(0, width);
    } else if (p.vy > 0 && p.y > height + 35) {
      p.y = -30;
      p.x = rand(0, width);
    }
  },
  drawParticle(ctx, p, time): void {
    if (drawGlyphParticle(ctx, p)) return;

    const pulse = 1 + 0.08 * Math.sin(time * 3.2 + p.phase);
    const s = p.size * pulse;

    ctx.save();
    ctx.globalAlpha = clamp(p.opacity, 0, 1);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;

    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s * 0.55, -s * 0.15, -s * 0.95, s * 0.35, 0, s * 0.95);
    ctx.bezierCurveTo(s * 0.95, s * 0.35, s * 0.55, -s * 0.15, 0, s * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },
};
