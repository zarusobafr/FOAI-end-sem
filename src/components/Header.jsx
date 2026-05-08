import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function Header({ lastUpdated }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-white/5 backdrop-blur-md dark:bg-gray-900/80">
      <div className="mx-auto flex max-w-screen-2xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 shadow-lg shadow-primary-600/30">
            <span className="text-xl">🛸</span>
            <span className="absolute -right-1 -top-1 h-3 w-3 animate-pulse-slow rounded-full bg-green-400 ring-2 ring-gray-900" />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-none text-gray-900 dark:text-white">
              ISS & News Dashboard
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Real-Time Space Intelligence
            </p>
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="hidden text-xs text-gray-500 dark:text-gray-400 sm:block">
              Updated {new Date(lastUpdated).toLocaleTimeString()}
            </span>
          )}
          <div className="flex items-center gap-1 rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400 ring-1 ring-green-500/30">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-400" />
            LIVE
          </div>
          <button
            id="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-gray-600 transition-all hover:bg-white/10 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
}
