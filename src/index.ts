/**
 * Chat Assistant Starter Kit
 * 
 * A complete, customizable AI chat assistant framework with:
 * - Azure OpenAI integration with function calling
 * - Tool/action execution system
 * - Session management and persistence
 * - Responsive mode selection
 * - Modern React components
 */

// ============================================================================
// Core Types
// ============================================================================
export type {
  // Message types
  ChatMessage,
  AIChatMessage,
  ToolCallInfo,
  
  // Session types
  ChatSession,
  ChatSessionSummary,
  
  // Tool types
  AITool,
  AIToolFunction,
  AIToolParameter,
  ToolCall,
  ToolResult,
  ToolHandler,
  ToolCategory,
  
  // Configuration types
  ResponseMode,
  ResponseModeConfig,
  ModelSettings,
  SettingLimit,
  UserContext,
  ChatConfig,
} from './types';

// ============================================================================
// Components
// ============================================================================
export {
  // Core Components
  ChatInput,
  ChatMessage as ChatMessageComponent,
  ChatHeader,
  CodeBlock,
  WelcomeScreen,
  
  // Panel Components
  SessionsPanel,
  ResponseModeSelector,
  
  // Modal Components
  ExecutionConfirmModal,
  AIHelpModal,
  AISettingsModal,
  
  // Utility
  avatarStyles,
} from './components';

// ============================================================================
// Services
// ============================================================================
export {
  // AI Chat Service
  sendChatMessage,
  sendSimpleMessage,
  buildSystemPrompt,
  type AIChatOptions,
  
  // Tool Services
  aiTools,
  toolCategories,
  getToolsSchema,
  getToolByName,
  getToolCategory,
  getToolsByCategory,
  validateToolArguments,
  registerTool,
  unregisterTool,
  
  // Tool Executor
  executeTool,
  executeTools,
  registerToolHandler,
  unregisterToolHandler,
  hasToolHandler,
  getRegisteredHandlers,
  createToolResult,
  createErrorResult,
  
  // Response Modes
  responseModes,
  getModePrompt,
  getModeConfig,
  getDefaultMode,
  loadResponseMode,
  saveResponseMode,
  
  // Model Settings
  DEFAULT_SETTINGS,
  SETTING_LIMITS,
  SETTING_INFO,
  loadModelSettings,
  saveModelSettings,
  resetModelSettings,
  clampSetting,
  validateSettings,
  
  // Storage
  chatStorage,
  createChatStorage,
  ChatStorageService,
  
  // Code Block Actions
  detectCodeType,
  isDestructiveCode,
  getCodeBlockActions,
  getPortalUrl,
  downloadCode,
  getCodeTypeName,
  getCodeTypeIcon,
  
  // OpenAI API
  chatWithTools,
  simpleChat,
  getCognitiveServicesToken,
  isOpenAIConfigured,
  COGNITIVE_SERVICES_SCOPE,
  
  // Safety Layer
  type RiskLevel,
  type SafetyRequirement,
  type ToolSafetyConfig,
  type SafetyCheckResult,
  type PendingAction,
  type ActionPreview,
  type ResourceImpact,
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
} from './services';

// ============================================================================
// Hooks
// ============================================================================
export {
  useChat,
  useSafetyLayer,
  createSafeToolExecutor,
  type SafetyLayerState,
  type SafetyLayerOptions,
  type SafetyLayerActions,
  type SafeToolResult,
} from './hooks';

// ============================================================================
// Components (Safety Layer)
// ============================================================================
export { SafetyConfirmModal } from './components';
