# Chat Assistant Starter Kit

A comprehensive, production-ready React chat assistant framework with AI capabilities, function calling (tools), conversation persistence, and modular architecture.

## Features

- 🤖 **AI-Powered Chat** - Azure OpenAI integration with function calling support
- 🔧 **Action Tools Architecture** - Extensible tool system for AI to execute actions
- 🛡️ **Safety Layer** - Risk-aware tool execution with tiered confirmation workflows
- 💬 **Response Modes** - Concise, Detailed, Technical, Executive response styles
- 💾 **Conversation Persistence** - localStorage-based session management
- 🎨 **Modern UI Components** - Fully styled React components with dark mode
- ⚡ **Code Execution** - Code block detection with Cloud Shell integration
- 🔐 **MSAL Authentication** - Microsoft identity platform integration
- 📱 **Responsive Design** - Mobile-first layout with collapsible panels

---

## Quick Start

### 1. Install Dependencies

```bash
npm install @azure/msal-browser @azure/msal-react react-markdown remark-gfm lucide-react
```

### 2. Copy Files to Your Project

```
chat/
├── components/          # React UI components
├── services/           # Business logic & API services
├── hooks/              # Custom React hooks
├── types/              # TypeScript type definitions
└── config/             # Configuration files
```

### 3. Configure Environment

Create a `.env` file:

```env
VITE_AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com
VITE_AZURE_OPENAI_DEPLOYMENT=gpt-4o-mini
```

### 4. Integrate into Your App

```tsx
import { ChatProvider, ChatContainer } from './chat';

function App() {
  return (
    <ChatProvider>
      <ChatContainer />
    </ChatProvider>
  );
}
```

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Chat Application                             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────────────┐  │
│  │ SessionPanel │    │ ChatMessages │    │ InsightsPanel        │  │
│  │ (History)    │    │ (Main View)  │    │ (Optional Sidebar)   │  │
│  └──────────────┘    └──────────────┘    └──────────────────────┘  │
│                              │                                       │
│                              ▼                                       │
│                      ┌──────────────┐                               │
│                      │  ChatInput   │                               │
│                      └──────────────┘                               │
│                              │                                       │
├──────────────────────────────┼──────────────────────────────────────┤
│                              ▼                                       │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │                    AI Chat Service                              │ │
│  │  ┌─────────────┐  ┌─────────────┐  ┌──────────────────────┐   │ │
│  │  │ System      │  │ Tool        │  │ Response Mode        │   │ │
│  │  │ Prompt      │  │ Executor    │  │ Selector             │   │ │
│  │  └─────────────┘  └─────────────┘  └──────────────────────┘   │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                              │                                       │
├──────────────────────────────┼──────────────────────────────────────┤
│                              ▼                                       │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │                    Azure OpenAI API                             │ │
│  │  • Chat Completions with Function Calling                       │ │
│  │  • Token-based Authentication (MSAL)                            │ │
│  │  • Retry Logic with Exponential Backoff                         │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## AI Assistant Action Tools Architecture

The chat assistant uses a **function calling** pattern that allows the AI to invoke tools to retrieve data or perform actions. This architecture separates concerns and provides a secure, validated approach to AI-driven operations.

### Tool Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                      Tool Calling Flow                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  User Message                                                        │
│       │                                                              │
│       ▼                                                              │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                    AI Chat Service                           │    │
│  │  1. Build system prompt (with response mode + user context)  │    │
│  │  2. Send to Azure OpenAI with tools schema                   │    │
│  │  3. Process tool calls if requested                          │    │
│  └─────────────────────────────────────────────────────────────┘    │
│       │                                                              │
│       ▼ (if AI requests tool calls)                                 │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                    Tool Executor                             │    │
│  │  1. Validate tool arguments against schema                   │    │
│  │  2. Execute registered handler function                      │    │
│  │  3. Return results to AI for response generation             │    │
│  └─────────────────────────────────────────────────────────────┘    │
│       │                                                              │
│       ▼                                                              │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                    Tool Handlers                             │    │
│  │  • get_resource_list    → Azure Resource API                 │    │
│  │  • get_current_costs    → Cost Management API                │    │
│  │  • get_security_score   → Defender for Cloud API             │    │
│  │  • custom_tool          → Your Custom Implementation         │    │
│  └─────────────────────────────────────────────────────────────┘    │
│       │                                                              │
│       ▼                                                              │
│  Final AI Response (incorporating tool results)                     │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Creating Custom Tools

