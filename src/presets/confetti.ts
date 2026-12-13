import type { Particle, PresetDefinition } from '../types';
import { clamp, drawGlyphParticle, pickColor, pickGlyph, rand, wrapHorizontal } from './utils';

const CONFETTI_COLORS = [
  '#ff4d6d',
  '#ffd166',
  '#06d6a0',
  '#118ab2',
  '#a855f7',
  '#fb923c',
  '#f472b6',
];

function createConfettiPreset(isNewYear: boolean): PresetDefinition {
  let burstCooldown = isNewYear ? 2.0 : 3.8;

  return {
    id: isNewYear ? 'new-year' : 'confetti',
    label: isNewYear ? 'New Year' : 'Confetti',
    baseDensity: 280,
    maxParticlesMobile: 1800,
    maxParticlesDesktop: 6500,
    defaultColors: isNewYear
      ? ['#ffd700', '#fff3b0', '#ff4d6d', '#38bdf8', '#c084fc', '#34d399']
      : CONFETTI_COLORS,
    createParticle(width, height, options, spawnInside = true): Particle {
      const depth = rand(0.35, 1.0);
      const isRibbon = Math.random() < 0.32;
      return {
        x: rand(0, width),
        y: spawnInside ? rand(0, height) : rand(-60, -10),
        vx: rand(-25, 25) * depth,
        vy: rand(55, 130) * (0.45 + 0.55 * depth),
        fx: 0,
        fy: 0,
        size: rand(1.4, 2.8) * (0.6 + 0.4 * depth),
        opacity: clamp(0.4 + depth * 0.38, 0.35, 0.78),
        baseOpacity: 0.75,
        rotation: rand(0, Math.PI * 2),
        rotationSpeed: rand(-4.5, 4.5),
        tilt: rand(0, Math.PI * 2),
        tiltSpeed: rand(4.0, 9.0),
        depth,
        color: pickColor(options, this.defaultColors),
        phase: rand(0, Math.PI * 2),
        phaseSpeed: rand(1.5, 3.2),
        variant: isRibbon ? 'ribbon' : 'rect',
        glyph: pickGlyph(options),
      };
    },
    updateParticle(p, dt, width, height, time, options): void {
      const speed = options.speed;

      if (p.variant === 'burst' && p.life !== undefined && p.maxLife !== undefined) {
        p.life -= dt * speed;
        p.vy += 260 * dt * speed;
        p.vx *= Math.pow(0.985, dt * 60);
        p.x += (p.vx + options.wind * 0.5 + p.fx) * dt * speed;
        p.y += (p.vy + p.fy) * dt * speed;
        p.rotation += p.rotationSpeed * dt * speed;
        p.tilt += p.tiltSpeed * dt * speed;
        p.opacity = clamp(p.life / p.maxLife, 0, 1);
        return;
      }

      const flutter = Math.sin(time * p.phaseSpeed + p.phase) * 35 * p.depth;
      p.x += (p.vx + flutter + options.wind * p.depth + p.fx) * dt * speed;
      p.y += (p.vy + p.fy) * dt * speed;
      p.rotation += p.rotationSpeed * dt * speed;
      p.tilt += p.tiltSpeed * dt * speed;

      wrapHorizontal(p, width, 35);
      if (p.y > height + 35) {
        p.y = -25;
        p.x = rand(0, width);
        p.fx = 0;
        p.fy = 0;
      }
    },
    onTick(particles, dt, width, height, _time, options): void {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (p && p.variant === 'burst' && (p.life ?? 0) <= 0) {
          particles.splice(i, 1);
        }
      }

      burstCooldown -= dt * options.speed;
      if (burstCooldown <= 0) {
        burstCooldown = isNewYear ? rand(1.8, 3.8) : rand(3.0, 5.5);
        const cx = rand(width * 0.15, width * 0.85);
        const cy = rand(height * 0.15, height * 0.55);
        const burstCount = width < 768 ? 80 : 140;
        for (let i = 0; i < burstCount; i++) {
          const angle = rand(0, Math.PI * 2);
          const mag = rand(90, 320);
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * mag,
            vy: Math.sin(angle) * mag - 90,
            fx: 0,
            fy: 0,
            size: rand(1.0, 2.1),
            opacity: 1,
            baseOpacity: 1,
            rotation: rand(0, Math.PI * 2),
            rotationSpeed: rand(-8, 8),
            tilt: rand(0, Math.PI * 2),
            tiltSpeed: rand(6, 12),
            depth: 1,
            color: pickColor(options, this.defaultColors),
            phase: rand(0, Math.PI * 2),
            phaseSpeed: 2,
            variant: 'burst',
            glyph: pickGlyph(options),
            life: rand(1.4, 2.4),
            maxLife: 2.4,
          });
        }
      }
    },
    drawParticle(ctx, p): void {
      if (drawGlyphParticle(ctx, p)) return;

      ctx.save();
      ctx.globalAlpha = clamp(p.opacity, 0, 1);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      const scaleY = Math.cos(p.tilt);
      ctx.scale(1, Math.abs(scaleY) < 0.15 ? 0.15 : scaleY);
      ctx.fillStyle = p.color;

      if (p.variant === 'ribbon') {
        ctx.beginPath();
        ctx.moveTo(-p.size * 0.9, -p.size * 0.25);
        ctx.quadraticCurveTo(0, -p.size * 0.65, p.size * 0.9, -p.size * 0.25);
        ctx.lineTo(p.size * 0.9, p.size * 0.25);
        ctx.quadraticCurveTo(0, p.size * 0.65, -p.size * 0.9, p.size * 0.25);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(-p.size * 0.55, -p.size * 0.35, p.size * 1.1, p.size * 0.7);
      }

      ctx.restore();
    },
  };
}

export const confettiPreset = createConfettiPreset(false);
export const newYearPreset = createConfettiPreset(true);
