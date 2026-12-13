import type { Particle, PresetDefinition } from '../types';
import { clamp, drawGlyphParticle, pickColor, pickGlyph, rand, wrapHorizontal } from './utils';

const RAIN_COLORS = ['#bae6fd', '#7dd3fc', '#e0f2fe', '#93c5fd'];

export const rainPreset: PresetDefinition = {
  id: 'rain',
  label: 'Rain',
  baseDensity: 350,
  maxParticlesMobile: 2200,
  maxParticlesDesktop: 8000,
  defaultColors: RAIN_COLORS,
  createParticle(width, height, options, spawnInside = true): Particle {
    const depth = rand(0.35, 1.0);
    return {
      x: rand(0, width),
      y: spawnInside ? rand(0, height) : rand(-80, -10),
      vx: -95 * (0.5 + 0.5 * depth),
      vy: rand(520, 820) * (0.55 + 0.45 * depth),
      fx: 0,
      fy: 0,
      size: rand(3, 6) * (0.55 + 0.45 * depth),
      opacity: clamp(0.15 + depth * 0.38, 0.14, 0.55),
      baseOpacity: 0.48,
      rotation: 0,
      rotationSpeed: 0,
      tilt: 0,
      tiltSpeed: 0,
      depth,
      color: pickColor(options, RAIN_COLORS),
      phase: 0,
      phaseSpeed: 0,
      variant: 'drop',
      glyph: pickGlyph(options),
    };
  },
  updateParticle(p, dt, width, height, _time, options): void {
    const speed = options.speed;

    if (p.variant === 'splash' && p.life !== undefined && p.maxLife !== undefined) {
      p.life -= dt * speed;
      const progress = 1 - clamp(p.life / p.maxLife, 0, 1);
      p.size = 2 + progress * 9 * p.depth;
      p.opacity = (1 - progress) * 0.55;
      return;
    }

    p.x += (p.vx + options.wind * p.depth + p.fx) * dt * speed;
    p.y += (p.vy + p.fy) * dt * speed;

    wrapHorizontal(p, width, 50);
    if (p.y > height - 6) {
      p.y = rand(-50, -15);
      p.x = rand(0, width);
      p.fx = 0;
      p.fy = 0;
    }
  },
  onTick(particles, _dt, width, height, _time, options): void {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (p && p.variant === 'splash' && (p.life ?? 0) <= 0) {
        particles.splice(i, 1);
      }
    }

    const splashCount = Math.random() < 0.8 * options.intensity ? 2 : 0;
    for (let s = 0; s < splashCount; s++) {
      particles.push({
        x: rand(10, width - 10),
        y: height - rand(4, 22),
        vx: 0,
        vy: 0,
        fx: 0,
        fy: 0,
        size: 2,
        opacity: 0.5,
        baseOpacity: 0.5,
        rotation: 0,
        rotationSpeed: 0,
        tilt: 0,
        tiltSpeed: 0,
        depth: rand(0.5, 1),
        color: pickColor(options, RAIN_COLORS),
        phase: 0,
        phaseSpeed: 0,
        variant: 'splash',
        life: 0.28,
        maxLife: 0.28,
      });
    }
  },
  drawParticle(ctx, p): void {
    if (drawGlyphParticle(ctx, p)) return;

    ctx.globalAlpha = clamp(p.opacity, 0, 1);

    if (p.variant === 'splash') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size, p.size * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 0.7 * p.depth;
      ctx.lineCap = 'round';
      const angle = Math.atan2(p.vy, p.vx);
      const dx = Math.cos(angle) * p.size;
      const dy = Math.sin(angle) * p.size;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - dx, p.y - dy);
      ctx.stroke();
    }
  },
};
