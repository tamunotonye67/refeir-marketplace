import React, { createContext, useContext, useState, useEffect } from 'react';

export type NotificationType = 'SUCCESS' | 'INFO' | 'WARNING' | 'ERROR' | 'REWARD';
export type NotificationCategory = 'ALL' | 'ADMIN' | 'VERIFICATION' | 'ESCROW' | 'JOBS' | 'REFERRALS' | 'SYSTEM';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  category: 'ADMIN' | 'VERIFICATION' | 'ESCROW' | 'JOBS' | 'REFERRALS' | 'SYSTEM';
  timestamp: string;
  read: boolean;
  link?: string;
  action_label?: string;
  email_dispatched?: boolean;
  email_recipient?: string;
  role_target?: 'ALL' | 'CLIENT' | 'TALENT' | 'SCOUT' | 'ADMIN';
}

export interface DirectChatThread {
  id: string;
  name: string;
  role: string;
  avatar: string;
  type: string;
  preview: string;
  time: string;
  unread: boolean;
}

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  showToast: (title: string, message: string, type?: NotificationType) => void;
  addAppNotification: (notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  dismissNotification: (id: string) => void;
  clearAllNotifications: () => void;
  activeToast: { title: string; message: string; type: NotificationType } | null;
  clearToast: () => void;

  // Direct Message & Negotiations Read Count Management
  directChats: DirectChatThread[];
  unreadMessagesCount: number;
  markChatAsRead: (chatId: string) => void;
  markAllChatsAsRead: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: 'notif-1',
      title: 'Biometric Verification Ready',
      message: 'Your Tier 2 Sovereign Face & Document Verification is ready for review in your account.',
      type: 'INFO',
      category: 'VERIFICATION',
      timestamp: '5 minutes ago',
      read: false,
      link: '/verification',
      action_label: 'View Verification',
      email_dispatched: true,
      email_recipient: 'chidi@refeir.africa',
      role_target: 'ALL'
    },
    {
      id: 'notif-2',
      title: 'Escrow Milestone Funded ($1,200)',
      message: 'Client in London deposited $1,200 into the Refeir Escrow Vault for Milestone #1.',
      type: 'SUCCESS',
      category: 'ESCROW',
      timestamp: '1 hour ago',
      read: false,
      link: '/wallet',
      action_label: 'View Escrow Vault',
      email_dispatched: true,
      email_recipient: 'chidi@refeir.africa',
      role_target: 'TALENT'
    },
    {
      id: 'notif-3',
      title: '10% Referral Commission Locked',
      message: 'Scout Kwame referred an enterprise frontend engineer with guaranteed lifetime attribution.',
      type: 'REWARD',
      category: 'REFERRALS',
      timestamp: '3 hours ago',
      read: true,
      link: '/dashboard/scout',
      action_label: 'View Scout Earnings',
      email_dispatched: true,
      email_recipient: 'kwame@refeir.africa',
      role_target: 'SCOUT'
    },
    {
      id: 'notif-adm-1',
      title: 'Double-Entry Escrow Custody Funded',
      message: 'Client David Kamau funded ₦450,000 for project "Fintech Mobile App UI/UX Design System".',
      type: 'SUCCESS',
      category: 'ADMIN',
      timestamp: '2 mins ago',
      read: false,
      link: '/admin?tab=OVERVIEW',
      action_label: 'View in Admin Console',
      role_target: 'ADMIN'
    },
    {
      id: 'notif-adm-2',
      title: 'Dispute Claim Filed on Milestone #2',
      message: 'Talent Sharon Chebet requested arbitration for project "Custom AI NLP Model Pipeline" (KES 220,000).',
      type: 'WARNING',
      category: 'ADMIN',
      timestamp: '14 mins ago',
      read: false,
      link: '/admin?tab=DISPUTES',
      action_label: 'Review Dispute',
      role_target: 'ADMIN'
    },
    {
      id: 'notif-adm-3',
      title: 'High-Risk AML Flag Detected',
      message: 'Withdrawal anomaly flagged on Kenyan M-Pesa Gateway for unverified wallet address.',
      type: 'ERROR',
      category: 'ADMIN',
      timestamp: '32 mins ago',
      read: false,
      link: '/admin?tab=FRAUD',
      action_label: 'Inspect Flag',
      role_target: 'ADMIN'
    }
  ]);

  // Direct Messages Threads State with unread tracking
  const [directChats, setDirectChats] = useState<DirectChatThread[]>([
    {
      id: 'chat-1',
      name: 'Tariq Al-Mansoor',
      role: 'SCOUT',
      avatar: 'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?w=100&auto=format&fit=crop&q=80',
      type: 'Referrer ↔ Talent Negotiation',
      preview: 'I have a Fintech client in Nairobi needing smart contracts. Would you agree to a 12% scout split?',
      time: '4m ago',
      unread: true
    },
    {
      id: 'chat-2',
      name: 'Apex Bank Digital Hub',
      role: 'CLIENT',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80',
      type: 'Client Escrow Contract Milestone #2',
      preview: 'Reviewed the escrow deliverables. Releasing the $3,400 milestone payout now.',
      time: '18m ago',
      unread: true
    },
    {
      id: 'chat-3',
      name: 'Refeir Sovereign Arbitration Desk',
      role: 'ADMIN',
      avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=100&auto=format&fit=crop&q=80',
      type: 'Escrow Trust & Biometric Audit',
      preview: 'Your 4-factor biometric audit has been verified and registered on the pan-African trust rail.',
      time: '1h ago',
      unread: false
    }
  ]);

  const [activeToast, setActiveToast] = useState<{ title: string; message: string; type: NotificationType } | null>(null);
  const toastTimerRef = React.useRef<number | null>(null);

  const triggerToastOnly = (title: string, message: string, type: NotificationType = 'WARNING') => {
    setActiveToast({ title, message, type });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setActiveToast(null);
    }, 4200);
  };

  useEffect(() => {
    let lastFocusTick = 0;
    const activeFieldErrors = new WeakMap<
      HTMLElement,
      { borderTarget: HTMLElement; errorEl: HTMLElement; textEl: HTMLElement }
    >();

    const getFriendlyValidationMessage = (
      target: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    ) => {
      const v = target.validity;
      const labelText =
        target.getAttribute('aria-label') ||
        target.getAttribute('placeholder') ||
        'this field';

      if (v.valueMissing) {
        if (target instanceof HTMLInputElement && target.type === 'email') {
          return 'Please enter your email address.';
        }
        if (target instanceof HTMLInputElement && target.type === 'password') {
          return 'Please enter your password.';
        }
        if (target instanceof HTMLInputElement && target.type === 'checkbox') {
          return 'Please check this box to continue.';
        }
        return `Please fill out ${labelText.toLowerCase().includes('enter') ? 'this field' : labelText}.`;
      }
      if (v.typeMismatch && target instanceof HTMLInputElement && target.type === 'email') {
        return 'That does not look like a valid email address.';
      }
      if (v.typeMismatch && target instanceof HTMLInputElement && target.type === 'url') {
        return 'Please enter a valid URL (e.g. https://...).';
      }
      if (
        v.tooShort &&
        (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)
      ) {
        return `Please enter at least ${target.minLength} characters.`;
      }
      return target.validationMessage || 'Please check this field and try again.';
    };

    const resolveAnchors = (
      target: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    ): { borderTarget: HTMLElement; insertAnchor: HTMLElement } => {
      const parent = target.parentElement;
      const isCheckable =
        target instanceof HTMLInputElement &&
        (target.type === 'checkbox' || target.type === 'radio');

      let borderTarget: HTMLElement = target;
      if (target.classList.contains('rf-bare-input') && parent) {
        borderTarget = parent;
      }

      let insertAnchor: HTMLElement = borderTarget;
      if (isCheckable && parent && parent.tagName === 'LABEL') {
        insertAnchor = parent;
      } else if (parent) {
        const parentStyle = window.getComputedStyle(parent);
        if (
          parentStyle.display.includes('flex') &&
          parentStyle.flexDirection === 'row' &&
          parent.children.length <= 4
        ) {
          insertAnchor = parent;
        }
      }

      return { borderTarget, insertAnchor };
    };

    const clearFieldError = (target: HTMLElement) => {
      const existing = activeFieldErrors.get(target);
      if (!existing) return;
      existing.borderTarget.classList.remove('rf-field-invalid-target');
      existing.borderTarget.removeAttribute('aria-invalid');
      if (existing.errorEl.parentElement) {
        existing.errorEl.remove();
      }
      activeFieldErrors.delete(target);
    };

    const showFieldError = (
      target: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    ) => {
      const message = getFriendlyValidationMessage(target);
      const existing = activeFieldErrors.get(target);
      if (existing && existing.errorEl.isConnected) {
        existing.textEl.textContent = message;
        return;
      }

      clearFieldError(target);
      const { borderTarget, insertAnchor } = resolveAnchors(target);

      const errorEl = document.createElement('div');
      errorEl.className = 'rf-inline-field-error';
      errorEl.setAttribute('role', 'alert');

      const iconSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      iconSvg.setAttribute('width', '14');
      iconSvg.setAttribute('height', '14');
      iconSvg.setAttribute('viewBox', '0 0 24 24');
      iconSvg.setAttribute('fill', 'none');
      iconSvg.setAttribute('stroke', 'currentColor');
      iconSvg.setAttribute('stroke-width', '2.25');
      iconSvg.setAttribute('stroke-linecap', 'round');
      iconSvg.setAttribute('stroke-linejoin', 'round');
      iconSvg.setAttribute('aria-hidden', 'true');

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', '12');
      circle.setAttribute('cy', '12');
      circle.setAttribute('r', '10');
      const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line1.setAttribute('x1', '12');
      line1.setAttribute('y1', '8');
      line1.setAttribute('x2', '12');
      line1.setAttribute('y2', '12');
      const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line2.setAttribute('x1', '12');
      line2.setAttribute('y1', '16');
      line2.setAttribute('x2', '12.01');
      line2.setAttribute('y2', '16');
      iconSvg.append(circle, line1, line2);

      const textEl = document.createElement('span');
      textEl.textContent = message;

      errorEl.append(iconSvg, textEl);
      borderTarget.classList.add('rf-field-invalid-target');
      borderTarget.setAttribute('aria-invalid', 'true');
      insertAnchor.insertAdjacentElement('afterend', errorEl);

      activeFieldErrors.set(target, { borderTarget, errorEl, textEl });
    };

    const handleInvalid = (e: Event) => {
      const target = e.target;
      if (
        !(target instanceof HTMLInputElement) &&
        !(target instanceof HTMLTextAreaElement) &&
        !(target instanceof HTMLSelectElement)
      ) {
        return;
      }

      // Suppress native browser validation speech bubble across the entire site
      e.preventDefault();

      showFieldError(target);

      const now = Date.now();
      if (now - lastFocusTick >= 80) {
        lastFocusTick = now;
        target.focus({ preventScroll: false });
      }
    };

    const handleFieldEdit = (e: Event) => {
      const target = e.target;
      if (
        !(target instanceof HTMLInputElement) &&
        !(target instanceof HTMLTextAreaElement) &&
        !(target instanceof HTMLSelectElement)
      ) {
        return;
      }

      if (!activeFieldErrors.has(target)) return;

      if (target.checkValidity()) {
        clearFieldError(target);
      } else {
        showFieldError(target);
      }
    };

    const handleFormReset = (e: Event) => {
      const form = e.target;
      if (!(form instanceof HTMLFormElement)) return;
      form.querySelectorAll('input, textarea, select').forEach(el => {
        if (el instanceof HTMLElement) {
          clearFieldError(el);
        }
      });
    };

    document.addEventListener('invalid', handleInvalid, true);
    document.addEventListener('input', handleFieldEdit, true);
    document.addEventListener('change', handleFieldEdit, true);
    document.addEventListener('reset', handleFormReset, true);
    return () => {
      document.removeEventListener('invalid', handleInvalid, true);
      document.removeEventListener('input', handleFieldEdit, true);
      document.removeEventListener('change', handleFieldEdit, true);
      document.removeEventListener('reset', handleFormReset, true);
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (title: string, message: string, type: NotificationType = 'SUCCESS') => {
    triggerToastOnly(title, message, type);
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title,
      message,
      type,
      category: 'SYSTEM',
      timestamp: 'Just now',
      read: false,
      email_dispatched: true,
      email_recipient: 'user@refeir.africa'
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const addAppNotification = (notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
    const newEntry: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: 'Just now',
      read: false
    };
    setNotifications(prev => [newEntry, ...prev]);
    setActiveToast({ title: notif.title, message: notif.message, type: notif.type });

    setTimeout(() => {
      setActiveToast(null);
    }, 4500);
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // Direct Message Read Count Operations
  const markChatAsRead = (chatId: string) => {
    setDirectChats(prev =>
      prev.map(chat => (chat.id === chatId ? { ...chat, unread: false } : chat))
    );
  };

  const markAllChatsAsRead = () => {
    setDirectChats(prev => prev.map(chat => ({ ...chat, unread: false })));
  };

  const clearToast = () => setActiveToast(null);

  const unreadCount = notifications.filter(n => !n.read).length;
  const unreadMessagesCount = directChats.filter(c => c.unread).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        showToast,
        addAppNotification,
        markAsRead,
        markAllAsRead,
        dismissNotification,
        clearAllNotifications,
        activeToast,
        clearToast,
        directChats,
        unreadMessagesCount,
        markChatAsRead,
        markAllChatsAsRead
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotification must be used within a NotificationProvider');
  return context;
};
