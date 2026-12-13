import { createControlsWidget, type ControlsHandle } from './controls';
import { getPreset } from './presets';
import { clamp } from './presets/utils';
import type {
  Particle,
  PresetName,
  ResolvedScreenEffectOptions,
  ScreenEffectController,
  ScreenEffectOptions,
  ScreenEffectState,
} from './types';

const isBrowser =
  typeof window !== 'undefined' && typeof document !== 'undefined';

function resolveOptions(
  options: ScreenEffectOptions = {}
): ResolvedScreenEffectOptions {
  return {
    preset: options.preset ?? 'snow',
    intensity: clamp(options.intensity ?? 1, 0.05, 5),
    speed: clamp(options.speed ?? 1, 0.05, 5),
    colors: options.colors,
    characters: options.characters,
    drawParticle: options.drawParticle,
    interaction: options.interaction ?? 'repel',
    interactionRadius: Math.max(20, options.interactionRadius ?? 140),
    interactionStrength: clamp(options.interactionStrength ?? 1, 0, 5),
    zIndex: options.zIndex ?? 9999,
    container: options.container ?? null,
    autoStart: options.autoStart ?? true,
    respectReducedMotion: options.respectReducedMotion ?? true,
    showControls: options.showControls ?? false,
    controlsPosition: options.controlsPosition ?? 'bottom-right',
    maxParticles: options.maxParticles,
    wind: options.wind ?? 0,
  };
}

function createNoopController(options: ResolvedScreenEffectOptions): ScreenEffectController {
  return {
    start() {},
    stop() {},
    destroy() {},
    setPreset() {},
    updateOptions() {},
    getState(): ScreenEffectState {
      return {
        running: false,
        pausedByReducedMotion: false,
        pausedByVisibility: false,
        preset: options.preset,
        interaction: options.interaction,
        intensity: options.intensity,
        particleCount: 0,
      };
    },
  };
}

/**
 * Creates a full-viewport seasonal or holiday canvas effect controller.
 * Safe to call in SSR environments (returns a no-op controller when `window` or `document` is absent).
 */
