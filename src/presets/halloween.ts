import type { Particle, PresetDefinition } from '../types';
import { clamp, drawGlyphParticle, pickColor, pickGlyph, rand, wrapHorizontal } from './utils';

const HALLOWEEN_COLORS = ['#ff7518', '#a855f7', '#f8fafc', '#f59e0b', '#ef4444'];

export const halloweenPreset: PresetDefinition = {
  id: 'halloween',
  label: 'Halloween',
  baseDensity: 200,
  maxParticlesMobile: 1200,
  maxParticlesDesktop: 4500,
  defaultColors: HALLOWEEN_COLORS,
  createParticle(width, height, options, spawnInside = true): Particle {
    const depth = rand(0.35, 1.0);
    const roll = Math.random();
    const variant = roll < 0.34 ? 'bat' : roll < 0.6 ? 'ghost' : roll < 0.8 ? 'pumpkin' : 'ember';
    const isEmber = variant === 'ember';

    return {
      x: rand(0, width),
      y: spawnInside ? rand(0, height) : isEmber ? height + 20 : rand(-40, -10),
      vx: variant === 'bat' ? rand(-45, 45) || 25 : rand(-16, 16),
      vy: isEmber ? rand(-45, -20) * depth : rand(14, 34) * depth,
      fx: 0,
      fy: 0,
      size: isEmber ? rand(0.9, 2.2) : rand(1.6, 3.2) * (0.55 + 0.45 * depth),
      opacity: clamp(0.32 + depth * 0.4, 0.25, 0.75),
      baseOpacity: clamp(0.32 + depth * 0.4, 0.25, 0.75),
      rotation: rand(-0.2, 0.2),
      rotationSpeed: rand(-0.3, 0.3),
      tilt: rand(0, Math.PI * 2),
      tiltSpeed: variant === 'bat' ? rand(8, 13) : rand(1.5, 3),
      depth,
      color:
        variant === 'bat'
          ? pickColor(options, ['#1f1635', '#2e1065', '#18181b'])
          : variant === 'ghost'
            ? pickColor(options, ['#f8fafc', '#e2e8f0'])
            : pickColor(options, ['#ff7518', '#f59e0b', '#fb7185']),
      phase: rand(0, Math.PI * 2),
      phaseSpeed: rand(1.2, 2.5),
      variant,
      glyph: pickGlyph(options),
    };
  },
  updateParticle(p, dt, width, height, time, options): void {
    const speed = options.speed;
    const bob = Math.sin(time * p.phaseSpeed + p.phase) * 20 * p.depth;
    p.x += (p.vx + bob * 0.6 + options.wind * p.depth + p.fx) * dt * speed;
    p.y += (p.vy + (p.variant === 'ghost' ? bob * 0.35 : 0) + p.fy) * dt * speed;
    p.tilt += p.tiltSpeed * dt * speed;
    p.rotation = Math.sin(time * 1.4 + p.phase) * 0.14;

    if (p.variant === 'ember') {
      p.opacity = p.baseOpacity * (0.4 + 0.6 * Math.sin(time * 4 + p.phase));
      if (p.y < -30) {
        p.y = height + 20;
        p.x = rand(0, width);
      }
    } else if (p.y > height + 40) {
      p.y = -30;
      p.x = rand(0, width);
    }

    wrapHorizontal(p, width, 45);
  },
  drawParticle(ctx, p): void {
    if (drawGlyphParticle(ctx, p)) return;

    const alpha = clamp(p.opacity, 0, 1);

    if (p.variant === 'ember') {
      ctx.globalAlpha = alpha * 0.35;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    if (p.variant === 'bat') {
      const flap = Math.sin(p.tilt) * 0.45;
      const s = p.size;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.22, s * 0.32, 0, 0, Math.PI * 2);
      ctx.moveTo(-s * 0.15, -s * 0.05);
      ctx.quadraticCurveTo(-s * 0.75, -s * (0.65 - flap), -s * 1.15, s * (0.05 + flap * 0.5));
      ctx.quadraticCurveTo(-s * 0.6, s * 0.15, -s * 0.15, s * 0.18);
      ctx.moveTo(s * 0.15, -s * 0.05);
      ctx.quadraticCurveTo(s * 0.75, -s * (0.65 - flap), s * 1.15, s * (0.05 + flap * 0.5));
      ctx.quadraticCurveTo(s * 0.6, s * 0.15, s * 0.15, s * 0.18);
      ctx.fill();
    } else if (p.variant === 'ghost') {
      const s = p.size * 0.9;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, -s * 0.2, s * 0.58, Math.PI, 0);
      ctx.lineTo(s * 0.58, s * 0.6);
      ctx.quadraticCurveTo(s * 0.3, s * 0.35, 0, s * 0.6);
      ctx.quadraticCurveTo(-s * 0.3, s * 0.35, -s * 0.58, s * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.arc(-s * 0.2, -s * 0.2, s * 0.09, 0, Math.PI * 2);
      ctx.arc(s * 0.2, -s * 0.2, s * 0.09, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const s = p.size * 0.85;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(-s * 0.25, 0, s * 0.45, s * 0.52, 0, 0, Math.PI * 2);
      ctx.ellipse(s * 0.25, 0, s * 0.45, s * 0.52, 0, 0, Math.PI * 2);
      ctx.ellipse(0, 0, s * 0.42, s * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#15803d';
      ctx.fillRect(-s * 0.08, -s * 0.72, s * 0.16, s * 0.24);
    }

    ctx.restore();
  },
};
