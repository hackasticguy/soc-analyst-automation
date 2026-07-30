import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { adminService } from '../services/adminService';
import { useNotification } from './NotificationContext';

interface PendingAction {
  name: string;
  callback: () => Promise<void> | void;
}

interface AdminContextType {
  adminVerified: boolean;
  expiresAt: number | null;
  remainingSeconds: number;
  isVerifying: boolean;
  isModalOpen: boolean;
  openVerificationModal: (onSuccess?: () => Promise<void> | void) => void;
  closeVerificationModal: () => void;
  verifyPassword: (password: string) => Promise<boolean>;
  revokeElevatedSession: () => void;
  requireElevatedAdmin: (actionName: string, actionFn: () => Promise<void> | void) => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const ADMIN_SESSION_KEY = 'sentinel_admin_session_expires';

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { addToast } = useNotification();
  const [adminVerified, setAdminVerified] = useState<boolean>(() => {
    const stored = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!stored) return false;
    const exp = parseInt(stored, 10);
    return exp > Date.now();
  });

  const [expiresAt, setExpiresAt] = useState<number | null>(() => {
    const stored = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!stored) return null;
    const exp = parseInt(stored, 10);
    return exp > Date.now() ? exp : null;
  });

  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  // Live countdown timer loop
  useEffect(() => {
    if (!expiresAt || !adminVerified) {
      setRemainingSeconds(0);
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const diff = Math.floor((expiresAt - now) / 1000);

      if (diff <= 0) {
        // Elevated session expired!
        setAdminVerified(false);
        setExpiresAt(null);
        setRemainingSeconds(0);
        localStorage.removeItem(ADMIN_SESSION_KEY);
        addToast('WARNING', 'Admin Session Expired', 'Your 15-minute elevated administrator session has expired. Re-verification required for sensitive actions.');
        clearInterval(interval);
      } else {
        setRemainingSeconds(diff);
      }
    }, 1000);

    // Initial update
    const diff = Math.floor((expiresAt - Date.now()) / 1000);
    setRemainingSeconds(diff > 0 ? diff : 0);

    return () => clearInterval(interval);
  }, [expiresAt, adminVerified, addToast]);

  const revokeElevatedSession = useCallback(() => {
    setAdminVerified(false);
    setExpiresAt(null);
    setRemainingSeconds(0);
    localStorage.removeItem(ADMIN_SESSION_KEY);
    addToast('INFO', 'Elevated Session Revoked', 'Returned to standard session privileges.');
  }, [addToast]);

  const openVerificationModal = useCallback((onSuccess?: () => Promise<void> | void) => {
    if (onSuccess) {
      setPendingAction({ name: 'Administrative Access', callback: onSuccess });
    } else {
      setPendingAction(null);
    }
    setIsModalOpen(true);
  }, []);

  const closeVerificationModal = useCallback(() => {
    setIsModalOpen(false);
    setPendingAction(null);
  }, []);

  const verifyPassword = async (password: string): Promise<boolean> => {
    try {
      setIsVerifying(true);
      const res = await adminService.verifyPassword(password);

      if (res.success) {
        setAdminVerified(true);
        setExpiresAt(res.expiresAt);
        localStorage.setItem(ADMIN_SESSION_KEY, res.expiresAt.toString());

        addToast('SUCCESS', 'Verification Successful', 'Elevated administrator session active for 15 minutes.');
        setIsModalOpen(false);

        // Execute pending action if waiting
        if (pendingAction) {
          try {
            await pendingAction.callback();
          } catch (err) {
            console.error('Failed to execute pending action:', err);
          }
          setPendingAction(null);
        }
        return true;
      }
      return false;
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || 'Verification failed. Please check password.';
      addToast('ERROR', 'Verification Failed', errorMsg);
      return false;
    } finally {
      setIsVerifying(false);
    }
  };

  const requireElevatedAdmin = useCallback(async (actionName: string, actionFn: () => Promise<void> | void) => {
    const isStillValid = adminVerified && expiresAt && expiresAt > Date.now();

    if (isStillValid) {
      await actionFn();
    } else {
      setPendingAction({ name: actionName, callback: actionFn });
      setIsModalOpen(true);
    }
  }, [adminVerified, expiresAt]);

  return (
    <AdminContext.Provider
      value={{
        adminVerified,
        expiresAt,
        remainingSeconds,
        isVerifying,
        isModalOpen,
        openVerificationModal,
        closeVerificationModal,
        verifyPassword,
        revokeElevatedSession,
        requireElevatedAdmin
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = (): AdminContextType => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
