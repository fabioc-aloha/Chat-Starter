/**
 * Code Block Actions Service
 * 
 * Detects code blocks in AI responses and provides action buttons.
 * Supports various languages including Azure CLI, PowerShell, etc.
 */

import type { CodeBlockType, CodeBlockAction } from '../types';

// ============================================================================
// Code Type Detection
// ============================================================================

/**
 * Detect the type of code block based on language tag and content
 */
export function detectCodeType(language: string, code: string): CodeBlockType {
  const lang = language.toLowerCase().trim();

  // Explicit language tags
  if (lang === 'azurecli' || lang === 'azure-cli' || lang === 'az') return 'azure-cli';
  if (lang === 'powershell' || lang === 'pwsh' || lang === 'ps1') return 'powershell';
  if (lang === 'kql' || lang === 'kusto') return 'kql';
  if (lang === 'bicep') return 'bicep';
  if (lang === 'arm' || lang === 'armtemplate') return 'arm';
  if (lang === 'javascript' || lang === 'js') return 'javascript';
  if (lang === 'typescript' || lang === 'ts') return 'typescript';
  if (lang === 'python' || lang === 'py') return 'python';
  if (lang === 'bash' || lang === 'sh' || lang === 'shell') {
    if (code.trim().startsWith('az ')) return 'azure-cli';
    return 'bash';
  }
  if (lang === 'json') {
    if (code.includes('"$schema"') && code.includes('deploymentTemplate')) return 'arm';
    return 'json';
  }
  if (lang === 'yaml' || lang === 'yml') return 'yaml';

  // Content-based detection
  if (code.trim().startsWith('az ')) return 'azure-cli';
  if (code.includes('Get-Az') || code.includes('New-Az') || code.includes('Set-Az')) return 'powershell';
  if (code.includes('| where') || code.includes('| project') || code.includes('| summarize')) return 'kql';
  if (code.includes('resource ') && code.includes('Microsoft.')) return 'bicep';

  return 'other';
}

/**
 * Check if a code block contains destructive operations
 */
export function isDestructiveCode(type: CodeBlockType, code: string): boolean {
  const destructivePatterns: Record<string, RegExp[]> = {
    'azure-cli': [
      /az\s+(?:vm|webapp|storage|sql|keyvault)\s+delete/i,
      /az\s+group\s+delete/i,
      /az\s+vm\s+(?:stop|deallocate|restart)/i,
      /az\s+webapp\s+(?:stop|restart)/i,
      /--force/i,
      /--yes/i,
    ],
    'powershell': [
      /Remove-Az/i,
      /Stop-Az/i,
      /Restart-Az/i,
      /Set-Az.*-Force/i,
    ],
    'kql': [], // KQL queries are read-only
    'bicep': [
      /mode:\s*['"]?Complete['"]?/i,
    ],
    'arm': [
      /"mode":\s*"Complete"/i,
    ],
    'bash': [
      /\brm\s+-rf?\b/i,
      /\bsudo\s+rm\b/i,
    ],
  };

  const patterns = destructivePatterns[type] || [];
  return patterns.some(pattern => pattern.test(code));
}

// ============================================================================
// Action Generation
// ============================================================================

/**
 * Get available actions for a code block type
 */
export function getCodeBlockActions(type: CodeBlockType, _isDestructive?: boolean): CodeBlockAction[] {
  const actions: CodeBlockAction[] = [
    {
      id: 'copy',
      label: 'Copy',
      icon: '📋',
      type: 'copy',
      enabled: true,
      tooltip: 'Copy to clipboard',
    },
  ];

  switch (type) {
    case 'azure-cli':
      actions.push(
        {
          id: 'cloud-shell',
          label: 'Cloud Shell',
          icon: '☁️',
          type: 'portal',
          enabled: true,
          tooltip: 'Open in Azure Cloud Shell',
        }
      );
      break;

    case 'powershell':
      actions.push(
        {
          id: 'cloud-shell',
          label: 'Cloud Shell',
          icon: '☁️',
          type: 'portal',
          enabled: true,
          tooltip: 'Open in Azure Cloud Shell (PowerShell)',
        }
      );
      break;

    case 'kql':
      actions.push(
        {
          id: 'resource-graph',
          label: 'Run Query',
          icon: '▶️',
          type: 'run',
          enabled: true,
          tooltip: 'Execute in Resource Graph Explorer',
        },
        {
          id: 'portal',
          label: 'Portal',
          icon: '🔗',
          type: 'portal',
          enabled: true,
          tooltip: 'Open in Azure Resource Graph Explorer',
        }
      );
      break;

    case 'bicep':
    case 'arm':
      actions.push(
        {
          id: 'download',
          label: 'Download',
          icon: '💾',
          type: 'download',
          enabled: true,
          tooltip: `Download as .${type === 'bicep' ? 'bicep' : 'json'} file`,
        }
      );
      break;

    case 'json':
    case 'yaml':
      actions.push(
        {
          id: 'download',
          label: 'Download',
          icon: '💾',
          type: 'download',
          enabled: true,
          tooltip: `Download as .${type} file`,
        }
      );
      break;
  }

  return actions;
}

// ============================================================================
// Action Helpers
// ============================================================================

/**
 * Get the Azure Portal URL for a code type
 */
export function getPortalUrl(type: CodeBlockType, _code: string): string {
  switch (type) {
    case 'azure-cli':
    case 'bash':
      return 'https://portal.azure.com/#cloudshell/bash';
    case 'powershell':
      return 'https://portal.azure.com/#cloudshell/powershell';
    case 'kql':
      return 'https://portal.azure.com/#view/HubsExtension/ArgQueryBlade';
    case 'bicep':
    case 'arm':
      return 'https://portal.azure.com/#create/Microsoft.Template';
    default:
      return 'https://portal.azure.com/';
  }
}

/**
 * Download code as a file
 */
export function downloadCode(code: string, type: CodeBlockType, filename?: string): void {
  const extensions: Record<CodeBlockType, string> = {
    'azure-cli': 'sh',
    'powershell': 'ps1',
    'kql': 'kql',
    'bicep': 'bicep',
    'arm': 'json',
    'bash': 'sh',
    'json': 'json',
    'yaml': 'yaml',
    'javascript': 'js',
    'typescript': 'ts',
    'python': 'py',
    'other': 'txt',
  };

  const ext = extensions[type] || 'txt';
  const name = filename || `code.${ext}`;
  const blob = new Blob([code], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Get display name for code type
 */
export function getCodeTypeName(type: CodeBlockType): string {
  const names: Record<CodeBlockType, string> = {
    'azure-cli': 'Azure CLI',
    'powershell': 'PowerShell',
    'kql': 'KQL',
    'bicep': 'Bicep',
    'arm': 'ARM Template',
    'bash': 'Bash',
    'json': 'JSON',
    'yaml': 'YAML',
    'javascript': 'JavaScript',
    'typescript': 'TypeScript',
    'python': 'Python',
    'other': 'Code',
  };
  return names[type] || 'Code';
}

/**
 * Get icon for code type
 */
export function getCodeTypeIcon(type: CodeBlockType): string {
  const icons: Record<CodeBlockType, string> = {
    'azure-cli': '☁️',
    'powershell': '💠',
    'kql': '🔍',
    'bicep': '💪',
    'arm': '📋',
    'bash': '🖥️',
    'json': '📄',
    'yaml': '📝',
    'javascript': '🟨',
    'typescript': '🔷',
    'python': '🐍',
    'other': '📝',
  };
  return icons[type] || '📝';
}
