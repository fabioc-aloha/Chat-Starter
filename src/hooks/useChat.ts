/**
 * useChat Hook
 * 
 * Manages chat state, message handling, and session persistence.
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import type { IPublicClientApplication } from '@azure/msal-browser';
import type {
  ChatMessage,
  AIChatMessage,
  ResponseMode,
  ModelSettings,
  ChatSession,
} from '../types';
import { sendChatMessage, type AIChatOptions } from '../services/aiChatService';
import { chatStorage } from '../services/chatStorageService';
import { loadResponseMode, saveResponseMode } from '../services/responseModes';
import { loadModelSettings, saveModelSettings } from '../services/modelSettings';

interface UseChatOptions {
  /** MSAL instance for authentication */
  msalInstance: IPublicClientApplication;
  /** Azure OpenAI endpoint URL */
  endpoint: string;
  /** Azure OpenAI deployment name */
  deployment?: string;
  /** Storage key prefix for persistence */
  storagePrefix?: string;
  /** Initial session ID to load */
  initialSessionId?: string;
  /** Auto-save interval in ms (0 to disable) */
  autoSaveInterval?: number;
  /** Status update callback */
  onStatusUpdate?: (status: string) => void;
  /** User context for personalization */
  userContext?: {
    name?: string;
    email?: string;
    tenantName?: string;
    tenantId?: string;
    contextPrompt?: string;
  };
}

interface UseChatReturn {
  // State
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  responseMode: ResponseMode;
  modelSettings: ModelSettings;
  currentSessionId: string | null;

  // Actions
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;
  setResponseMode: (mode: ResponseMode) => void;
  setModelSettings: (settings: ModelSettings) => void;

  // Session management
  loadSession: (sessionId: string) => Promise<void>;
  newSession: () => void;
  saveSession: () => Promise<void>;
}

export function useChat(options: UseChatOptions): UseChatReturn {
  const {
    msalInstance,
    endpoint,
    deployment = 'gpt-4o-mini',
    storagePrefix,
    initialSessionId,
    autoSaveInterval = 30000,
    onStatusUpdate,
    userContext,
  } = options;

  // State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [responseMode, setResponseModeState] = useState<ResponseMode>(() =>
    loadResponseMode(storagePrefix)
  );
  const [modelSettings, setModelSettingsState] = useState<ModelSettings>(() =>
    loadModelSettings(storagePrefix)
  );
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);

  // Refs for auto-save
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  // Load initial session
  // Note: loadSession is a stable useCallback defined below. useEffect runs after
  // render, so it's available at execution time despite lexical ordering.
  useEffect(() => {
    if (initialSessionId) {
      // eslint-disable-next-line @typescript-eslint/no-use-before-define
      loadSession(initialSessionId);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSessionId]);

  // Auto-save effect
  useEffect(() => {
    if (autoSaveInterval > 0 && messages.length > 0 && currentSession) {
      autoSaveTimerRef.current = setTimeout(() => {
        saveSession();
      }, autoSaveInterval);

      return () => {
        if (autoSaveTimerRef.current) {
          clearTimeout(autoSaveTimerRef.current);
        }
      };
    }
  }, [messages, autoSaveInterval, currentSession]);

  /**
   * Send a message and get AI response
   */
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };

    setMessages((prev: ChatMessage[]) => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      // Convert ChatMessage to AIChatMessage for API
      const conversationHistory: AIChatMessage[] = messagesRef.current.map((m: ChatMessage) => ({
        role: m.role,
        content: m.content,
        timestamp: m.timestamp,
        toolCalls: m.toolCalls,
      }));

      const chatOptions: AIChatOptions = {
        endpoint,
        deployment,
        responseMode,
        modelSettings,
        userContext,
        onStatusUpdate,
      };

      const response = await sendChatMessage(
        msalInstance,
        content.trim(),
        conversationHistory,
        chatOptions
      );

      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now()}-assistant`,
        role: 'assistant',
        content: response.content,
        timestamp: new Date(),
        toolCalls: response.toolCalls,
      };

      setMessages((prev: ChatMessage[]) => [...prev, assistantMessage]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      setError(errorMessage);
      console.error('Chat error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [msalInstance, endpoint, deployment, responseMode, modelSettings, userContext, onStatusUpdate, isLoading]);

  /**
   * Clear all messages
   */
  const clearMessages = useCallback(() => {
    setMessages([]);
    setCurrentSessionId(null);
    setCurrentSession(null);
    setError(null);
  }, []);

  /**
   * Update response mode
   */
  const setResponseMode = useCallback((mode: ResponseMode) => {
    setResponseModeState(mode);
    saveResponseMode(mode, storagePrefix);
  }, [storagePrefix]);

  /**
   * Update model settings
   */
  const setModelSettings = useCallback((settings: ModelSettings) => {
    setModelSettingsState(settings);
    saveModelSettings(settings, storagePrefix);
  }, [storagePrefix]);

  /**
   * Load a session from storage
   */
  const loadSession = useCallback(async (sessionId: string) => {
    try {
      const session = await chatStorage.getSession(sessionId);
      if (session) {
        setMessages(session.messages);
        setCurrentSessionId(session.id);
        setCurrentSession(session);
        setError(null);
      }
    } catch (err) {
      console.error('Failed to load session:', err);
      setError('Failed to load session');
    }
  }, []);

  /**
   * Start a new session
   */
  const newSession = useCallback(async () => {
    // Save current session first if it has messages
    if (messagesRef.current.length > 0 && currentSession) {
      await saveSession();
    }
    
    // Create new session
    const session = await chatStorage.createSession();
    setMessages([]);
    setCurrentSessionId(session.id);
    setCurrentSession(session);
    setError(null);
  }, [currentSession]);

  /**
   * Save current session
   */
  const saveSession = useCallback(async (): Promise<void> => {
    if (messagesRef.current.length === 0) return;

    try {
      // Create or update session
      const session: ChatSession = currentSession || {
        id: `session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        name: 'New Chat',
        createdAt: new Date(),
        updatedAt: new Date(),
        messages: [],
        metadata: { messageCount: 0 },
      };

      session.messages = messagesRef.current;
      session.updatedAt = new Date();
      session.metadata.messageCount = messagesRef.current.length;

      await chatStorage.saveSession(session);
      setCurrentSessionId(session.id);
      setCurrentSession(session);
    } catch (err) {
      console.error('Failed to save session:', err);
    }
  }, [currentSession]);

  return {
    // State
    messages,
    isLoading,
    error,
    responseMode,
    modelSettings,
    currentSessionId,

    // Actions
    sendMessage,
    clearMessages,
    setResponseMode,
    setModelSettings,

    // Session management
    loadSession,
    newSession,
    saveSession,
  };
}

export default useChat;
