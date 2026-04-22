import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ResponseModeSelector } from './ResponseModeSelector';

// Mock the responseModes service with actual ResponseMode types
vi.mock('../services/responseModes', () => ({
  responseModes: [
    { id: 'concise', name: 'Concise', icon: '📝', shortDescription: 'Brief responses' },
    { id: 'detailed', name: 'Detailed', icon: '📚', shortDescription: 'Thorough responses' },
    { id: 'technical', name: 'Technical', icon: '⚙️', shortDescription: 'Technical detail' },
    { id: 'executive', name: 'Executive', icon: '📊', shortDescription: 'High-level summary' },
  ],
}));

describe('ResponseModeSelector', () => {
  const mockOnChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('compact mode', () => {
    it('renders current mode name and icon', () => {
      render(
        <ResponseModeSelector 
          mode="detailed" 
          onChange={mockOnChange} 
          compact 
        />
      );
      
      expect(screen.getByText('📚')).toBeInTheDocument();
      expect(screen.getByText('Detailed')).toBeInTheDocument();
    });

    it('has aria-haspopup attribute', () => {
      render(
        <ResponseModeSelector 
          mode="detailed" 
          onChange={mockOnChange} 
          compact 
        />
      );
      
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-haspopup', 'listbox');
    });

    it('has aria-expanded false when closed', () => {
      render(
        <ResponseModeSelector 
          mode="detailed" 
          onChange={mockOnChange} 
          compact 
        />
      );
      
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });

    it('opens dropdown when clicked', async () => {
      const user = userEvent.setup();
      render(
        <ResponseModeSelector 
          mode="detailed" 
          onChange={mockOnChange} 
          compact 
        />
      );
      
      await user.click(screen.getByRole('button'));
      
      // Dropdown should now be visible
      expect(screen.getByRole('listbox')).toBeInTheDocument();
    });

    it('has aria-expanded true when open', async () => {
      const user = userEvent.setup();
      render(
        <ResponseModeSelector 
          mode="detailed" 
          onChange={mockOnChange} 
          compact 
        />
      );
      
      const button = screen.getByRole('button');
      await user.click(button);
      
      expect(button).toHaveAttribute('aria-expanded', 'true');
    });

    it('shows all modes in dropdown', async () => {
      const user = userEvent.setup();
      render(
        <ResponseModeSelector 
          mode="concise"  // Use concise so it doesn't show in the button
          onChange={mockOnChange} 
          compact 
        />
      );
      
      await user.click(screen.getByRole('button'));
      
      // Check using role=option since they're unique
      const options = screen.getAllByRole('option');
      expect(options).toHaveLength(4);
      expect(screen.getByRole('option', { name: /concise/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /detailed/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /technical/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /executive/i })).toBeInTheDocument();
    });

    it('calls onChange when mode is selected', async () => {
      const user = userEvent.setup();
      render(
        <ResponseModeSelector 
          mode="detailed" 
          onChange={mockOnChange} 
          compact 
        />
      );
      
      await user.click(screen.getByRole('button'));
      await user.click(screen.getByRole('option', { name: /concise/i }));
      
      expect(mockOnChange).toHaveBeenCalledWith('concise');
    });

    it('closes dropdown after selection', async () => {
      const user = userEvent.setup();
      render(
        <ResponseModeSelector 
          mode="detailed" 
          onChange={mockOnChange} 
          compact 
        />
      );
      
      await user.click(screen.getByRole('button'));
      await user.click(screen.getByRole('option', { name: /concise/i }));
      
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('marks current mode as selected', async () => {
      const user = userEvent.setup();
      render(
        <ResponseModeSelector 
          mode="detailed" 
          onChange={mockOnChange} 
          compact 
        />
      );
      
      await user.click(screen.getByRole('button'));
      
      const detailedOption = screen.getByRole('option', { name: /detailed/i });
      expect(detailedOption).toHaveAttribute('aria-selected', 'true');
    });
  });

  describe('full width mode', () => {
    it('renders label', () => {
      render(
        <ResponseModeSelector 
          mode="detailed" 
          onChange={mockOnChange} 
          compact={false} 
        />
      );
      
      expect(screen.getByText('Response Style')).toBeInTheDocument();
    });

    it('renders all mode buttons', () => {
      render(
        <ResponseModeSelector 
          mode="detailed" 
          onChange={mockOnChange} 
          compact={false} 
        />
      );
      
      // All modes should be visible as buttons
      const buttons = screen.getAllByRole('button');
      expect(buttons).toHaveLength(4);
    });

    it('highlights current mode', () => {
      render(
        <ResponseModeSelector 
          mode="detailed" 
          onChange={mockOnChange} 
          compact={false} 
        />
      );
      
      // Find the button containing "Detailed" text
      const detailedButton = screen.getByRole('button', { name: /detailed/i });
      expect(detailedButton).toHaveClass('border-blue-500');
    });

    it('calls onChange when different mode is clicked', async () => {
      const user = userEvent.setup();
      render(
        <ResponseModeSelector 
          mode="detailed" 
          onChange={mockOnChange} 
          compact={false} 
        />
      );
      
      await user.click(screen.getByRole('button', { name: /technical/i }));
      
      expect(mockOnChange).toHaveBeenCalledWith('technical');
    });
  });
});
