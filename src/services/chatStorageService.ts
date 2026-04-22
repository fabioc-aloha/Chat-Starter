/**
 * Chat Storage Service
 * 
 * Provides conversation persistence using localStorage.
 * Supports session management, search, and auto-save functionality.
 */

import type { ChatSession, ChatSessionSummary, ChatMessage, ToolCallInfo } from '../types';

// ============================================================================
// Constants
// ============================================================================

const DEFAULT_STORAGE_KEY = 'chat-sessions';
const MAX_SESSIONS = 50; // Limit to prevent localStorage overflow

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Generate a unique session ID
 */
function generateSessionId(): string {
  return `session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Generate a session name from the first user message
 */
function generateSessionName(messages: ChatMessage[]): string {
  const firstUserMessage = messages.find(m => m.role === 'user');
  if (!firstUserMessage) return 'New Chat';

  const content = firstUserMessage.content.trim();
  if (content.length <= 40) return content;

  const truncated = content.substring(0, 40);
  const lastSpace = truncated.lastIndexOf(' ');
  return lastSpace > 20 ? truncated.substring(0, lastSpace) + '...' : truncated + '...';
}

/**
 * Get a preview snippet from the conversation
 */
function getPreview(messages: ChatMessage[]): string {
  if (messages.length === 0) return 'Empty conversation';

  const lastMessage = messages[messages.length - 1];
  const content = lastMessage.content.trim();
  if (content.length <= 60) return content;

  return content.substring(0, 60) + '...';
}

/**
 * Serialize session for storage
 */
function serializeSession(session: ChatSession): string {
  return JSON.stringify({
    ...session,
    createdAt: session.createdAt.toISOString(),
    updatedAt: session.updatedAt.toISOString(),
    messages: session.messages.map(m => ({
      ...m,
      timestamp: m.timestamp.toISOString(),
    })),
  });
}

/**
 * Deserialize session from storage
 */
function deserializeSession(data: unknown): ChatSession {
  const obj = data as {
    id: string;
    name: string;
    createdAt: string;
    updatedAt: string;
    messages: Array<{
      id: string;
      role: 'user' | 'assistant';
      content: string;
      timestamp: string;
      toolCalls?: ToolCallInfo[];
    }>;
    metadata: ChatSession['metadata'];
  };

  return {
    ...obj,
    createdAt: new Date(obj.createdAt),
    updatedAt: new Date(obj.updatedAt),
    messages: obj.messages.map(m => ({
      ...m,
      timestamp: new Date(m.timestamp),
    })),
  };
}

// ============================================================================
// Chat Storage Service Class
// ============================================================================

class ChatStorageService {
  private storageKey: string;
  private currentSession: ChatSession | null = null;
  private onChangeCallbacks: Set<() => void> = new Set();

  constructor(storagePrefix?: string) {
    this.storageKey = storagePrefix 
      ? `${storagePrefix}-${DEFAULT_STORAGE_KEY}` 
      : DEFAULT_STORAGE_KEY;
  }

  /**
   * Initialize storage
   */
  async initialize(): Promise<void> {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (data) {
        JSON.parse(data); // Validate JSON
      }
    } catch {
      console.warn('Invalid chat storage data, resetting...');
      localStorage.removeItem(this.storageKey);
    }
  }

  /**
   * Get all sessions (summaries only)
   */
  async getSessions(): Promise<ChatSessionSummary[]> {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (!data) return [];

      const sessions: unknown[] = JSON.parse(data);
      return sessions.map(s => {
        const session = deserializeSession(s);
        return {
          id: session.id,
          name: session.name,
          createdAt: session.createdAt,
          updatedAt: session.updatedAt,
          messageCount: session.messages.length,
          preview: getPreview(session.messages),
        };
      }).sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    } catch (error) {
      console.error('Error getting sessions:', error);
      return [];
    }
  }

  /**
   * Get a single session by ID
   */
  async getSession(id: string): Promise<ChatSession | null> {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (!data) return null;

      const sessions: unknown[] = JSON.parse(data);
      const session = sessions.find(s => (s as { id: string }).id === id);
      return session ? deserializeSession(session) : null;
    } catch (error) {
      console.error('Error getting session:', error);
      return null;
    }
  }

  /**
   * Create a new session
   */
  async createSession(): Promise<ChatSession> {
    const session: ChatSession = {
      id: generateSessionId(),
      name: 'New Chat',
      createdAt: new Date(),
      updatedAt: new Date(),
      messages: [],
      metadata: {
        messageCount: 0,
      },
    };

    await this.saveSession(session);
    this.currentSession = session;
    this.notifyChange();
    return session;
  }

  /**
   * Save a session
   */
  async saveSession(session: ChatSession): Promise<void> {
    try {
      const data = localStorage.getItem(this.storageKey);
      let sessions: unknown[] = data ? JSON.parse(data) : [];

      // Update metadata
      session.updatedAt = new Date();
      session.metadata.messageCount = session.messages.length;

      // Auto-generate name
      if (session.name === 'New Chat' && session.messages.length > 0) {
        session.name = generateSessionName(session.messages);
      }

      // Find and update or add
      const idx = sessions.findIndex(s => (s as { id: string }).id === session.id);
      if (idx >= 0) {
        sessions[idx] = JSON.parse(serializeSession(session));
      } else {
        sessions.unshift(JSON.parse(serializeSession(session)));
      }

      // Limit total sessions
      if (sessions.length > MAX_SESSIONS) {
        sessions = sessions.slice(0, MAX_SESSIONS);
      }

      localStorage.setItem(this.storageKey, JSON.stringify(sessions));
      this.notifyChange();
    } catch (error) {
      console.error('Error saving session:', error);
    }
  }

  /**
   * Delete a session
   */
  async deleteSession(id: string): Promise<void> {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (!data) return;

      let sessions: unknown[] = JSON.parse(data);
      sessions = sessions.filter(s => (s as { id: string }).id !== id);
      localStorage.setItem(this.storageKey, JSON.stringify(sessions));

      if (this.currentSession?.id === id) {
        this.currentSession = null;
      }
      this.notifyChange();
    } catch (error) {
      console.error('Error deleting session:', error);
    }
  }

  /**
   * Rename a session
   */
  async renameSession(id: string, name: string): Promise<void> {
    const session = await this.getSession(id);
    if (session) {
      session.name = name;
      await this.saveSession(session);
    }
  }

  /**
   * Search sessions by query
   */
  async searchSessions(query: string): Promise<ChatSessionSummary[]> {
    const sessions = await this.getSessions();
    const lowerQuery = query.toLowerCase();

    return sessions.filter(s =>
      s.name.toLowerCase().includes(lowerQuery) ||
      s.preview.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Export session to markdown
   */
  async exportSessionToMarkdown(id: string): Promise<string | null> {
    const session = await this.getSession(id);
    if (!session) return null;

    const lines: string[] = [
      `# ${session.name}`,
      ``,
      `*Exported: ${new Date().toLocaleString()}*`,
      `*Created: ${session.createdAt.toLocaleString()}*`,
      ``,
      `---`,
      ``,
    ];

    for (const message of session.messages) {
      const role = message.role === 'user' ? '**You**' : '**Assistant**';
      const time = message.timestamp.toLocaleTimeString();
      lines.push(`### ${role} (${time})`);
      lines.push(``);
      lines.push(message.content);
      lines.push(``);

      if (message.toolCalls?.length) {
        lines.push(`<details>`);
        lines.push(`<summary>Tool calls (${message.toolCalls.length})</summary>`);
        lines.push(``);
        for (const tc of message.toolCalls) {
          lines.push(`- **${tc.name}**: ${JSON.stringify(tc.args)}`);
        }
        lines.push(`</details>`);
        lines.push(``);
      }
    }

    return lines.join('\n');
  }

  /**
   * Get current session
   */
  getCurrentSession(): ChatSession | null {
    return this.currentSession;
  }

  /**
   * Set current session
   */
  setCurrentSession(session: ChatSession | null): void {
    this.currentSession = session;
  }

  /**
   * Subscribe to changes
   */
  subscribe(callback: () => void): () => void {
    this.onChangeCallbacks.add(callback);
    return () => this.onChangeCallbacks.delete(callback);
  }

  /**
   * Notify subscribers of changes
   */
  private notifyChange(): void {
    this.onChangeCallbacks.forEach(cb => cb());
  }

  /**
   * Clear all sessions
   */
  async clearAll(): Promise<void> {
    localStorage.removeItem(this.storageKey);
    this.currentSession = null;
    this.notifyChange();
  }
}

// ============================================================================
// Default Export
// ============================================================================

/**
 * Default chat storage instance
 */
export const chatStorage = new ChatStorageService();

/**
 * Create a new storage instance with custom prefix
 */
export function createChatStorage(storagePrefix?: string): ChatStorageService {
  return new ChatStorageService(storagePrefix);
}

export { ChatStorageService };
