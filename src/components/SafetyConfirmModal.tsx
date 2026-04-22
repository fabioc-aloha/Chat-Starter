/**
 * Safety Confirmation Modal Component
 * 
 * Displays detailed safety information and confirmation UI for risky actions.
 * Supports all risk levels from low to critical with appropriate controls.
 */

import { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Shield,
  ShieldAlert,
  ShieldCheck,
  X,
  Eye,
  Clock,
  CheckCircle2,
  XCircle,
  Lock,
  UserCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type {
  RiskLevel,
  SafetyCheckResult,
  ActionPreview,
  PendingAction,
  ResourceImpact,
} from '../services/safetyLayer';
import { getRiskBadge, formatRiskLevel } from '../services/safetyLayer';

// ============================================================================
// Types
// ============================================================================

interface SafetyConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  onReject: () => void;
  toolName: string;
  toolArgs: Record<string, unknown>;
  safetyCheck: SafetyCheckResult;
  preview?: ActionPreview | null;
  isLoading?: boolean;
  pendingAction?: PendingAction;
}

// ============================================================================
// Risk Level Icon Component
// ============================================================================

function RiskIcon({ level, className = 'w-6 h-6' }: { level: RiskLevel; className?: string }) {
  switch (level) {
    case 'low':
      return <ShieldCheck className={`${className} text-green-500`} />;
    case 'medium':
      return <Shield className={`${className} text-yellow-500`} />;
    case 'high':
      return <ShieldAlert className={`${className} text-orange-500`} />;
    case 'critical':
      return <AlertTriangle className={`${className} text-red-500`} />;
  }
}

// ============================================================================
// Resource Impact List
// ============================================================================

