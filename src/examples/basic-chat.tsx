/**
 * Basic Chat Example
 * 
 * This example demonstrates the minimal setup needed to integrate 
 * the chat assistant into your React application.
 */

import { useMsal } from '@azure/msal-react';
import {
  useChat,
  ChatInput,
  ChatMessageComponent,
  WelcomeScreen,
  type ChatMessage,
} from '../'; // Import from 'chat-assistant-starter-kit' in your project

/**
 * Basic chat configuration
 * In your app, use environment variables or a config file
 */
const AZURE_OPENAI_ENDPOINT = 'https://your-resource.openai.azure.com';
const AZURE_OPENAI_DEPLOYMENT = 'gpt-4o-mini';

export function BasicChatExample() {
  const { instance } = useMsal();

  // Use the chat hook for state management
  const {
    messages,
    isLoading,
    error,
    sendMessage,
  } = useChat({
    msalInstance: instance,
    endpoint: AZURE_OPENAI_ENDPOINT,
    deployment: AZURE_OPENAI_DEPLOYMENT,
  });

  const handleSend = async (content: string) => {
    await sendMessage(content);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-950">
      {/* Main chat area */}
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <WelcomeScreen onSelectPrompt={handleSend} />
        ) : (
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.map((message: ChatMessage) => (
              <ChatMessageComponent
                message={message}
              />
            ))}
          </div>
        )}

        {/* Error display */}
        {error && (
          <div className="max-w-3xl mx-auto mt-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg text-red-600 dark:text-red-400">
            {error}
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        <div className="max-w-3xl mx-auto">
          <ChatInput
            onSend={handleSend}
            isLoading={isLoading}
            placeholder="Type your message..."
          />
        </div>
      </div>
    </div>
  );
}

export default BasicChatExample;
