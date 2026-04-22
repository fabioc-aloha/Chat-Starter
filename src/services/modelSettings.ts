/**
 * Model Settings Service
 * 
 * Manages user-configurable AI model parameters with localStorage persistence.
 */

import type { ModelSettings, SettingLimit } from '../types';

// ============================================================================
// Constants
// ============================================================================

const STORAGE_KEY_PREFIX = 'chat-model-settings';

export const DEFAULT_SETTINGS: ModelSettings = {
  temperature: 0.3,
  maxTokens: 4000,
  topP: 0.95,
  presencePenalty: 0,
  frequencyPenalty: 0,
};

export const SETTING_LIMITS: Record<keyof ModelSettings, SettingLimit> = {
  temperature: { min: 0, max: 1, step: 0.1 },
  maxTokens: { min: 500, max: 8000, step: 500 },
  topP: { min: 0, max: 1, step: 0.05 },
  presencePenalty: { min: -2, max: 2, step: 0.1 },
  frequencyPenalty: { min: -2, max: 2, step: 0.1 },
};

export const SETTING_INFO: Record<keyof ModelSettings, { label: string; description: string }> = {
  temperature: {
    label: 'Temperature',
    description: 'Controls randomness. Lower values are more focused and deterministic, higher values are more creative.',
  },
  maxTokens: {
    label: 'Max Tokens',
    description: 'Maximum length of the response. Higher values allow longer responses but may increase latency.',
  },
  topP: {
    label: 'Top P',
    description: 'Nucleus sampling threshold. Lower values consider fewer tokens for each step.',
  },
  presencePenalty: {
    label: 'Presence Penalty',
    description: 'Encourages the model to talk about new topics. Positive values increase diversity.',
  },
  frequencyPenalty: {
    label: 'Frequency Penalty',
    description: 'Reduces repetition of the same phrases. Positive values decrease repetition.',
  },
};

// ============================================================================
// Storage Functions
// ============================================================================

/**
 * Get storage key with optional prefix
 */
function getStorageKey(prefix?: string): string {
  return prefix ? `${prefix}-${STORAGE_KEY_PREFIX}` : STORAGE_KEY_PREFIX;
}

/**
 * Load model settings from localStorage
 */
export function loadModelSettings(storagePrefix?: string): ModelSettings {
  try {
    const stored = localStorage.getItem(getStorageKey(storagePrefix));
    if (stored) {
      const parsed = JSON.parse(stored);
      // Merge with defaults to handle any new settings
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch (error) {
    console.warn('Failed to load model settings:', error);
  }
  return DEFAULT_SETTINGS;
}

/**
 * Save model settings to localStorage
 */
export function saveModelSettings(settings: ModelSettings, storagePrefix?: string): void {
  try {
    localStorage.setItem(getStorageKey(storagePrefix), JSON.stringify(settings));
  } catch (error) {
    console.warn('Failed to save model settings:', error);
  }
}

/**
 * Reset settings to defaults
 */
export function resetModelSettings(storagePrefix?: string): ModelSettings {
  try {
    localStorage.removeItem(getStorageKey(storagePrefix));
  } catch {
    // Ignore errors
  }
  return DEFAULT_SETTINGS;
}

/**
 * Validate and clamp a setting value within its limits
 */
export function clampSetting<K extends keyof ModelSettings>(
  key: K,
  value: number
): number {
  const { min, max } = SETTING_LIMITS[key];
  return Math.max(min, Math.min(max, value));
}

/**
 * Validate all settings
 */
export function validateSettings(settings: Partial<ModelSettings>): ModelSettings {
  return {
    temperature: clampSetting('temperature', settings.temperature ?? DEFAULT_SETTINGS.temperature),
    maxTokens: clampSetting('maxTokens', settings.maxTokens ?? DEFAULT_SETTINGS.maxTokens),
    topP: clampSetting('topP', settings.topP ?? DEFAULT_SETTINGS.topP),
    presencePenalty: clampSetting('presencePenalty', settings.presencePenalty ?? DEFAULT_SETTINGS.presencePenalty),
    frequencyPenalty: clampSetting('frequencyPenalty', settings.frequencyPenalty ?? DEFAULT_SETTINGS.frequencyPenalty),
  };
}
