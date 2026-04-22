/**
 * Response Modes Service
 * 
 * Adjusts AI response style based on user preference.
 * Each mode tailors the system prompt for different use cases.
 */

import type { ResponseMode, ResponseModeConfig } from '../types';

// ============================================================================
// Mode Configurations
// ============================================================================

export const responseModes: ResponseModeConfig[] = [
  {
    id: 'concise',
    name: 'Concise',
    icon: '💬',
    description: 'Brief, bullet-point answers for quick checks',
    shortDescription: 'Brief answers',
  },
  {
    id: 'detailed',
    name: 'Detailed',
    icon: '📝',
    description: 'Comprehensive explanations with full context',
    shortDescription: 'Full explanations',
  },
  {
    id: 'technical',
    name: 'Technical',
    icon: '🔧',
    description: 'Include queries, API calls, and code snippets',
    shortDescription: 'With code & queries',
  },
  {
    id: 'executive',
    name: 'Executive',
    icon: '📊',
    description: 'High-level summaries focused on business impact',
    shortDescription: 'Business summaries',
  },
];

// ============================================================================
// Mode-Specific Prompts
// ============================================================================

const modePrompts: Record<ResponseMode, string> = {
  concise: `## Response Style: Concise
- Keep responses under 150 words
- Use bullet points for lists
- Lead with the most important information
- Skip explanations unless asked
- Format: Key metric → Brief context → Action needed (if any)`,

  detailed: `## Response Style: Detailed
- Provide comprehensive explanations with full context
- Use markdown headers to organize longer responses
- Include relevant background information
- Explain the "why" behind recommendations
- Use tables for structured data comparisons
- Add helpful tips and related information when relevant`,

  technical: `## Response Style: Technical
- Include the actual queries, API calls, or commands used
- Show code snippets with proper language tags
- Provide technical identifiers and endpoints when relevant
- Format all code in proper markdown code blocks
- Add comments explaining complex operations
- Include raw data structures when helpful`,

  executive: `## Response Style: Executive Summary
- Focus on business impact and financial implications
- Lead with key metrics and trends (use percentages)
- Highlight risks and opportunities
- Avoid technical jargon - explain in business terms
- Include clear recommendations with priority levels
- Compare to benchmarks or previous periods
- Format for quick scanning by busy stakeholders`,
};

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get the prompt addon for a specific response mode
 */
export function getModePrompt(mode: ResponseMode): string {
  return modePrompts[mode];
}

/**
 * Get the configuration for a specific mode
 */
export function getModeConfig(mode: ResponseMode): ResponseModeConfig {
  return responseModes.find(m => m.id === mode) || responseModes[1]; // Default to detailed
}

/**
 * Get the default response mode
 */
export function getDefaultMode(): ResponseMode {
  return 'detailed';
}

/**
 * Storage key for persisting mode preference
 */
const STORAGE_KEY_PREFIX = 'chat-response-mode';

/**
 * Get storage key with optional prefix
 */
function getStorageKey(prefix?: string): string {
  return prefix ? `${prefix}-${STORAGE_KEY_PREFIX}` : STORAGE_KEY_PREFIX;
}

/**
 * Save the user's preferred response mode
 */
export function saveResponseMode(mode: ResponseMode, storagePrefix?: string): void {
  try {
    localStorage.setItem(getStorageKey(storagePrefix), mode);
  } catch {
    // localStorage might be unavailable
  }
}

/**
 * Load the user's preferred response mode
 */
export function loadResponseMode(storagePrefix?: string): ResponseMode {
  try {
    const saved = localStorage.getItem(getStorageKey(storagePrefix));
    if (saved && responseModes.some(m => m.id === saved)) {
      return saved as ResponseMode;
    }
  } catch {
    // localStorage might be unavailable
  }
  return getDefaultMode();
}

// Re-export types
export type { ResponseMode, ResponseModeConfig };
