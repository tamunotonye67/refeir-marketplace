import React, { useEffect, useMemo, useState } from 'react';
import { CheckCheck, BellOff, SlidersHorizontal, X } from 'lucide-react';
import { AppNotification, useNotification } from '../context/NotificationContext';
import { RefeirLogo } from '../components/common/RefeirLogo';

interface NotificationsPageProps {
  onNavigate?: (path: string) => void;
}

type NotificationFilterTab = 'ALL' | 'SOCIAL' | 'WORK';

const SOCIAL_CATEGORIES: AppNotification['category'][] = ['REFERRALS', 'SYSTEM', 'ADMIN'];
const WORK_CATEGORIES: AppNotification['category'][] = ['JOBS', 'ESCROW', 'VERIFICATION'];

const isRecentNotification = (timestamp: string): boolean => {
  const t = timestamp.toLowerCase();
  if (
    t.includes('just now') ||
    t.includes('min') ||
    t.includes('hour') ||
    t.includes('hr') ||
    t.includes('today') ||
    t.includes('yesterday')
  ) {
    return true;
  }
  const dayMatch = t.match(/(\d+)\s*d(?:ay)?/);
  if (dayMatch) {
    return parseInt(dayMatch[1], 10) <= 3;
  }
  return false;
};

const formatCompactTime = (timestamp: string): string => {
  const t = timestamp.trim().toLowerCase();
  if (t === 'just now') return 'now';
  const minMatch = t.match(/^(\d+)\s*min/);
  if (minMatch) return `${minMatch[1]}m`;
  const hrMatch = t.match(/^(\d+)\s*(?:hour|hr)/);
  if (hrMatch) return `${hrMatch[1]}h`;
  const dayMatch = t.match(/^(\d+)\s*day/);
  if (dayMatch) return `${dayMatch[1]}d`;
  return timestamp;
};

const isNotificationAllowedByEmailPrefs = (
  notif: AppNotification,
  prefs: Record<string, boolean>
): boolean => {
  const optionalPaused = Boolean(prefs['pause_optional_emails']);
  if (notif.category === 'SYSTEM') {
    if (optionalPaused) return false;
    if (
      prefs['comm_useful'] === false &&
      prefs['comm_marketing'] === false &&
      prefs['comm_newsletter'] === false
    ) {
      return false;
    }
  }
  if (notif.category === 'JOBS') {
    if (
      prefs['rec_proposal'] === false &&
      prefs['rec_offer_acc'] === false &&
      prefs['prop_invite'] === false
    ) {
      return false;
    }
  }
  if (notif.category === 'REFERRALS') {
    if (prefs['rec_proposal'] === false && prefs['rec_offer_acc'] === false) {
      return false;
    }
  }
  return true;
};

