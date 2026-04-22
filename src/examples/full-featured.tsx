/**
 * Full Featured Chat Example
 * 
 * This example demonstrates all features of the chat assistant including:
 * - Session management with history panel
 * - Response mode selection
 * - Model settings configuration
 * - Help and settings modals
 * - Tool execution with confirmations
 */

import { useState } from 'react';
import { useMsal } from '@azure/msal-react';
import {
  useChat,
  ChatInput,
  ChatMessageComponent,
  ChatHeader,
  WelcomeScreen,
  SessionsPanel,
  AIHelpModal,
  AISettingsModal,
} from '../'; // Import from 'chat-assistant-starter-kit' in your project
import type { ChatMessage } from '../types';

/**
 * Configuration - customize for your app
 */
const CONFIG = {
  endpoint: 'https://your-resource.openai.azure.com',
  deployment: 'gpt-4o-mini',
  title: 'AI Assistant',
};

export function FullFeaturedChatExample() {
  const { instance, accounts } = useMsal();
  const account = accounts[0];

  // Panel states
  const [isSessionsPanelOpen, setIsSessionsPanelOpen] = useState(true);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Use the chat hook
  const {
    messages,
    isLoading,
    error,
    responseMode,
    modelSettings,
    currentSessionId,
    sendMessage,
    clearMessages,
    setResponseMode,
    setModelSettings,
    loadSession,
    newSession,
  } = useChat({
    msalInstance: instance,
    endpoint: CONFIG.endpoint,
    deployment: CONFIG.deployment,
    autoSaveInterval: 30000,
    userContext: account ? {
      name: account.name,
      email: account.username,
    } : undefined,
    onStatusUpdate: (status) => console.log('Status:', status),
  });

  const handleSend = async (content: string) => {
    await sendMessage(content);
  };

  const handleClearChat = () => {
    if (confirm('Clear this conversation? This cannot be undone.')) {
      clearMessages();
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
      {/* Sessions Panel */}
      <SessionsPanel
        currentSessionId={currentSessionId}
        onSessionSelect={loadSession}
        onNewChat={newSession}
        isCollapsed={!isSessionsPanelOpen}
        onToggleCollapse={() => setIsSessionsPanelOpen(!isSessionsPanelOpen)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <ChatHeader
          title={CONFIG.title}
          responseMode={responseMode}
          onResponseModeChange={setResponseMode}
          onToggleSessionsPanel={() => setIsSessionsPanelOpen(!isSessionsPanelOpen)}
          isSessionsPanelOpen={isSessionsPanelOpen}
          onOpenHelp={() => setIsHelpOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onClearChat={handleClearChat}
          hasMessages={messages.length > 0}
        />

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <WelcomeScreen
              userName={account?.name}
              onSelectPrompt={handleSend}
            />
          ) : (
            <div className="max-w-3xl mx-auto space-y-4">
              {messages.map((message: ChatMessage) => (
                <ChatMessageComponent
                  message={message}
                  responseMode={responseMode}
                />
              ))}

              {/* Loading indicator */}
              {isLoading && (
                <div className="flex justify-center py-4">
                  <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                    <div className="h-2 w-2 bg-blue-500 rounded-full animate-bounce" />
                    <div className="h-2 w-2 bg-blue-500 rounded-full animate-bounce delay-100" />
                    <div className="h-2 w-2 bg-blue-500 rounded-full animate-bounce delay-200" />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Error display */}
          {error && (
            <div className="max-w-3xl mx-auto mt-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
              <p className="text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="max-w-3xl mx-auto">
            <ChatInput
              onSend={handleSend}
              isLoading={isLoading}
              placeholder="Ask me anything..."
            />
          </div>
        </div>
      </div>

      {/* Modals */}
      <AIHelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />

      <AISettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={modelSettings}
        onSave={setModelSettings}
      />
    </div>
  );
}

export default FullFeaturedChatExample;
