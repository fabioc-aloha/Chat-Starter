/**
 * Chat Assistant Starter Kit - Type Definitions
 * 
 * Core types for the chat assistant framework.
 */

import type { IPublicClientApplication } from '@azure/msal-browser';
import type { ReactNode } from 'react';

// ============================================================================
// Message Types
// ============================================================================

/**
 * Chat message displayed in the UI
 */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  toolCalls?: ToolCallInfo[];
}

/**
 * Message format for AI service communication
 */
export interface AIChatMessage {
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: ToolCallInfo[];
  timestamp: Date;
}

/**
 * Information about a tool call made by the AI
 */
export interface ToolCallInfo {
  name: string;
  args: Record<string, unknown>;
  result?: unknown;
  error?: string;
}

// ============================================================================
// Session Types
// ============================================================================

/**
 * Full chat session with all messages
 */
export interface ChatSession {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  messages: ChatMessage[];
  metadata: {
    subscription?: string;
    tags?: string[];
    summary?: string;
    messageCount: number;
  };
}

/**
 * Lightweight session summary for list views
 */
export interface ChatSessionSummary {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  messageCount: number;
  preview: string;
}

// ============================================================================
// Tool Types
// ============================================================================

/**
 * Parameter definition for AI tools
 */
export interface AIToolParameter {
  type: string;
  description: string;
  enum?: string[];
  default?: unknown;
}

/**
 * Tool function definition
 */
export interface AIToolFunction {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, AIToolParameter>;
    required: string[];
  };
}

/**
 * Complete tool definition for Azure OpenAI
 */
export interface AITool {
  type: 'function';
  function: AIToolFunction;
}

/**
 * Tool call from the AI model
 */
export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string; // JSON string
  };
}

/**
 * Result of a tool execution
 */
export interface ToolResult {
  tool_call_id: string;
  role: 'tool';
  content: string; // JSON string of result
}

/**
 * Tool execution handler function type
 */
export type ToolHandler = (
  instance: IPublicClientApplication,
  args: Record<string, unknown>
) => Promise<unknown>;

/**
 * Tool category for help UI organization
 */
export interface ToolCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
  tools: string[]; // Tool names
}

// ============================================================================
// Response Mode Types
// ============================================================================

/**
 * Available response modes
 */
export type ResponseMode = 'concise' | 'detailed' | 'technical' | 'executive';

/**
 * Response mode configuration
 */
export interface ResponseModeConfig {
  id: ResponseMode;
  name: string;
  icon: string;
  description: string;
  shortDescription: string;
}

// ============================================================================
// Model Settings Types
// ============================================================================

/**
 * Configurable AI model parameters
 */
export interface ModelSettings {
  temperature: number;      // 0.0-1.0: Lower = focused, higher = creative
  maxTokens: number;        // 500-8000: Maximum response length
  topP: number;             // 0.0-1.0: Nucleus sampling threshold
  presencePenalty: number;  // -2.0 to 2.0: Encourages new topics
  frequencyPenalty: number; // -2.0 to 2.0: Reduces repetition
}

/**
 * Setting limit configuration
 */
export interface SettingLimit {
  min: number;
  max: number;
  step: number;
}

// ============================================================================
// User Context Types
// ============================================================================

/**
 * User context for AI personalization
 */
export interface UserContext {
  name?: string;
  email?: string;
  tenantId?: string;
  tenantName?: string;
  contextPrompt?: string;
}

// ============================================================================
// Code Block Types
// ============================================================================

/**
 * Detected code block types
 */
export type CodeBlockType = 
  | 'azure-cli' 
  | 'powershell' 
  | 'kql' 
  | 'bicep' 
  | 'arm' 
  | 'bash' 
  | 'json' 
  | 'yaml' 
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'other';

/**
 * Parsed code block from AI response
 */
export interface DetectedCodeBlock {
  id: string;
  type: CodeBlockType;
  language: string;
  code: string;
  startIndex: number;
  endIndex: number;
  isDestructive: boolean;
  description?: string;
}

/**
 * Code block action button
 */
export interface CodeBlockAction {
  id: string;
  label: string;
  icon: string;
  type: 'copy' | 'run' | 'portal' | 'download';
  enabled: boolean;
  tooltip?: string;
}

// ============================================================================
// UI Component Types
// ============================================================================

/**
 * Suggested prompt for welcome screen
 */
export interface SuggestedPrompt {
  title: string;
  prompt: string;
  icon: ReactNode;
  color: string;
}

/**
 * Avatar styling configuration
 */
export interface AvatarStyle {
  background: string;
  shadow: string;
  emoji: string;
  border: string;
  typingDots: string;
}

// ============================================================================
// API Types
// ============================================================================

/**
 * Chat completion message for API
 */
export interface ChatCompletionMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | null;
  tool_calls?: Array<{
    id: string;
    type: 'function';
    function: {
      name: string;
      arguments: string;
    };
  }>;
  tool_call_id?: string;
}

/**
 * Chat completion API response
 */
export interface ChatCompletionResponse {
  message: ChatCompletionMessage;
  finish_reason: 'stop' | 'tool_calls' | 'length' | 'content_filter';
}

/**
 * Chat service options
 */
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
// Configuration Types
// ============================================================================

/**
 * Chat provider configuration
 */
export interface ChatConfig {
  /** Azure OpenAI endpoint URL */
  endpoint?: string;
  /** Deployment name (model) */
  deployment?: string;
  /** Maximum tool call rounds */
  maxToolRounds?: number;
  /** Enable debug logging */
  debug?: boolean;
  /** Custom system prompt */
  systemPrompt?: string;
  /** Default response mode */
  defaultResponseMode?: ResponseMode;
  /** Storage key prefix for localStorage */
  storagePrefix?: string;
}

/**
 * Chat provider context value
 */
export interface ChatContextValue {
  config: ChatConfig;
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  responseMode: ResponseMode;
  modelSettings: ModelSettings;
  currentSession: ChatSession | null;
  sendMessage: (message: string) => Promise<void>;
  clearMessages: () => void;
  setResponseMode: (mode: ResponseMode) => void;
  setModelSettings: (settings: ModelSettings) => void;
  loadSession: (sessionId: string) => Promise<void>;
  createNewSession: () => Promise<void>;
}