export const NotificationsPage: React.FC<NotificationsPageProps> = ({ onNavigate = () => {} }) => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, dismissNotification, showToast } = useNotification();
  const [activeTab, setActiveTab] = useState<NotificationFilterTab>('ALL');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [emailPrefs, setEmailPrefs] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('refeir_email_update_prefs_v1');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const syncPrefs = () => {
      try {
        const raw = localStorage.getItem('refeir_email_update_prefs_v1');
        setEmailPrefs(raw ? JSON.parse(raw) : {});
      } catch {}
    };
    window.addEventListener('refeir-email-prefs-sync', syncPrefs);
    window.addEventListener('storage', syncPrefs);
    return () => {
      window.removeEventListener('refeir-email-prefs-sync', syncPrefs);
      window.removeEventListener('storage', syncPrefs);
    };
  }, []);

  const prefFilteredNotifications = useMemo(
    () => notifications.filter(n => isNotificationAllowedByEmailPrefs(n, emailPrefs)),
    [notifications, emailPrefs]
  );

  const mutedByPrefsCount = notifications.length - prefFilteredNotifications.length;

  const filteredNotifications = useMemo(() => {
    return prefFilteredNotifications.filter(n => {
      if (unreadOnly && n.read) return false;
      if (activeTab === 'SOCIAL') return SOCIAL_CATEGORIES.includes(n.category);
      if (activeTab === 'WORK') return WORK_CATEGORIES.includes(n.category);
      return true;
    });
  }, [prefFilteredNotifications, activeTab, unreadOnly]);

  const recentNotifications = useMemo(
    () => filteredNotifications.filter(n => isRecentNotification(n.timestamp)),
    [filteredNotifications]
  );

  const earlierNotifications = useMemo(
    () => filteredNotifications.filter(n => !isRecentNotification(n.timestamp)),
    [filteredNotifications]
  );

  const handleNotificationClick = (notif: AppNotification) => {
    if (!notif.read) {
      markAsRead(notif.id);
    }
    if (notif.link) {
      onNavigate(notif.link);
    }
  };

  const renderNotificationRow = (notif: AppNotification) => (
    <div
      key={notif.id}
      role="button"
      tabIndex={0}
      onClick={() => handleNotificationClick(notif)}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNotificationClick(notif);
        }
      }}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        padding: '1.2rem 1.35rem',
        borderBottom: '1px solid var(--rf-navy-border)',
        cursor: 'pointer',
        transition: 'background 0.15s ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'var(--rf-bg-surface)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'transparent';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', minWidth: 0, flex: 1 }}>
        <div
          aria-hidden="true"
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '9999px',
            background: '#0F172A',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <RefeirLogo variant="symbol" size="sm" isLight />
        </div>

        <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
            {!notif.read && (
              <span
                aria-label="Unread"
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '9999px',
                  background: '#EF4444',
                  flexShrink: 0,
                }}
              />
            )}
            <span
              style={{
                fontSize: '0.94rem',
                fontWeight: 600,
                color: 'var(--rf-cream)',
                lineHeight: 1.35,
                overflowWrap: 'anywhere',
              }}
            >
              {notif.title}
            </span>
          </div>

          <span
            style={{
              fontSize: '0.86rem',
              color: 'var(--rf-slate-400)',
              lineHeight: 1.45,
              overflowWrap: 'anywhere',
            }}
          >
            {notif.message}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexShrink: 0 }}>
        <span
          style={{
            fontSize: '0.8rem',
            color: 'var(--rf-slate-400)',
            whiteSpace: 'nowrap',
          }}
          title={notif.timestamp}
        >
          {formatCompactTime(notif.timestamp)}
        </span>

        <button
          type="button"
          aria-label="Dismiss notification"
          title="Dismiss"
          onClick={e => {
            e.stopPropagation();
            dismissNotification(notif.id);
          }}
          style={{
            width: '26px',
            height: '26px',
            borderRadius: '9999px',
            border: 'none',
            background: 'transparent',
            color: 'var(--rf-slate-400)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--rf-bg-deep)',
        color: 'var(--rf-cream)',
        padding: 'clamp(1.25rem, 3vw, 2.25rem) clamp(1rem, 3.5vw, 2.75rem)',
      }}
    >
      <div style={{ maxWidth: '980px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: 'clamp(1.45rem, 2.5vw, 1.85rem)',
              fontWeight: 700,
              color: 'var(--rf-cream)',
              letterSpacing: '-0.02em',
            }}
          >
            Notifications
          </h1>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
            <button
              type="button"
              onClick={() => onNavigate('/settings')}
              title="Email & notification settings"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                height: '36px',
                padding: '0 0.85rem',
                borderRadius: '10px',
                border: '1px solid var(--rf-navy-border)',
                background: 'var(--rf-bg-surface)',
                color: 'var(--rf-cream)',
                fontSize: '0.84rem',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <SlidersHorizontal size={15} />
              <span>Preferences</span>
            </button>

            <button
              type="button"
              title="Mark all as read"
              aria-label="Mark all as read"
              disabled={unreadCount === 0}
              onClick={() => {
                markAllAsRead();
                showToast('All caught up', 'All notifications marked as read.', 'SUCCESS');
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                border: '1px solid var(--rf-navy-border)',
                background: 'var(--rf-bg-surface)',
                color: unreadCount > 0 ? 'var(--rf-cream)' : 'var(--rf-slate-400)',
                opacity: unreadCount > 0 ? 1 : 0.5,
                cursor: unreadCount > 0 ? 'pointer' : 'default',
              }}
            >
              <CheckCheck size={17} />
            </button>
          </div>
        </div>

        {/* Tabs & Unread Toggle */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
            borderBottom: '1px solid var(--rf-navy-border)',
          }}
        >
          <div role="tablist" aria-label="Notification category" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            {([
              { id: 'ALL', label: 'All' },
              { id: 'SOCIAL', label: 'Network' },
              { id: 'WORK', label: 'Projects & Pay' },
            ] as const).map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    borderBottom: isActive ? '2px solid var(--rf-cream)' : '2px solid transparent',
                    padding: '0.65rem 0.15rem',
                    marginBottom: '-1px',
                    fontSize: '0.92rem',
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? 'var(--rf-cream)' : 'var(--rf-slate-400)',
                    cursor: 'pointer',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', paddingBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.86rem', color: 'var(--rf-slate-400)', fontWeight: 500 }}>
              Unread only
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={unreadOnly}
              aria-label="Unread only"
              onClick={() => setUnreadOnly(prev => !prev)}
              style={{
                width: '40px',
                height: '22px',
                borderRadius: '9999px',
                border: '1px solid var(--rf-navy-border)',
                background: unreadOnly ? '#10B981' : 'var(--rf-bg-surface)',
                position: 'relative',
                cursor: 'pointer',
                transition: 'background 0.18s ease',
                padding: 0,
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: '2px',
                  left: unreadOnly ? '20px' : '2px',
                  width: '16px',
                  height: '16px',
                  borderRadius: '9999px',
                  background: '#FFFFFF',
                  transition: 'left 0.18s ease',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
                }}
              />
            </button>
          </div>
        </div>

        {mutedByPrefsCount > 0 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              flexWrap: 'wrap',
              padding: '0.75rem 1.1rem',
              borderRadius: '10px',
              background: 'var(--rf-bg-surface)',
              border: '1px solid var(--rf-navy-border)',
              fontSize: '0.84rem',
              color: 'var(--rf-slate-400)',
            }}
          >
            <span>
              {mutedByPrefsCount} update{mutedByPrefsCount === 1 ? '' : 's'} muted based on your Email notification settings.
            </span>
            <button
              type="button"
              onClick={() => onNavigate('/settings')}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: '#108a00',
                fontWeight: 600,
                fontSize: '0.84rem',
                cursor: 'pointer',
              }}
            >
              Manage preferences
            </button>
          </div>
        )}

        {/* Notifications List */}
        {filteredNotifications.length === 0 ? (
          <div
            style={{
              marginTop: '0.5rem',
              padding: '3.5rem 1.5rem',
              borderRadius: '14px',
              border: '1px solid var(--rf-navy-border)',
              background: 'var(--rf-bg-surface)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: '0.75rem',
            }}
          >
            <BellOff size={28} style={{ color: 'var(--rf-slate-400)' }} />
            <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
              {unreadOnly ? 'No unread notifications' : 'You are all caught up'}
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--rf-slate-400)' }}>
              {unreadOnly
                ? 'Toggle off "Unread only" to view your notification history.'
                : 'New job alerts, payment updates, and messages will appear here.'}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {recentNotifications.length > 0 && (
              <section
                aria-label="Recent notifications"
                style={{
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  background: 'var(--rf-bg-card)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.7rem 1.35rem',
                    background: 'var(--rf-bg-surface)',
                    borderBottom: '1px solid var(--rf-navy-border)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--rf-slate-400)',
                  }}
                >
                  <span>Recent</span>
                  <span style={{ fontWeight: 500 }}>Last 3 days</span>
                </div>
                {recentNotifications.map(renderNotificationRow)}
              </section>
            )}

            {earlierNotifications.length > 0 && (
              <section
                aria-label="Earlier notifications"
                style={{
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  background: 'var(--rf-bg-card)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.7rem 1.35rem',
                    background: 'var(--rf-bg-surface)',
                    borderBottom: '1px solid var(--rf-navy-border)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--rf-slate-400)',
                  }}
                >
                  <span>Earlier</span>
                </div>
                {earlierNotifications.map(renderNotificationRow)}
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
