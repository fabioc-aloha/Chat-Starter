/**
 * OpenAI API Client
 * 
 * Handles communication with Azure OpenAI API for chat completions.
 */

import type { IPublicClientApplication } from '@azure/msal-browser';
import type {
  ChatCompletionMessage,
  ChatCompletionResponse,
  AITool,
  ModelSettings,
} from '../types';

// ============================================================================
// Configuration
// ============================================================================

/**
 * Default API version for Azure OpenAI
 */
const DEFAULT_API_VERSION = '2024-08-01-preview';

/**
 * Scopes required for Azure OpenAI authentication
 */
export const COGNITIVE_SERVICES_SCOPE = 'https://cognitiveservices.azure.com/.default';

// ============================================================================
// Token Acquisition
// ============================================================================

/**
 * Acquire a token for Azure Cognitive Services
 */
export async function getCognitiveServicesToken(
  instance: IPublicClientApplication
): Promise<string> {
  const accounts = instance.getAllAccounts();
  if (accounts.length === 0) {
    throw new Error('No authenticated account found. Please sign in.');
  }

  try {
    const response = await instance.acquireTokenSilent({
      scopes: [COGNITIVE_SERVICES_SCOPE],
      account: accounts[0],
    });
    return response.accessToken;
  } catch (error) {
    // If silent acquisition fails, try interactive
    console.warn('Silent token acquisition failed, attempting interactive:', error);
    const response = await instance.acquireTokenPopup({
      scopes: [COGNITIVE_SERVICES_SCOPE],
      account: accounts[0],
    });
    return response.accessToken;
  }
}

// ============================================================================
// Chat Completion API
// ============================================================================

export interface ChatWithToolsOptions {
  endpoint: string;
  deployment: string;
  apiVersion?: string;
  modelSettings?: Partial<ModelSettings>;
  onStatusUpdate?: (status: string) => void;
}

/**
 * Send a chat completion request with tool support
 */
export async function chatWithTools(
  instance: IPublicClientApplication,
  messages: ChatCompletionMessage[],
  tools: AITool[],
  options: ChatWithToolsOptions
): Promise<ChatCompletionResponse> {
  const {
    endpoint,
    deployment,
    apiVersion = DEFAULT_API_VERSION,
    modelSettings,
    onStatusUpdate,
  } = options;

  if (!endpoint) {
    throw new Error('Azure OpenAI endpoint not configured');
  }

  const token = await getCognitiveServicesToken(instance);
  const apiUrl = `${endpoint}/openai/deployments/${deployment}/chat/completions?api-version=${apiVersion}`;

  const requestBody = {
    messages,
    tools: tools.length > 0 ? tools : undefined,
    tool_choice: tools.length > 0 ? 'auto' : undefined,
    max_tokens: modelSettings?.maxTokens ?? 4000,
    temperature: modelSettings?.temperature ?? 0.3,
    top_p: modelSettings?.topP ?? 0.95,
    presence_penalty: modelSettings?.presencePenalty ?? 0,
    frequency_penalty: modelSettings?.frequencyPenalty ?? 0,
  };

  // Retry logic for rate limiting (429)
  const maxRetries = 5;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120_000); // 2-minute timeout

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        const choice = data.choices?.[0];

        return {
          message: choice?.message || { role: 'assistant', content: 'No response generated.' },
          finish_reason: choice?.finish_reason || 'stop',
        };
      }

      // Handle rate limiting (429)
      if (response.status === 429) {
        const errorText = await response.text();

        if (attempt < maxRetries) {
          // Exponential backoff: 2^attempt seconds (2s, 4s, 8s, 16s, 32s)
          const waitTime = Math.pow(2, attempt);

          onStatusUpdate?.(`Rate limited. Waiting ${waitTime}s before retry ${attempt}/${maxRetries - 1}...`);
          await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
          continue;
        }

        console.error('Azure OpenAI error:', errorText);
        lastError = new Error(`Rate limit exceeded after ${maxRetries} retries. Please wait a moment and try again.`);
        break;
      }

      // For non-429 errors, don't retry
      const errorText = await response.text();
      console.error('Azure OpenAI error:', errorText);
      throw new Error(`Azure OpenAI API error: ${response.status} - ${response.statusText}`);
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof DOMException && error.name === 'AbortError') {
        lastError = new Error('Request timed out after 120 seconds');
        break;
      }
      throw error;
    }
  }

  throw lastError || new Error('Azure OpenAI request failed after retries');
}

// ============================================================================
// Simple Chat (without tools)
// ============================================================================

/**
 * Simple chat completion without tools
 */
export async function simpleChat(
  instance: IPublicClientApplication,
  messages: ChatCompletionMessage[],
  options: ChatWithToolsOptions
): Promise<string> {
  const response = await chatWithTools(instance, messages, [], options);
  return response.message.content || 'No response generated.';
}

// ============================================================================
// Discovery
// ============================================================================

/**
 * Check if OpenAI endpoint is configured
 */
export function isOpenAIConfigured(endpoint?: string, deployment?: string): boolean {
  return !!(endpoint && deployment);
}
