import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import { Bell, Shield, Moon, Sun, Database, Trash2, Loader2, User, Mail, Key, Monitor } from 'lucide-react';
import { cn } from '../lib/utils';

export function Settings() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('account');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const tabs = [
    { id: 'account', label: 'Account', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'appearance', label: 'Appearance', icon: Moon },
    { id: 'data', label: 'Data', icon: Database }
  ];

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    await new Promise(r => setTimeout(r, 1000));
    setSuccess('Settings saved successfully!');
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Settings</h1>
          <p className="text-navy-600">Manage your account preferences</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? (
            <span className="flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" />Saving...</span>
          ) : (
            <span className="flex items-center gap-2">Save Changes</span>
          )}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-3">
          <Shield className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 flex items-center gap-3">
          <Shield className="w-5 h-5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="card">
        <div className="border-b border-navy-200">
          <nav className="flex flex-wrap -mb-px" aria-label="Settings tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'px-6 py-4 border-b-2 font-medium text-sm transition-colors flex items-center gap-2',
                    activeTab === tab.id
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-navy-500 hover:text-navy-700 hover:border-navy-200'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'account' && (
            <AccountSettings user={user} />
          )}
          {activeTab === 'notifications' && (
            <NotificationSettings />
          )}
          {activeTab === 'security' && (
            <SecuritySettings />
          )}
          {activeTab === 'appearance' && (
            <AppearanceSettings />
          )}
          {activeTab === 'data' && (
            <DataSettings />
          )}
        </div>
      </div>
    </div>
  );
}

