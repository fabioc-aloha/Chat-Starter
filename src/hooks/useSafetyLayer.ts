/**
 * useSafetyLayer Hook
 * 
 * Provides safety layer integration for tool execution in chat.
 * Manages risk assessment, confirmations, and action approvals.
 */

import { useState, useCallback, useEffect } from 'react';
import {
  type RiskLevel,
  type SafetyCheckResult,
  type ActionPreview,
  type PendingAction,
  type ToolSafetyConfig,
  checkToolSafety,
  assessArgumentRisk,
  createPendingAction,
  approvePendingAction,
  rejectPendingAction,
  getAllPendingActions,
  generatePreview,
  registerToolSafety,
  SAFETY_REQUIREMENTS,
} from '../services/safetyLayer';

// ============================================================================
// Types
// ============================================================================

export interface SafetyLayerState {
  /** Whether safety layer is enabled */
  enabled: boolean;
  /** Current pending action awaiting confirmation */
  currentAction: PendingAction | null;
  /** Safety check result for current action */
  currentCheck: SafetyCheckResult | null;
  /** Preview for current action */
  currentPreview: ActionPreview | null;
  /** Whether the confirmation modal should be shown */
  showConfirmation: boolean;
  /** Loading state for preview generation */
  isLoadingPreview: boolean;
}

export interface SafetyLayerOptions {
  /** Enable safety layer (default: true) */
  enabled?: boolean;
  /** User has completed MFA */
  userHasMFA?: boolean;
  /** User is a manager/admin */
  userIsManager?: boolean;
  /** Action expiration in minutes (default: 5) */
  expirationMinutes?: number;
  /** Auto-approve low risk actions (default: true) */
  autoApproveLowRisk?: boolean;
  /** Custom tool safety configurations */
  customToolConfigs?: ToolSafetyConfig[];
  /** Callback when action is auto-approved */
  onAutoApprove?: (toolName: string, args: Record<string, unknown>) => void;
  /** Callback when confirmation is required */
  onConfirmationRequired?: (action: PendingAction, check: SafetyCheckResult) => void;
  /** Callback when action is blocked */
  onBlocked?: (toolName: string, reason: string) => void;
}

export interface SafetyLayerActions {
  /** Check if a tool execution is safe */
  checkSafety: (toolName: string, args: Record<string, unknown>) => Promise<{
    approved: boolean;
    needsConfirmation: boolean;
    safetyCheck: SafetyCheckResult;
  }>;
  /** Request execution of a tool (may require confirmation) */
  requestExecution: (toolName: string, args: Record<string, unknown>) => Promise<{
    approved: boolean;
    pendingAction?: PendingAction;
  }>;
  /** Approve the current pending action */
  approveAction: () => Promise<boolean>;
  /** Reject the current pending action */
  rejectAction: () => void;
  /** Close the confirmation modal */
  closeConfirmation: () => void;
  /** Get all pending actions */
  getPendingActions: () => PendingAction[];
  /** Register custom tool safety config */
  registerToolConfig: (config: ToolSafetyConfig) => void;
  /** Enable/disable safety layer */
  setEnabled: (enabled: boolean) => void;
}

// ============================================================================
// Hook Implementation
// ============================================================================

