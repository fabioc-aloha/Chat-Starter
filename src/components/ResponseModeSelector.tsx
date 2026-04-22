/**
 * ResponseModeSelector Component
 * 
 * Dropdown or toggle for selecting AI response style.
 */

import { useState, useRef, useEffect } from 'react';
import type { ResponseMode } from '../types';
import { responseModes } from '../services/responseModes';

interface ResponseModeSelectorProps {
  mode: ResponseMode;
  onChange: (mode: ResponseMode) => void;
  compact?: boolean;
}

export function ResponseModeSelector({ mode, onChange, compact = false }: ResponseModeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentMode = responseModes.find(m => m.id === mode) || responseModes[0];

  if (compact) {
    return (
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1.5 px-2 py-1 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors"
          title={`Response mode: ${currentMode.name}`}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label={`Response mode: ${currentMode.name}. Click to change.`}
        >
          <span>{currentMode.icon}</span>
          <span className="hidden sm:inline text-xs">{currentMode.name}</span>
        </button>

        {isOpen && (
          <div
            role="listbox"
            aria-label="Response modes"
            className="absolute top-full right-0 mt-1 py-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 min-w-[180px]"
          >
            {responseModes.map((m) => (
              <button
                key={m.id}
                role="option"
                aria-selected={m.id === mode}
                onClick={() => {
                  onChange(m.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
                  m.id === mode ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                <span>{m.icon}</span>
                <div className="text-left">
                  <div className="font-medium">{m.name}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{m.shortDescription}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Full width version
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Response Style</label>
      <div className="grid grid-cols-2 gap-2">
        {responseModes.map((m) => (
          <button
            key={m.id}
            onClick={() => onChange(m.id)}
            className={`flex items-center gap-2 p-3 rounded-lg border transition-all ${
              m.id === mode
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300'
            }`}
          >
            <span className="text-lg">{m.icon}</span>
            <div className="text-left">
              <div className="text-sm font-medium">{m.name}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">{m.shortDescription}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default ResponseModeSelector;
