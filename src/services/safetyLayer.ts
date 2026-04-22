/**
 * Safety Layer Service
 * 
 * Provides risk assessment and confirmation controls for AI-driven actions.
 * Implements a tiered safety system from auto-execute to multi-factor approval.
 */

// ============================================================================
// Types
// ============================================================================

/**
 * Risk levels for tool actions
 */
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

/**
 * Safety requirement based on risk level
 */
export interface SafetyRequirement {
  level: RiskLevel;
  requiresConfirmation: boolean;
  requiresPreview: boolean;
  requiresMFA: boolean;
  requiresManagerApproval: boolean;
  autoExecute: boolean;
  description: string;
  color: string;
  icon: string;
}

/**
 * Tool safety configuration
 */
export interface ToolSafetyConfig {
  toolName: string;
  riskLevel: RiskLevel;
  category: 'read' | 'create' | 'update' | 'delete' | 'admin';
  affectedResources: string[];
  reversible: boolean;
  estimatedImpact: string;
  customWarning?: string;
}

/**
 * Safety check result
 */
export interface SafetyCheckResult {
  approved: boolean;
  riskLevel: RiskLevel;
  requirements: SafetyRequirement;
  warnings: string[];
  blockedReason?: string;
  requiredActions: string[];
}

/**
 * Pending action awaiting approval
 */
export interface PendingAction {
  id: string;
  toolName: string;
  args: Record<string, unknown>;
  riskLevel: RiskLevel;
  timestamp: Date;
  expiresAt: Date;
  preview?: ActionPreview;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
}

/**
 * Preview of action effects
 */
export interface ActionPreview {
  summary: string;
  affectedResources: ResourceImpact[];
  estimatedDuration: string;
  rollbackPossible: boolean;
  rollbackSteps?: string[];
}

/**
 * Resource impact description
 */
export interface ResourceImpact {
  resourceType: string;
  resourceName: string;
  action: 'create' | 'update' | 'delete' | 'modify';
  details: string;
}

// ============================================================================
// Safety Level Definitions
// ============================================================================

export const SAFETY_REQUIREMENTS: Record<RiskLevel, SafetyRequirement> = {
  low: {
    level: 'low',
    requiresConfirmation: false,
    requiresPreview: false,
    requiresMFA: false,
    requiresManagerApproval: false,
    autoExecute: true,
    description: 'Safe to auto-execute',
    color: 'green',
    icon: '🟢',
  },
  medium: {
    level: 'medium',
    requiresConfirmation: true,
    requiresPreview: false,
    requiresMFA: false,
    requiresManagerApproval: false,
    autoExecute: false,
    description: 'Requires single confirmation',
    color: 'yellow',
    icon: '🟡',
  },
  high: {
    level: 'high',
    requiresConfirmation: true,
    requiresPreview: true,
    requiresMFA: false,
    requiresManagerApproval: false,
    autoExecute: false,
    description: 'Requires confirmation with preview',
    color: 'orange',
    icon: '🟠',
  },
  critical: {
    level: 'critical',
    requiresConfirmation: true,
    requiresPreview: true,
    requiresMFA: true,
    requiresManagerApproval: true,
    autoExecute: false,
    description: 'Requires MFA and manager approval',
    color: 'red',
    icon: '🔴',
  },
};

// ============================================================================
// Default Tool Safety Configurations
// ============================================================================

/**
 * Default safety configurations for common operations.
 * Customize this for your application's specific tools.
 */
