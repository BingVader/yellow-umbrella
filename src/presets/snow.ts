import type { Particle, PresetDefinition } from '../types';
import { clamp, drawGlyphParticle, pickColor, pickGlyph, rand, wrapHorizontal } from './utils';

const SNOW_COLORS = ['#ffffff', '#e6f3ff', '#d4ebff'];
const CHRISTMAS_COLORS = ['#ffffff', '#f0f8ff', '#ffd166', '#ff6b6b', '#6ee7b7'];

function createSnowPreset(isChristmas: boolean): PresetDefinition {
  const defaultColors = isChristmas ? CHRISTMAS_COLORS : SNOW_COLORS;

  return {
    id: isChristmas ? 'christmas' : 'snow',
    label: isChristmas ? 'Christmas' : 'Snow',
    baseDensity: 320,
    maxParticlesMobile: 2000,
    maxParticlesDesktop: 7500,
    defaultColors,
    createParticle(width, height, options, spawnInside = true): Particle {
      const depth = rand(0.25, 1.0);
      const isSparkle = isChristmas && Math.random() < 0.22;
      const size = isSparkle ? rand(1.0, 2.2) * depth : rand(0.9, 2.4) * (0.45 + 0.55 * depth);
      const baseOpacity = isSparkle ? rand(0.35, 0.75) : clamp(0.18 + depth * 0.48, 0.16, 0.68);

      return {
        x: rand(0, width),
        y: spawnInside ? rand(0, height) : rand(-60, -10),
        vx: rand(-12, 12) * depth,
        vy: rand(26, 68) * (0.4 + 0.6 * depth),
        fx: 0,
        fy: 0,
        size,
        opacity: baseOpacity,
        baseOpacity,
        rotation: rand(0, Math.PI * 2),
        rotationSpeed: rand(-0.6, 0.6),
        tilt: rand(0, Math.PI * 2),
        tiltSpeed: rand(0.5, 1.4),
        depth,
        color: isSparkle
          ? pickColor(options, ['#ffd166', '#ff6b6b', '#6ee7b7', '#ffffff'])
          : pickColor(options, defaultColors),
        phase: rand(0, Math.PI * 2),
        phaseSpeed: rand(1.0, 2.2),
        variant: isSparkle ? 'sparkle' : depth > 0.78 && Math.random() < 0.2 ? 'crystal' : 'flake',
        glyph: pickGlyph(options),
      };
    },
    updateParticle(p, dt, width, height, time, options): void {
      const speed = options.speed;
      const sway = Math.sin(time * p.phaseSpeed + p.phase) * 18 * p.depth;
      p.x += (p.vx + sway + options.wind * p.depth + p.fx) * dt * speed;
      p.y += (p.vy + p.fy) * dt * speed;
      p.rotation += p.rotationSpeed * dt * speed;
      p.tilt += p.tiltSpeed * dt * speed;

      if (p.variant === 'sparkle') {
        p.opacity = p.baseOpacity * (0.45 + 0.55 * Math.sin(time * 4.2 + p.phase));
      } else {
        p.opacity = p.baseOpacity * (0.85 + 0.15 * Math.sin(time * 2 + p.phase));
      }

      wrapHorizontal(p, width, 30);
      if (p.y > height + 30) {
        p.y = -20;
        p.x = rand(0, width);
        p.fx = 0;
        p.fy = 0;
      } else if (p.y < -80) {
        p.y = height + 20;
      }
    },
    drawParticle(ctx, p): void {
      if (drawGlyphParticle(ctx, p)) return;

      ctx.globalAlpha = clamp(p.opacity, 0, 1);

      if (p.variant === 'sparkle') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        const r = p.size * 1.4;
        const inner = r * 0.28;
        for (let i = 0; i < 4; i++) {
          const angle = (i * Math.PI) / 2;
          ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
          ctx.lineTo(Math.cos(angle + Math.PI / 4) * inner, Math.sin(angle + Math.PI / 4) * inner);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (p.variant === 'crystal') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 0.25;
        ctx.lineCap = 'round';
        const arm = p.size * 1.3;
        for (let i = 0; i < 3; i++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath();
          ctx.moveTo(-arm, 0);
          ctx.lineTo(arm, 0);
          ctx.stroke();
        }
        ctx.restore();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
}

export const snowPreset = createSnowPreset(false);
export const christmasPreset = createSnowPreset(true);
