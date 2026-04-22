import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChatHeader } from './ChatHeader';
import type { ResponseMode } from '../types';

// Mock the ResponseModeSelector to simplify tests
vi.mock('./ResponseModeSelector', () => ({
  ResponseModeSelector: ({ mode, onChange }: { mode: ResponseMode; onChange: (mode: ResponseMode) => void }) => (
    <button 
      data-testid="response-mode-selector"
      onClick={() => onChange('concise')}
    >
      Mode: {mode}
    </button>
  ),
}));

describe('ChatHeader', () => {
  const defaultProps = {
    responseMode: 'balanced' as ResponseMode,
    onResponseModeChange: vi.fn(),
    onToggleSessionsPanel: vi.fn(),
    isSessionsPanelOpen: false,
    onOpenHelp: vi.fn(),
    onOpenSettings: vi.fn(),
    onClearChat: vi.fn(),
    hasMessages: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders with default title', () => {
      render(<ChatHeader {...defaultProps} />);
      
      expect(screen.getByRole('heading', { name: /ai assistant/i })).toBeInTheDocument();
    });

    it('renders with custom title', () => {
      render(<ChatHeader {...defaultProps} title="Custom Assistant" />);
      
      expect(screen.getByRole('heading', { name: /custom assistant/i })).toBeInTheDocument();
    });

    it('renders sessions panel toggle button', () => {
      render(<ChatHeader {...defaultProps} />);
      
      expect(screen.getByRole('button', { name: /show chat history panel/i })).toBeInTheDocument();
    });

    it('renders help button', () => {
      render(<ChatHeader {...defaultProps} />);
      
      expect(screen.getByRole('button', { name: /open help dialog/i })).toBeInTheDocument();
    });

    it('renders settings button', () => {
      render(<ChatHeader {...defaultProps} />);
      
      expect(screen.getByRole('button', { name: /open ai settings/i })).toBeInTheDocument();
    });

    it('does not render clear chat button when no messages', () => {
      render(<ChatHeader {...defaultProps} hasMessages={false} />);
      
      expect(screen.queryByTitle('Clear chat')).not.toBeInTheDocument();
    });

    it('renders clear chat button when has messages', () => {
      render(<ChatHeader {...defaultProps} hasMessages={true} />);
      
      expect(screen.getByTitle('Clear chat')).toBeInTheDocument();
    });

    it('renders response mode selector', () => {
      render(<ChatHeader {...defaultProps} />);
      
      expect(screen.getByTestId('response-mode-selector')).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('sessions panel toggle has aria-expanded false when closed', () => {
      render(<ChatHeader {...defaultProps} isSessionsPanelOpen={false} />);
      
      const button = screen.getByRole('button', { name: /show chat history panel/i });
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });

    it('sessions panel toggle has aria-expanded true when open', () => {
      render(<ChatHeader {...defaultProps} isSessionsPanelOpen={true} />);
      
      const button = screen.getByRole('button', { name: /hide chat history panel/i });
      expect(button).toHaveAttribute('aria-expanded', 'true');
    });

    it('all buttons have accessible labels', () => {
      render(<ChatHeader {...defaultProps} hasMessages={true} />);
      
      // Use title attribute for clear chat since it doesn't have aria-label
      expect(screen.getByRole('button', { name: /chat history panel/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /open help dialog/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /open ai settings/i })).toBeInTheDocument();
    });
  });

  describe('interactions', () => {
    it('calls onToggleSessionsPanel when toggle button clicked', async () => {
      const user = userEvent.setup();
      render(<ChatHeader {...defaultProps} />);
      
      await user.click(screen.getByRole('button', { name: /show chat history panel/i }));
      
      expect(defaultProps.onToggleSessionsPanel).toHaveBeenCalledTimes(1);
    });

    it('calls onOpenHelp when help button clicked', async () => {
      const user = userEvent.setup();
      render(<ChatHeader {...defaultProps} />);
      
      await user.click(screen.getByRole('button', { name: /open help dialog/i }));
      
      expect(defaultProps.onOpenHelp).toHaveBeenCalledTimes(1);
    });

    it('calls onOpenSettings when settings button clicked', async () => {
      const user = userEvent.setup();
      render(<ChatHeader {...defaultProps} />);
      
      await user.click(screen.getByRole('button', { name: /open ai settings/i }));
      
      expect(defaultProps.onOpenSettings).toHaveBeenCalledTimes(1);
    });

    it('calls onClearChat when clear button clicked', async () => {
      const user = userEvent.setup();
      render(<ChatHeader {...defaultProps} hasMessages={true} />);
      
      await user.click(screen.getByTitle('Clear chat'));
      
      expect(defaultProps.onClearChat).toHaveBeenCalledTimes(1);
    });

    it('calls onResponseModeChange when mode selector is used', async () => {
      const user = userEvent.setup();
      render(<ChatHeader {...defaultProps} />);
      
      await user.click(screen.getByTestId('response-mode-selector'));
      
      expect(defaultProps.onResponseModeChange).toHaveBeenCalledWith('concise');
    });
  });

  describe('sessions panel state', () => {
    it('shows "Show history" title when panel is closed', () => {
      render(<ChatHeader {...defaultProps} isSessionsPanelOpen={false} />);
      
      expect(screen.getByTitle('Show history')).toBeInTheDocument();
    });

    it('shows "Hide history" title when panel is open', () => {
      render(<ChatHeader {...defaultProps} isSessionsPanelOpen={true} />);
      
      expect(screen.getByTitle('Hide history')).toBeInTheDocument();
    });
  });
});
