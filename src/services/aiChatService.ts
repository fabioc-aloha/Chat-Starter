/**
 * AI Chat Service
 * 
 * Orchestrates the AI chat experience with function calling capabilities.
 * This service handles the conversation loop, tool execution, and response generation.
 */

import type { IPublicClientApplication } from '@azure/msal-browser';
import type {
  AIChatMessage,
  ChatCompletionMessage,
  ToolCallInfo,
  ResponseMode,
  UserContext,
  ModelSettings,
  ToolCall,
} from '../types';
import { chatWithTools, type ChatWithToolsOptions } from './openaiApi';
import { getToolsSchema } from './aiTools';
import { executeTools } from './aiToolExecutor';
import { getModePrompt } from './responseModes';

// ============================================================================
// Types
// ============================================================================

export interface AIChatOptions {
  endpoint?: string;
  deployment?: string;
  maxToolRounds?: number;
  onStatusUpdate?: (status: string) => void;
  responseMode?: ResponseMode;
  userContext?: UserContext;
  modelSettings?: ModelSettings;
}

// ============================================================================
// Default System Prompt
// ============================================================================

/**
 * Base system prompt. Customize this for your application.
 */
const DEFAULT_SYSTEM_PROMPT = `You are a helpful AI assistant.

## Your Capabilities
You have access to tools that help you answer questions and perform actions.

## Guidelines
1. Use your tools to answer questions - don't guess or make up data
2. Provide clear, helpful responses
3. If a tool fails, explain what happened and suggest alternatives
4. Use markdown formatting for better readability

## Response Format
- Use markdown formatting (tables, lists, code blocks)
- Be concise but thorough
- Prioritize actionable information`;

// ============================================================================
// System Prompt Builder
// ============================================================================

/**
 * Build user context section for system prompt
 */
function buildUserContextPrompt(userContext?: UserContext): string {
  if (!userContext) return '';

  const parts: string[] = [];

  if (userContext.name) {
    parts.push(`The user's name is **${userContext.name}**. Address them by their first name in a friendly, professional manner.`);
  }
  if (userContext.email) {
    parts.push(`Their email is ${userContext.email}.`);
  }
  if (userContext.tenantName || userContext.tenantId) {
    parts.push(`They are working with ${userContext.tenantName || 'the'} tenant${userContext.tenantId ? ` (${userContext.tenantId.slice(0, 8)}...)` : ''}.`);
  }

  // Add personalized context
  if (userContext.contextPrompt) {
    parts.push(userContext.contextPrompt);
  }

  if (parts.length === 0) return '';

  return `\n\n## Current User\n${parts.join(' ')}`;
}

/**
 * Build the full system prompt with response mode and user context
 */
export function buildSystemPrompt(
  basePrompt?: string,
  mode?: ResponseMode,
  userContext?: UserContext
): string {
  let prompt = basePrompt || DEFAULT_SYSTEM_PROMPT;

  // Add user context
  prompt += buildUserContextPrompt(userContext);

  // Add response mode instructions
  if (mode) {
    prompt += `\n\n${getModePrompt(mode)}`;
  }

  return prompt;
}

// ============================================================================
// Main Chat Function
// ============================================================================

/**
 * Send a message to the AI assistant and get a response
 * Handles tool calling loop automatically
 */
export async function sendChatMessage(
  instance: IPublicClientApplication,
  userMessage: string,
  conversationHistory: AIChatMessage[],
  options?: AIChatOptions
): Promise<AIChatMessage> {
  const {
    endpoint,
    deployment = 'gpt-4o-mini',
    maxToolRounds = 5,
    onStatusUpdate,
    responseMode,
    userContext,
    modelSettings,
  } = options || {};

  if (!endpoint) {
    throw new Error('Azure OpenAI endpoint not configured. Please set the endpoint in settings.');
  }

  // Build messages array for API
  const messages: ChatCompletionMessage[] = [
    { role: 'system', content: buildSystemPrompt(undefined, responseMode, userContext) },
    ...conversationHistory.map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    })),
    { role: 'user', content: userMessage },
  ];

  // Get tools schema
  const tools = getToolsSchema();

  // Track tool calls for this response
  const allToolCalls: ToolCallInfo[] = [];

  // API options
  const apiOptions: ChatWithToolsOptions = {
    endpoint,
    deployment,
    modelSettings,
    onStatusUpdate,
  };

  // Tool calling loop
  let round = 0;
  let response = await chatWithTools(instance, messages, tools, apiOptions);

  while (round < maxToolRounds) {
    round++;

    // If no tool calls, we're done
    if (response.finish_reason !== 'tool_calls' || !response.message.tool_calls?.length) {
      break;
    }

    // Add assistant message with tool calls to conversation
    messages.push(response.message);

    // Execute tool calls
    const toolCalls: ToolCall[] = response.message.tool_calls.map(tc => ({
      id: tc.id,
      type: 'function' as const,
      function: tc.function,
    }));

    onStatusUpdate?.(`Executing ${toolCalls.length} tool${toolCalls.length > 1 ? 's' : ''}...`);

    const toolResults = await executeTools(instance, toolCalls);

    // Track tool calls for UI
    for (let i = 0; i < toolCalls.length; i++) {
      const tc = toolCalls[i];
      const result = toolResults[i];
      let parsedArgs: Record<string, unknown>;
      let parsedResult: unknown;

      try {
        parsedArgs = JSON.parse(tc.function.arguments);
      } catch {
        parsedArgs = {};
      }

      try {
        parsedResult = JSON.parse(result.content);
      } catch {
        parsedResult = result.content;
      }

      allToolCalls.push({
        name: tc.function.name,
        args: parsedArgs,
        result: parsedResult,
        error: (parsedResult as { error?: string })?.error,
      });
    }

    // Add tool results to conversation
    for (const result of toolResults) {
      messages.push({
        role: 'tool',
        content: result.content,
        tool_call_id: result.tool_call_id,
      });
    }

    // Get next response
    onStatusUpdate?.('Generating response...');
    response = await chatWithTools(instance, messages, tools, apiOptions);
  }

  // Get final response content
  const content = response.message.content || 'I apologize, but I was unable to generate a response.';

  return {
    role: 'assistant',
    content,
    toolCalls: allToolCalls.length > 0 ? allToolCalls : undefined,
    timestamp: new Date(),
  };
}

/**
 * Quick chat without tools (for simple questions)
 */
export async function sendSimpleMessage(
  instance: IPublicClientApplication,
  userMessage: string,
  conversationHistory: AIChatMessage[],
  options?: AIChatOptions
): Promise<AIChatMessage> {
  const {
    endpoint,
    deployment = 'gpt-4o-mini',
    responseMode,
    userContext,
    modelSettings,
  } = options || {};

  if (!endpoint) {
    throw new Error('Azure OpenAI endpoint not configured');
  }

  const messages: ChatCompletionMessage[] = [
    { role: 'system', content: buildSystemPrompt(undefined, responseMode, userContext) },
    ...conversationHistory.map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    })),
    { role: 'user', content: userMessage },
  ];

  const response = await chatWithTools(instance, messages, [], {
    endpoint,
    deployment,
    modelSettings,
  });

  return {
    role: 'assistant',
    content: response.message.content || 'I apologize, but I was unable to generate a response.',
    timestamp: new Date(),
  };
}

// Re-export types
export type { ToolCallInfo };
