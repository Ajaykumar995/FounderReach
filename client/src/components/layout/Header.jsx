import { Menu, Moon, Sun, Monitor } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { NotificationBell } from './NotificationBell';
import { cn } from '../../lib/utils';

function ThemeIcon({ theme }) {
  switch (theme) {
    case 'light':
      return <Sun className="w-5 h-5" />;
    case 'dark':
      return <Moon className="w-5 h-5" />;
    default:
      return <Monitor className="w-5 h-5" />;
  }
}

export function Header({ onMenuClick, sidebarCollapsed }) {
  const { user } = useAuth();
  const { theme, resolvedTheme, toggleTheme } = useTheme();

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-30 h-16 bg-white border-b border-navy-200 flex items-center justify-between px-6 transition-all duration-300 dark:bg-navy-800 dark:border-navy-700',
        sidebarCollapsed ? 'left-20' : 'left-72'
      )}
    >
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-navy-500 hover:bg-navy-100 dark:hover:bg-navy-800 transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 bg-navy-50 dark:bg-navy-800 rounded-lg">
          <span className="text-sm text-navy-600 dark:text-navy-400">Welcome back,</span>
          <span className="text-sm font-medium text-navy-900 dark:text-navy-100">{user?.name?.split(' ')[0] || 'User'}</span>
        </div>

        <NotificationBell />

        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-navy-500 hover:bg-navy-100 dark:hover:bg-navy-800 transition-colors"
          aria-label={`Current theme: ${theme}. Click to cycle.`}
        >
          <ThemeIcon theme={theme} />
        </button>
      </div>
    </header>
  );
}