export const DEFAULT_TOOL_SAFETY: ToolSafetyConfig[] = [
  // Low Risk - Auto-execute
  {
    toolName: 'search',
    riskLevel: 'low',
    category: 'read',
    affectedResources: [],
    reversible: true,
    estimatedImpact: 'None - read-only operation',
  },
  {
    toolName: 'get_info',
    riskLevel: 'low',
    category: 'read',
    affectedResources: [],
    reversible: true,
    estimatedImpact: 'None - read-only operation',
  },
  {
    toolName: 'add_tags',
    riskLevel: 'low',
    category: 'update',
    affectedResources: ['tags'],
    reversible: true,
    estimatedImpact: 'Minimal - metadata change only',
  },
  {
    toolName: 'update_description',
    riskLevel: 'low',
    category: 'update',
    affectedResources: ['metadata'],
    reversible: true,
    estimatedImpact: 'Minimal - metadata change only',
  },
  {
    toolName: 'create_alert',
    riskLevel: 'low',
    category: 'create',
    affectedResources: ['alerts'],
    reversible: true,
    estimatedImpact: 'Minimal - creates notification rule',
  },
  {
    toolName: 'create_budget',
    riskLevel: 'low',
    category: 'create',
    affectedResources: ['budgets'],
    reversible: true,
    estimatedImpact: 'Minimal - creates cost tracking',
  },

  // Medium Risk - Confirm once
  {
    toolName: 'start_vm',
    riskLevel: 'medium',
    category: 'admin',
    affectedResources: ['virtual_machines'],
    reversible: true,
    estimatedImpact: 'May incur compute costs',
  },
  {
    toolName: 'stop_vm',
    riskLevel: 'medium',
    category: 'admin',
    affectedResources: ['virtual_machines'],
    reversible: true,
    estimatedImpact: 'Service interruption possible',
  },
  {
    toolName: 'restart_app',
    riskLevel: 'medium',
    category: 'admin',
    affectedResources: ['app_services'],
    reversible: true,
    estimatedImpact: 'Brief service interruption',
  },
  {
    toolName: 'scale_down',
    riskLevel: 'medium',
    category: 'admin',
    affectedResources: ['compute'],
    reversible: true,
    estimatedImpact: 'May affect performance',
  },

  // High Risk - Confirm + Preview
  {
    toolName: 'delete_dns_record',
    riskLevel: 'high',
    category: 'delete',
    affectedResources: ['dns_zones'],
    reversible: false,
    estimatedImpact: 'DNS resolution will fail for affected records',
    customWarning: 'DNS changes may take up to 48 hours to propagate globally',
  },
  {
    toolName: 'revoke_license',
    riskLevel: 'high',
    category: 'admin',
    affectedResources: ['licenses', 'users'],
    reversible: true,
    estimatedImpact: 'User will lose access to licensed services',
  },
  {
    toolName: 'reset_mfa',
    riskLevel: 'high',
    category: 'admin',
    affectedResources: ['users', 'authentication'],
    reversible: false,
    estimatedImpact: 'User must re-enroll MFA methods',
  },
  {
    toolName: 'add_firewall_rule',
    riskLevel: 'high',
    category: 'create',
    affectedResources: ['network', 'security'],
    reversible: true,
    estimatedImpact: 'Changes network access patterns',
    customWarning: 'Incorrect rules may expose services or block legitimate traffic',
  },

  // Critical Risk - MFA + Manager Approval
  {
    toolName: 'delete_resource_group',
    riskLevel: 'critical',
    category: 'delete',
    affectedResources: ['resource_groups', 'all_contained_resources'],
    reversible: false,
    estimatedImpact: 'PERMANENT deletion of all resources in the group',
    customWarning: 'This action cannot be undone. All data will be lost.',
  },
  {
    toolName: 'block_user',
    riskLevel: 'critical',
    category: 'admin',
    affectedResources: ['users', 'authentication'],
    reversible: true,
    estimatedImpact: 'User will be immediately locked out of all services',
  },
  {
    toolName: 'delete_user',
    riskLevel: 'critical',
    category: 'delete',
    affectedResources: ['users', 'data'],
    reversible: false,
    estimatedImpact: 'PERMANENT deletion of user and associated data',
    customWarning: 'Consider disabling instead of deleting',
  },
  {
    toolName: 'wipe_device',
    riskLevel: 'critical',
    category: 'admin',
    affectedResources: ['devices', 'data'],
    reversible: false,
    estimatedImpact: 'All device data will be erased',
  },
];

// ============================================================================
// Safety Registry
// ============================================================================

const toolSafetyRegistry = new Map<string, ToolSafetyConfig>();

