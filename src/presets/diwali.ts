import type { Particle, PresetDefinition } from '../types';
import { clamp, drawGlyphParticle, pickColor, pickGlyph, rand, wrapHorizontal } from './utils';

const DIWALI_COLORS = ['#ffb703', '#fb8500', '#ffd166', '#ff6b6b', '#fde047'];

function createDiwaliPreset(id: 'diwali' | 'festival-lights', label: string): PresetDefinition {
  return {
    id,
    label,
    baseDensity: 220,
    maxParticlesMobile: 1400,
    maxParticlesDesktop: 5000,
    defaultColors: DIWALI_COLORS,
    createParticle(width, height, options, spawnInside = true): Particle {
      const depth = rand(0.3, 1.0);
      const isLantern = Math.random() < 0.32;
      return {
        x: rand(0, width),
        y: spawnInside ? rand(0, height) : height + rand(20, 60),
        vx: rand(-10, 10) * depth,
        vy: isLantern ? rand(-38, -18) * depth : rand(-24, -8) * depth,
        fx: 0,
        fy: 0,
        size: isLantern ? rand(1.6, 3.2) * (0.55 + 0.45 * depth) : rand(1.0, 2.3) * depth,
        opacity: isLantern ? clamp(0.45 + depth * 0.3, 0.35, 0.75) : rand(0.18, 0.55),
        baseOpacity: isLantern ? 0.7 : rand(0.2, 0.58),
        rotation: rand(-0.08, 0.08),
        rotationSpeed: 0,
        tilt: rand(0, Math.PI * 2),
        tiltSpeed: rand(1.2, 2.6),
        depth,
        color: pickColor(options, DIWALI_COLORS),
        phase: rand(0, Math.PI * 2),
        phaseSpeed: rand(1.2, 3.0),
        variant: isLantern ? 'lantern' : 'bokeh',
        glyph: pickGlyph(options),
      };
    },
    updateParticle(p, dt, width, height, time, options): void {
      const speed = options.speed;
      const sway = Math.sin(time * p.phaseSpeed + p.phase) * 14 * p.depth;
      p.x += (p.vx + sway + options.wind * p.depth + p.fx) * dt * speed;
      p.y += (p.vy + p.fy) * dt * speed;
      p.rotation = Math.sin(time * 1.1 + p.phase) * 0.08;

      if (p.variant === 'bokeh') {
        p.opacity = p.baseOpacity * (0.45 + 0.55 * Math.sin(time * 3.5 + p.phase));
      } else {
        p.opacity = p.baseOpacity * (0.88 + 0.12 * Math.sin(time * 4.5 + p.phase));
      }

      wrapHorizontal(p, width, 40);
      if (p.y < -45) {
        p.y = height + 35;
        p.x = rand(0, width);
        p.fx = 0;
        p.fy = 0;
      }
    },
    drawParticle(ctx, p, time): void {
      if (drawGlyphParticle(ctx, p)) return;

      const alpha = clamp(p.opacity, 0, 1);

      if (p.variant === 'bokeh') {
        ctx.globalAlpha = alpha * 0.25;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#fffbeb';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      const w = p.size * 0.72;
      const h = p.size;

      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(-w * 0.65, -h * 0.55);
      ctx.lineTo(w * 0.65, -h * 0.55);
      ctx.lineTo(w * 0.42, h * 0.45);
      ctx.lineTo(-w * 0.42, h * 0.45);
      ctx.closePath();
      ctx.fill();

      const flicker = 0.85 + 0.15 * Math.sin(time * 9 + p.phase);
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(0, h * 0.25, w * 0.26 * flicker, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    },
  };
}

export const diwaliPreset = createDiwaliPreset('diwali', 'Diwali');
export const festivalLightsPreset = createDiwaliPreset('festival-lights', 'Festival Lights');
