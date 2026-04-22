/**
 * AIHelpModal Component
 * 
 * Help modal showing available tool capabilities and usage guide.
 */

import { X, Wrench, Zap, MessageCircle, Info, BookOpen, Settings2, Search, Globe } from 'lucide-react';
import type { AITool } from '../types';
import { getToolsByCategory, toolCategories } from '../services/aiTools';

interface AIHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Category icon lookup by ID
function getCategoryIcon(categoryId: string) {
  switch (categoryId) {
    case 'azure': return <Zap className="h-4 w-4" />;
    case 'web': return <Globe className="h-4 w-4" />;
    case 'productivity': return <Settings2 className="h-4 w-4" />;
    case 'communication': return <MessageCircle className="h-4 w-4" />;
    case 'general': return <Search className="h-4 w-4" />;
    default: return <Wrench className="h-4 w-4" />;
  }
}

// Category color lookup by ID
function getCategoryColor(categoryId: string): string {
  switch (categoryId) {
    case 'azure': return 'from-blue-500 to-cyan-500';
    case 'web': return 'from-purple-500 to-pink-500';
    case 'productivity': return 'from-green-500 to-emerald-500';
    case 'communication': return 'from-orange-500 to-amber-500';
    case 'general': return 'from-indigo-500 to-violet-500';
    default: return 'from-gray-500 to-slate-500';
  }
}

export function AIHelpModal({ isOpen, onClose }: AIHelpModalProps) {
  if (!isOpen) return null;

  const categories = toolCategories;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 max-w-2xl w-full mx-4 max-h-[85vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-3 p-5 border-b border-gray-200 dark:border-gray-800 bg-gradient-to-r from-blue-500/10 to-purple-500/10 flex-shrink-0">
          <div className="p-2.5 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
            <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              AI Assistant Capabilities
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              What your assistant can do
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto flex-1">
          {/* General Info */}
          <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl mb-6">
            <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-blue-800 dark:text-blue-200">
              Your AI assistant can perform actions and retrieve real-time data through specialized tools.
              Just ask naturally – the assistant will automatically use the right tools to help you.
            </p>
          </div>

          {/* Tool Categories */}
          <div className="space-y-6">
            {categories.map((category) => {
              const tools = getToolsByCategory(category.id);
              if (tools.length === 0) return null;

              return (
                <div key={category.id} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg bg-gradient-to-br ${getCategoryColor(category.id)} text-white`}>
                      {getCategoryIcon(category.id)}
                    </div>
                    <h4 className="font-semibold text-gray-900 dark:text-gray-100 capitalize">
                      {category.name}
                    </h4>
                    <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">
                      {tools.length}
                    </span>
                  </div>

                  <div className="grid gap-3">
                    {tools.map((tool: AITool) => (
                      <div
                        key={tool.function.name}
                        className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700"
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <code className="text-sm font-mono text-blue-600 dark:text-blue-400">
                            {tool.function.name}
                          </code>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {tool.function.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex-shrink-0">
          <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
            💡 <strong>Tip:</strong> Just describe what you want to do naturally – the assistant will figure out which tools to use.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AIHelpModal;