// Initialize with defaults
DEFAULT_TOOL_SAFETY.forEach(config => {
  toolSafetyRegistry.set(config.toolName, config);
});

/**
 * Register a tool's safety configuration
 */
export function registerToolSafety(config: ToolSafetyConfig): void {
  toolSafetyRegistry.set(config.toolName, config);
}

/**
 * Get safety configuration for a tool
 */
export function getToolSafety(toolName: string): ToolSafetyConfig | undefined {
  return toolSafetyRegistry.get(toolName);
}

/**
 * Get all registered tool safety configurations
 */
export function getAllToolSafetyConfigs(): ToolSafetyConfig[] {
  return Array.from(toolSafetyRegistry.values());
}

/**
 * Set default risk level for unregistered tools
 */
let defaultRiskLevel: RiskLevel = 'medium';

export function setDefaultRiskLevel(level: RiskLevel): void {
  defaultRiskLevel = level;
}

export function getDefaultRiskLevel(): RiskLevel {
  return defaultRiskLevel;
}

// ============================================================================
// Safety Check Functions
// ============================================================================

/**
 * Perform a safety check for a tool execution
 */
export function checkToolSafety(
  toolName: string,
  _args: Record<string, unknown>,
  options?: {
    userHasMFA?: boolean;
    userIsManager?: boolean;
    bypassConfirmation?: boolean;
  }
): SafetyCheckResult {
  const config = getToolSafety(toolName);
  const riskLevel = config?.riskLevel ?? defaultRiskLevel;
  const requirements = SAFETY_REQUIREMENTS[riskLevel];
  
  const warnings: string[] = [];
  const requiredActions: string[] = [];
  let approved = false;
  let blockedReason: string | undefined;

  // Add custom warning if present
  if (config?.customWarning) {
    warnings.push(config.customWarning);
  }

  // Check if reversible
  if (config && !config.reversible) {
    warnings.push('⚠️ This action cannot be undone');
  }

  // Check requirements
  if (requirements.autoExecute && !options?.bypassConfirmation) {
    approved = true;
  } else {
    if (requirements.requiresConfirmation) {
      requiredActions.push('User confirmation required');
    }
    if (requirements.requiresPreview) {
      requiredActions.push('Preview of changes required');
    }
    if (requirements.requiresMFA && !options?.userHasMFA) {
      requiredActions.push('Multi-factor authentication required');
      blockedReason = 'MFA verification required for this action';
    }
    if (requirements.requiresManagerApproval && !options?.userIsManager) {
      requiredActions.push('Manager approval required');
      blockedReason = 'This action requires manager approval';
    }
  }

  return {
    approved,
    riskLevel,
    requirements,
    warnings,
    blockedReason,
    requiredActions,
  };
}

/**
 * Determine risk level from tool arguments (heuristic)
 */
export function assessArgumentRisk(
  toolName: string,
  args: Record<string, unknown>
): RiskLevel {
  const baseConfig = getToolSafety(toolName);
  let riskLevel = baseConfig?.riskLevel ?? defaultRiskLevel;

  // Heuristic escalation based on arguments
  const argString = JSON.stringify(args).toLowerCase();

  // Check for dangerous patterns
  if (argString.includes('delete') || argString.includes('remove')) {
    riskLevel = escalateRisk(riskLevel);
  }
  if (argString.includes('all') || argString.includes('*')) {
    riskLevel = escalateRisk(riskLevel);
  }
  if (argString.includes('production') || argString.includes('prod')) {
    riskLevel = escalateRisk(riskLevel);
  }

  return riskLevel;
}

/**
 * Escalate risk level by one step
 */
function escalateRisk(current: RiskLevel): RiskLevel {
  const levels: RiskLevel[] = ['low', 'medium', 'high', 'critical'];
  const idx = levels.indexOf(current);
  return levels[Math.min(idx + 1, levels.length - 1)];
}

// ============================================================================
// Pending Actions Management
// ============================================================================

const pendingActions = new Map<string, PendingAction>();

/**
 * Create a pending action awaiting approval
 */
