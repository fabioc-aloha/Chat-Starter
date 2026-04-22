/**
 * CodeBlock Component
 * 
 * Renders code blocks with syntax highlighting and action buttons.
 */

import { useState, useCallback } from 'react';
import { Copy, Check, ExternalLink, Download } from 'lucide-react';
import {
  detectCodeType,
  isDestructiveCode,
  getCodeBlockActions,
  getPortalUrl,
  downloadCode,
  getCodeTypeName,
  getCodeTypeIcon,
} from '../services/codeBlockActions';
import type { CodeBlockAction } from '../types';

interface CodeBlockProps {
  code: string;
  language?: string;
  onRun?: (code: string) => Promise<void>;
}

export function CodeBlock({ code, language = '', onRun }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [running, setRunning] = useState(false);

  const codeType = detectCodeType(language, code);
  const isDestructive = isDestructiveCode(codeType, code);
  const actions = getCodeBlockActions(codeType, isDestructive);
  const typeName = getCodeTypeName(codeType);
  const typeIcon = getCodeTypeIcon(codeType);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }, [code]);

  const handleAction = useCallback(async (action: CodeBlockAction) => {
    switch (action.type) {
      case 'copy':
        await handleCopy();
        break;

      case 'portal': {
        // For Cloud Shell actions, copy code to clipboard first
        if (action.id === 'cloud-shell') {
          await handleCopy();
        }
        const url = getPortalUrl(codeType, code);
        window.open(url, '_blank');
        break;
      }

      case 'download':
        downloadCode(code, codeType);
        break;

      case 'run':
        if (onRun) {
          setRunning(true);
          try {
            await onRun(code);
          } finally {
            setRunning(false);
          }
        }
        break;
    }
  }, [code, codeType, handleCopy, onRun]);

  const getActionIcon = (action: CodeBlockAction) => {
    if (action.id === 'copy') {
      return copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />;
    }
    if (action.type === 'portal') return <ExternalLink className="h-3.5 w-3.5" />;
    if (action.type === 'download') return <Download className="h-3.5 w-3.5" />;
    return <span>{action.icon}</span>;
  };

  return (
    <div className="my-3 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <span className="text-sm">{typeIcon}</span>
          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
            {typeName}
          </span>
          {isDestructive && (
            <span className="px-1.5 py-0.5 text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 rounded">
              ⚠️ Destructive
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {actions.map((action) => (
            <button
              key={action.id}
              onClick={() => handleAction(action)}
              disabled={!action.enabled || running}
              title={action.tooltip}
              className={`
                flex items-center gap-1 px-2 py-1 text-xs rounded
                transition-colors duration-150
                ${action.enabled
                  ? 'hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                  : 'opacity-50 cursor-not-allowed text-gray-400'
                }
                ${action.id === 'copy' && copied ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : ''}
              `}
            >
              {getActionIcon(action)}
              <span className="hidden sm:inline">
                {action.id === 'copy' && copied ? 'Copied!' : action.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Code */}
      <div className="overflow-x-auto">
        <pre className="p-4 text-sm bg-gray-50 dark:bg-gray-900">
          <code className="text-gray-800 dark:text-gray-200">{code}</code>
        </pre>
      </div>
    </div>
  );
}

export default CodeBlock;
