/**
 * AI Tool Executor
 * 
 * Executes AI assistant tools by calling the appropriate handlers.
 * This module maps tool calls from the AI to actual implementations.
 */

import type { IPublicClientApplication } from '@azure/msal-browser';
import type { ToolCall, ToolResult, ToolHandler } from '../types';
import { validateToolArguments } from './aiTools';

// ============================================================================
// Tool Handler Registry
// ============================================================================

/**
 * Registry of tool handlers.
 * Register implementations via registerToolHandler() before use.
 */
const toolHandlers: Record<string, ToolHandler> = {};

// ============================================================================
// Main Executor Functions
// ============================================================================

/**
 * Execute a single tool call
 */
export async function executeTool(
  instance: IPublicClientApplication,
  toolCall: ToolCall
): Promise<ToolResult> {
  const { name, arguments: argsJson } = toolCall.function;

  // Parse arguments
  let args: Record<string, unknown>;
  try {
    args = JSON.parse(argsJson);
  } catch {
    return {
      tool_call_id: toolCall.id,
      role: 'tool',
      content: JSON.stringify({ error: `Invalid JSON arguments: ${argsJson}` }),
    };
  }

  // Validate arguments
  const validation = validateToolArguments(name, args);
  if (!validation.valid) {
    return {
      tool_call_id: toolCall.id,
      role: 'tool',
      content: JSON.stringify({ error: `Invalid arguments: ${validation.errors.join(', ')}` }),
    };
  }

  // Get handler
  const handler = toolHandlers[name];
  if (!handler) {
    return {
      tool_call_id: toolCall.id,
      role: 'tool',
      content: JSON.stringify({ error: `Unknown tool: ${name}. No handler registered.` }),
    };
  }

  // Execute tool
  try {
    const result = await handler(instance, args);
    return {
      tool_call_id: toolCall.id,
      role: 'tool',
      content: JSON.stringify(result),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      tool_call_id: toolCall.id,
      role: 'tool',
      content: JSON.stringify({ error: message }),
    };
  }
}

/**
 * Execute multiple tool calls in parallel
 */
export async function executeTools(
  instance: IPublicClientApplication,
  toolCalls: ToolCall[]
): Promise<ToolResult[]> {
  return Promise.all(toolCalls.map(tc => executeTool(instance, tc)));
}

// ============================================================================
// Handler Registration
// ============================================================================

/**
 * Register a tool handler
 */
export function registerToolHandler(name: string, handler: ToolHandler): void {
  toolHandlers[name] = handler;
}

/**
 * Unregister a tool handler
 */
export function unregisterToolHandler(name: string): boolean {
  if (name in toolHandlers) {
    delete toolHandlers[name];
    return true;
  }
  return false;
}

/**
 * Check if a handler is registered
 */
export function hasToolHandler(name: string): boolean {
  return name in toolHandlers;
}

/**
 * Get all registered handler names
 */
export function getRegisteredHandlers(): string[] {
  return Object.keys(toolHandlers);
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Create a tool result helper
 */
export function createToolResult(
  toolCallId: string,
  result: unknown
): ToolResult {
  return {
    tool_call_id: toolCallId,
    role: 'tool',
    content: JSON.stringify(result),
  };
}

/**
 * Create an error tool result helper
 */
export function createErrorResult(
  toolCallId: string,
  error: string
): ToolResult {
  return {
    tool_call_id: toolCallId,
    role: 'tool',
    content: JSON.stringify({ error }),
  };
}
