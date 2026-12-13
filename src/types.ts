/**
 * Built-in holiday, seasonal, and custom effect presets.
 */
export type PresetName =
  | 'christmas'
  | 'snow'
  | 'new-year'
  | 'confetti'
  | 'halloween'
  | 'valentines'
  | 'diwali'
  | 'festival-lights'
  | 'sakura'
  | 'autumn'
  | 'fireflies'
  | 'rain'
  | 'custom';

/**
 * Pointer and touch interaction modes.
 * - `'repel'`: Pushes particles away from the pointer.
 * - `'attract'`: Pulls particles gently toward the pointer.
 * - `'swirl'`: Creates a vortex/swirl force around the pointer.
 * - `'none'`: Disables pointer force interaction.
 */
export type InteractionMode = 'repel' | 'attract' | 'swirl' | 'none';

/**
 * Corner anchor for the optional floating control pill.
 */
export type ControlsPosition =
  | 'bottom-right'
  | 'bottom-left'
  | 'top-right'
  | 'top-left';

/**
 * Individual particle state managed by the physics engine and presets.
 */
export interface Particle {
  /** Horizontal position in CSS pixels. */
  x: number;
  /** Vertical position in CSS pixels. */
  y: number;
  /** Natural horizontal velocity in CSS pixels per second. */
  vx: number;
  /** Natural vertical velocity in CSS pixels per second. */
  vy: number;
  /** Interactive force horizontal velocity in CSS pixels per second. */
  fx: number;
  /** Interactive force vertical velocity in CSS pixels per second. */
  fy: number;
  /** Base particle radius or size in CSS pixels. */
  size: number;
  /** Current rendered opacity (0 to 1). */
  opacity: number;
  /** Baseline opacity before pulsing or fading. */
  baseOpacity: number;
  /** Current rotation angle in radians. */
  rotation: number;
  /** Angular velocity in radians per second. */
  rotationSpeed: number;
  /** Secondary 3D-like tilt angle in radians (used for fluttering/tumbling). */
  tilt: number;
  /** Tilt angular velocity in radians per second. */
  tiltSpeed: number;
  /** Parallax depth factor (typically 0.25 to 1.0). */
  depth: number;
  /** Primary CSS color string. */
  color: string;
  /** Secondary CSS color string for multi-tone shapes. */
  secondaryColor?: string;
  /** Phase offset in radians for sinusoidal drift and glow pulsing. */
  phase: number;
  /** Phase frequency in radians per second. */
  phaseSpeed: number;
  /** Preset-specific variant identifier (e.g. `'maple'`, `'oak'`, `'bat'`). */
  variant: string;
  /** Optional emoji or character glyph for text-based or custom particles. */
  glyph?: string;
  /** Optional remaining lifetime in seconds (used for bursts and ripples). */
  life?: number;
  /** Optional maximum lifetime in seconds. */
  maxLife?: number;
}

/**
 * Custom draw callback for rendering user-defined particles.
 */
export type CustomDrawParticle = (
  ctx: CanvasRenderingContext2D,
  particle: Particle
) => void;

/**
 * Configuration options for `createScreenEffect` and `<ScreenEffect />`.
 */
export interface ScreenEffectOptions {
  /**
   * Visual effect preset to render.
   * @default 'snow'
   */
  preset?: PresetName;

  /**
   * Particle density multiplier (recommended range: `0.2` to `2.5`).
   * @default 1
   */
  intensity?: number;

  /**
   * Animation speed multiplier.
   * @default 1
   */
  speed?: number;

  /**
   * Custom color palette overriding the preset's default colors.
   */
  colors?: string[];

  /**
   * Custom emoji or text characters to render as particles (used with `'custom'` or to override any preset).
   */
  characters?: string[];

  /**
   * Custom canvas drawing hook for complete control over particle appearance.
   */
  drawParticle?: CustomDrawParticle;

  /**
   * How particles respond to pointer/touch movement.
   * @default 'repel'
   */
  interaction?: InteractionMode;

