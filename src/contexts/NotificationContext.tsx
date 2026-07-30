import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { SOCNotification } from '../types/soc';

export type ToastType = 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  timestamp: string;
  read?: boolean;
}

interface NotificationContextType {
  toasts: ToastMessage[];
  notifications: ToastMessage[];
  socNotifications: SOCNotification[];
  unreadCount: number;
  addToast: (type: ToastType, title: string, message?: string) => void;
  removeToast: (id: string) => void;
  markNotificationRead: (id: string) => Promise<void>;
  clearAllNotifications: () => Promise<void>;
  retryNotification: (id: string) => Promise<boolean>;
  refreshNotifications: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [socNotifications, setSocNotifications] = useState<SOCNotification[]>([]);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setSocNotifications(json.data);
        }
      }
    } catch (e) {
      console.warn('Failed to poll notifications API:', e);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 3000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const addToast = (type: ToastType, title: string, message?: string) => {
    const newMsg: ToastMessage = {
      id: `toast-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      type,
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false,
    };
    setToasts((prev) => [...prev, newMsg]);

    setTimeout(() => {
      removeToast(newMsg.id);
    }, 5000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const markNotificationRead = async (id: string) => {
    setSocNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    try {
      await fetch('/api/notifications/mark-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
    } catch (e) {
      console.error('Failed to mark read on backend:', e);
    }
  };

  const clearAllNotifications = async () => {
    setSocNotifications([]);
    try {
      await fetch('/api/notifications', { method: 'DELETE' });
    } catch (e) {
      console.error('Failed to clear notifications on backend:', e);
    }
  };

  const retryNotification = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/notifications/${encodeURIComponent(id)}/retry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          addToast('SUCCESS', 'Notification Delivery Retried', `Resent notification for ${json.data?.incidentId || id}`);
          await fetchNotifications();
          return true;
        }
      }
    } catch (e) {
      console.error('Error retrying notification:', e);
    }
    addToast('ERROR', 'Retry Failed', 'Could not retry Discord notification delivery.');
    return false;
  };

  // Convert SOCNotifications to ToastMessages for legacy components if needed
  const legacyNotifications: ToastMessage[] = socNotifications.map((s) => ({
    id: s.id,
    type: s.severity === 'CRITICAL' ? 'ERROR' : s.severity === 'HIGH' ? 'WARNING' : 'INFO',
    title: `[${s.incidentId}] ${s.severity}: Target ${s.target}`,
    message: s.executiveSummary,
    timestamp: s.timestamp,
    read: s.read,
  }));

  const unreadCount = socNotifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        toasts,
        notifications: legacyNotifications,
        socNotifications,
        unreadCount,
        addToast,
        removeToast,
        markNotificationRead,
        clearAllNotifications,
        retryNotification,
        refreshNotifications: fetchNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};
