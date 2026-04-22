/**
 * ExecutionConfirmModal Component
 * 
 * Confirmation dialog for potentially destructive tool operations.
 */

import { AlertTriangle, X, Play, Ban } from 'lucide-react';

interface ExecutionConfirmModalProps {
  isOpen: boolean;
  toolName: string;
  toolDescription: string;
  parameters: Record<string, unknown>;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ExecutionConfirmModal({
  isOpen,
  toolName,
  toolDescription,
  parameters,
  onConfirm,
  onCancel,
}: ExecutionConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Modal */}
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="execution-modal-title"
        aria-describedby="execution-modal-warning"
        className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 max-w-lg w-full mx-4 overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center gap-3 p-5 border-b border-gray-200 dark:border-gray-800 bg-amber-50 dark:bg-amber-900/20">
          <div className="p-2.5 bg-amber-100 dark:bg-amber-900/40 rounded-xl">
            <AlertTriangle className="h-6 w-6 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <h3 id="execution-modal-title" className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Confirm Execution
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              This action requires your approval
            </p>
          </div>
          <button
            onClick={onCancel}
            aria-label="Close confirmation"
            className="ml-auto p-1.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {/* Tool Info */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Tool
            </div>
            <div className="flex items-center gap-2">
              <code className="px-2.5 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-mono">
                {toolName}
              </code>
            </div>
          </div>

          {/* Description */}
          {toolDescription && (
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Description
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {toolDescription}
              </p>
            </div>
          )}

          {/* Parameters */}
          {Object.keys(parameters).length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Parameters
              </div>
              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 max-h-40 overflow-y-auto">
                <pre className="text-xs text-gray-600 dark:text-gray-400 font-mono whitespace-pre-wrap break-all">
                  {JSON.stringify(parameters, null, 2)}
                </pre>
              </div>
            </div>
          )}

          {/* Warning */}
          <div id="execution-modal-warning" className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-amber-800 dark:text-amber-200">
              This tool may make changes that cannot be undone. Please review carefully before proceeding.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 p-5 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <button
            onClick={onCancel}
            className="flex items-center gap-2 px-4 py-2.5 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 font-medium transition-all"
          >
            <Ban className="h-4 w-4" />
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex items-center gap-2 px-4 py-2.5 text-white bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 font-medium transition-all"
          >
            <Play className="h-4 w-4" />
            Execute
          </button>
        </div>
      </div>
    </div>
  );
}

export default ExecutionConfirmModal;
