import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { RefeirAiIcon } from '../components/common/RefeirAiIcon';
import { FilterIcon } from '../components/common/FilterIcon';
import '../styles/messages.css';
import {
  ArrowLeft,
  Ban,
  Bookmark,
  Briefcase,
  CalendarPlus,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  EyeOff,
  Keyboard,
  Lightbulb,
  MessageSquare,
  MessageSquarePlus,
  MoreHorizontal,
  PanelRight,
  Paperclip,
  Plug,
  Search,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Smile,
  Type,
  User,
  Users,
  Video,
  X
} from 'lucide-react';

interface Message {
  sender: string;
  text: string;
  time: string;
  dateLabel?: string;
  systemWarning?: boolean;
}

interface Thread {
  id: string;
  name: string;
  organization: string;
  projectTitle: string;
  avatar: string;
  role: string;
  category: 'NEGOTIATION' | 'CLIENT' | 'ADMIN';
  country: string;
  localTime: string;
  dateLabel: string;
  lastMessage: string;
  time: string;
  unread: number;
  favorite?: boolean;
  messages: Message[];
}

// Advanced Real-Time DLP Pattern Checkers
const PROHIBITED_PATTERNS = {
  links: /(https?:\/\/|www\.|ftp:\/\/|[a-z0-9-]+\.(com|org|net|io|co|ng|ke|gh|za|me|tech|app|xyz|site|online|link|ai|info|biz|tv|cc|to|ly|gg|top))\b/i,
  phone: /(\+?\d{1,4}[-.\s]?)?(\(?\d{2,4}\)?[-.\s]?)?\d{3,4}[-.\s]?\d{3,4}\b|\b0[789][01]\d{8}\b|\b(\+?234|\+?254|\+?233|\+?27|\+?20|\+?250)\d{7,10}\b|\b(\d[\s-.]*){9,13}\b/,
  outsideChat: /\b(chat\s*on|talk\s*on|message\s*on|reach\s*on|whatsapp|telegram|wa\.me|t\.me|discord|skype|zoom|calendly|google\s*meet|teams|slack|instagram|twitter|facebook|linkedin|snapchat|tiktok|viber|signal|wechat|phone\s*number|call\s*me|text\s*me|dm\s*me|reach\s*me\s*at|my\s*number|my\s*phone|contact\s*me\s*at|pay\s*me\s*direct|outside\s*refeir|off\s*platform|take\s*this\s*to|hop\s*on\s*a\s*call|let's\s*chat\s*on|let's\s*talk\s*on|let's\s*meet\s*on)\b/i,
  email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i
};

export const detectProhibitedContent = (
  text: string
): {
  isProhibited: boolean;
  reason: string | null;
  matchedType: 'link' | 'phone' | 'outsideChat' | 'email' | null;
} => {
  if (PROHIBITED_PATTERNS.outsideChat.test(text)) {
    return {
      isProhibited: true,
      reason:
        'Chatting outside of Refeir or soliciting external messaging channels (WhatsApp, Telegram, Zoom, etc.) is strictly prohibited.',
      matchedType: 'outsideChat'
    };
  }
  if (PROHIBITED_PATTERNS.links.test(text)) {
    return {
      isProhibited: true,
      reason: 'Sharing external website links, URLs, or domain references is prohibited.',
      matchedType: 'link'
    };
  }
  if (PROHIBITED_PATTERNS.phone.test(text)) {
    return {
      isProhibited: true,
      reason: 'Sharing phone numbers or numerical contact sequences is strictly prohibited.',
      matchedType: 'phone'
    };
  }
  if (PROHIBITED_PATTERNS.email.test(text)) {
    return {
      isProhibited: true,
      reason: 'Sharing direct personal or business email addresses is prohibited.',
      matchedType: 'email'
    };
  }
  return { isProhibited: false, reason: null, matchedType: null };
};

interface MessagesPageProps {
  initialThreadId?: string;
  onNavigate?: (path: string) => void;
}

export const MessagesPage: React.FC<MessagesPageProps> = ({ initialThreadId, onNavigate = () => {} }) => {
  const { currentUser } = useAuth();
  const { markChatAsRead, showToast } = useNotification();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [showAlertBanner, setShowAlertBanner] = useState(true);
  const [showListSearch, setShowListSearch] = useState(false);
  const [listQuery, setListQuery] = useState('');
  const [filterUnread, setFilterUnread] = useState(false);
  const [filterFavorites, setFilterFavorites] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showTypeFilterMenu, setShowTypeFilterMenu] = useState(false);
  const [threadTypeFilter, setThreadTypeFilter] = useState<'ALL' | 'INTERVIEWS' | 'CONTRACTS' | 'DIRECT' | 'SAVED' | 'HIDDEN'>('ALL');

  const [mobileView, setMobileView] = useState<'LIST' | 'CHAT'>(() =>
    initialThreadId ? 'CHAT' : 'LIST'
  );
  const [showDetailsPane, setShowDetailsPane] = useState(true);
  const [showScheduleTip, setShowScheduleTip] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const [inChatSearch, setInChatSearch] = useState('');
  const [showEmojiRow, setShowEmojiRow] = useState(false);

  const [activeThreadId, setActiveThreadId] = useState(() => {
    if (initialThreadId) return initialThreadId;
    try {
      const urlParams = new URLSearchParams(window.location.search);
      return urlParams.get('thread') || 't1';
    } catch {
      return 't1';
    }
  });
  const [inputText, setInputText] = useState('');
  const [showBanWarningModal, setShowBanWarningModal] = useState(false);
  const [violationDetail, setViolationDetail] = useState<{ reason: string; text: string } | null>(null);

  const [threads, setThreads] = useState<Thread[]>([
    {
      id: 't1',
      name: 'David Kamau',
      organization: 'SafariPay Enterprise',
      projectTitle: 'Nairobi mobile wallet & escrow architecture',
      avatar: 'https://images.unsplash.com/photo-1507152832244-10d45c7eda57?w=150&auto=format&fit=crop&q=80',
      role: 'Client (Enterprise FinTech)',
      category: 'CLIENT',
      country: 'Kenya',
      localTime: '2:03 PM local time',
      dateLabel: 'Today',
      lastMessage: 'The escrow milestone of $3,400 has been funded. Wireframes look fantastic!',
      time: '10:42 AM',
      unread: 0,
      favorite: true,
      messages: [
        {
          sender: 'David Kamau',
          text: 'Hi! Reached out through Kwame’s scout referral link regarding our Nairobi mobile wallet architecture.',
          time: '10:15 AM'
        },
        {
          sender: 'You',
          text: 'Great to connect David! I will prepare the Figma component library and API swagger schemas inside Refeir workspace.',
          time: '10:20 AM'
        },
        {
          sender: 'David Kamau',
          text: 'The escrow milestone of $3,400 has been funded. Wireframes look fantastic!',
          time: '10:42 AM'
        }
      ]
    },
    {
      id: 't2',
      name: 'Tariq Al-Mansoor',
      organization: 'Cairo Logistics Group',
      projectTitle: '12% scout referral split — Cairo contract',
      avatar: 'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?w=150&auto=format&fit=crop&q=80',
      role: 'Top-Tier Scout Referrer',
      category: 'NEGOTIATION',
      country: 'Egypt',
      localTime: '1:03 PM local time',
      dateLabel: 'Yesterday',
      lastMessage: 'Proposed 12% scout referral split for the upcoming Cairo logistics contract.',
      time: 'Yesterday',
      unread: 1,
      favorite: false,
      messages: [
        {
          sender: 'Tariq Al-Mansoor',
          text: 'Salam! I have a high-value logistics client in Cairo needing smart contracts. Would you agree to a 12% scout split on all milestone releases?',
          time: 'Yesterday'
        },
        {
          sender: 'You',
          text: 'Yes, 12% is completely fair for such a verified enterprise lead. Let us lock the terms via Refeir.',
          time: 'Yesterday'
        }
      ]
    },
    {
      id: 't3',
      name: 'Refeir Trust & Escrow Desk',
      organization: 'Refeir Sovereign Vault',
      projectTitle: 'Biometric & compliance verification',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      role: 'Platform Security & Trust Tribunal',
      category: 'ADMIN',
      country: 'Pan-African Sovereign Vault',
      localTime: 'UTC+1',
      dateLabel: '2 days ago',
      lastMessage: 'Your 4-factor biometric audit has been verified and registered on the trust rail.',
      time: '2 days ago',
      unread: 0,
      favorite: false,
      messages: [
        {
          sender: 'Refeir Trust Desk',
          text: 'Welcome to Refeir Communications. All conversations are protected under USD Trust Vault escrow with real-time Anti-Disintermediation monitoring.',
          time: '2 days ago'
        },
        {
          sender: 'Refeir Trust Desk',
          text: 'Your 4-factor biometric audit has been verified and registered on the trust rail.',
          time: '2 days ago'
        }
      ]
    }
  ]);

  const activeThread = threads.find(t => t.id === activeThreadId) || threads[0];

  const filteredThreads = threads.filter(t => {
    if (filterUnread && t.unread === 0) return false;
    if (filterFavorites && !t.favorite) return false;
    if (threadTypeFilter === 'INTERVIEWS' && t.category !== 'NEGOTIATION') return false;
    if (threadTypeFilter === 'CONTRACTS' && t.category !== 'CLIENT') return false;
    if (threadTypeFilter === 'DIRECT' && t.category === 'ADMIN') return false;
    if (threadTypeFilter === 'SAVED' && !t.favorite) return false;
    if (threadTypeFilter === 'HIDDEN') return false;
    if (listQuery.trim()) {
      const q = listQuery.toLowerCase();
      return (
        t.name.toLowerCase().includes(q) ||
        t.organization.toLowerCase().includes(q) ||
        t.projectTitle.toLowerCase().includes(q) ||
        t.lastMessage.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const visibleMessages = inChatSearch.trim()
    ? activeThread.messages.filter(m =>
        m.text.toLowerCase().includes(inChatSearch.trim().toLowerCase())
      )
    : activeThread.messages;

  const userDisplayName = currentUser
    ? `${currentUser.first_name} ${currentUser.last_name}`.trim()
    : 'You';

  const getInitials = (name: string) =>
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p[0]?.toUpperCase())
      .join('');

  const handleEnableDesktopAlerts = () => {
    if (typeof Notification !== 'undefined' && Notification.requestPermission) {
      Notification.requestPermission().then(perm => {
        showToast(
          'Desktop Alerts',
          perm === 'granted'
            ? 'Desktop alerts are now enabled for Refeir Messages.'
            : 'Browser notification permission was not granted.',
          perm === 'granted' ? 'SUCCESS' : 'INFO'
        );
      });
    } else {
      showToast('Desktop Alerts', 'Browser notifications are not supported here.', 'INFO');
    }
    setShowAlertBanner(false);
  };

  const handleSelectThread = (id: string) => {
    setActiveThreadId(id);
    setMobileView('CHAT');
    markChatAsRead(id);
    setThreads(prev => prev.map(t => (t.id === id ? { ...t, unread: 0 } : t)));
  };

  const toggleFavoriteThread = (id: string) => {
    setThreads(prev =>
      prev.map(t => (t.id === id ? { ...t, favorite: !t.favorite } : t))
    );
  };

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;

    const dlpCheck = detectProhibitedContent(trimmed);
    if (dlpCheck.isProhibited) {
      setViolationDetail({
        reason: dlpCheck.reason || 'External contact information or off-platform communication solicitation detected.',
        text: trimmed
      });
      setShowBanWarningModal(true);

      const warningMsg: Message = {
        sender: 'Refeir Security Engine',
        text: `BLOCKED ATTEMPT: Your message was withheld by Refeir's Anti-Disintermediation Guard. Reason: ${dlpCheck.reason}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        systemWarning: true
      };
      setThreads(prev =>
        prev.map(t => (t.id === activeThreadId ? { ...t, messages: [...t.messages, warningMsg] } : t))
      );
      setInputText('');
      return;
    }

    const newMsg: Message = {
      sender: 'You',
      text: trimmed,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setThreads(prev =>
      prev.map(t =>
        t.id === activeThreadId
          ? { ...t, lastMessage: `You: ${trimmed}`, time: 'Just now', messages: [...t.messages, newMsg] }
          : t
      )
    );
    setInputText('');
  };

  const toggleAccordion = (key: string) => {
    setOpenAccordion(prev => (prev === key ? null : key));
  };

  return (
    <div className="rf-msg-page">
      {/* Top Desktop Alerts Strip */}
      {showAlertBanner && (
        <div className="rf-msg-alert" role="status">
          <div className="rf-msg-alert-left">
            <Lightbulb size={15} className="rf-msg-alert-icon" />
            <span>
              Desktop alerts are not enabled on this browser.{' '}
              <button
                type="button"
                onClick={handleEnableDesktopAlerts}
                className="rf-msg-alert-link"
              >
                Click Here
              </button>{' '}
              to enable desktop alerts.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowAlertBanner(false)}
            className="rf-msg-alert-close"
            aria-label="Dismiss desktop alerts notice"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* 3-Pane Messages Workspace */}
      <div className="rf-msg-shell">
        {/* Pane 1: Conversations List */}
        <section
          className={`rf-msg-list-pane ${mobileView === 'CHAT' ? 'is-hidden-mobile' : ''}`}
          aria-label="Conversations"
        >
          <div className="rf-msg-list-head">
            <h1 className="rf-msg-list-title">Messages</h1>
            <div className="rf-msg-icon-actions">
              <button
                type="button"
                className={`rf-msg-icon-btn ${showListSearch ? 'is-active' : ''}`}
                onClick={() => setShowListSearch(v => !v)}
                aria-label="Search conversations"
              >
                <Search size={17} />
              </button>
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="rf-msg-icon-btn"
                  onClick={() => {
                    setShowMoreMenu(v => !v);
                    setShowTypeFilterMenu(false);
                  }}
                  aria-label="Message options"
                  aria-expanded={showMoreMenu}
                >
                  <MoreHorizontal size={17} />
                </button>

                {showMoreMenu && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 6px)',
                      left: 0,
                      zIndex: 40,
                      width: '220px',
                      background: 'var(--rf-bg-card)',
                      border: '1px solid var(--rf-bg-card-border)',
                      borderRadius: '14px',
                      boxShadow: '0 16px 36px -8px rgba(15, 23, 42, 0.16)',
                      padding: '0.45rem',
                    }}
                  >
                    {[
                      { label: 'Start a new conversation', icon: MessageSquarePlus, action: () => onNavigate('/jobs?view=search') },
                      { label: 'Message settings', icon: Settings, action: () => onNavigate('/account/settings?tab=notifications') },
                      { label: 'Out of office', icon: Clock, action: () => showToast('Out of office', 'Auto-responder is currently turned off.', 'INFO') },
                      { label: 'Shortcut keys', icon: Keyboard, action: () => showToast('Shortcuts', 'Press Enter to send • Shift+Enter for new line', 'INFO') },
                      { label: 'Configure integrations', icon: Plug, action: () => onNavigate('/account/settings') },
                    ].map(item => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          setShowMoreMenu(false);
                          item.action();
                        }}
                        style={{
                          width: '100%',
                          appearance: 'none',
                          background: 'transparent',
                          border: 'none',
                          borderRadius: '9px',
                          padding: '0.55rem 0.7rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.55rem',
                          fontSize: '0.84375rem',
                          fontWeight: 500,
                          color: 'var(--rf-cream)',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <item.icon size={15} />
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {showListSearch && (
            <div className="rf-msg-list-search">
              <input
                type="text"
                className="rf-msg-list-search-input rf-bare-input"
                placeholder="Search messages..."
                value={listQuery}
                onChange={e => setListQuery(e.target.value)}
                aria-label="Filter conversations"
              />
            </div>
          )}

          <div className="rf-msg-list-filters" style={{ position: 'relative' }}>
            <button
              type="button"
              className={`rf-msg-icon-btn ${showTypeFilterMenu || threadTypeFilter !== 'ALL' ? 'is-active' : ''}`}
              style={{ width: 28, height: 28 }}
              aria-label="Filter conversation type"
              onClick={() => {
                setShowTypeFilterMenu(v => !v);
                setShowMoreMenu(false);
              }}
            >
              <FilterIcon size={15} />
            </button>

            {showTypeFilterMenu && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  left: 0,
                  zIndex: 40,
                  width: '220px',
                  background: 'var(--rf-bg-card)',
                  border: '1px solid var(--rf-bg-card-border)',
                  borderRadius: '14px',
                  boxShadow: '0 16px 36px -8px rgba(15, 23, 42, 0.16)',
                  padding: '0.45rem',
                }}
              >
                {(
                  [
                    { id: 'INTERVIEWS', label: 'All interviews', icon: Briefcase },
                    { id: 'CONTRACTS', label: 'All contracts', icon: Send },
                    { id: 'DIRECT', label: 'All 1:1 messages', icon: MessageSquare },
                    { id: 'SAVED', label: 'Saved messages', icon: Bookmark },
                    { id: 'HIDDEN', label: 'Hidden and archived', icon: EyeOff },
                  ] as const
                ).map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setThreadTypeFilter(prev => (prev === opt.id ? 'ALL' : opt.id));
                      setShowTypeFilterMenu(false);
                    }}
                    style={{
                      width: '100%',
                      appearance: 'none',
                      background: threadTypeFilter === opt.id ? 'var(--rf-bg-surface-hover)' : 'transparent',
                      border: 'none',
                      borderRadius: '9px',
                      padding: '0.55rem 0.7rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      fontSize: '0.84375rem',
                      fontWeight: threadTypeFilter === opt.id ? 700 : 500,
                      color: 'var(--rf-cream)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <opt.icon size={15} />
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setFilterUnread(v => !v)}
              className={`rf-msg-filter-chip ${filterUnread ? 'is-active' : ''}`}
            >
              Unread
            </button>
            <button
              type="button"
              onClick={() => setFilterFavorites(v => !v)}
              className={`rf-msg-filter-chip ${filterFavorites ? 'is-active' : ''}`}
            >
              Favorites
            </button>
          </div>

          <div className="rf-msg-threads">
            {filteredThreads.map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectThread(t.id)}
                className={`rf-msg-thread ${t.id === activeThreadId ? 'is-selected' : ''}`}
              >
                <div className="rf-msg-avatar-circle">
                  {t.avatar ? <img src={t.avatar} alt={t.name} /> : <span>{getInitials(t.name)}</span>}
                </div>
                <div className="rf-msg-thread-body">
                  <div className="rf-msg-thread-top">
                    <span className="rf-msg-thread-name">
                      {t.name}, {t.organization}
                    </span>
                    <span className="rf-msg-thread-time">{t.time}</span>
                  </div>
                  <div className="rf-msg-thread-sub">{t.projectTitle}</div>
                  <div className="rf-msg-thread-preview">{t.lastMessage}</div>
                </div>
                {t.unread > 0 && <span className="rf-msg-unread-dot" aria-label="Unread" />}
              </button>
            ))}

            {filteredThreads.length === 0 && (
              <div style={{ padding: '4rem 1rem', fontSize: '0.90625rem', color: 'var(--rf-slate-400)', textAlign: 'center' }}>
                Conversations will appear here
              </div>
            )}
          </div>
        </section>

        {/* Pane 2: Active Chat */}
        <section
          className={`rf-msg-chat-pane ${mobileView === 'LIST' ? 'is-hidden-mobile' : ''}`}
          aria-label="Active conversation"
        >
          {filteredThreads.length === 0 ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2rem',
                textAlign: 'center',
                gap: '0.75rem',
              }}
            >
              <MessageSquare size={38} color="var(--rf-slate-400)" strokeWidth={1.6} />
              <h2 style={{ margin: '0.25rem 0 0', fontSize: '1.5rem', fontWeight: 700, color: 'var(--rf-slate-300)' }}>
                Welcome to Messages
              </h2>
              <p style={{ margin: 0, maxWidth: '340px', fontSize: '0.90625rem', color: 'var(--rf-slate-400)', lineHeight: 1.5 }}>
                Once you connect with a client, you&apos;ll be able to chat and collaborate here
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/jobs?view=search')}
                style={{
                  marginTop: '0.5rem',
                  appearance: 'none',
                  border: 'none',
                  borderRadius: '9999px',
                  background: '#108a00',
                  color: '#FFFFFF',
                  padding: '0.65rem 1.5rem',
                  fontSize: '0.90625rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Search for jobs
              </button>
            </div>
          ) : (
            <>
          <header className="rf-msg-chat-head">
            <div className="rf-msg-chat-head-top">
              <div className="rf-msg-chat-title-wrap">
                <button
                  type="button"
                  className="rf-msg-back-btn"
                  onClick={() => setMobileView('LIST')}
                  aria-label="Back to messages list"
                >
                  <ArrowLeft size={16} />
                </button>
                <h2 className="rf-msg-chat-title">
                  {activeThread.name}, {activeThread.organization}
                </h2>
                <button
                  type="button"
                  className="rf-msg-icon-btn"
                  onClick={() => toggleFavoriteThread(activeThread.id)}
                  aria-label="Thread options"
                  title={activeThread.favorite ? 'Favorited' : 'Add to Favorites'}
                >
                  <MoreHorizontal size={16} />
                </button>
              </div>

              <div className="rf-msg-icon-actions">
                <button
                  type="button"
                  className="rf-msg-icon-btn"
                  onClick={() =>
                    showToast(
                      'Refeir Meet',
                      'In-platform encrypted video room is ready for this contract.',
                      'INFO'
                    )
                  }
                  aria-label="Start video call"
                  title="Start Refeir video call"
                >
                  <Video size={17} />
                </button>

                <div className="rf-msg-schedule-wrap">
                  <button
                    type="button"
                    className={`rf-msg-icon-btn ${showScheduleTip ? 'is-active' : ''}`}
                    onClick={() => setShowScheduleTip(v => !v)}
                    aria-label="Schedule a meeting"
                    title="Schedule a meeting"
                  >
                    <CalendarPlus size={17} />
                  </button>

                  {showScheduleTip && (
                    <div className="rf-msg-schedule-tip" role="dialog" aria-label="Schedule a meeting">
                      <div className="rf-msg-schedule-tip-head">
                        <span className="rf-msg-schedule-tip-title">Schedule a meeting</span>
                        <button
                          type="button"
                          onClick={() => setShowScheduleTip(false)}
                          className="rf-msg-alert-close"
                          aria-label="Close"
                        >
                          <X size={15} />
                        </button>
                      </div>
                      <p className="rf-msg-schedule-tip-body">
                        Send meeting invites and share your availability with everyone in this Refeir room. A secure video link is added automatically.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setShowScheduleTip(false);
                          showToast(
                            'Meeting Invite Sent',
                            `Refeir Meet invite shared with ${activeThread.name}.`,
                            'SUCCESS'
                          );
                        }}
                        className="rf-btn rf-btn-primary rf-btn-sm"
                        style={{ width: '100%', justifyContent: 'center' }}
                      >
                        Send Refeir Meet Invite
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className={`rf-msg-icon-btn ${showDetailsPane ? 'is-active' : ''}`}
                  onClick={() => setShowDetailsPane(v => !v)}
                  aria-label="Toggle details panel"
                  title="Toggle conversation details"
                >
                  <PanelRight size={17} />
                </button>
              </div>
            </div>

            <div className="rf-msg-chat-sub">
              <span className="rf-msg-chat-sub-item">
                <Clock size={13} />
                <span>{activeThread.localTime}</span>
              </span>
              <span className="rf-msg-chat-sub-item">
                <Briefcase size={13} />
                <span>{activeThread.projectTitle}</span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowDetailsPane(true)}
              className="rf-msg-view-details-link"
            >
              View details
            </button>
          </header>

          <div className="rf-msg-dlp-bar">
            <span className="rf-msg-dlp-left">
              <ShieldCheck size={14} />
              <span>Protected by Refeir Trust Vault &amp; Anti-Disintermediation Guard</span>
            </span>
          </div>

          <div className="rf-msg-feed">
            <div className="rf-msg-date-sep">{activeThread.dateLabel}</div>

            {visibleMessages.map((m, idx) => {
              const isYou = m.sender === 'You';
              const senderName = isYou ? userDisplayName : m.sender;
              const avatarUrl = isYou ? currentUser?.avatar_url : activeThread.avatar;

              return (
                <div key={idx} className={`rf-msg-entry ${m.systemWarning ? 'is-warning' : ''}`}>
                  <div className="rf-msg-entry-avatar">
                    {m.systemWarning ? (
                      <ShieldAlert size={16} color="#ef4444" />
                    ) : avatarUrl ? (
                      <img src={avatarUrl} alt={senderName} />
                    ) : (
                      <span>{getInitials(senderName)}</span>
                    )}
                  </div>
                  <div className="rf-msg-entry-body">
                    <div className="rf-msg-entry-meta">
                      <span className="rf-msg-entry-sender">{senderName}</span>
                      <span className="rf-msg-entry-time">{m.time}</span>
                    </div>
                    <div className="rf-msg-entry-text">{m.text}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Rich Composer */}
          <form onSubmit={handleSend} className="rf-msg-composer-wrap">
            <div className="rf-msg-composer">
              <div className="rf-msg-composer-input-row">
                <textarea
                  rows={2}
                  className="rf-msg-textarea"
                  placeholder="Send a message..."
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                />
                <span className="rf-msg-online-dot" title="Online" />
              </div>

              {showEmojiRow && (
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', paddingTop: '0.15rem' }}>
                  {['👍', '🙌', '✅', '🚀', '💼', '👏'].map(em => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setInputText(t => `${t}${em}`)}
                      style={{
                        border: '1px solid var(--rf-navy-border)',
                        background: 'var(--rf-bg-deep)',
                        borderRadius: '8px',
                        padding: '0.2rem 0.45rem',
                        cursor: 'pointer'
                      }}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}

              <div className="rf-msg-composer-bar">
                <div className="rf-msg-composer-tools">
                  <button
                    type="button"
                    className="rf-msg-icon-btn"
                    onClick={() => setInputText(t => `${t}**bold**`)}
                    aria-label="Formatting"
                    title="Formatting"
                  >
                    <Type size={15} />
                  </button>
                  <button
                    type="button"
                    className="rf-msg-icon-btn"
                    onClick={() =>
                      showToast(
                        'Workspace Attachments',
                        'Files shared here are scanned and stored in Refeir Trust Vault.',
                        'INFO'
                      )
                    }
                    aria-label="Attach file"
                    title="Attach file"
                  >
                    <Paperclip size={15} />
                  </button>
                  <button
                    type="button"
                    className={`rf-msg-icon-btn ${showEmojiRow ? 'is-active' : ''}`}
                    onClick={() => setShowEmojiRow(v => !v)}
                    aria-label="Insert emoji"
                    title="Emoji"
                  >
                    <Smile size={15} />
                  </button>
                </div>

                <div className="rf-msg-composer-tools">
                  <button
                    type="button"
                    className="rf-msg-icon-btn"
                    onClick={() => setShowDetailsPane(true)}
                    aria-label="Conversation settings"
                    title="Room settings"
                  >
                    <Settings size={15} />
                  </button>
                  <button
                    type="submit"
                    className={`rf-msg-send-btn ${inputText.trim() ? 'is-ready' : ''}`}
                    aria-label="Send message"
                  >
                    <Send size={15} />
                  </button>
                </div>
              </div>
            </div>
          </form>
            </>
          )}
        </section>

        {/* Pane 3: Right Details Sidebar */}
        <aside
          className={`rf-msg-detail-pane ${showDetailsPane ? 'is-open' : ''}`}
          aria-label="Conversation details"
        >
          <button
            type="button"
            className="rf-msg-detail-close"
            onClick={() => setShowDetailsPane(false)}
            aria-label="Close details panel"
          >
            <X size={16} />
          </button>

          <div className="rf-msg-detail-hero">
            <div className="rf-msg-detail-avatar">{getInitials(activeThread.name)}</div>
            <div className="rf-msg-detail-name">{activeThread.name}</div>
            <div className="rf-msg-detail-meta">
              <Briefcase size={12} />
              <span>{activeThread.organization}</span>
            </div>
            <div className="rf-msg-detail-meta">
              <Clock size={12} />
              <span>{activeThread.localTime}</span>
            </div>
            <button
              type="button"
              className="rf-msg-contract-link"
              onClick={() =>
                showToast(
                  'Trust Vault Contract',
                  `${activeThread.projectTitle} — Protected by USD Escrow.`,
                  'INFO'
                )
              }
            >
              <Eye size={14} />
              <span>View contract</span>
            </button>
          </div>

          {/* 5 Accordion Cards */}
          <div className="rf-msg-acc-card">
            <button
              type="button"
              className="rf-msg-acc-trigger"
              onClick={() => toggleAccordion('search')}
            >
              <span className="rf-msg-acc-trigger-left">
                <Search size={15} />
                <span>Search messages</span>
              </span>
              {openAccordion === 'search' ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
            {openAccordion === 'search' && (
              <div className="rf-msg-acc-body">
                <input
                  type="text"
                  className="rf-msg-list-search-input"
                  placeholder="Filter in this room..."
                  value={inChatSearch}
                  onChange={e => setInChatSearch(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="rf-msg-acc-card">
            <button
              type="button"
              className="rf-msg-acc-trigger"
              onClick={() => toggleAccordion('recaps')}
            >
              <span className="rf-msg-acc-trigger-left">
                <RefeirAiIcon size={16} />
                <span>Meeting recaps</span>
              </span>
              {openAccordion === 'recaps' ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
            {openAccordion === 'recaps' && (
              <div className="rf-msg-acc-body">
                <span>No Refeir Meet recordings yet. Schedule a meeting above to generate an automatic recap.</span>
              </div>
            )}
          </div>

          <div className="rf-msg-acc-card">
            <button
              type="button"
              className="rf-msg-acc-trigger"
              onClick={() => toggleAccordion('profile')}
            >
              <span className="rf-msg-acc-trigger-left">
                <User size={15} />
                <span>Client profile</span>
              </span>
              {openAccordion === 'profile' ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
            {openAccordion === 'profile' && (
              <div className="rf-msg-acc-body">
                <span>Role: {activeThread.role}</span>
                <span>Country: {activeThread.country}</span>
                <span>Escrow: Verified USD Trust Vault</span>
              </div>
            )}
          </div>

          <div className="rf-msg-acc-card">
            <button
              type="button"
              className="rf-msg-acc-trigger"
              onClick={() => toggleAccordion('people')}
            >
              <span className="rf-msg-acc-trigger-left">
                <Users size={15} />
                <span>People</span>
              </span>
              {openAccordion === 'people' ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
            {openAccordion === 'people' && (
              <div className="rf-msg-acc-body">
                <span>• {userDisplayName} (You)</span>
                <span>• {activeThread.name} ({activeThread.country})</span>
              </div>
            )}
          </div>

          <div className="rf-msg-acc-card">
            <button
              type="button"
              className="rf-msg-acc-trigger"
              onClick={() => toggleAccordion('files')}
            >
              <span className="rf-msg-acc-trigger-left">
                <Paperclip size={15} />
                <span>Files and links</span>
              </span>
              {openAccordion === 'files' ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
            {openAccordion === 'files' && (
              <div className="rf-msg-acc-body">
                <span>All project deliverables &amp; escrow milestones are tracked in the Refeir Workspace.</span>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Zero-Tolerance Anti-Disintermediation Warning Modal */}
      {showBanWarningModal && violationDetail && (
        <div className="rf-modal-backdrop" onClick={() => setShowBanWarningModal(false)}>
          <div
            className="rf-modal-content"
            onClick={e => e.stopPropagation()}
            style={{
              maxWidth: '500px',
              border: '2px solid #EF4444',
              background: isDark ? '#0B1910' : '#FFFFFF'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', color: '#EF4444' }}>
                <Ban size={24} />
                <h3 style={{ fontSize: '1.125rem', fontWeight: 900, margin: 0 }}>
                  POLICY VIOLATION ALERT
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBanWarningModal(false)}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  border: 'none',
                  background: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(18,43,26,0.06)',
                  color: isDark ? '#94A3B8' : '#475569',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: '0.875rem', lineHeight: 1.55, color: isDark ? '#CBD5E1' : '#334155', marginBottom: '1rem' }}>
              Your message was blocked to protect your escrow and platform safety:
              <br />
              <strong>{violationDetail.reason}</strong>
            </p>

            <button
              type="button"
              onClick={() => setShowBanWarningModal(false)}
              className="rf-btn rf-btn-primary"
              style={{ width: '100%', justifyContent: 'center', background: '#EF4444', color: '#FFFFFF' }}
            >
              I Understand — Keep Chatting on Refeir
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
