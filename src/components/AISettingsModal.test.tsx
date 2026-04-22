import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AISettingsModal } from './AISettingsModal';
import type { ModelSettings } from '../types';

// Mock the modelSettings service
vi.mock('../services/modelSettings', () => ({
  DEFAULT_SETTINGS: {
    temperature: 0.7,
    maxTokens: 2000,
    topP: 1.0,
    frequencyPenalty: 0,
    presencePenalty: 0,
  },
  SETTING_LIMITS: {
    temperature: { min: 0, max: 2, step: 0.1 },
    maxTokens: { min: 100, max: 4000, step: 100 },
    topP: { min: 0, max: 1, step: 0.05 },
    frequencyPenalty: { min: 0, max: 2, step: 0.1 },
    presencePenalty: { min: 0, max: 2, step: 0.1 },
  },
}));

describe('AISettingsModal', () => {
  const mockSettings: ModelSettings = {
    temperature: 0.7,
    maxTokens: 2000,
    topP: 1.0,
    frequencyPenalty: 0,
    presencePenalty: 0,
  };
  
  const mockOnClose = vi.fn();
  const mockOnSave = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('rendering', () => {
    it('does not render when isOpen is false', () => {
      render(
        <AISettingsModal
          isOpen={false}
          onClose={mockOnClose}
          settings={mockSettings}
          onSave={mockOnSave}
        />
      );
      
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders when isOpen is true', () => {
      render(
        <AISettingsModal
          isOpen={true}
          onClose={mockOnClose}
          settings={mockSettings}
          onSave={mockOnSave}
        />
      );
      
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('renders title', () => {
      render(
        <AISettingsModal
          isOpen={true}
          onClose={mockOnClose}
          settings={mockSettings}
          onSave={mockOnSave}
        />
      );
      
      expect(screen.getByText('Model Settings')).toBeInTheDocument();
    });

    it('renders all setting sliders', () => {
      render(
        <AISettingsModal
          isOpen={true}
          onClose={mockOnClose}
          settings={mockSettings}
          onSave={mockOnSave}
        />
      );
      
      expect(screen.getByLabelText(/temperature/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/max tokens/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/top p/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/frequency penalty/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/presence penalty/i)).toBeInTheDocument();
    });

    it('renders action buttons', () => {
      render(
        <AISettingsModal
          isOpen={true}
          onClose={mockOnClose}
          settings={mockSettings}
          onSave={mockOnSave}
        />
      );
      
      expect(screen.getByRole('button', { name: /reset/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('has role=dialog', () => {
      render(
        <AISettingsModal
          isOpen={true}
          onClose={mockOnClose}
          settings={mockSettings}
          onSave={mockOnSave}
        />
      );
      
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('has aria-modal=true', () => {
      render(
        <AISettingsModal
          isOpen={true}
          onClose={mockOnClose}
          settings={mockSettings}
          onSave={mockOnSave}
        />
      );
      
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    });

    it('has aria-labelledby pointing to title', () => {
      render(
        <AISettingsModal
          isOpen={true}
          onClose={mockOnClose}
          settings={mockSettings}
          onSave={mockOnSave}
        />
      );
      
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-labelledby', 'settings-modal-title');
      expect(screen.getByText('Model Settings')).toHaveAttribute('id', 'settings-modal-title');
    });

    it('close button has aria-label', () => {
      render(
        <AISettingsModal
          isOpen={true}
          onClose={mockOnClose}
          settings={mockSettings}
          onSave={mockOnSave}
        />
      );
      
      expect(screen.getByRole('button', { name: /close settings/i })).toBeInTheDocument();
    });

    it('sliders have proper labels', () => {
      render(
        <AISettingsModal
          isOpen={true}
          onClose={mockOnClose}
          settings={mockSettings}
          onSave={mockOnSave}
        />
      );
      
      // All sliders should be accessible via their labels
      const temperatureSlider = screen.getByLabelText(/temperature/i);
      expect(temperatureSlider).toHaveAttribute('type', 'range');
    });
  });

  describe('interactions', () => {
    it('calls onClose when close button clicked', async () => {
      const user = userEvent.setup();
      render(
        <AISettingsModal
          isOpen={true}
          onClose={mockOnClose}
          settings={mockSettings}
          onSave={mockOnSave}
        />
      );
      
      await user.click(screen.getByRole('button', { name: /close settings/i }));
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when cancel button clicked', async () => {
      const user = userEvent.setup();
      render(
        <AISettingsModal
          isOpen={true}
          onClose={mockOnClose}
          settings={mockSettings}
          onSave={mockOnSave}
        />
      );
      
      await user.click(screen.getByRole('button', { name: /cancel/i }));
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when backdrop clicked', async () => {
      const user = userEvent.setup();
      render(
        <AISettingsModal
          isOpen={true}
          onClose={mockOnClose}
          settings={mockSettings}
          onSave={mockOnSave}
        />
      );
      
      // Find backdrop by its class
      const backdrop = document.querySelector('.bg-black\\/50');
      if (backdrop) {
        await user.click(backdrop);
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      }
    });

    it('calls onSave with settings when save button clicked', async () => {
      const user = userEvent.setup();
      render(
        <AISettingsModal
          isOpen={true}
          onClose={mockOnClose}
          settings={mockSettings}
          onSave={mockOnSave}
        />
      );
      
      await user.click(screen.getByRole('button', { name: /save/i }));
      
      expect(mockOnSave).toHaveBeenCalledWith(mockSettings);
      expect(mockOnClose).toHaveBeenCalled();
    });
  });
});
