/**
 * AISettingsModal Component
 * 
 * Modal for configuring model settings (temperature, max tokens, etc.)
 */

import { useState, useEffect } from 'react';
import { X, Settings, RotateCcw, Save } from 'lucide-react';
import type { ModelSettings } from '../types';
import { DEFAULT_SETTINGS, SETTING_LIMITS } from '../services/modelSettings';

interface AISettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ModelSettings;
  onSave: (settings: ModelSettings) => void;
}

export function AISettingsModal({
  isOpen,
  onClose,
  settings,
  onSave,
}: AISettingsModalProps) {
  const [localSettings, setLocalSettings] = useState<ModelSettings>(settings);

  // Update local state when prop changes
  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  if (!isOpen) return null;

  const handleReset = () => {
    setLocalSettings(DEFAULT_SETTINGS);
  };

  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };

  const handleChange = (field: keyof ModelSettings, value: number) => {
    setLocalSettings((prev: ModelSettings) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        aria-describedby="settings-modal-description"
        className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 max-w-md w-full mx-4 overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center gap-3 p-5 border-b border-gray-200 dark:border-gray-800">
          <div className="p-2.5 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl">
            <Settings className="h-6 w-6 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="flex-1">
            <h3 id="settings-modal-title" className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Model Settings
            </h3>
            <p id="settings-modal-description" className="text-sm text-gray-600 dark:text-gray-400">
              Configure AI response behavior
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close settings"
            className="p-1.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-6">
          {/* Temperature */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="temperature-slider" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Temperature
              </label>
              <span className="text-sm text-gray-500 font-mono">
                {localSettings.temperature.toFixed(2)}
              </span>
            </div>
            <input
              id="temperature-slider"
              type="range"
              min={SETTING_LIMITS.temperature.min}
              max={SETTING_LIMITS.temperature.max}
              step={SETTING_LIMITS.temperature.step}
              value={localSettings.temperature}
              onChange={(e) => handleChange('temperature', parseFloat(e.target.value))}
              aria-label="Temperature"
              aria-valuemin={SETTING_LIMITS.temperature.min}
              aria-valuemax={SETTING_LIMITS.temperature.max}
              aria-valuenow={localSettings.temperature}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Lower = more focused. Higher = more creative.
            </p>
          </div>

          {/* Max Tokens */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="max-tokens-slider" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Max Tokens
              </label>
              <span className="text-sm text-gray-500 font-mono">
                {localSettings.maxTokens}
              </span>
            </div>
            <input
              id="max-tokens-slider"
              type="range"
              min={SETTING_LIMITS.maxTokens.min}
              max={SETTING_LIMITS.maxTokens.max}
              step={SETTING_LIMITS.maxTokens.step}
              value={localSettings.maxTokens}
              onChange={(e) => handleChange('maxTokens', parseInt(e.target.value))}
              aria-label="Max Tokens"
              aria-valuemin={SETTING_LIMITS.maxTokens.min}
              aria-valuemax={SETTING_LIMITS.maxTokens.max}
              aria-valuenow={localSettings.maxTokens}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Maximum length of AI responses.
            </p>
          </div>

          {/* Top P */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="top-p-slider" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Top P (Nucleus Sampling)
              </label>
              <span className="text-sm text-gray-500 font-mono">
                {localSettings.topP.toFixed(2)}
              </span>
            </div>
            <input
              id="top-p-slider"
              type="range"
              min={SETTING_LIMITS.topP.min}
              max={SETTING_LIMITS.topP.max}
              step={SETTING_LIMITS.topP.step}
              value={localSettings.topP}
              onChange={(e) => handleChange('topP', parseFloat(e.target.value))}
              aria-label="Top P"
              aria-valuemin={SETTING_LIMITS.topP.min}
              aria-valuemax={SETTING_LIMITS.topP.max}
              aria-valuenow={localSettings.topP}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Controls diversity. Use with temperature.
            </p>
          </div>

          {/* Frequency Penalty */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="frequency-penalty-slider" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Frequency Penalty
              </label>
              <span className="text-sm text-gray-500 font-mono">
                {localSettings.frequencyPenalty.toFixed(2)}
              </span>
            </div>
            <input
              id="frequency-penalty-slider"
              type="range"
              min={SETTING_LIMITS.frequencyPenalty.min}
              max={SETTING_LIMITS.frequencyPenalty.max}
              step={SETTING_LIMITS.frequencyPenalty.step}
              value={localSettings.frequencyPenalty}
              onChange={(e) => handleChange('frequencyPenalty', parseFloat(e.target.value))}
              aria-label="Frequency Penalty"
              aria-valuemin={SETTING_LIMITS.frequencyPenalty.min}
              aria-valuemax={SETTING_LIMITS.frequencyPenalty.max}
              aria-valuenow={localSettings.frequencyPenalty}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Penalizes repeated tokens.
            </p>
          </div>

          {/* Presence Penalty */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="presence-penalty-slider" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Presence Penalty
              </label>
              <span className="text-sm text-gray-500 font-mono">
                {localSettings.presencePenalty.toFixed(2)}
              </span>
            </div>
            <input
              id="presence-penalty-slider"
              type="range"
              min={SETTING_LIMITS.presencePenalty.min}
              max={SETTING_LIMITS.presencePenalty.max}
              step={SETTING_LIMITS.presencePenalty.step}
              value={localSettings.presencePenalty}
              onChange={(e) => handleChange('presencePenalty', parseFloat(e.target.value))}
              aria-label="Presence Penalty"
              aria-valuemin={SETTING_LIMITS.presencePenalty.min}
              aria-valuemax={SETTING_LIMITS.presencePenalty.max}
              aria-valuenow={localSettings.presencePenalty}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Encourages new topics.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-5 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-all"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2.5 text-white bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl shadow-md hover:shadow-lg font-medium transition-all"
            >
              <Save className="h-4 w-4" />
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AISettingsModal;
