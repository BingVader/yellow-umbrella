import type { Particle, PresetDefinition } from '../types';
import { clamp, drawGlyphParticle, pickColor, pickGlyph, rand, wrapHorizontal } from './utils';

const AUTUMN_COLORS = ['#d97706', '#ea580c', '#dc2626', '#f59e0b', '#b45309'];

export const autumnPreset: PresetDefinition = {
  id: 'autumn',
  label: 'Autumn',
  baseDensity: 220,
  maxParticlesMobile: 1400,
  maxParticlesDesktop: 5000,
  defaultColors: AUTUMN_COLORS,
  createParticle(width, height, options, spawnInside = true): Particle {
    const depth = rand(0.35, 1.0);
    const variant = Math.random() < 0.55 ? 'maple' : 'oak';
    return {
      x: rand(0, width),
      y: spawnInside ? rand(0, height) : rand(-60, -10),
      vx: rand(-18, 22) * depth,
      vy: rand(34, 66) * (0.45 + 0.55 * depth),
      fx: 0,
      fy: 0,
      size: rand(1.5, 3.2) * (0.55 + 0.45 * depth),
      opacity: clamp(0.35 + depth * 0.4, 0.3, 0.75),
      baseOpacity: 0.72,
      rotation: rand(0, Math.PI * 2),
      rotationSpeed: rand(-1.5, 1.5),
      tilt: rand(0, Math.PI * 2),
      tiltSpeed: rand(1.8, 3.6),
      depth,
      color: pickColor(options, AUTUMN_COLORS),
      phase: rand(0, Math.PI * 2),
      phaseSpeed: rand(1.1, 2.3),
      variant,
      glyph: pickGlyph(options),
    };
  },
  updateParticle(p, dt, width, height, time, options): void {
    const speed = options.speed;
    const sway = Math.sin(time * p.phaseSpeed + p.phase) * 38 * p.depth;
    const airLift = Math.abs(Math.cos(time * p.phaseSpeed + p.phase)) * 12;
    p.x += (p.vx + sway + options.wind * p.depth + p.fx) * dt * speed;
    p.y += (Math.max(14, p.vy - airLift) + p.fy) * dt * speed;
    p.rotation += p.rotationSpeed * dt * speed;
    p.tilt += p.tiltSpeed * dt * speed;

    wrapHorizontal(p, width, 45);
    if (p.y > height + 35) {
      p.y = -30;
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
    const scaleY = Math.cos(p.tilt);
    ctx.scale(1, Math.abs(scaleY) < 0.25 ? 0.25 : scaleY);
    ctx.fillStyle = p.color;

    const s = p.size;
    if (p.variant === 'maple') {
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.22, -s * 0.42);
      ctx.lineTo(s * 0.85, -s * 0.5);
      ctx.lineTo(s * 0.45, -s * 0.05);
      ctx.lineTo(s * 0.92, s * 0.3);
      ctx.lineTo(s * 0.28, s * 0.35);
      ctx.lineTo(s * 0.12, s * 0.85);
      ctx.lineTo(0, s * 0.65);
      ctx.lineTo(-s * 0.12, s * 0.85);
      ctx.lineTo(-s * 0.28, s * 0.35);
      ctx.lineTo(-s * 0.92, s * 0.3);
      ctx.lineTo(-s * 0.45, -s * 0.05);
      ctx.lineTo(-s * 0.85, -s * 0.5);
      ctx.lineTo(-s * 0.22, -s * 0.42);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.55, -s * 0.7, s * 0.4, -s * 0.3);
      ctx.quadraticCurveTo(s * 0.75, -s * 0.1, s * 0.42, s * 0.25);
      ctx.quadraticCurveTo(s * 0.65, s * 0.55, s * 0.12, s * 0.75);
      ctx.lineTo(0, s);
      ctx.lineTo(-s * 0.12, s * 0.75);
      ctx.quadraticCurveTo(-s * 0.65, s * 0.55, -s * 0.42, s * 0.25);
      ctx.quadraticCurveTo(-s * 0.75, -s * 0.1, -s * 0.4, -s * 0.3);
      ctx.quadraticCurveTo(-s * 0.55, -s * 0.7, 0, -s);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  },
};
