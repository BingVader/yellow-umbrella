import type { PresetDefinition, PresetName } from '../types';
import { autumnPreset } from './autumn';
import { confettiPreset, newYearPreset } from './confetti';
import { customPreset } from './custom';
import { diwaliPreset, festivalLightsPreset } from './diwali';
import { firefliesPreset } from './fireflies';
import { halloweenPreset } from './halloween';
import { rainPreset } from './rain';
import { sakuraPreset } from './sakura';
import { christmasPreset, snowPreset } from './snow';
import { valentinesPreset } from './valentines';

export const PRESET_REGISTRY: Record<PresetName, PresetDefinition> = {
  snow: snowPreset,
  christmas: christmasPreset,
  confetti: confettiPreset,
  'new-year': newYearPreset,
  halloween: halloweenPreset,
  valentines: valentinesPreset,
  diwali: diwaliPreset,
  'festival-lights': festivalLightsPreset,
  sakura: sakuraPreset,
  autumn: autumnPreset,
  fireflies: firefliesPreset,
  rain: rainPreset,
  custom: customPreset,
};

/**
 * Curated list of presets shown in the interactive control pill.
 */
export const CONTROL_PRESETS: ReadonlyArray<{ id: PresetName; label: string }> = [
  { id: 'snow', label: 'Snow' },
  { id: 'christmas', label: 'Christmas' },
  { id: 'new-year', label: 'New Year' },
  { id: 'halloween', label: 'Halloween' },
  { id: 'valentines', label: "Valentine's" },
  { id: 'diwali', label: 'Diwali' },
  { id: 'sakura', label: 'Sakura' },
  { id: 'autumn', label: 'Autumn' },
  { id: 'fireflies', label: 'Fireflies' },
  { id: 'rain', label: 'Rain' },
];

export function getPreset(name: PresetName): PresetDefinition {
  return PRESET_REGISTRY[name] ?? snowPreset;
}