#### Step 1: Define the Tool Schema

```typescript
// services/tools/myCustomTool.ts
import type { AITool, ToolHandler } from '../types';

export const myCustomToolSchema: AITool = {
  type: 'function',
  function: {
    name: 'get_weather',
    description: 'Get current weather for a location',
    parameters: {
      type: 'object',
      properties: {
        location: {
          type: 'string',
          description: 'City name or coordinates',
        },
        units: {
          type: 'string',
          enum: ['celsius', 'fahrenheit'],
          description: 'Temperature units',
        },
      },
      required: ['location'],
    },
  },
};
```

#### Step 2: Implement the Handler

```typescript
export const getWeatherHandler: ToolHandler = async (instance, args) => {
  const { location, units = 'celsius' } = args as {
    location: string;
    units?: 'celsius' | 'fahrenheit';
  };

  // Your API call logic here
  const response = await fetch(`https://api.weather.com/current?q=${location}`);
  const data = await response.json();

  return {
    location,
    temperature: data.temp,
    units,
    conditions: data.conditions,
  };
};
```

#### Step 3: Register the Tool

```typescript
// services/aiTools.ts
import { myCustomToolSchema, getWeatherHandler } from './tools/myCustomTool';

// Add to tools array
export const aiTools: AITool[] = [
  myCustomToolSchema,
  // ... other tools
];

// Add to handlers registry
export const toolHandlers: Record<string, ToolHandler> = {
  get_weather: getWeatherHandler,
  // ... other handlers
};
```

### Tool Categories (for UI Organization)

```typescript
export const toolCategories: ToolCategory[] = [
  {
    id: 'general',
    name: 'General',
    icon: '🔍',
    description: 'General purpose tools',
    tools: ['get_weather', 'search_documents'],
  },
  {
    id: 'azure',
    name: 'Azure Resources',
    icon: '☁️',
    description: 'Azure resource management',
    tools: ['get_resource_list', 'get_resource_details'],
  },
  // Add your categories
];
```

---

## Safety Layer Architecture

Transform from **read-only queries** to **full administrative capabilities** with appropriate safety controls. The safety layer provides risk assessment and confirmation workflows for all tool executions.

### Safety Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    AI Assistant Action Tools Architecture                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  User Request                                                               │
│       │                                                                     │
│       ▼                                                                     │
│  ┌──────────────┐    ┌──────────────────┐    ┌───────────────────────────┐ │
│  │   AI Model   │───▶│  Safety Layer    │───▶│   Action Executor         │ │
│  │  (GPT-4o)    │    │  (Confirmation)  │    │   (Azure/Graph APIs)      │ │
│  └──────────────┘    └──────────────────┘    └───────────────────────────┘ │
│                              │                           │                  │
│                              │ Risk Assessment           │ Execute          │
│                              ▼                           ▼                  │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                      Safety Controls                                 │  │
│  ├────────────────┬────────────────┬────────────────┬──────────────────┤  │
│  │  🟢 Low Risk   │  🟡 Medium     │  🟠 High Risk  │  🔴 Critical     │  │
│  │  Auto-execute  │  Confirm once  │  Confirm+Show  │  Requires MFA    │  │
│  │                │                │  preview       │  + manager OK    │  │
│  ├────────────────┼────────────────┼────────────────┼──────────────────┤  │
│  │ • Add tags     │ • Start VM     │ • Delete DNS   │ • Delete RG      │  │
│  │ • Update desc  │ • Stop VM      │ • Revoke lic   │ • Block user     │  │
│  │ • Create alert │ • Restart app  │ • Reset MFA    │ • Delete user    │  │
│  │ • Create budget│ • Scale down   │ • Add firewall │ • Wipe device    │  │
│  └────────────────┴────────────────┴────────────────┴──────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Risk Levels

| Level | Icon | Confirmation | Preview | MFA | Manager Approval | Use Cases |
|-------|------|--------------|---------|-----|------------------|-----------|
| **Low** | 🟢 | Auto-execute | No | No | No | Read operations, metadata changes |
| **Medium** | 🟡 | Single confirm | No | No | No | Start/stop VMs, restart apps |
| **High** | 🟠 | Confirm | Yes | No | No | Delete DNS, revoke licenses |
| **Critical** | 🔴 | Confirm + Type | Yes | Yes | Yes | Delete users, wipe devices |

### Using the Safety Layer

#### Step 1: Import and Initialize

```typescript
import { useSafetyLayer, SafetyConfirmModal } from '@chat-assistant/starter-kit';

