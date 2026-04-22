/**
 * ChatInput Component
 * 
 * The message input area with send button, loading states,
 * and keyboard shortcuts.
 */

import { useState, useRef, useEffect } from 'react';
import { Send, Square, AlertCircle, Loader2 } from 'lucide-react';

interface ChatInputProps {
  onSend: (message: string) => void;
  onCancel?: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  placeholder?: string;
  showConfigWarning?: boolean;
  maxLength?: number;
}

export function ChatInput({
  onSend,
  onCancel,
  isLoading = false,
  disabled = false,
  placeholder = 'Type your message...',
  showConfigWarning = false,
  maxLength = 4000,
}: ChatInputProps) {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea - grows up to 15 lines (~360px at 24px per line)
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      // Reset height to auto to get the correct scrollHeight
      textarea.style.height = 'auto';
      // Calculate new height: minimum 48px (single line), maximum 360px (~15 lines)
      const newHeight = Math.max(48, Math.min(textarea.scrollHeight, 360));
      textarea.style.height = `${newHeight}px`;
      // Add overflow-y scroll when content exceeds max height
      textarea.style.overflowY = textarea.scrollHeight > 360 ? 'auto' : 'hidden';
    }
  }, [input]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading && !disabled) {
      onSend(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="border-t border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm p-4">
      {/* Configuration Warning */}
      {showConfigWarning && (
        <div className="mb-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800 flex items-center gap-2 text-amber-700 dark:text-amber-300 text-sm">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>AI assistant is not configured. Please check your settings.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-3" role="form" aria-label="Send a message">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, maxLength))}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled || isLoading}
            rows={1}
            aria-label="Message input"
            aria-describedby="chat-input-hint"
            className="w-full min-h-12 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          />
          <div className="absolute right-3 bottom-2 text-xs text-gray-400 dark:text-gray-500 pointer-events-none">
            {input.length > 0 && `${input.length}/${maxLength}`}
          </div>
        </div>

        {/* Send/Cancel Button */}
        <button
          type={isLoading ? 'button' : 'submit'}
          onClick={isLoading && onCancel ? onCancel : undefined}
          disabled={disabled || (!isLoading && !input.trim())}
          aria-label={isLoading ? 'Stop generating' : 'Send message'}
          className={`flex-shrink-0 px-5 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${
            isLoading
              ? 'bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50'
              : 'bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30'
          }`}
        >
          {isLoading ? (
            <>
              <Square className="h-4 w-4" />
              Stop
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Send
            </>
          )}
        </button>
      </form>

      {/* Keyboard hint */}
      <div id="chat-input-hint" className="flex items-center justify-between mt-2 text-xs text-gray-400 dark:text-gray-500">
        <span>Press Enter to send, Shift+Enter for new line</span>
        {isLoading && (
          <span className="flex items-center gap-1.5">
            <Loader2 className="h-3 w-3 animate-spin" />
            AI is thinking...
          </span>
        )}
      </div>
    </div>
  );
}

export default ChatInput;
