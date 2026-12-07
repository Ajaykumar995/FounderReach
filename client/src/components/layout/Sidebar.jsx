import { NavLink } from 'react-router-dom';
import { LayoutDashboard, User, Search, Mail, Inbox, Settings, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'My Profile', href: '/profile', icon: User },
  { name: 'Discover Founders', href: '/discover', icon: Search },
  { name: 'Email Studio', href: '/emails', icon: Mail },
  { name: 'Outreach Tracker', href: '/outreach', icon: Inbox },
  { name: 'Settings', href: '/settings', icon: Settings }
];

export function Sidebar({ collapsed, onToggle }) {
  const { logout, user } = useAuth();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen bg-white border-r border-navy-200 transition-all duration-300 flex flex-col',
        collapsed ? 'w-20' : 'w-72'
      )}
    >
      <div className="flex h-16 items-center justify-between px-4 border-b border-navy-200">
        {!collapsed && (
          <NavLink to="/dashboard" className="flex items-center gap-2 font-semibold text-xl text-navy-900">
            <span className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">FR</span>
            </span>
            <span>FounderReach</span>
          </NavLink>
        )}
        <button
          onClick={onToggle}
          className={cn(
            'p-2 rounded-lg text-navy-500 hover:bg-navy-100 transition-colors',
            collapsed && 'ml-auto'
          )}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) => cn(
              'sidebar-link',
              isActive && 'sidebar-link-active',
              collapsed && 'justify-center px-0'
            )}
            title={collapsed ? item.name : undefined}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
            {!collapsed && <span>{item.name}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-navy-200">
        {!collapsed ? (
          <div className="space-y-2">
            <div className="px-4 py-2 flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-700 font-medium text-sm">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-navy-900 truncate">{user?.name}</p>
                <p className="text-xs text-navy-500 truncate">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full sidebar-link text-red-600 hover:bg-red-50"
            >
              <LogOut className="w-5 h-5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <button
            onClick={logout}
            className="w-full sidebar-link justify-center text-red-600 hover:bg-red-50"
            title="Sign Out"
          >
            <LogOut className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>
    </aside>
  );
}