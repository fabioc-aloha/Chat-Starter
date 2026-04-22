/**
 * SessionsPanel Component
 * 
 * Collapsible sidebar showing chat history with search and management.
 */

import { useState, useEffect, useCallback } from 'react';
import {
  MessageSquarePlus,
  Search,
  Trash2,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  MoreVertical,
  Pencil,
  Download,
  X,
  Check,
} from 'lucide-react';
import { chatStorage } from '../services/chatStorageService';
import type { ChatSessionSummary } from '../types';

interface SessionsPanelProps {
  currentSessionId: string | null;
  onSessionSelect: (sessionId: string) => void;
  onNewChat: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

// Helper function
function formatRelativeDate(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function SessionsPanel({
  currentSessionId,
  onSessionSelect,
  onNewChat,
  isCollapsed,
  onToggleCollapse,
}: SessionsPanelProps) {
  const [sessions, setSessions] = useState<ChatSessionSummary[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load sessions
  const loadSessions = useCallback(async () => {
    try {
      const data = searchQuery
        ? await chatStorage.searchSessions(searchQuery)
        : await chatStorage.getSessions();
      setSessions(data);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    loadSessions();

    const unsubscribe = chatStorage.subscribe(loadSessions);
    return () => unsubscribe();
  }, [loadSessions]);

  // Handle session deletion
  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpenId(null);

    if (confirm('Delete this conversation? This cannot be undone.')) {
      await chatStorage.deleteSession(id);
      if (id === currentSessionId) {
        onNewChat();
      }
    }
  };

  // Handle session rename
  const handleRename = (session: ChatSessionSummary, e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpenId(null);
    setEditingId(session.id);
    setEditName(session.name);
  };

  const handleRenameSubmit = async (id: string) => {
    if (editName.trim()) {
      await chatStorage.renameSession(id, editName.trim());
    }
    setEditingId(null);
    setEditName('');
  };

  // Handle export
  const handleExport = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpenId(null);

    const markdown = await chatStorage.exportSessionToMarkdown(id);
    if (markdown) {
      const blob = new Blob([markdown], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chat-${id}.md`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  // Collapsed view
  if (isCollapsed) {
    return (
      <div className="w-14 flex flex-col items-center py-4 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 shadow-sm">
        <button
          onClick={onToggleCollapse}
          className="p-2.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all"
          title="Expand sessions"
          aria-label="Expand sessions panel"
          aria-expanded="false"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="my-3 w-8 border-t border-gray-200 dark:border-gray-700" />

        <button
          onClick={onNewChat}
          className="p-2.5 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 transition-all"
          title="New chat"
          aria-label="Start new chat"
        >
          <MessageSquarePlus className="h-5 w-5" />
        </button>

        <div className="my-3 w-8 border-t border-gray-200 dark:border-gray-700" />

        {/* Mini session indicators */}
        <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto px-1.5">
          {sessions.slice(0, 10).map((session) => (
            <button
              key={session.id}
              onClick={() => onSessionSelect(session.id)}
              className={`p-2 rounded-lg transition-all ${
                session.id === currentSessionId
                  ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
              title={session.name}
            >
              <MessageCircle className="h-4 w-4" />
            </button>
          ))}
          {sessions.length > 10 && (
            <div className="text-center text-xs text-gray-400 py-1">
              +{sessions.length - 10}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Expanded view
  return (
    <div className="w-72 lg:w-80 flex flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
        <h2 className="font-semibold text-gray-900 dark:text-gray-100">Conversations</h2>
        <button
          onClick={onToggleCollapse}
          className="p-1.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all"
          title="Collapse panel"
          aria-label="Collapse sessions panel"
          aria-expanded="true"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      </div>

      {/* Search */}
      <div className="p-3 border-b border-gray-200 dark:border-gray-800">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            aria-label="Search conversations"
            className="w-full pl-9 pr-3 py-2 text-sm bg-gray-100 dark:bg-gray-800 rounded-lg border-0 focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-gray-100 placeholder-gray-500"
          />
        </div>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl font-medium shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 transition-all"
        >
          <MessageSquarePlus className="h-4 w-4" />
          New Chat
        </button>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 text-center text-gray-500">Loading...</div>
        ) : sessions.length === 0 ? (
          <div className="p-4 text-center text-gray-500 text-sm">
            {searchQuery ? 'No matching conversations' : 'No conversations yet'}
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {sessions.map((session) => (
              <div
                key={session.id}
                onClick={() => onSessionSelect(session.id)}
                className={`group relative p-3 rounded-lg cursor-pointer transition-all ${
                  session.id === currentSessionId
                    ? 'bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                {editingId === session.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleRenameSubmit(session.id);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 px-2 py-1 text-sm rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                      autoFocus
                      aria-label="Rename conversation"
                      placeholder="Enter new name"
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRenameSubmit(session.id);
                      }}
                      className="p-1 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30 rounded"
                      title="Confirm rename"
                      aria-label="Confirm rename"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingId(null);
                      }}
                      className="p-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                      title="Cancel rename"
                      aria-label="Cancel rename"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">
                          {session.name}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                          {session.preview}
                        </div>
                      </div>

                      {/* Menu button */}
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuOpenId(menuOpenId === session.id ? null : session.id);
                          }}
                          className="p-1 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded transition-all"
                          title="Session options"
                          aria-label="Session options"
                          aria-haspopup="menu"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>

                        {menuOpenId === session.id && (
                          <div className="absolute right-0 top-full mt-1 py-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10 min-w-[120px]">
                            <button
                              onClick={(e) => handleRename(session, e)}
                              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Rename
                            </button>
                            <button
                              onClick={(e) => handleExport(session.id, e)}
                              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                              <Download className="h-3.5 w-3.5" />
                              Export
                            </button>
                            <button
                              onClick={(e) => handleDelete(session.id, e)}
                              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Timestamp */}
                    <div className="text-xs text-gray-400 mt-1">
                      {formatRelativeDate(session.updatedAt)}
                      {session.messageCount > 0 && ` · ${session.messageCount} messages`}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SessionsPanel;