function ResourceImpactList({ impacts }: { impacts: ResourceImpact[] }) {
  return (
    <div className="space-y-2">
      {impacts.map((impact, idx) => (
        <div
          key={idx}
          className="flex items-start gap-3 p-2 rounded bg-gray-50 dark:bg-gray-800/50"
        >
          <div className={`
            px-2 py-0.5 rounded text-xs font-medium
            ${impact.action === 'delete' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : ''}
            ${impact.action === 'create' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : ''}
            ${impact.action === 'update' || impact.action === 'modify' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : ''}
          `}>
            {impact.action.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {impact.resourceType}: {impact.resourceName}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {impact.details}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// Expiration Timer
// ============================================================================

function ExpirationTimer({ expiresAt }: { expiresAt: Date }) {
  const [remaining, setRemaining] = useState<string>('');

  useEffect(() => {
    const updateRemaining = () => {
      const now = new Date();
      const diff = expiresAt.getTime() - now.getTime();
      
      if (diff <= 0) {
        setRemaining('Expired');
        return;
      }
      
      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setRemaining(`${minutes}:${seconds.toString().padStart(2, '0')}`);
    };

    updateRemaining();
    const interval = setInterval(updateRemaining, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  const isExpired = remaining === 'Expired';

  return (
    <div className={`flex items-center gap-1.5 text-sm ${isExpired ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'}`}>
      <Clock className="w-4 h-4" />
      <span>{isExpired ? 'Confirmation expired' : `Expires in ${remaining}`}</span>
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export function SafetyConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  onReject,
  toolName,
  toolArgs,
  safetyCheck,
  preview,
  isLoading,
  pendingAction,
}: SafetyConfirmModalProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const requirements = safetyCheck.requirements;
  const badge = getRiskBadge(safetyCheck.riskLevel);

  // For critical actions, require typing confirmation
  const requiresTypeConfirm = safetyCheck.riskLevel === 'critical';
  const confirmPhrase = `delete ${toolName}`;
  const canConfirm = !requiresTypeConfirm || confirmText.toLowerCase() === confirmPhrase.toLowerCase();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className={`px-6 py-4 border-b border-gray-200 dark:border-gray-700 ${badge.bg}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <RiskIcon level={safetyCheck.riskLevel} className="w-7 h-7" />
              <div>
                <h2 className={`text-lg font-semibold ${badge.text}`}>
                  {formatRiskLevel(safetyCheck.riskLevel)}
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {requirements.description}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              title="Close safety confirmation"
              aria-label="Close safety confirmation"
              className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 overflow-y-auto max-h-[60vh]">
          {/* Action Summary */}
          <div className="mb-4">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
              Action Requested
            </h3>
            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <code className="text-sm font-mono text-blue-600 dark:text-blue-400">
                {toolName}
              </code>
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="ml-2 text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                {showDetails ? <ChevronUp className="w-4 h-4 inline" /> : <ChevronDown className="w-4 h-4 inline" />}
                {showDetails ? 'Hide' : 'Show'} parameters
              </button>
              {showDetails && (
                <pre className="mt-2 text-xs text-gray-600 dark:text-gray-400 overflow-x-auto">
                  {JSON.stringify(toolArgs, null, 2)}
                </pre>
              )}
            </div>
          </div>

          {/* Warnings */}
          {safetyCheck.warnings.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                Warnings
              </h3>
              <div className="space-y-2">
                {safetyCheck.warnings.map((warning, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg"
                  >
                    <AlertTriangle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 shrink-0 mt-0.5" />
                    <span className="text-sm text-yellow-800 dark:text-yellow-200">{warning}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Preview */}
          {preview && requirements.requiresPreview && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Action Preview
              </h3>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-3">
                <p className="text-sm text-gray-700 dark:text-gray-300">{preview.summary}</p>
                
                {preview.affectedResources.length > 0 && (
                  <div>
                    <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                      Affected Resources
                    </div>
                    <ResourceImpactList impacts={preview.affectedResources} />
                  </div>
                )}

                <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                  <span>Duration: {preview.estimatedDuration}</span>
                  <span className={preview.rollbackPossible ? 'text-green-600' : 'text-red-600'}>
                    {preview.rollbackPossible ? '✓ Reversible' : '✗ Irreversible'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Required Actions */}
          {safetyCheck.requiredActions.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                Requirements
              </h3>
              <div className="space-y-2">
                {safetyCheck.requiredActions.map((action, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    {action.includes('MFA') && <Lock className="w-4 h-4 text-orange-500" />}
                    {action.includes('Manager') && <UserCheck className="w-4 h-4 text-purple-500" />}
                    {action.includes('confirmation') && <CheckCircle2 className="w-4 h-4 text-blue-500" />}
                    {action.includes('Preview') && <Eye className="w-4 h-4 text-green-500" />}
                    <span>{action}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Critical confirmation input */}
          {requiresTypeConfirm && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Type <code className="px-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded">
                  {confirmPhrase}
                </code> to confirm
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder={confirmPhrase}
              />
            </div>
          )}

          {/* Expiration timer */}
          {pendingAction && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <ExpirationTimer expiresAt={pendingAction.expiresAt} />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={onReject}
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
            >
              <XCircle className="w-4 h-4 inline mr-2" />
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading || !canConfirm || !!safetyCheck.blockedReason}
              className={`
                px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed
                ${safetyCheck.riskLevel === 'critical' 
                  ? 'bg-red-600 hover:bg-red-700' 
                  : safetyCheck.riskLevel === 'high'
                    ? 'bg-orange-600 hover:bg-orange-700'
                    : 'bg-blue-600 hover:bg-blue-700'
                }
              `}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Processing...
                </span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 inline mr-2" />
                  {safetyCheck.riskLevel === 'critical' ? 'Confirm Dangerous Action' : 'Confirm'}
                </>
              )}
            </button>
          </div>

          {/* Blocked reason */}
          {safetyCheck.blockedReason && (
            <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <div className="flex items-center gap-2 text-sm text-red-700 dark:text-red-400">
                <Lock className="w-4 h-4" />
                <span>{safetyCheck.blockedReason}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SafetyConfirmModal;
