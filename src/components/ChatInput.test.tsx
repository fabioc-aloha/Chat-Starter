import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChatInput } from './ChatInput';

describe('ChatInput', () => {
  const mockOnSend = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders with default placeholder', () => {
      render(<ChatInput onSend={mockOnSend} />);
      
      expect(screen.getByPlaceholderText('Type your message...')).toBeInTheDocument();
    });

    it('renders with custom placeholder', () => {
      render(<ChatInput onSend={mockOnSend} placeholder="Ask me anything..." />);
      
      expect(screen.getByPlaceholderText('Ask me anything...')).toBeInTheDocument();
    });

    it('renders send button when not loading', () => {
      render(<ChatInput onSend={mockOnSend} />);
      
      expect(screen.getByRole('button', { name: /send message/i })).toBeInTheDocument();
    });

    it('renders stop button when loading', () => {
      render(<ChatInput onSend={mockOnSend} isLoading onCancel={mockOnCancel} />);
      
      expect(screen.getByRole('button', { name: /stop generating/i })).toBeInTheDocument();
    });

    it('shows configuration warning when showConfigWarning is true', () => {
      render(<ChatInput onSend={mockOnSend} showConfigWarning />);
      
      expect(screen.getByText(/AI assistant is not configured/i)).toBeInTheDocument();
    });

    it('hides configuration warning by default', () => {
      render(<ChatInput onSend={mockOnSend} />);
      
      expect(screen.queryByText(/AI assistant is not configured/i)).not.toBeInTheDocument();
    });

    it('displays keyboard hint', () => {
      render(<ChatInput onSend={mockOnSend} />);
      
      expect(screen.getByText(/Press Enter to send/i)).toBeInTheDocument();
    });

    it('shows loading indicator when isLoading', () => {
      render(<ChatInput onSend={mockOnSend} isLoading />);
      
      expect(screen.getByText(/AI is thinking/i)).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('has accessible form role', () => {
      render(<ChatInput onSend={mockOnSend} />);
      
      expect(screen.getByRole('form', { name: /send a message/i })).toBeInTheDocument();
    });

    it('textarea has aria-label', () => {
      render(<ChatInput onSend={mockOnSend} />);
      
      expect(screen.getByLabelText(/message input/i)).toBeInTheDocument();
    });

    it('textarea is linked to hint via aria-describedby', () => {
      render(<ChatInput onSend={mockOnSend} />);
      
      const textarea = screen.getByLabelText(/message input/i);
      expect(textarea).toHaveAttribute('aria-describedby', 'chat-input-hint');
    });

    it('send button has accessible label', () => {
      render(<ChatInput onSend={mockOnSend} />);
      
      expect(screen.getByLabelText(/send message/i)).toBeInTheDocument();
    });

    it('stop button has accessible label when loading', () => {
      render(<ChatInput onSend={mockOnSend} isLoading onCancel={mockOnCancel} />);
      
      expect(screen.getByLabelText(/stop generating/i)).toBeInTheDocument();
    });
  });

  describe('interactions', () => {
    it('calls onSend with message when form is submitted', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSend={mockOnSend} />);
      
      const textarea = screen.getByLabelText(/message input/i);
      await user.type(textarea, 'Hello, AI!');
      
      const sendButton = screen.getByRole('button', { name: /send message/i });
      await user.click(sendButton);
      
      expect(mockOnSend).toHaveBeenCalledWith('Hello, AI!');
    });

    it('clears input after sending', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSend={mockOnSend} />);
      
      const textarea = screen.getByLabelText(/message input/i);
      await user.type(textarea, 'Test message');
      await user.click(screen.getByRole('button', { name: /send message/i }));
      
      expect(textarea).toHaveValue('');
    });

    it('submits on Enter key press', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSend={mockOnSend} />);
      
      const textarea = screen.getByLabelText(/message input/i);
      await user.type(textarea, 'Enter test');
      await user.keyboard('{Enter}');
      
      expect(mockOnSend).toHaveBeenCalledWith('Enter test');
    });

    it('does not submit on Shift+Enter', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSend={mockOnSend} />);
      
      const textarea = screen.getByLabelText(/message input/i);
      await user.type(textarea, 'Line 1');
      await user.keyboard('{Shift>}{Enter}{/Shift}');
      await user.type(textarea, 'Line 2');
      
      expect(mockOnSend).not.toHaveBeenCalled();
    });

    it('does not send empty messages', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSend={mockOnSend} />);
      
      const textarea = screen.getByLabelText(/message input/i);
      await user.type(textarea, '   ');
      await user.click(screen.getByRole('button', { name: /send message/i }));
      
      expect(mockOnSend).not.toHaveBeenCalled();
    });

    it('trims whitespace from messages', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSend={mockOnSend} />);
      
      const textarea = screen.getByLabelText(/message input/i);
      await user.type(textarea, '  Test message  ');
      await user.click(screen.getByRole('button', { name: /send message/i }));
      
      expect(mockOnSend).toHaveBeenCalledWith('Test message');
    });

    it('calls onCancel when stop button is clicked', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSend={mockOnSend} isLoading onCancel={mockOnCancel} />);
      
      await user.click(screen.getByRole('button', { name: /stop generating/i }));
      
      expect(mockOnCancel).toHaveBeenCalled();
    });
  });

  describe('disabled state', () => {
    it('disables textarea when disabled prop is true', () => {
      render(<ChatInput onSend={mockOnSend} disabled />);
      
      expect(screen.getByLabelText(/message input/i)).toBeDisabled();
    });

    it('disables textarea when loading', () => {
      render(<ChatInput onSend={mockOnSend} isLoading />);
      
      expect(screen.getByLabelText(/message input/i)).toBeDisabled();
    });

    it('disables send button when no input', () => {
      render(<ChatInput onSend={mockOnSend} />);
      
      expect(screen.getByRole('button', { name: /send message/i })).toBeDisabled();
    });

    it('enables send button when there is input', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSend={mockOnSend} />);
      
      await user.type(screen.getByLabelText(/message input/i), 'Hello');
      
      expect(screen.getByRole('button', { name: /send message/i })).not.toBeDisabled();
    });
  });

  describe('character limit', () => {
    it('shows character count when typing', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSend={mockOnSend} maxLength={100} />);
      
      await user.type(screen.getByLabelText(/message input/i), 'Hello');
      
      expect(screen.getByText('5/100')).toBeInTheDocument();
    });

    it('respects maxLength limit', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSend={mockOnSend} maxLength={10} />);
      
      const textarea = screen.getByLabelText(/message input/i) as HTMLTextAreaElement;
      await user.type(textarea, 'This is a very long message');
      
      // Input should be truncated to maxLength
      expect(textarea.value.length).toBeLessThanOrEqual(10);
    });
  });
});