export function useSafetyLayer(options: SafetyLayerOptions = {}): [SafetyLayerState, SafetyLayerActions] {
  const {
    enabled: initialEnabled = true,
    userHasMFA = false,
    userIsManager = false,
    expirationMinutes = 5,
    autoApproveLowRisk = true,
    customToolConfigs = [],
    onAutoApprove,
    onConfirmationRequired,
    onBlocked,
  } = options;

  // Register custom configs on mount
  useEffect(() => {
    customToolConfigs.forEach(config => registerToolSafety(config));
  }, [customToolConfigs]);

  // State
  const [enabled, setEnabled] = useState(initialEnabled);
  const [currentAction, setCurrentAction] = useState<PendingAction | null>(null);
  const [currentCheck, setCurrentCheck] = useState<SafetyCheckResult | null>(null);
  const [currentPreview, setCurrentPreview] = useState<ActionPreview | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  // Check safety of a tool execution
  const checkSafety = useCallback(async (
    toolName: string,
    args: Record<string, unknown>
  ): Promise<{
    approved: boolean;
    needsConfirmation: boolean;
    safetyCheck: SafetyCheckResult;
  }> => {
    if (!enabled) {
      return {
        approved: true,
        needsConfirmation: false,
        safetyCheck: {
          approved: true,
          riskLevel: 'low',
          requirements: SAFETY_REQUIREMENTS.low,
          warnings: [],
          requiredActions: [],
        },
      };
    }

    // Assess risk from arguments
    const assessedRisk = assessArgumentRisk(toolName, args);
    
    // Perform safety check
    const safetyCheck = checkToolSafety(toolName, args, {
      userHasMFA,
      userIsManager,
    });

    // Use the higher of base and assessed risk
    const effectiveRisk = getHigherRisk(safetyCheck.riskLevel, assessedRisk);
    if (effectiveRisk !== safetyCheck.riskLevel) {
      safetyCheck.riskLevel = effectiveRisk;
      safetyCheck.requirements = SAFETY_REQUIREMENTS[effectiveRisk];
      safetyCheck.approved = false;
    }

    // Determine if auto-approve
    const canAutoApprove = autoApproveLowRisk && 
      safetyCheck.riskLevel === 'low' && 
      !safetyCheck.blockedReason;

    return {
      approved: canAutoApprove,
      needsConfirmation: !canAutoApprove && !safetyCheck.blockedReason,
      safetyCheck,
    };
  }, [enabled, userHasMFA, userIsManager, autoApproveLowRisk]);

  // Request execution of a tool
  const requestExecution = useCallback(async (
    toolName: string,
    args: Record<string, unknown>
  ): Promise<{
    approved: boolean;
    pendingAction?: PendingAction;
  }> => {
    const { approved, needsConfirmation, safetyCheck } = await checkSafety(toolName, args);

    // If blocked, notify and return
    if (safetyCheck.blockedReason) {
      onBlocked?.(toolName, safetyCheck.blockedReason);
      return { approved: false };
    }

    // If auto-approved, execute
    if (approved) {
      onAutoApprove?.(toolName, args);
      return { approved: true };
    }

    // Create pending action and show confirmation
    if (needsConfirmation) {
      const pendingAction = createPendingAction(
        toolName,
        args,
        safetyCheck.riskLevel,
        expirationMinutes
      );

      setCurrentAction(pendingAction);
      setCurrentCheck(safetyCheck);
      setShowConfirmation(true);

      // Generate preview if required
      if (safetyCheck.requirements.requiresPreview) {
        setIsLoadingPreview(true);
        try {
          const preview = await generatePreview(toolName, args);
          setCurrentPreview(preview);
          pendingAction.preview = preview ?? undefined;
        } finally {
          setIsLoadingPreview(false);
        }
      }

      onConfirmationRequired?.(pendingAction, safetyCheck);
      return { approved: false, pendingAction };
    }

    return { approved: false };
  }, [checkSafety, expirationMinutes, onAutoApprove, onBlocked, onConfirmationRequired]);

  // Approve current action
  const approveAction = useCallback(async (): Promise<boolean> => {
    if (!currentAction) return false;

    const success = approvePendingAction(currentAction.id);
    if (success) {
      setShowConfirmation(false);
      setCurrentAction(null);
      setCurrentCheck(null);
      setCurrentPreview(null);
    }
    return success;
  }, [currentAction]);

  // Reject current action
  const rejectAction = useCallback(() => {
    if (currentAction) {
      rejectPendingAction(currentAction.id);
    }
    setShowConfirmation(false);
    setCurrentAction(null);
    setCurrentCheck(null);
    setCurrentPreview(null);
  }, [currentAction]);

  // Close confirmation
  const closeConfirmation = useCallback(() => {
    setShowConfirmation(false);
  }, []);

  // Get pending actions
  const getPendingActionsCallback = useCallback(() => {
    return getAllPendingActions();
  }, []);

  // Register tool config
  const registerToolConfig = useCallback((config: ToolSafetyConfig) => {
    registerToolSafety(config);
  }, []);

  // State object
  const state: SafetyLayerState = {
    enabled,
    currentAction,
    currentCheck,
    currentPreview,
    showConfirmation,
    isLoadingPreview,
  };

  // Actions object
  const actions: SafetyLayerActions = {
    checkSafety,
    requestExecution,
    approveAction,
    rejectAction,
    closeConfirmation,
    getPendingActions: getPendingActionsCallback,
    registerToolConfig,
    setEnabled,
  };

  return [state, actions];
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Compare risk levels and return the higher one
 */
function getHigherRisk(a: RiskLevel, b: RiskLevel): RiskLevel {
  const levels: RiskLevel[] = ['low', 'medium', 'high', 'critical'];
  const idxA = levels.indexOf(a);
  const idxB = levels.indexOf(b);
  return levels[Math.max(idxA, idxB)];
}

/**
 * Tool execution result for safety layer
 */
export interface SafeToolResult {
  success: boolean;
  data: unknown;
  error?: string;
}

/**
 * Create a tool executor wrapper with safety layer
 */
export function createSafeToolExecutor(
  safetyActions: SafetyLayerActions,
  executor: (toolName: string, args: Record<string, unknown>) => Promise<SafeToolResult>
): (toolName: string, args: Record<string, unknown>) => Promise<SafeToolResult | null> {
  return async (toolName: string, args: Record<string, unknown>): Promise<SafeToolResult | null> => {
    const { approved, pendingAction } = await safetyActions.requestExecution(toolName, args);
    
    if (approved) {
      return executor(toolName, args);
    }
    
    if (pendingAction) {
      // Return a pending result - actual execution happens after approval
      return null;
    }
    
    // Blocked
    return {
      success: false,
      data: null,
      error: 'Action blocked by safety layer',
    };
  };
}

export default useSafetyLayer;
