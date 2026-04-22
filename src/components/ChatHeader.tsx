/**
 * ChatHeader Component
 * 
 * Header bar with controls for help, settings, sessions panel, etc.
 */

import {
  HelpCircle,
  Settings,
  PanelLeftClose,
  PanelLeft,
  Trash2,
  Bot,
} from 'lucide-react';
import type { ResponseMode } from '../types';
import { ResponseModeSelector } from './ResponseModeSelector';

interface ChatHeaderProps {
  title?: string;
  responseMode: ResponseMode;
  onResponseModeChange: (mode: ResponseMode) => void;
  onToggleSessionsPanel: () => void;
  isSessionsPanelOpen: boolean;
  onOpenHelp: () => void;
  onOpenSettings: () => void;
  onClearChat: () => void;
  hasMessages: boolean;
}

export function ChatHeader({
  title = 'AI Assistant',
  responseMode,
  onResponseModeChange,
  onToggleSessionsPanel,
  isSessionsPanelOpen,
  onOpenHelp,
  onOpenSettings,
  onClearChat,
  hasMessages,
}: ChatHeaderProps) {
  return (
    <header className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
      {/* Left side */}
      <div className="flex items-center gap-3">
        {/* Sessions panel toggle */}
        <button
          onClick={onToggleSessionsPanel}
          className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all"
          title={isSessionsPanelOpen ? 'Hide history' : 'Show history'}
          aria-label={isSessionsPanelOpen ? 'Hide chat history panel' : 'Show chat history panel'}
          aria-expanded={isSessionsPanelOpen}
        >
          {isSessionsPanelOpen ? (
            <PanelLeftClose className="h-5 w-5" />
          ) : (
            <PanelLeft className="h-5 w-5" />
          )}
        </button>

        {/* Title */}
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg">
            <Bot className="h-4 w-4 text-white" />
          </div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {title}
          </h1>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {/* Response mode selector */}
        <ResponseModeSelector
          mode={responseMode}
          onChange={onResponseModeChange}
          compact
        />

        {/* Help */}
        <button
          onClick={onOpenHelp}
          className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all"
          title="Help"
          aria-label="Open help dialog"
        >
          <HelpCircle className="h-5 w-5" />
        </button>

        {/* Settings */}
        <button
          onClick={onOpenSettings}
          className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all"
          title="Settings"
          aria-label="Open AI settings"
        >
          <Settings className="h-5 w-5" />
        </button>

        {/* Clear chat */}
        {hasMessages && (
          <button
            onClick={onClearChat}
            className="p-2 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
            title="Clear chat"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        )}
      </div>
    </header>
  );
}

export default ChatHeader;
