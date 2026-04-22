/**
 * Services Index
 * 
 * Central export point for all chat services.
 */

// AI Chat Service
export {
  sendChatMessage,
  sendSimpleMessage,
  buildSystemPrompt,
  type AIChatOptions,
} from './aiChatService';

// Response Modes
export {
  responseModes,
  getModePrompt,
  getModeConfig,
  getDefaultMode,
  loadResponseMode,
  saveResponseMode,
} from './responseModes';

// Model Settings
export {
  DEFAULT_SETTINGS,
  SETTING_LIMITS,
  SETTING_INFO,
  loadModelSettings,
  saveModelSettings,
  resetModelSettings,
  clampSetting,
  validateSettings,
} from './modelSettings';

// AI Tools
export {
  aiTools,
  toolCategories,
  getToolsSchema,
  getToolByName,
  getToolCategory,
  getToolsByCategory,
  validateToolArguments,
  registerTool,
  unregisterTool,
} from './aiTools';

// Tool Executor
export {
  executeTool,
  executeTools,
  registerToolHandler,
  unregisterToolHandler,
  hasToolHandler,
  getRegisteredHandlers,
  createToolResult,
  createErrorResult,
} from './aiToolExecutor';

// Chat Storage
export {
  chatStorage,
  createChatStorage,
  ChatStorageService,
} from './chatStorageService';

// OpenAI API
export {
  chatWithTools,
  simpleChat,
  getCognitiveServicesToken,
  isOpenAIConfigured,
  COGNITIVE_SERVICES_SCOPE,
} from './openaiApi';

// Code Block Actions
export {
  detectCodeType,
  isDestructiveCode,
  getCodeBlockActions,
  getPortalUrl,
  downloadCode,
  getCodeTypeName,
  getCodeTypeIcon,
} from './codeBlockActions';

// Safety Layer
export {
  type RiskLevel,
  type SafetyRequirement,
  type ToolSafetyConfig,
  type SafetyCheckResult,
  type PendingAction,
  type ActionPreview,
  type ResourceImpact,
  type PreviewGenerator,
  SAFETY_REQUIREMENTS,
  DEFAULT_TOOL_SAFETY,
  registerToolSafety,
  getToolSafety,
  getAllToolSafetyConfigs,
  setDefaultRiskLevel,
  getDefaultRiskLevel,
  checkToolSafety,
  assessArgumentRisk,
  createPendingAction,
  getPendingAction,
  approvePendingAction,
  rejectPendingAction,
  getAllPendingActions,
  cleanupPendingActions,
  setPreviewGenerator,
  generatePreview,
  getRiskBadge,
  formatRiskLevel,
} from './safetyLayer';