export function createPendingAction(
  toolName: string,
  args: Record<string, unknown>,
  riskLevel: RiskLevel,
  expirationMinutes: number = 5
): PendingAction {
  const id = `action-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  const now = new Date();
  
  const action: PendingAction = {
    id,
    toolName,
    args,
    riskLevel,
    timestamp: now,
    expiresAt: new Date(now.getTime() + expirationMinutes * 60 * 1000),
    status: 'pending',
  };

  pendingActions.set(id, action);
  return action;
}

/**
 * Get a pending action by ID
 */
export function getPendingAction(id: string): PendingAction | undefined {
  const action = pendingActions.get(id);
  
  // Check if expired
  if (action && action.status === 'pending' && new Date() > action.expiresAt) {
    action.status = 'expired';
  }
  
  return action;
}

/**
 * Approve a pending action
 */
export function approvePendingAction(id: string): boolean {
  const action = pendingActions.get(id);
  if (!action || action.status !== 'pending') return false;
  
  if (new Date() > action.expiresAt) {
    action.status = 'expired';
    return false;
  }
  
  action.status = 'approved';
  return true;
}

/**
 * Reject a pending action
 */
export function rejectPendingAction(id: string): boolean {
  const action = pendingActions.get(id);
  if (!action || action.status !== 'pending') return false;
  
  action.status = 'rejected';
  return true;
}

/**
 * Get all pending actions
 */
export function getAllPendingActions(): PendingAction[] {
  // Clean up expired actions
  const now = new Date();
  pendingActions.forEach((action) => {
    if (action.status === 'pending' && now > action.expiresAt) {
      action.status = 'expired';
    }
  });
  
  return Array.from(pendingActions.values());
}

/**
 * Clear expired and processed actions
 */
export function cleanupPendingActions(): number {
  let cleaned = 0;
  const now = new Date();
  
  pendingActions.forEach((action, id) => {
    if (action.status !== 'pending' || now > action.expiresAt) {
      pendingActions.delete(id);
      cleaned++;
    }
  });
  
  return cleaned;
}

// ============================================================================
// Preview Generation
// ============================================================================

/**
 * Generate an action preview (override this for your specific tools)
 */
export type PreviewGenerator = (
  toolName: string,
  args: Record<string, unknown>
) => Promise<ActionPreview | null>;

let previewGenerator: PreviewGenerator | null = null;

/**
 * Set custom preview generator
 */
export function setPreviewGenerator(generator: PreviewGenerator): void {
  previewGenerator = generator;
}

/**
 * Generate preview for an action
 */
export async function generatePreview(
  toolName: string,
  args: Record<string, unknown>
): Promise<ActionPreview | null> {
  if (previewGenerator) {
    return previewGenerator(toolName, args);
  }
  
  // Default preview
  const config = getToolSafety(toolName);
  if (!config) return null;
  
  return {
    summary: `Execute ${toolName} with provided arguments`,
    affectedResources: config.affectedResources.map(r => ({
      resourceType: r,
      resourceName: 'To be determined',
      action: config.category === 'delete' ? 'delete' : 
              config.category === 'create' ? 'create' : 'modify',
      details: config.estimatedImpact,
    })),
    estimatedDuration: 'A few seconds to a few minutes',
    rollbackPossible: config.reversible,
    rollbackSteps: config.reversible 
      ? ['Use the undo feature or manually reverse the changes'] 
      : undefined,
  };
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Get risk level badge/color for UI
 */
export function getRiskBadge(level: RiskLevel): { color: string; bg: string; text: string } {
  switch (level) {
    case 'low':
      return { color: 'green', bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400' };
    case 'medium':
      return { color: 'yellow', bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400' };
    case 'high':
      return { color: 'orange', bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400' };
    case 'critical':
      return { color: 'red', bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400' };
  }
}

/**
 * Format risk level for display
 */
export function formatRiskLevel(level: RiskLevel): string {
  const req = SAFETY_REQUIREMENTS[level];
  return `${req.icon} ${level.charAt(0).toUpperCase() + level.slice(1)} Risk`;
}