function AccountSettings({ user }) {
  return (
    <div className="space-y-6 max-w-2xl">
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-navy-900 mb-4">Profile Information</h2>
        <div className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input type="text" defaultValue={user?.name} className="input" />
          </div>
          <div>
            <label className="label">Email Address</label>
            <input type="email" defaultValue={user?.email} className="input" disabled />
            <p className="text-sm text-navy-500 mt-1">Email cannot be changed. Contact support if needed.</p>
          </div>
          <div>
            <label className="label">Member Since</label>
            <input type="text" defaultValue={user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'} className="input" disabled />
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold text-navy-900 mb-4">Email Preferences</h2>
        <div className="space-y-4">
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="font-medium text-navy-900">Weekly digest</p>
              <p className="text-sm text-navy-500">Receive weekly summary of new founder matches</p>
            </div>
            <input type="checkbox" defaultChecked className="rounded border-navy-300 text-primary-600 focus:ring-primary-500" />
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="font-medium text-navy-900">New recommendations</p>
              <p className="text-sm text-navy-500">Notify when new high-match founders are found</p>
            </div>
            <input type="checkbox" defaultChecked className="rounded border-navy-300 text-primary-600 focus:ring-primary-500" />
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="font-medium text-navy-900">Test email confirmations</p>
              <p className="text-sm text-navy-500">Confirm when test emails are sent successfully</p>
            </div>
            <input type="checkbox" defaultChecked className="rounded border-navy-300 text-primary-600 focus:ring-primary-500" />
          </label>
        </div>
      </div>
    </div>
  );
}

function NotificationSettings() {
  const { notifications, unreadCount, markAllAsRead, clearAll } = useNotifications();

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-navy-900 dark:text-navy-100 mb-4">Push Notifications</h2>
        <div className="space-y-4">
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="font-medium text-navy-900 dark:text-navy-100">Browser notifications</p>
              <p className="text-sm text-navy-500 dark:text-navy-400">Allow notifications in browser</p>
            </div>
            <input type="checkbox" defaultChecked className="rounded border-navy-300 text-primary-600 focus:ring-primary-500" />
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="font-medium text-navy-900 dark:text-navy-100">Email notifications</p>
              <p className="text-sm text-navy-500 dark:text-navy-400">Receive email updates</p>
            </div>
            <input type="checkbox" defaultChecked className="rounded border-navy-300 text-primary-600 focus:ring-primary-500" />
          </label>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold text-navy-900 dark:text-navy-100 mb-4">Notification Frequency</h2>
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer p-3 border border-navy-200 dark:border-navy-700 rounded-lg hover:bg-navy-50 dark:hover:bg-navy-800/50">
            <input type="radio" name="frequency" value="realtime" defaultChecked className="text-primary-600 focus:ring-primary-500" />
            <div>
              <p className="font-medium text-navy-900 dark:text-navy-100">Real-time</p>
              <p className="text-sm text-navy-500 dark:text-navy-400">Get notified immediately</p>
            </div>
          </label>
          <label className="flex items-center gap-3 cursor-pointer p-3 border border-navy-200 dark:border-navy-700 rounded-lg hover:bg-navy-50 dark:hover:bg-navy-800/50">
            <input type="radio" name="frequency" value="daily" className="text-primary-600 focus:ring-primary-500" />
            <div>
              <p className="font-medium text-navy-900 dark:text-navy-100">Daily digest</p>
              <p className="text-sm text-navy-500 dark:text-navy-400">Receive one summary per day</p>
            </div>
          </label>
          <label className="flex items-center gap-3 cursor-pointer p-3 border border-navy-200 dark:border-navy-700 rounded-lg hover:bg-navy-50 dark:hover:bg-navy-800/50">
            <input type="radio" name="frequency" value="weekly" className="text-primary-600 focus:ring-primary-500" />
            <div>
              <p className="font-medium text-navy-900 dark:text-navy-100">Weekly digest</p>
              <p className="text-sm text-navy-500 dark:text-navy-400">Receive one summary per week</p>
            </div>
          </label>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold text-navy-900 dark:text-navy-100 mb-4">Notification History</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-navy-600 dark:text-navy-400">Total notifications</span>
            <span className="font-medium text-navy-900 dark:text-navy-100">{notifications.length}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-navy-600 dark:text-navy-400">Unread</span>
            <span className="font-medium text-red-600">{unreadCount}</span>
          </div>
          <div className="flex gap-2 pt-2 border-t border-navy-200 dark:border-navy-700">
            {unreadCount > 0 && (
              <button onClick={markAllAsRead} className="btn-secondary text-sm">
                Mark all as read
              </button>
            )}
            {notifications.length > 0 && (
              <button onClick={clearAll} className="btn-ghost text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                Clear all
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SecuritySettings() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-navy-900 mb-4">Change Password</h2>
        <div className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input type="password" className="input" placeholder="Enter current password" />
          </div>
          <div>
            <label className="label">New Password</label>
            <input type="password" className="input" placeholder="Enter new password (min 8 chars)" />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input type="password" className="input" placeholder="Confirm new password" />
          </div>
          <button className="btn-primary">Update Password</button>
        </div>
      </div>

      <div className="card p-6 border border-red-200 bg-red-50">
        <h2 className="text-lg font-semibold text-red-900 mb-4 flex items-center gap-2">
          <Trash2 className="w-5 h-5" />
          Danger Zone
        </h2>
        <p className="text-red-700 mb-4">Once you delete your account, there is no going back. All your data including profile, drafts, and outreach records will be permanently deleted.</p>
        <button className="btn-danger">Delete Account</button>
      </div>
    </div>
  );
}

function AppearanceSettings() {
  const { theme, setTheme } = useTheme();

  function ThemeIcon({ theme }) {
    switch (theme) {
      case 'light':
        return <Sun className="w-6 h-6 text-yellow-500" />;
      case 'dark':
        return <Moon className="w-6 h-6 text-yellow-300" />;
      default:
        return <Monitor className="w-6 h-6 text-navy-500" />;
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-navy-900 dark:text-navy-100 mb-4">Theme</h2>
        <div className="grid grid-cols-3 gap-4">
          {['light', 'dark', 'system'].map((t) => (
            <label key={t} className={cn(
              'p-4 border-2 rounded-lg cursor-pointer transition-colors flex flex-col items-center gap-3',
              theme === t ? 'border-primary-500 bg-primary-50 dark:bg-primary-900' : 'border-navy-200 dark:border-navy-700 hover:border-navy-300 dark:hover:border-navy-600'
            )}>
              <input
                type="radio"
                name="theme"
                value={t}
                checked={theme === t}
                onChange={() => setTheme(t)}
                className="sr-only"
              />
              <div className={cn('w-12 h-12 rounded-lg flex items-center justify-center', t === 'dark' ? 'bg-navy-900' : 'bg-white border border-navy-200 dark:bg-navy-800 dark:border-navy-700')}>
                <ThemeIcon theme={t} />
              </div>
              <span className="font-medium text-navy-900 dark:text-navy-100 capitalize">{t}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold text-navy-900 dark:text-navy-100 mb-4">Sidebar</h2>
        <div className="space-y-4">
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="font-medium text-navy-900 dark:text-navy-100">Collapse sidebar by default</p>
              <p className="text-sm text-navy-500 dark:text-navy-400">Start with sidebar collapsed on desktop</p>
            </div>
            <input type="checkbox" className="rounded border-navy-300 text-primary-600 focus:ring-primary-500" />
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="font-medium text-navy-900 dark:text-navy-100">Show icons only when collapsed</p>
              <p className="text-sm text-navy-500 dark:text-navy-400">Hide labels when sidebar is collapsed</p>
            </div>
            <input type="checkbox" defaultChecked className="rounded border-navy-300 text-primary-600 focus:ring-primary-500" />
          </label>
        </div>
      </div>
    </div>
  );
}

function DataSettings() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-navy-900 mb-4">Export Data</h2>
        <p className="text-navy-600 mb-4">Download a copy of your FounderReach data including profile, drafts, and outreach records.</p>
        <button className="btn-secondary">
          <Database className="w-4 h-4" />
          Export My Data
        </button>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold text-navy-900 mb-4">Data Retention</h2>
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer p-3 border border-navy-200 rounded-lg hover:bg-navy-50">
            <input type="radio" name="retention" value="forever" defaultChecked className="text-primary-600 focus:ring-primary-500" />
            <div>
              <p className="font-medium text-navy-900">Keep forever</p>
              <p className="text-sm text-navy-500">Retain all data until manually deleted</p>
            </div>
          </label>
          <label className="flex items-center gap-3 cursor-pointer p-3 border border-navy-200 rounded-lg hover:bg-navy-50">
            <input type="radio" name="retention" value="year" className="text-primary-600 focus:ring-primary-500" />
            <div>
              <p className="font-medium text-navy-900">Auto-delete after 1 year</p>
              <p className="text-sm text-navy-500">Automatically remove data older than 1 year</p>
            </div>
          </label>
          <label className="flex items-center gap-3 cursor-pointer p-3 border border-navy-200 rounded-lg hover:bg-navy-50">
            <input type="radio" name="retention" value="6months" className="text-primary-600 focus:ring-primary-500" />
            <div>
              <p className="font-medium text-navy-900">Auto-delete after 6 months</p>
              <p className="text-sm text-navy-500">Automatically remove data older than 6 months</p>
            </div>
          </label>
        </div>
      </div>

      <div className="card p-6 border border-red-200 bg-red-50">
        <h2 className="text-lg font-semibold text-red-900 mb-4 flex items-center gap-2">
          <Trash2 className="w-5 h-5" />
          Clear All Data
        </h2>
        <p className="text-red-700 mb-4">This will permanently delete all your drafts, outreach records, and profile data. Your account will remain active.</p>
        <button className="btn-danger">Clear All Data</button>
      </div>
    </div>
  );
}