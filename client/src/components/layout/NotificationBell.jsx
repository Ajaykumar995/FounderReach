import { useState, useRef, useEffect } from 'react';
import { Bell, X, Check, Mail, Send, Users, Clock, ExternalLink } from 'lucide-react';
import { useNotifications, createNotification } from '../../context/NotificationContext';
import { cn, formatDateTime } from '../../lib/utils';

export function NotificationBell() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'email_generated':
      case 'draft_saved':
        return <Mail className="w-5 h-5 text-primary-600" />;
      case 'test_sent':
        return <Send className="w-5 h-5 text-green-600" />;
      case 'outreach_created':
      case 'outreach_updated':
        return <Users className="w-5 h-5 text-blue-600" />;
      default:
        return <Bell className="w-5 h-5 text-navy-600" />;
    }
  };

  const handleMarkAsRead = (id, e) => {
    e.stopPropagation();
    markAsRead(id);
  };

  const handleDelete = (id, e) => {
    e.stopPropagation();
    deleteNotification(id);
  };

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    setIsOpen(false);
    if (notification.link) {
      window.location.href = notification.link;
    }
  };

  if (notifications.length === 0) {
    return (
      <div ref={dropdownRef} className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-lg text-navy-500 hover:bg-navy-100 dark:hover:bg-navy-800 transition-colors"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
        </button>
        {isOpen && (
          <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-navy-800 border border-navy-200 dark:border-navy-700 rounded-lg shadow-lg overflow-hidden z-50">
            <div className="p-4 border-b border-navy-200 dark:border-navy-700">
              <h3 className="font-semibold text-navy-900 dark:text-navy-100">Notifications</h3>
              <p className="text-sm text-navy-500 dark:text-navy-400">No notifications yet</p>
            </div>
            <div className="p-4 text-center">
              <Bell className="w-12 h-12 text-navy-300 dark:text-navy-600 mx-auto mb-2" />
              <p className="text-navy-600 dark:text-navy-400">You're all caught up!</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-lg text-navy-500 hover:bg-navy-100 dark:hover:bg-navy-800 transition-colors relative"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs font-medium rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-navy-800 border border-navy-200 dark:border-navy-700 rounded-lg shadow-lg overflow-hidden z-50 animate-in fade-in-20 zoom-in-95">
          <div className="flex items-center justify-between p-4 border-b border-navy-200 dark:border-navy-700">
            <h3 className="font-semibold text-navy-900 dark:text-navy-100">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={(e) => { e.stopPropagation(); markAllAsRead(); }}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-navy-200 dark:divide-navy-700">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                className={cn(
                  'p-4 hover:bg-navy-50 dark:hover:bg-navy-700/50 transition-colors cursor-pointer',
                  !notification.read && 'bg-primary-50/50 dark:bg-primary-900/20'
                )}
              >
                <div className="flex gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={cn(
                        'font-medium text-sm',
                        !notification.read ? 'text-navy-900 dark:text-navy-100' : 'text-navy-700 dark:text-navy-300'
                      )}>
                        {notification.title}
                      </p>
                      {!notification.read && (
                        <button
                          onClick={(e) => handleMarkAsRead(notification.id, e)}
                          className="flex-shrink-0 p-1 text-navy-400 hover:text-primary-600 rounded transition-colors"
                          aria-label="Mark as read"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className={cn(
                      'text-sm mt-1 line-clamp-2',
                      !notification.read ? 'text-navy-700 dark:text-navy-300' : 'text-navy-500 dark:text-navy-400'
                    )}>
                      {notification.message}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-navy-400 dark:text-navy-500">
                        {formatDateTime(notification.createdAt)}
                      </span>
                      <button
                        onClick={(e) => handleDelete(notification.id, e)}
                        className="flex-shrink-0 p-1 text-navy-400 hover:text-red-600 rounded transition-colors opacity-0 group-hover:opacity-100"
                        aria-label="Delete notification"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-navy-200 dark:border-navy-700 bg-navy-50 dark:bg-navy-900/50">
            <a
              href="/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              <ExternalLink className="w-4 h-4" />
              View all notifications
            </a>
          </div>
        </div>
      )}
    </div>
  );
}