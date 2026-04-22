# Changelog

All notable changes to the Chat Assistant Starter Kit will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- Streaming response support
- Voice input/output capabilities
- Multi-model provider support (OpenAI, Anthropic, etc.)
- Plugin architecture for custom extensions
- Internationalization (i18n) support
- Offline mode with service worker caching

---

## [1.2.0] - 2026-01-24

### Added
- **@tailwindcss/typography** plugin for proper markdown rendering in chat messages
- Auto-resizing textarea in `ChatInput` that grows dynamically with content (up to ~15 lines)

### Fixed
- Markdown not rendering properly in assistant responses and user messages
- Textarea input now properly expands to accommodate multi-line content
- Fixed TypeScript errors in unused imports across components
- Removed outdated `safety-layer.tsx` example with API mismatches

### Changed
- `ChatInput` textarea now has `min-h-12` (48px) minimum height
- Improved auto-resize logic with proper overflow handling

---

## [1.1.0] - 2026-01-13

### Added
- **Safety Layer Architecture** - Risk-aware tool execution with tiered confirmation workflows
  - Risk levels: Low (auto-execute), Medium (confirm), High (confirm + preview), Critical (MFA + manager approval)
  - `SafetyConfirmModal` component for confirmation UI
  - `useSafetyLayer` hook for safety state management
  - `safetyLayer.ts` service with risk assessment and pending action management
  - Custom tool safety configuration via `registerToolSafety()`
  - Preview generator support for detailed action impact visualization
  - Expiration timers for pending confirmations

### New Files
- `src/services/safetyLayer.ts` - Safety layer service with risk assessment
- `src/components/SafetyConfirmModal.tsx` - Confirmation modal for risky actions
- `src/hooks/useSafetyLayer.ts` - Safety layer React hook
- `src/examples/safety-layer.tsx` - Example integration with safety layer

### Documentation
- Added comprehensive Safety Layer Architecture section to README
- Risk levels table with examples
- Integration guide with step-by-step instructions
- Custom tool safety registration examples

---

## [1.0.0] - 2026-01-13

### Added
- Initial release of Chat Assistant Starter Kit
- **Core Components**
  - `ChatInput` - Message input with auto-resize and keyboard shortcuts
  - `ChatMessage` - Message bubble with markdown rendering and tool calls
  - `ChatHeader` - Header bar with session controls
  - `WelcomeScreen` - Initial state with suggested prompts
  - `SessionsPanel` - Collapsible chat history sidebar
  - `CodeBlock` - Syntax highlighted code with copy/execute actions
  - `ResponseModeSelector` - Response style selector (Concise/Detailed/Technical/Executive)
  - `ExecutionConfirmModal` - Destructive code execution warning
  - `AIHelpModal` - Tool capabilities documentation modal
  - `AISettingsModal` - Model parameter configuration modal

- **Services**
  - `aiChatService` - Main chat orchestration with Azure OpenAI
  - `aiTools` - Tool schema definitions and registry
  - `aiToolExecutor` - Tool execution with handler registration
  - `chatStorageService` - Session persistence with localStorage
  - `responseModes` - Response style configuration
  - `modelSettings` - AI model parameter management
  - `codeBlockActions` - Code detection and action handling
  - `openaiApi` - Azure OpenAI API wrapper with retry logic

- **Hooks**
  - `useChat` - Main chat state management hook

- **Types**
  - Comprehensive TypeScript definitions for all interfaces

- **Examples**
  - `basic-chat.tsx` - Minimal integration example
  - `full-featured.tsx` - Full features demonstration

### Features
- Azure OpenAI integration with function calling (tools)
- MSAL authentication for Microsoft identity
- Response modes (Concise, Detailed, Technical, Executive)
- Model settings (temperature, max tokens, top-p, penalties)
- Session management with localStorage persistence
- Session search, rename, delete, and export
- Code block detection with Cloud Shell integration
- Dark mode support
- Mobile-responsive design
- Markdown rendering with GitHub Flavored Markdown

---

## Migration Guide

### From v1.0.0 to v1.1.0

No breaking changes. To use the new safety layer:

1. Import the safety layer components:
   ```typescript
   import { useSafetyLayer, SafetyConfirmModal } from '@chat-assistant/starter-kit';
   ```

2. Initialize the safety layer hook in your chat component:
   ```typescript
   const [safetyState, safetyActions] = useSafetyLayer({
     enabled: true,
     autoApproveLowRisk: true,
   });
   ```

3. Wrap tool execution with safety checks:
   ```typescript
   const { approved } = await safetyActions.requestExecution(toolName, args);
   if (approved) {
     await executeTool(toolName, args);
   }
   ```

4. Add the confirmation modal to your JSX:
   ```tsx
   <SafetyConfirmModal
     isOpen={safetyState.showConfirmation}
     // ... other props
   />
   ```

---

## Contributing

When adding new features:

1. Update this CHANGELOG with your changes under `[Unreleased]`
2. Add documentation to README.md
3. Create an example if appropriate
4. Export new components/services/hooks from index files
5. Add TypeScript types to `src/types/index.ts`

---

## Version History

- **1.1.0** - Safety Layer Architecture
- **1.0.0** - Initial Release
