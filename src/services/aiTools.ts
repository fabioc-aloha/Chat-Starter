/**
 * AI Tool Definitions
 * 
 * Defines the tools that the AI assistant can invoke.
 * Tools are registered here with their schemas and handlers are in aiToolExecutor.ts
 */

import type { AITool, ToolCategory, AIToolParameter } from '../types';

// ============================================================================
// Tool Category Definitions (for Help UI)
// ============================================================================

/**
 * Tool categories for organizing help documentation.
 * Customize these to match your application's capabilities.
 */
export const toolCategories: ToolCategory[] = [
  {
    id: 'general',
    name: 'General',
    icon: '🔍',
    description: 'General information and search capabilities',
    tools: ['search', 'get_info'],
  },
  // Add your custom categories here
  // Example:
  // {
  //   id: 'azure-resources',
  //   name: 'Azure Resources',
  //   icon: '☁️',
  //   description: 'Query and explore Azure resources',
  //   tools: ['get_resource_list', 'get_resource_details'],
  // },
];

// ============================================================================
// Tool Definitions (Azure OpenAI Function Calling Schema)
// ============================================================================

/**
 * AI tools array. Add your custom tools here.
 * Each tool must have a unique name and clear description.
 */
export const aiTools: AITool[] = [
  // Example: General search tool
  {
    type: 'function',
    function: {
      name: 'search',
      description: 'Search for information in the knowledge base',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'The search query',
          },
          limit: {
            type: 'number',
            description: 'Maximum number of results to return (default: 10)',
          },
        },
        required: ['query'],
      },
    },
  },

  // Example: Get info tool
  {
    type: 'function',
    function: {
      name: 'get_info',
      description: 'Get detailed information about a specific item',
      parameters: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'The unique identifier of the item',
          },
        },
        required: ['id'],
      },
    },
  },

  // Add your custom tools below
  // Example Azure Resource tool:
  // {
  //   type: 'function',
  //   function: {
  //     name: 'get_resource_list',
  //     description: 'List Azure resources, optionally filtered by type or resource group',
  //     parameters: {
  //       type: 'object',
  //       properties: {
  //         resourceType: {
  //           type: 'string',
  //           description: 'Filter by resource type (e.g., "Microsoft.Compute/virtualMachines")',
  //         },
  //         resourceGroup: {
  //           type: 'string',
  //           description: 'Filter by resource group name',
  //         },
  //         top: {
  //           type: 'number',
  //           description: 'Maximum number of resources to return (default: 50)',
  //         },
  //       },
  //       required: [],
  //     },
  //   },
  // },
];

// ============================================================================
// Tool Schema Helpers
// ============================================================================

/**
 * Get all tool schemas for Azure OpenAI
 */
export function getToolsSchema(): AITool[] {
  return aiTools;
}

/**
 * Get a specific tool by name
 */
export function getToolByName(name: string): AITool | undefined {
  return aiTools.find(t => t.function.name === name);
}

/**
 * Get tool category by tool name
 */
export function getToolCategory(toolName: string): ToolCategory | undefined {
  return toolCategories.find(cat => cat.tools.includes(toolName));
}

/**
 * Get all tools for a category
 */
export function getToolsByCategory(categoryId: string): AITool[] {
  const category = toolCategories.find(c => c.id === categoryId);
  if (!category) return [];
  
  return aiTools.filter(tool => category.tools.includes(tool.function.name));
}

// ============================================================================
// Tool Validation
// ============================================================================

/**
 * Validation result for tool arguments
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validate tool arguments against the schema
 */
export function validateToolArguments(
  toolName: string,
  args: Record<string, unknown>
): ValidationResult {
  const tool = getToolByName(toolName);
  
  if (!tool) {
    return { valid: false, errors: [`Unknown tool: ${toolName}`] };
  }

  const errors: string[] = [];
  const { properties, required } = tool.function.parameters;

  // Check required parameters
  for (const param of required) {
    if (!(param in args) || args[param] === undefined || args[param] === null) {
      errors.push(`Missing required parameter: ${param}`);
    }
  }

  // Validate parameter types
  for (const [key, value] of Object.entries(args)) {
    const paramDef = properties[key] as AIToolParameter | undefined;
    
    if (!paramDef) {
      // Unknown parameter - could warn but not necessarily an error
      continue;
    }

    // Type validation
    if (paramDef.type === 'string' && typeof value !== 'string') {
      errors.push(`Parameter '${key}' must be a string`);
    }
    if (paramDef.type === 'number' && typeof value !== 'number') {
      errors.push(`Parameter '${key}' must be a number`);
    }
    if (paramDef.type === 'boolean' && typeof value !== 'boolean') {
      errors.push(`Parameter '${key}' must be a boolean`);
    }

    // Enum validation
    if (paramDef.enum && !paramDef.enum.includes(value as string)) {
      errors.push(`Parameter '${key}' must be one of: ${paramDef.enum.join(', ')}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// ============================================================================
// Tool Registration Helper
// ============================================================================

/**
 * Register a new tool dynamically
 * Useful for plugins or runtime-added capabilities
 */
export function registerTool(tool: AITool, category?: string): void {
  // Check for duplicate
  const existing = aiTools.findIndex(t => t.function.name === tool.function.name);
  if (existing >= 0) {
    aiTools[existing] = tool; // Update existing
  } else {
    aiTools.push(tool); // Add new
  }

  // Add to category if specified
  if (category) {
    const cat = toolCategories.find(c => c.id === category);
    if (cat && !cat.tools.includes(tool.function.name)) {
      cat.tools.push(tool.function.name);
    }
  }
}

/**
 * Unregister a tool
 */
export function unregisterTool(toolName: string): boolean {
  const index = aiTools.findIndex(t => t.function.name === toolName);
  if (index >= 0) {
    aiTools.splice(index, 1);
    // Remove from categories
    for (const cat of toolCategories) {
      const toolIndex = cat.tools.indexOf(toolName);
      if (toolIndex >= 0) {
        cat.tools.splice(toolIndex, 1);
      }
    }
    return true;
  }
  return false;
}
