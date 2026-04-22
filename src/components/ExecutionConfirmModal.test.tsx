import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExecutionConfirmModal } from './ExecutionConfirmModal';

describe('ExecutionConfirmModal', () => {
  const defaultProps = {
    isOpen: true,
    toolName: 'delete_file',
    toolDescription: 'Deletes a file from the filesystem',
    parameters: { path: '/test/file.txt' },
    onConfirm: vi.fn(),
    onCancel: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('rendering', () => {
    it('does not render when isOpen is false', () => {
      render(
        <ExecutionConfirmModal
          {...defaultProps}
          isOpen={false}
        />
      );
      
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });

    it('renders when isOpen is true', () => {
      render(<ExecutionConfirmModal {...defaultProps} />);
      
      expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    });

    it('displays tool name', () => {
      render(<ExecutionConfirmModal {...defaultProps} />);
      
      expect(screen.getByText('delete_file')).toBeInTheDocument();
    });

    it('displays tool description', () => {
      render(<ExecutionConfirmModal {...defaultProps} />);
      
      expect(screen.getByText('Deletes a file from the filesystem')).toBeInTheDocument();
    });

    it('displays parameters as JSON', () => {
      render(<ExecutionConfirmModal {...defaultProps} />);
      
      expect(screen.getByText(/"path"/)).toBeInTheDocument();
      expect(screen.getByText(/\/test\/file.txt/)).toBeInTheDocument();
    });

    it('displays warning message', () => {
      render(<ExecutionConfirmModal {...defaultProps} />);
      
      expect(screen.getByText(/cannot be undone/i)).toBeInTheDocument();
    });

    it('does not show parameters section when empty', () => {
      render(
        <ExecutionConfirmModal
          {...defaultProps}
          parameters={{}}
        />
      );
      
      expect(screen.queryByText('Parameters')).not.toBeInTheDocument();
    });

    it('does not show description section when empty', () => {
      render(
        <ExecutionConfirmModal
          {...defaultProps}
          toolDescription=""
        />
      );
      
      expect(screen.queryByText('Description')).not.toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('has role=alertdialog', () => {
      render(<ExecutionConfirmModal {...defaultProps} />);
      
      expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    });

    it('has aria-modal=true', () => {
      render(<ExecutionConfirmModal {...defaultProps} />);
      
      expect(screen.getByRole('alertdialog')).toHaveAttribute('aria-modal', 'true');
    });

    it('has aria-labelledby pointing to title', () => {
      render(<ExecutionConfirmModal {...defaultProps} />);
      
      expect(screen.getByRole('alertdialog')).toHaveAttribute('aria-labelledby', 'execution-modal-title');
    });

    it('has aria-describedby pointing to warning', () => {
      render(<ExecutionConfirmModal {...defaultProps} />);
      
      expect(screen.getByRole('alertdialog')).toHaveAttribute('aria-describedby', 'execution-modal-warning');
    });

    it('close button has aria-label', () => {
      render(<ExecutionConfirmModal {...defaultProps} />);
      
      expect(screen.getByRole('button', { name: /close confirmation/i })).toBeInTheDocument();
    });
  });

  describe('interactions', () => {
    it('calls onCancel when close button clicked', async () => {
      const user = userEvent.setup();
      render(<ExecutionConfirmModal {...defaultProps} />);
      
      await user.click(screen.getByRole('button', { name: /close confirmation/i }));
      
      expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
    });

    it('calls onCancel when cancel button clicked', async () => {
      const user = userEvent.setup();
      render(<ExecutionConfirmModal {...defaultProps} />);
      
      await user.click(screen.getByRole('button', { name: /cancel/i }));
      
      expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
    });

    it('calls onConfirm when execute button clicked', async () => {
      const user = userEvent.setup();
      render(<ExecutionConfirmModal {...defaultProps} />);
      
      await user.click(screen.getByRole('button', { name: /execute/i }));
      
      expect(defaultProps.onConfirm).toHaveBeenCalledTimes(1);
    });

    it('calls onCancel when backdrop clicked', async () => {
      const user = userEvent.setup();
      render(<ExecutionConfirmModal {...defaultProps} />);
      
      const backdrop = document.querySelector('.bg-black\\/50');
      if (backdrop) {
        await user.click(backdrop);
        expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
      }
    });
  });
});