export function createScreenEffect(
  initialOptions: ScreenEffectOptions = {}
): ScreenEffectController {
  let options = resolveOptions(initialOptions);

  if (!isBrowser) {
    return createNoopController(options);
  }

  const mountTarget = options.container ?? document.body;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('data-yellow-umbrella', 'canvas');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: String(options.zIndex),
    display: 'block',
  });

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return createNoopController(options);
  }

  mountTarget.appendChild(canvas);

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let particles: Particle[] = [];
  let rafId: number | null = null;
  let lastTimestamp = 0;
  let elapsed = 0;
  let userRunning = options.autoStart;
  let destroyed = false;
  let controls: ControlsHandle | null = null;

  // Pointer force-field state
  const pointer = {
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    lastMoveTime: 0,
  };

  // Reduced motion media query
  const motionQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

  const isReducedMotionPaused = (): boolean =>
    Boolean(options.respectReducedMotion && motionQuery?.matches);

  const isVisibilityPaused = (): boolean => Boolean(document.hidden);

  const shouldAnimate = (): boolean =>
    !destroyed && userRunning && !isReducedMotionPaused() && !isVisibilityPaused();

  const computeTargetCount = (): number => {
    const preset = getPreset(options.preset);
    const areaUnits = (width * height) / 100_000;
    const isMobile = width < 768;
    const raw = Math.round(areaUnits * preset.baseDensity * options.intensity);
    const cap =
      options.maxParticles ??
      (isMobile ? preset.maxParticlesMobile : preset.maxParticlesDesktop);
    const min = isMobile ? 140 : 260;
    return clamp(raw, Math.min(min, cap), cap);
  };

  const syncParticlePool = (spawnInside: boolean): void => {
    const preset = getPreset(options.preset);
    const target = computeTargetCount();

    // Count non-transient particles (exclude bursts/splashes)
    let persistentCount = 0;
    for (const p of particles) {
      if (p.life === undefined) persistentCount++;
    }

    if (persistentCount < target) {
      const toAdd = target - persistentCount;
      for (let i = 0; i < toAdd; i++) {
        particles.push(preset.createParticle(width, height, options, spawnInside));
      }
    } else if (persistentCount > target) {
      let toRemove = persistentCount - target;
      for (let i = particles.length - 1; i >= 0 && toRemove > 0; i--) {
        if (particles[i]?.life === undefined) {
          particles.splice(i, 1);
          toRemove--;
        }
      }
    }
  };

  const resizeCanvas = (): void => {
    const nextWidth = window.innerWidth;
    const nextHeight = window.innerHeight;
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

    if (
      nextWidth === width &&
      nextHeight === height &&
      nextDpr === dpr &&
      canvas.width > 0
    ) {
      return;
    }

    width = Math.max(1, nextWidth);
    height = Math.max(1, nextHeight);
    dpr = nextDpr;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);

    // Smoothly adjust particle pool without resetting active particles
    syncParticlePool(true);
  };

  const applyPointerForce = (p: Particle, dt: number): void => {
    const decay = Math.pow(0.91, dt * 60);
    p.fx *= decay;
    p.fy *= decay;

    if (!pointer.active || options.interaction === 'none') return;

    const dx = p.x - pointer.x;
    const dy = p.y - pointer.y;
    const distSq = dx * dx + dy * dy;
    const radius = options.interactionRadius;
    if (distSq >= radius * radius || distSq < 0.01) return;

    const dist = Math.sqrt(distSq);
    const falloff = 1 - dist / radius;
    const nx = dx / dist;
    const ny = dy / dist;
    const strength = 520 * options.interactionStrength * falloff * dt;

    if (options.interaction === 'repel') {
      p.fx += nx * strength + pointer.vx * 0.18 * falloff;
      p.fy += ny * strength + pointer.vy * 0.18 * falloff;
    } else if (options.interaction === 'attract') {
      p.fx -= nx * strength * 0.85;
      p.fy -= ny * strength * 0.85;
    } else if (options.interaction === 'swirl') {
      // Tangential vortex + gentle inward pull
      p.fx += (-ny * strength * 1.15 - nx * strength * 0.25) + pointer.vx * 0.12 * falloff;
      p.fy += (nx * strength * 1.15 - ny * strength * 0.25) + pointer.vy * 0.12 * falloff;
    }
  };

  const getState = (): ScreenEffectState => ({
    running: shouldAnimate(),
    pausedByReducedMotion: isReducedMotionPaused(),
    pausedByVisibility: isVisibilityPaused(),
    preset: options.preset,
    interaction: options.interaction,
    intensity: options.intensity,
    particleCount: particles.length,
  });

  const syncControls = (): void => {
    controls?.update(getState());
  };

  const loop = (timestamp: number): void => {
    if (!shouldAnimate()) {
      rafId = null;
      return;
    }

    if (lastTimestamp === 0) lastTimestamp = timestamp;
    const rawDt = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;
    // Cap dt to prevent huge jumps after tab switches or frame stalls
    const dt = Math.min(rawDt, 0.05);
    elapsed += dt;

    // Decay pointer velocity when idle
    if (timestamp - pointer.lastMoveTime > 90) {
      pointer.vx *= 0.85;
      pointer.vy *= 0.85;
    }

    const preset = getPreset(options.preset);
    if (preset.onTick) {
      preset.onTick(particles, dt, width, height, elapsed, options);
    }

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!p) continue;
      applyPointerForce(p, dt);
      preset.updateParticle(p, dt, width, height, elapsed, options);
      if (options.drawParticle) {
        options.drawParticle(ctx, p);
      } else {
        preset.drawParticle(ctx, p, elapsed, options);
      }
    }

    rafId = window.requestAnimationFrame(loop);
  };

  const startLoop = (): void => {
    if (rafId !== null || !shouldAnimate()) return;
    lastTimestamp = 0;
    rafId = window.requestAnimationFrame(loop);
    syncControls();
  };

  const stopLoop = (clear = false): void => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (clear) {
      ctx.clearRect(0, 0, width, height);
    }
    syncControls();
  };

  // Event listeners
  const onPointerMove = (e: PointerEvent): void => {
    const now = performance.now();
    const dtMs = Math.max(8, now - pointer.lastMoveTime);
    if (pointer.active) {
      pointer.vx = clamp(((e.clientX - pointer.x) / dtMs) * 1000, -900, 900);
      pointer.vy = clamp(((e.clientY - pointer.y) / dtMs) * 1000, -900, 900);
    }
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
    pointer.lastMoveTime = now;
  };

  const onTouchMove = (e: TouchEvent): void => {
    const touch = e.touches[0];
    if (!touch) return;
    const now = performance.now();
    const dtMs = Math.max(8, now - pointer.lastMoveTime);
    if (pointer.active) {
      pointer.vx = clamp(((touch.clientX - pointer.x) / dtMs) * 1000, -900, 900);
      pointer.vy = clamp(((touch.clientY - pointer.y) / dtMs) * 1000, -900, 900);
    }
    pointer.x = touch.clientX;
    pointer.y = touch.clientY;
    pointer.active = true;
    pointer.lastMoveTime = now;
  };

  const onPointerClear = (): void => {
    pointer.active = false;
    pointer.vx = 0;
    pointer.vy = 0;
  };

  const onVisibilityChange = (): void => {
    if (document.hidden) {
      stopLoop(false);
    } else if (shouldAnimate()) {
      startLoop();
    }
  };

  const onMotionChange = (): void => {
    if (isReducedMotionPaused()) {
      stopLoop(true);
    } else if (shouldAnimate()) {
      startLoop();
    }
  };

  window.addEventListener('resize', resizeCanvas, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('pointerleave', onPointerClear);
  window.addEventListener('blur', onPointerClear);
  document.addEventListener('visibilitychange', onVisibilityChange);
  motionQuery?.addEventListener('change', onMotionChange);

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resizeCanvas());
    resizeObserver.observe(document.documentElement);
  }

  // Initial sizing & particles
  resizeCanvas();

  const mountControls = (): void => {
    if (controls || !options.showControls) return;
    controls = createControlsWidget(
      mountTarget,
      getState(),
      options.controlsPosition,
      options.zIndex,
      {
        onPresetChange: (preset) => controller.setPreset(preset),
        onIntensityChange: (intensity) => controller.updateOptions({ intensity }),
        onInteractionChange: (interaction) => controller.updateOptions({ interaction }),
        onTogglePlay: () => {
          if (userRunning) {
            controller.stop();
          } else {
            controller.start();
          }
        },
      }
    );
  };

  const controller: ScreenEffectController = {
    start(): void {
      if (destroyed) return;
      userRunning = true;
      startLoop();
    },
    stop(): void {
      if (destroyed) return;
      userRunning = false;
      stopLoop(true);
    },
    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      stopLoop(true);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('pointerleave', onPointerClear);
      window.removeEventListener('blur', onPointerClear);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery?.removeEventListener('change', onMotionChange);
      resizeObserver?.disconnect();
      controls?.destroy();
      controls = null;
      canvas.remove();
      particles = [];
    },
    setPreset(preset: PresetName): void {
      if (destroyed || options.preset === preset) return;
      options.preset = preset;
      particles = [];
      syncParticlePool(true);
      syncControls();
    },
    updateOptions(next: Partial<ScreenEffectOptions>): void {
      if (destroyed) return;
      const prevPreset = options.preset;
      const prevColors = options.colors;
      const prevChars = options.characters;
      const prevShowControls = options.showControls;
      const prevZIndex = options.zIndex;

      options = resolveOptions({ ...options, ...next });

      if (options.zIndex !== prevZIndex) {
        canvas.style.zIndex = String(options.zIndex);
      }

      if (
        options.preset !== prevPreset ||
        options.colors !== prevColors ||
        options.characters !== prevChars
      ) {
        particles = [];
      }

      syncParticlePool(true);

      if (options.showControls !== prevShowControls) {
        if (options.showControls) {
          mountControls();
        } else {
          controls?.destroy();
          controls = null;
        }
      }

      if (isReducedMotionPaused()) {
        stopLoop(true);
      } else if (shouldAnimate()) {
        startLoop();
      } else {
        syncControls();
      }
    },
    getState,
  };

  mountControls();
  if (shouldAnimate()) {
    startLoop();
  }

  return controller;
}
