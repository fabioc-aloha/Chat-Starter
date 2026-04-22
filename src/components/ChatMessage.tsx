/**
 * ChatMessage Component
 * 
 * Renders a single chat message with Markdown formatting,
 * tool call indicators, and copy functionality.
 */

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, Wrench } from 'lucide-react';
import type { ChatMessage as ChatMessageType, ResponseMode, ToolCallInfo } from '../types';
import { CodeBlock } from './CodeBlock';
import { getAvatarStyle } from './avatarStyles';

interface ChatMessageProps {
  message: ChatMessageType;
  userPhotoUrl?: string | null;
  userName?: string | null;
  userEmail?: string | null;
  responseMode?: ResponseMode;
  assistantName?: string;
  assistantIcon?: React.ReactNode;
}

export function ChatMessage({
  message,
  userPhotoUrl,
  userName,
  userEmail,
  responseMode = 'concise',
  assistantName: _assistantName = 'Assistant',
  assistantIcon,
}: ChatMessageProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const style = getAvatarStyle(responseMode);

  const handleCopy = async (content: string, id: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const isUser = message.role === 'user';

  // Custom markdown components
  const markdownComponents = {
    // Code blocks with actions
    code: ({ className, children, ...props }: { className?: string; children?: React.ReactNode }) => {
      const match = /language-(\w+)/.exec(className || '');
      const language = match ? match[1] : '';
      const code = String(children).replace(/\n$/, '');

      // Inline code
      if (!match) {
        return (
          <code className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-blue-600 dark:text-blue-400 text-sm border border-gray-200 dark:border-gray-600" {...props}>
            {children}
          </code>
        );
      }

      // Block code
      return <CodeBlock code={code} language={language} />;
    },
    // Enhanced tables
    table: ({ children }: { children?: React.ReactNode }) => (
      <div className="overflow-x-auto my-4">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg">
          {children}
        </table>
      </div>
    ),
    // Table headers
    th: ({ children }: { children?: React.ReactNode }) => (
      <th className="px-4 py-2 bg-gray-50 dark:bg-gray-800 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
        {children}
      </th>
    ),
    // Table cells
    td: ({ children }: { children?: React.ReactNode }) => (
      <td className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
        {children}
      </td>
    ),
    // List styling - use list-outside to avoid double numbering when AI includes numbers
    ul: ({ children }: { children?: React.ReactNode }) => (
      <ul className="list-disc pl-5 space-y-1 my-2">{children}</ul>
    ),
    ol: ({ children }: { children?: React.ReactNode }) => (
      <ol className="list-decimal pl-5 space-y-1 my-2">{children}</ol>
    ),
    // List items
    li: ({ children }: { children?: React.ReactNode }) => (
      <li className="pl-1">{children}</li>
    ),
    // Headings
    h2: ({ children }: { children?: React.ReactNode }) => (
      <h2 className="flex items-center gap-2 text-lg font-semibold mt-4 mb-2 text-gray-900 dark:text-gray-100">
        <span className="w-1 h-5 bg-blue-500 rounded-full" />
        {children}
      </h2>
    ),
    h3: ({ children }: { children?: React.ReactNode }) => (
      <h3 className="text-base font-medium mt-3 mb-1 text-gray-800 dark:text-gray-200">{children}</h3>
    ),
    // Blockquote
    blockquote: ({ children }: { children?: React.ReactNode }) => (
      <div className="p-3 my-3 bg-gradient-to-r from-blue-50 to-transparent dark:from-blue-900/20 dark:to-transparent rounded-lg border-l-4 border-blue-500">
        {children}
      </div>
    ),
  };

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {/* Assistant Avatar */}
      {!isUser && (
        <div className={`flex-shrink-0 w-8 h-8 ${style.background} ${style.border} rounded-lg flex items-center justify-center ${style.shadow} relative`}>
          {assistantIcon || <span className="text-lg">🤖</span>}
          <span className="absolute -top-1 -right-1 text-xs" title={responseMode}>
            {style.emoji}
          </span>
        </div>
      )}

      {/* Message Bubble */}
      <div
        className={`group relative max-w-[85%] lg:max-w-[75%] ${
          isUser
            ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl rounded-br-md shadow-md shadow-blue-500/20'
            : 'bg-gray-50 dark:bg-gray-800/80 text-gray-900 dark:text-gray-100 rounded-2xl rounded-bl-md border border-gray-200 dark:border-gray-700'
        } px-4 py-3`}
      >
        {/* Message Content */}
        <div className={`prose prose-sm dark:prose-invert max-w-none ${isUser ? 'prose-invert' : ''}`}>
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {message.content}
          </ReactMarkdown>
        </div>

        {/* Tool calls indicator */}
        {!isUser && message.toolCalls && message.toolCalls.length > 0 && (
          <ToolCallsBadges toolCalls={message.toolCalls} />
        )}

        {/* Timestamp and Copy button */}
        <div className={`flex items-center gap-2 mt-2 text-xs ${
          isUser ? 'text-blue-100' : 'text-gray-400 dark:text-gray-500'
        }`}>
          <span>{formatTime(message.timestamp)}</span>
          {!isUser && (
            <button
              onClick={() => handleCopy(message.content, message.id)}
              className="opacity-0 group-hover:opacity-100 transition-all p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
              title="Copy response"
            >
              {copiedId === message.id ? (
                <Check className="h-3 w-3 text-green-500" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-lg overflow-hidden shadow-md self-end">
          {userPhotoUrl ? (
            <img
              src={userPhotoUrl}
              alt={userName || 'You'}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <span className="text-white text-xs font-semibold">
                {(userName || userEmail || 'U').charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Tool calls badges sub-component
 */
function ToolCallsBadges({ toolCalls }: { toolCalls: ToolCallInfo[] }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
      >
        <Wrench className="h-3 w-3" />
        <span>{toolCalls.length} tool{toolCalls.length > 1 ? 's' : ''} used</span>
        <span className="text-gray-400">{expanded ? '▼' : '▶'}</span>
      </button>

      {expanded && (
        <div className="mt-2 space-y-2">
          {toolCalls.map((tc, i) => (
            <div key={i} className="text-xs p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
              <div className="font-medium text-gray-700 dark:text-gray-300">{tc.name}</div>
              {tc.error && (
                <div className="text-red-500 mt-1">Error: {tc.error}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ChatMessage;
