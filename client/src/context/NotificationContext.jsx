import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const NotificationContext = createContext(null);

const generateId = () => Math.random().toString(36).substring(2, 15);

const initialNotifications = [
  {
    id: generateId(),
    type: 'email_generated',
    title: 'Email draft generated',
    message: 'Your email draft for Acme Corp has been created using the AI template.',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    link: '/emails'
  },
  {
    id: generateId(),
    type: 'test_sent',
    title: 'Test email sent',
    message: 'Test email sent to your inbox for the GlobalTech outreach.',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    link: '/outreach'
  },
  {
    id: generateId(),
    type: 'outreach_created',
    title: 'Outreach record created',
    message: 'New outreach record created for InnovateLabs founder Sarah Chen.',
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    link: '/outreach'
  }
];

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('notifications');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return initialNotifications;
        }
      }
      localStorage.setItem('notifications', JSON.stringify(initialNotifications));
      return initialNotifications;
    }
    return initialNotifications;
  });

  const [unreadCount, setUnreadCount] = useState(() =>
    notifications.filter(n => !n.read).length
  );

  useEffect(() => {
    localStorage.setItem('notifications', JSON.stringify(notifications));
    setUnreadCount(notifications.filter(n => !n.read).length);
  }, [notifications]);

  const addNotification = useCallback((notification) => {
    const newNotification = {
      id: generateId(),
      read: false,
      createdAt: new Date().toISOString(),
      ...notification
    };
    setNotifications(prev => [newNotification, ...prev].slice(0, 50));
    return newNotification.id;
  }, []);

  const markAsRead = useCallback((id) => {
    setNotifications(prev => prev.map(n =>
      n.id === id ? { ...n, read: true } : n
    ));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const deleteNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const value = {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

export function createNotification(type, data) {
  const templates = {
    email_generated: {
      type: 'email_generated',
      title: 'Email draft generated',
      message: `Your email draft for ${data.startupName} has been created.`,
      link: '/emails'
    },
    test_sent: {
      type: 'test_sent',
      title: 'Test email sent',
      message: `Test email sent to your inbox for ${data.startupName} outreach.`,
      link: '/outreach'
    },
    outreach_created: {
      type: 'outreach_created',
      title: 'Outreach record created',
      message: `New outreach record created for ${data.founderName} at ${data.startupName}.`,
      link: '/outreach'
    },
    outreach_updated: {
      type: 'outreach_updated',
      title: 'Outreach updated',
      message: `Outreach status changed to ${data.status} for ${data.startupName}.`,
      link: '/outreach'
    },
    draft_saved: {
      type: 'draft_saved',
      title: 'Draft saved',
      message: `Email draft for ${data.startupName} saved successfully.`,
      link: '/emails'
    }
  };

  return templates[type] || {
    type: 'custom',
    title: data.title || 'Notification',
    message: data.message || '',
    link: data.link || '/'
  };
}