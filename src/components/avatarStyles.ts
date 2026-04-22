/**
 * AI Avatar Styling by Response Mode
 * 
 * Provides consistent avatar styling across all AI chat components
 * based on the current response mode.
 */

import type { ResponseMode, AvatarStyle } from '../types';

/**
 * Avatar styling configuration for each response mode
 */
export const avatarStyles: Record<ResponseMode, AvatarStyle> = {
  concise: {
    background: 'bg-white dark:bg-gray-800',
    border: 'border border-gray-200 dark:border-gray-700',
    shadow: 'shadow-md',
    emoji: '💬',
    typingDots: 'bg-blue-500',
  },
  detailed: {
    background: 'bg-white dark:bg-gray-800',
    border: 'border border-gray-200 dark:border-gray-700',
    shadow: 'shadow-md',
    emoji: '📝',
    typingDots: 'bg-purple-500',
  },
  technical: {
    background: 'bg-white dark:bg-gray-800',
    border: 'border border-gray-200 dark:border-gray-700',
    shadow: 'shadow-md',
    emoji: '🔧',
    typingDots: 'bg-emerald-500',
  },
  executive: {
    background: 'bg-white dark:bg-gray-800',
    border: 'border border-gray-200 dark:border-gray-700',
    shadow: 'shadow-md',
    emoji: '📊',
    typingDots: 'bg-amber-500',
  },
};

/**
 * Get avatar style for a response mode (with fallback)
 */
export function getAvatarStyle(mode: ResponseMode = 'concise'): AvatarStyle {
  return avatarStyles[mode] || avatarStyles.concise;
}
