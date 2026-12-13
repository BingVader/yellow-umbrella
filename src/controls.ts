import { CONTROL_PRESETS } from './presets';
import type {
  ControlsPosition,
  InteractionMode,
  PresetName,
  ScreenEffectState,
} from './types';

export interface ControlsCallbacks {
  onPresetChange: (preset: PresetName) => void;
  onIntensityChange: (intensity: number) => void;
  onInteractionChange: (mode: InteractionMode) => void;
  onTogglePlay: () => void;
}

export interface ControlsHandle {
  update: (state: ScreenEffectState) => void;
  destroy: () => void;
}

const INTERACTION_MODES: InteractionMode[] = ['repel', 'attract', 'swirl', 'none'];

const INTERACTION_LABELS: Record<InteractionMode, string> = {
  repel: 'Repel',
  attract: 'Attract',
  swirl: 'Swirl',
  none: 'Off',
};

function getInitialCoords(position: ControlsPosition): { top?: string; bottom?: string; left?: string; right?: string } {
  switch (position) {
    case 'top-left':
      return { top: '16px', left: '16px' };
    case 'top-right':
      return { top: '16px', right: '16px' };
    case 'bottom-left':
      return { bottom: '16px', left: '16px' };
    case 'bottom-right':
    default:
      return { bottom: '16px', right: '16px' };
  }
}

export function createControlsWidget(
  parent: HTMLElement,
  initialState: ScreenEffectState,
  position: ControlsPosition,
  zIndex: number,
  callbacks: ControlsCallbacks
): ControlsHandle {
  const root = document.createElement('div');
  root.setAttribute('data-yellow-umbrella-controls', 'true');
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'Seasonal screen effect controls');

  const coords = getInitialCoords(position);
  Object.assign(root.style, {
    position: 'fixed',
    zIndex: String(zIndex + 1),
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 10px',
    borderRadius: '9999px',
    background: 'rgba(15, 23, 42, 0.72)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.16)',
    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.28)',
    color: '#f8fafc',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: '12px',
    lineHeight: '1',
    userSelect: 'none',
    touchAction: 'none',
    pointerEvents: 'auto',
    ...coords,
  });

  // Drag handle
  const handle = document.createElement('span');
  handle.title = 'Drag controls';
  handle.textContent = '⋮⋮';
  Object.assign(handle.style, {
    cursor: 'grab',
    opacity: '0.65',
    fontSize: '13px',
    letterSpacing: '-1px',
    padding: '2px 4px',
  });

  // Preset selector
  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Effect preset');
  Object.assign(select.style, {
    background: 'rgba(255, 255, 255, 0.1)',
    color: '#f8fafc',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '9999px',
    padding: '4px 8px',
    fontSize: '12px',
    outline: 'none',
    cursor: 'pointer',
  });

  for (const item of CONTROL_PRESETS) {
    const opt = document.createElement('option');
    opt.value = item.id;
    opt.textContent = item.label;
    opt.style.background = '#0f172a';
    opt.style.color = '#f8fafc';
    select.appendChild(opt);
  }
  if (!CONTROL_PRESETS.some((p) => p.id === initialState.preset)) {
    const customOpt = document.createElement('option');
    customOpt.value = initialState.preset;
    customOpt.textContent = initialState.preset;
    customOpt.style.background = '#0f172a';
    customOpt.style.color = '#f8fafc';
    select.appendChild(customOpt);
  }
  select.value = initialState.preset;

  // Intensity slider
  const sliderWrap = document.createElement('label');
  sliderWrap.title = 'Particle density';
  Object.assign(sliderWrap.style, {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    cursor: 'pointer',
  });
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '0.2';
  slider.max = '2.5';
  slider.step = '0.1';
  slider.value = String(initialState.intensity);
  slider.setAttribute('aria-label', 'Effect intensity');
  Object.assign(slider.style, {
    width: '56px',
    accentColor: '#38bdf8',
    cursor: 'pointer',
  });
  sliderWrap.appendChild(slider);

  // Interaction toggle button
  const interactBtn = document.createElement('button');
  interactBtn.type = 'button';
  interactBtn.title = 'Cycle pointer interaction mode';
  Object.assign(interactBtn.style, {
    background: 'rgba(255, 255, 255, 0.1)',
    color: '#f8fafc',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '9999px',
    padding: '4px 8px',
    fontSize: '11px',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  });

  // Pause / Play button
  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.title = 'Pause or resume effect';
  Object.assign(toggleBtn.style, {
    background: 'rgba(56, 189, 248, 0.22)',
    color: '#e0f2fe',
    border: '1px solid rgba(56, 189, 248, 0.4)',
    borderRadius: '9999px',
    padding: '4px 9px',
    fontSize: '11px',
    fontWeight: '600',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  });

  root.append(handle, select, sliderWrap, interactBtn, toggleBtn);
  parent.appendChild(root);

  let currentInteraction = initialState.interaction;

  const syncUI = (state: ScreenEffectState): void => {
    if (select.value !== state.preset) {
      select.value = state.preset;
    }
    slider.value = String(state.intensity);
    currentInteraction = state.interaction;
    interactBtn.textContent = `Mouse: ${INTERACTION_LABELS[state.interaction]}`;
    toggleBtn.textContent = state.running ? 'Pause' : 'Play';
  };

  syncUI(initialState);

  const onSelectChange = (): void => {
    callbacks.onPresetChange(select.value as PresetName);
  };
  const onSliderInput = (): void => {
    callbacks.onIntensityChange(parseFloat(slider.value));
  };
  const onInteractClick = (): void => {
    const idx = INTERACTION_MODES.indexOf(currentInteraction);
    const next = INTERACTION_MODES[(idx + 1) % INTERACTION_MODES.length] ?? 'repel';
    callbacks.onInteractionChange(next);
  };
  const onToggleClick = (): void => {
    callbacks.onTogglePlay();
  };

  select.addEventListener('change', onSelectChange);
  slider.addEventListener('input', onSliderInput);
  interactBtn.addEventListener('click', onInteractClick);
  toggleBtn.addEventListener('click', onToggleClick);

  // Dragging logic
  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;

  const onPointerDown = (e: PointerEvent): void => {
    if (e.target !== handle && e.target !== root) return;
    dragging = true;
    handle.style.cursor = 'grabbing';
    const rect = root.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    root.style.right = 'auto';
    root.style.bottom = 'auto';
    root.style.left = `${rect.left}px`;
    root.style.top = `${rect.top}px`;
    e.preventDefault();
  };

  const onPointerMove = (e: PointerEvent): void => {
    if (!dragging) return;
    const maxX = Math.max(8, window.innerWidth - root.offsetWidth - 8);
    const maxY = Math.max(8, window.innerHeight - root.offsetHeight - 8);
    const nextLeft = Math.min(maxX, Math.max(8, e.clientX - offsetX));
    const nextTop = Math.min(maxY, Math.max(8, e.clientY - offsetY));
    root.style.left = `${nextLeft}px`;
    root.style.top = `${nextTop}px`;
  };

  const onPointerUp = (): void => {
    if (!dragging) return;
    dragging = false;
    handle.style.cursor = 'grab';
  };

  root.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  return {
    update: syncUI,
    destroy(): void {
      select.removeEventListener('change', onSelectChange);
      slider.removeEventListener('input', onSliderInput);
      interactBtn.removeEventListener('click', onInteractClick);
      toggleBtn.removeEventListener('click', onToggleClick);
      root.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      root.remove();
    },
  };
}