function MyChat() {
  const [safetyState, safetyActions] = useSafetyLayer({
    enabled: true,
    userHasMFA: user.hasMFA,
    userIsManager: user.role === 'manager',
    autoApproveLowRisk: true,
    expirationMinutes: 5,
  });
```

#### Step 2: Wrap Tool Execution

```typescript
const handleToolCall = async (toolName: string, args: Record<string, unknown>) => {
  // Check safety and potentially show confirmation
  const { approved, pendingAction } = await safetyActions.requestExecution(toolName, args);

  if (approved) {
    // Execute immediately (low risk or already approved)
    return await executeTool(toolName, args);
  }

  // High risk - wait for user confirmation via modal
  // The SafetyConfirmModal will handle approval
  return null;
};
```

#### Step 3: Add Confirmation Modal

```tsx
return (
  <>
    <ChatContainer onToolCall={handleToolCall} />

    <SafetyConfirmModal
      isOpen={safetyState.showConfirmation}
      toolName={safetyState.currentAction?.toolName ?? ''}
      toolArgs={safetyState.currentAction?.args ?? {}}
      safetyCheck={safetyState.currentCheck!}
      preview={safetyState.currentPreview}
      pendingAction={safetyState.currentAction}
      isLoading={safetyState.isLoadingPreview}
      onConfirm={async () => {
        const approved = await safetyActions.approveAction();
        if (approved) {
          // Execute the approved action
          await executeTool(
            safetyState.currentAction!.toolName,
            safetyState.currentAction!.args
          );
        }
      }}
      onReject={safetyActions.rejectAction}
      onClose={safetyActions.closeConfirmation}
    />
  </>
);
```

### Registering Custom Tool Safety

```typescript
import { registerToolSafety } from '@chat-assistant/starter-kit/services';

// Register safety config for a custom tool
registerToolSafety({
  toolName: 'deploy_production',
  riskLevel: 'critical',
  category: 'admin',
  affectedResources: ['production_environment'],
  reversible: false,
  estimatedImpact: 'Deploys code to production servers',
  customWarning: 'This will deploy to PRODUCTION. Ensure all tests pass.',
});
```

### Custom Preview Generator

For high-risk operations, provide detailed previews:

```typescript
import { setPreviewGenerator } from '@chat-assistant/starter-kit/services';

setPreviewGenerator(async (toolName, args) => {
  if (toolName === 'delete_resource_group') {
    // Fetch actual resources that would be deleted
    const resources = await fetchResourcesInGroup(args.groupName);

    return {
      summary: `Delete resource group "${args.groupName}" and all ${resources.length} contained resources`,
      affectedResources: resources.map(r => ({
        resourceType: r.type,
        resourceName: r.name,
        action: 'delete',
        details: `${r.type} will be permanently deleted`,
      })),
      estimatedDuration: '2-5 minutes',
      rollbackPossible: false,
      rollbackSteps: undefined,
    };
  }

  return null; // Use default preview
});
```

### Safety Layer Options

```typescript
interface SafetyLayerOptions {
  // Enable/disable the safety layer (default: true)
  enabled?: boolean;

  // User authentication state
  userHasMFA?: boolean;
  userIsManager?: boolean;

  // How long confirmations are valid (default: 5 minutes)
  expirationMinutes?: number;

  // Auto-approve low risk operations (default: true)
  autoApproveLowRisk?: boolean;

  // Custom tool configurations
  customToolConfigs?: ToolSafetyConfig[];

  // Callbacks
  onAutoApprove?: (toolName: string, args: Record<string, unknown>) => void;
  onConfirmationRequired?: (action: PendingAction, check: SafetyCheckResult) => void;
  onBlocked?: (toolName: string, reason: string) => void;
}
```

---

## Component Reference

### Core Components

| Component | Description | Props |
|-----------|-------------|-------|
| `ChatContainer` | Main chat layout with panels | `className` |
| `ChatMessage` | Single message bubble | `message`, `userPhotoUrl`, `responseMode` |
| `ChatInput` | Message input with send button | `onSend`, `isLoading`, `disabled` |
| `WelcomeScreen` | Initial state with suggestions | `userName`, `onSelectPrompt` |
| `SessionsPanel` | Conversation history sidebar | `currentSessionId`, `onSessionSelect` |

### Feature Components

| Component | Description | Props |
|-----------|-------------|-------|
| `CodeBlock` | Code with copy/execute actions | `code`, `language` |
| `ExecutionConfirmModal` | Destructive operation warning | `code`, `onConfirm` |
| `ResponseModeSelector` | Response style selector | `mode`, `onChange` |
| `AIHelpModal` | Tool capabilities help | `isOpen`, `onClose` |
| `AISettingsModal` | Model settings configuration | `settings`, `onSave` |

---

## Services Reference

### aiChatService

Main orchestration service for AI conversations.

```typescript
import { sendChatMessage } from './services/aiChatService';

const response = await sendChatMessage(
  msalInstance,
  userMessage,
  conversationHistory,
  {
    responseMode: 'detailed',
    userContext: { name: 'John', email: 'john@example.com' },
    onStatusUpdate: (status) => console.log(status),
  }
);
```

### chatStorageService

Conversation persistence with localStorage.

```typescript
import { chatStorage } from './services/chatStorageService';

// Create new session
const session = await chatStorage.createSession();

// Save session
await chatStorage.saveSession(session);

// Search sessions
const results = await chatStorage.searchSessions('azure costs');

// Export to markdown
const markdown = await chatStorage.exportSessionToMarkdown(sessionId);
```

### responseModes

Response style configuration.

```typescript
import { getModePrompt, loadResponseMode, saveResponseMode } from './services/responseModes';

// Get system prompt addon for mode
const modePrompt = getModePrompt('technical');

// Persist user preference
saveResponseMode('executive');
const mode = loadResponseMode(); // Returns saved or default
```

### modelSettings

AI model parameter configuration.

```typescript
import { loadModelSettings, saveModelSettings, DEFAULT_SETTINGS } from './services/modelSettings';

const settings = {
  temperature: 0.7,
  maxTokens: 4000,
  topP: 0.95,
  presencePenalty: 0,
  frequencyPenalty: 0,
};

saveModelSettings(settings);
```

---

## Customization Guide

### System Prompt

Customize the AI's personality and capabilities in `services/aiChatService.ts`:

```typescript
const BASE_SYSTEM_PROMPT = `You are a helpful assistant for [Your App Name].

## Your Capabilities
You have access to tools that let you:
- [List your tool capabilities]

## Guidelines
1. [Your guidelines]

## Response Format
- Use markdown formatting
- [Your formatting rules]`;
```

### Styling

The kit uses Tailwind CSS. Customize the theme in your `tailwind.config.js`:

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f9ff',
          500: '#0ea5e9',
          600: '#0284c7',
          // ... your brand colors
        },
      },
    },
  },
};
```

### Adding New Response Modes

```typescript
// services/responseModes.ts
export const responseModes: ResponseModeConfig[] = [
  // ... existing modes
  {
    id: 'friendly',
    name: 'Friendly',
    icon: '😊',
    description: 'Casual and approachable responses',
    shortDescription: 'Casual tone',
  },
];

const modePrompts: Record<ResponseMode, string> = {
  // ... existing prompts
  friendly: `## Response Style: Friendly
- Use a warm, conversational tone
- Include appropriate emoji
- Be encouraging and supportive`,
};
```

---

## Authentication Setup

### MSAL Configuration

```typescript
// config/authConfig.ts
export const msalConfig = {
  auth: {
    clientId: 'your-client-id',
    authority: 'https://login.microsoftonline.com/your-tenant-id',
    redirectUri: window.location.origin,
  },
  cache: {
    cacheLocation: 'sessionStorage',
    storeAuthStateInCookie: false,
  },
};

export const loginRequest = {
  scopes: ['https://cognitiveservices.azure.com/.default'],
};
```

### Token Acquisition

```typescript
// services/authService.ts
export async function getOpenAIToken(instance: IPublicClientApplication): Promise<string> {
  const accounts = instance.getAllAccounts();
  if (accounts.length === 0) {
    throw new Error('No authenticated account');
  }

  const response = await instance.acquireTokenSilent({
    ...loginRequest,
    account: accounts[0],
  });

  return response.accessToken;
}
```

---

## File Structure

```
chat/
├── README.md                     # This documentation
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config
│
├── components/
│   ├── index.ts                  # Component exports
│   ├── ChatContainer.tsx         # Main layout
│   ├── ChatMessage.tsx           # Message bubble
│   ├── ChatInput.tsx             # Input area
│   ├── ChatHeader.tsx            # Header bar
│   ├── WelcomeScreen.tsx         # Initial state
│   ├── SessionsPanel.tsx         # History sidebar
│   ├── CodeBlock.tsx             # Code rendering
│   ├── ExecutionConfirmModal.tsx # Safety confirmation
│   ├── ResponseModeSelector.tsx  # Mode picker
│   ├── AIHelpModal.tsx           # Help dialog
│   ├── AISettingsModal.tsx       # Settings dialog
│   └── avatarStyles.ts           # Avatar theming
│
├── services/
│   ├── index.ts                  # Service exports
│   ├── aiChatService.ts          # Main AI service
│   ├── aiTools.ts                # Tool definitions
│   ├── aiToolExecutor.ts         # Tool execution
│   ├── chatStorageService.ts     # Session persistence
│   ├── responseModes.ts          # Response styles
│   ├── modelSettings.ts          # Model config
│   ├── codeBlockActions.ts       # Code detection
│   └── openaiApi.ts              # API client
│
├── hooks/
│   ├── index.ts                  # Hook exports
│   ├── useChat.ts                # Chat state hook
│   └── useChatStorage.ts         # Storage hook
│
├── types/
│   └── index.ts                  # Type definitions
│
├── config/
│   └── index.ts                  # Configuration
│
└── examples/
    ├── basic-chat.tsx            # Minimal example
    ├── with-tools.tsx            # Custom tools example
    └── full-featured.tsx         # Complete example
```

---

## Best Practices

### 1. Tool Validation

Always validate tool arguments before execution:

```typescript
export function validateToolArguments(
  toolName: string,
  args: Record<string, unknown>
): { valid: boolean; errors: string[] } {
  const tool = aiTools.find(t => t.function.name === toolName);
  if (!tool) return { valid: false, errors: ['Unknown tool'] };

  const errors: string[] = [];
  const { required } = tool.function.parameters;

  for (const param of required) {
    if (!(param in args)) {
      errors.push(`Missing required parameter: ${param}`);
    }
  }

  return { valid: errors.length === 0, errors };
}
```

### 2. Error Handling

Implement graceful error handling:

```typescript
try {
  const response = await sendChatMessage(instance, message, history, options);
  setMessages(prev => [...prev, response]);
} catch (error) {
  if (error instanceof Error) {
    if (error.message.includes('Rate limit')) {
      setError('Too many requests. Please wait a moment.');
    } else if (error.message.includes('not configured')) {
      setError('AI service not configured. Check your settings.');
    } else {
      setError('Something went wrong. Please try again.');
    }
  }
}
```

### 3. Rate Limiting

Implement retry logic with exponential backoff:

```typescript
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 3
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (attempt < maxRetries) {
        await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
      }
    }
  }

  throw lastError;
}
```

### 4. Security Considerations

- **Never execute code automatically** - Always show confirmation for destructive operations
- **Validate tool arguments** - Prevent prompt injection attacks
- **Use secure token storage** - Leverage MSAL's secure caching
- **Sanitize user input** - Prevent XSS in markdown rendering

---

## Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| "AI not configured" | Check `VITE_AZURE_OPENAI_ENDPOINT` environment variable |
| Rate limiting (429) | Reduce request frequency, enable retry logic |
| Token expired | MSAL should auto-refresh; check auth configuration |
| Tools not executing | Verify tool handler is registered in `toolHandlers` |
| Messages not persisting | Check localStorage quota and clear old sessions |

### Debug Mode

Enable debug logging:

```typescript
// In your app initialization
if (import.meta.env.DEV) {
  localStorage.setItem('chat-debug', 'true');
}

// In services
const debug = localStorage.getItem('chat-debug') === 'true';
if (debug) console.log('[Chat]', action, data);
```

---

## License

MIT License - Feel free to use in personal and commercial projects.

---

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

*Built with ❤️ for developers who want powerful AI chat experiences.*
