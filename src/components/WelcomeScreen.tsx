/**
 * WelcomeScreen Component
 * 
 * Displays the initial welcome state with suggested prompts
 * when no chat history exists.
 */

import type { SuggestedPrompt } from '../types';

interface WelcomeScreenProps {
  userName?: string;
  onSelectPrompt: (prompt: string) => void;
  suggestedPrompts?: SuggestedPrompt[];
  title?: string;
  subtitle?: string;
  logo?: React.ReactNode;
}

/**
 * Default suggested prompts
 */
const defaultPrompts: SuggestedPrompt[] = [
  {
    title: 'Getting Started',
    prompt: 'What can you help me with?',
    icon: <span>🚀</span>,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    title: 'Ask a Question',
    prompt: 'How do I get started?',
    icon: <span>❓</span>,
    color: 'from-purple-500 to-pink-500',
  },
  {
    title: 'Learn More',
    prompt: 'Tell me about your capabilities',
    icon: <span>💡</span>,
    color: 'from-amber-500 to-orange-500',
  },
  {
    title: 'Get Help',
    prompt: 'I need help with something',
    icon: <span>🤝</span>,
    color: 'from-green-500 to-emerald-500',
  },
];

export function WelcomeScreen({
  userName,
  onSelectPrompt,
  suggestedPrompts = defaultPrompts,
  title = "Hi there! 👋",
  subtitle = "I'm your AI assistant. How can I help you today?",
  logo,
}: WelcomeScreenProps) {
  const displayName = userName?.split(' ')[0] || 'there';
  const greeting = userName ? `Hey ${displayName}!` : title;

  return (
    <div className="flex flex-col items-center justify-center h-full max-w-3xl mx-auto px-4 py-8">
      {/* Logo/Icon */}
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-blue-500/20 rounded-3xl blur-xl animate-pulse"></div>
        <div className="relative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-5 rounded-3xl shadow-lg">
          {logo || <span className="text-4xl">🤖</span>}
          <span className="absolute -top-2 -right-2 text-xl">💬</span>
        </div>
      </div>

      {/* Greeting */}
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
        {greeting} 👋
      </h2>
      <p className="text-gray-500 dark:text-gray-400 text-center mb-8 max-w-md">
        {subtitle}
      </p>

      {/* Suggested Prompts Grid */}
      <div className="w-full">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-4 text-center">
          Try one of these to get started:
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {suggestedPrompts.map((prompt, index) => (
            <button
              key={index}
              onClick={() => onSelectPrompt(prompt.prompt)}
              className="group relative p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 bg-white dark:bg-gray-800 hover:bg-gradient-to-br hover:from-blue-50 hover:to-transparent dark:hover:from-blue-900/20 transition-all duration-200 text-left hover:shadow-md hover:-translate-y-0.5"
            >
              <div className={`w-10 h-10 mb-3 rounded-lg bg-gradient-to-br ${prompt.color} flex items-center justify-center text-white shadow-sm group-hover:shadow-md transition-shadow`}>
                {prompt.icon}
              </div>
              <div className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                {prompt.title}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                {prompt.prompt}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default WelcomeScreen;
