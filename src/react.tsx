import { useEffect, useMemo, useRef } from 'react';
import { createScreenEffect } from './engine';
import type {
  PresetName,
  ScreenEffectController,
  ScreenEffectOptions,
  ScreenEffectState,
} from './types';

export type ScreenEffectProps = ScreenEffectOptions;

/**
 * React hook that mounts and manages a `yellow-umbrella` screen effect.
 * 100% SSR-safe: does not touch `window` or `document` during server rendering.
 */
export function useScreenEffect(
  options: ScreenEffectOptions = {}
): ScreenEffectController {
  const controllerRef = useRef<ScreenEffectController | null>(null);
  const initialOptionsRef = useRef<ScreenEffectOptions>(options);

  useEffect(() => {
    const controller = createScreenEffect(initialOptionsRef.current);
    controllerRef.current = controller;

    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.updateOptions(options);
  }, [
    options.preset,
    options.intensity,
    options.speed,
    options.colors,
    options.characters,
    options.drawParticle,
    options.interaction,
    options.interactionRadius,
    options.interactionStrength,
    options.zIndex,
    options.container,
    options.autoStart,
    options.respectReducedMotion,
    options.showControls,
    options.controlsPosition,
    options.maxParticles,
    options.wind,
  ]);

  return useMemo<ScreenEffectController>(
    () => ({
      start: () => controllerRef.current?.start(),
      stop: () => controllerRef.current?.stop(),
      destroy: () => controllerRef.current?.destroy(),
      setPreset: (preset: PresetName) => controllerRef.current?.setPreset(preset),
      updateOptions: (next: Partial<ScreenEffectOptions>) =>
        controllerRef.current?.updateOptions(next),
      getState: (): ScreenEffectState =>
        controllerRef.current?.getState() ?? {
          running: false,
          pausedByReducedMotion: false,
          pausedByVisibility: false,
          preset: options.preset ?? 'snow',
          interaction: options.interaction ?? 'repel',
          intensity: options.intensity ?? 1,
          particleCount: 0,
        },
    }),
    []
  );
}

/**
 * Declarative React component for rendering full-viewport seasonal/holiday effects.
 *
 * @example
 * ```tsx
 * import { ScreenEffect } from 'yellow-umbrella/react';
 *
 * export default function App() {
 *   return <ScreenEffect preset="sakura" interaction="swirl" showControls />;
 * }
 * ```
 */
export function ScreenEffect(props: ScreenEffectProps): null {
  useScreenEffect(props);
  return null;
}

export type {
  ControlsPosition,
  CustomDrawParticle,
  InteractionMode,
  Particle,
  PresetName,
  ScreenEffectController,
  ScreenEffectOptions,
  ScreenEffectState,
} from './types';