  /**
   * Radius in CSS pixels around the pointer where forces apply.
   * @default 140
   */
  interactionRadius?: number;

  /**
   * Force multiplier for pointer interaction.
   * @default 1
   */
  interactionStrength?: number;

  /**
   * CSS `z-index` applied to the full-viewport canvas.
   * @default 9999
   */
  zIndex?: number;

  /**
   * Optional DOM element to append the canvas into. Defaults to `document.body`.
   * When provided, the canvas still uses fixed viewport positioning unless styled otherwise.
   */
  container?: HTMLElement | null;

  /**
   * Whether the animation loop starts immediately on creation.
   * @default true
   */
  autoStart?: boolean;

  /**
   * Pause/disable animation when the user's OS/browser prefers reduced motion.
   * @default true
   */
  respectReducedMotion?: boolean;

  /**
   * Render an optional floating, draggable glassmorphic control pill.
   * @default false
   */
  showControls?: boolean;

  /**
   * Initial screen corner for the floating control pill.
   * @default 'bottom-right'
   */
  controlsPosition?: ControlsPosition;

  /**
   * Optional hard cap on the number of active particles.
   */
  maxParticles?: number;

  /**
   * Global horizontal wind bias in CSS pixels per second.
   * @default 0
   */
  wind?: number;
}

/**
 * Fully resolved options with defaults applied.
 */
export interface ResolvedScreenEffectOptions {
  preset: PresetName;
  intensity: number;
  speed: number;
  colors?: string[];
  characters?: string[];
  drawParticle?: CustomDrawParticle;
  interaction: InteractionMode;
  interactionRadius: number;
  interactionStrength: number;
  zIndex: number;
  container: HTMLElement | null;
  autoStart: boolean;
  respectReducedMotion: boolean;
  showControls: boolean;
  controlsPosition: ControlsPosition;
  maxParticles?: number;
  wind: number;
}

/**
 * Snapshot of the controller's current runtime state.
 */
export interface ScreenEffectState {
  running: boolean;
  pausedByReducedMotion: boolean;
  pausedByVisibility: boolean;
  preset: PresetName;
  interaction: InteractionMode;
  intensity: number;
  particleCount: number;
}

/**
 * Controller returned by `createScreenEffect(options)`.
 */
export interface ScreenEffectController {
  /** Starts or resumes the animation loop. */
  start: () => void;
  /** Pauses the animation loop and clears the current frame. */
  stop: () => void;
  /** Stops animation, removes event listeners, and cleans up DOM nodes. */
  destroy: () => void;
  /** Switches the active preset on the fly. */
  setPreset: (preset: PresetName) => void;
  /** Updates one or more configuration options dynamically. */
  updateOptions: (options: Partial<ScreenEffectOptions>) => void;
  /** Returns the current runtime state of the effect. */
  getState: () => ScreenEffectState;
}

/**
 * Internal definition for a modular effect preset.
 */
export interface PresetDefinition {
  id: PresetName;
  label: string;
  /** Target particles per 100,000 CSS px² at intensity = 1. */
  baseDensity: number;
  /** Performance cap on mobile viewports (< 768px wide). */
  maxParticlesMobile: number;
  /** Performance cap on desktop/ultrawide viewports. */
  maxParticlesDesktop: number;
  defaultColors: string[];
  createParticle: (
    width: number,
    height: number,
    options: ResolvedScreenEffectOptions,
    spawnInside?: boolean
  ) => Particle;
  updateParticle: (
    particle: Particle,
    dt: number,
    width: number,
    height: number,
    time: number,
    options: ResolvedScreenEffectOptions
  ) => void;
  drawParticle: (
    ctx: CanvasRenderingContext2D,
    particle: Particle,
    time: number,
    options: ResolvedScreenEffectOptions
  ) => void;
  onTick?: (
    particles: Particle[],
    dt: number,
    width: number,
    height: number,
    time: number,
    options: ResolvedScreenEffectOptions
  ) => void;
}
