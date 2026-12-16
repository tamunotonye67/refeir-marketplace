import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Compass,
  CreditCard,
  Download,
  FileText,
  HelpCircle,
  Home,
  Lightbulb,
  Lock,
  LogOut,
  Menu,
  MessageCircleMore,
  Monitor,
  Moon,
  MoreHorizontal,
  PanelLeft,
  Pencil,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Smartphone,
  Sun,
  TrendingUp,
  User,
  Users,
  Wallet,
  X,
  Zap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { useTheme } from '../../context/ThemeContext';
import { UserRole } from '../../types';
import { RefeirAiIcon } from './RefeirAiIcon';
import { RefeirLogo } from './RefeirLogo';
import '../../styles/app-rail.css';

interface AppRailNavProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  railExpanded?: boolean;
  onToggleRailExpanded?: () => void;
}

export const AppRailNav: React.FC<AppRailNavProps> = ({
  currentPath,
  onNavigate,
  railExpanded,
  onToggleRailExpanded
}) => {
  const { currentUser, logout, switchRole } = useAuth();
  const { theme, themePreference, setThemePreference } = useTheme();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    dismissNotification,
    unreadMessagesCount,
    showToast
  } = useNotification();

  const [openMenu, setOpenMenu] = useState<'account' | 'notifications' | 'help' | 'prospects' | 'deals' | 'payments' | null>(null);
  const [internalExpanded, setInternalExpanded] = useState(false);
  const isExpanded = railExpanded ?? internalExpanded;
  const toggleExpand = () => {
    setOpenMenu(null);
    if (onToggleRailExpanded) {
      onToggleRailExpanded();
    } else {
      setInternalExpanded(v => !v);
    }
  };
  const [expandedGroups, setExpandedGroups] = useState<Record<'prospects' | 'deals' | 'payments', boolean>>({
    prospects: true,
    deals: false,
    payments: false
  });
  const toggleGroup = (key: 'prospects' | 'deals' | 'payments') => {
    setExpandedGroups(prev => ({ ...prev, [key]: !prev[key] }));
  };
  const [searchOpen, setSearchOpen] = useState(false);
  const [railSearchQuery, setRailSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<'gigs' | 'deals' | 'payments' | 'help' | null>(null);
  const [mobileAccountView, setMobileAccountView] = useState(false);
  const [mobileMoreView, setMobileMoreView] = useState(false);
  const [showThemeOptions, setShowThemeOptions] = useState(false);
  const [onlineForMessages, setOnlineForMessages] = useState<boolean>(() => {
    try {
      return localStorage.getItem('refeir_online_messages') !== '0';
    } catch {
      return true;
    }
  });
  const [newMainMenu, setNewMainMenu] = useState<boolean>(() => {
    try {
      return localStorage.getItem('refeir_new_main_menu') !== '0';
    } catch {
      return true;
    }
  });
  const [showMoreAccountLinks, setShowMoreAccountLinks] = useState(false);
  const [openForWork, setOpenForWork] = useState<boolean>(() => {
    try {
      return localStorage.getItem('refeir_avail_badge') !== '0';
    } catch {
      return true;
    }
  });
  const [boostProfile, setBoostProfile] = useState<boolean>(() => {
    try {
      return localStorage.getItem('refeir_boost_profile') === '1';
    } catch {
      return false;
    }
  });
  const [showProCard, setShowProCard] = useState<boolean>(() => {
    try {
      return localStorage.getItem('refeir_rail_pro_dismissed') !== '1';
    } catch {
      return true;
    }
  });

  const railRef = useRef<HTMLElement>(null);
  const hoverCloseTimer = useRef<number | null>(null);

  const basePath = currentPath.split('?')[0];
  const activeRole = currentUser?.active_role;

  const dashboardPath =
    activeRole === 'CLIENT'
      ? '/dashboards'
      : activeRole === 'SCOUT'
        ? '/dashboard/scout'
        : '/dashboard/talent';

  const contractsPath = '/orders';

  const homePath = activeRole === 'CLIENT' ? '/dashboards' : activeRole === 'TALENT' ? '/connect' : '/jobs';
  const homeLabel = activeRole === 'TALENT' ? 'Connect' : 'Home';
  const homeMatch =
    activeRole === 'CLIENT'
      ? ['/dashboards', '/']
      : activeRole === 'TALENT'
        ? ['/connect', '/']
        : ['/jobs', '/job-board', '/'];

  const prospectsLabel =
    activeRole === 'CLIENT' ? 'Jobs' : activeRole === 'SCOUT' ? 'Network' : 'Gigs';

  const prospectsLinks: { label: string; path: string }[] =
    activeRole === 'CLIENT'
      ? [
          { label: 'Post a job', path: '/post-job' },
          { label: 'Hiring', path: '/hiring' },
          { label: 'Contracts', path: '/hiring?tab=contracts' },
          { label: 'Timesheets', path: '/timesheets' },
          { label: 'Work diaries', path: '/work-diaries' }
        ]
      : activeRole === 'SCOUT'
        ? [
            { label: 'Scout pipeline', path: '/dashboard/scout' },
            { label: 'Referral links', path: '/scout-links' },
            { label: 'Saved briefs', path: '/jobs?tab=saved' },
            { label: 'My talent roster', path: '/proposals' }
          ]
        : activeRole === 'AGENCY'
          ? [
              { label: 'Agency proposals', path: '/proposals' },
              { label: 'Saved job posts', path: '/jobs?tab=saved' },
              { label: 'Agency services', path: '/my-services' },
              { label: 'Team & roster', path: '/account/profile' }
            ]
          : [
              { label: 'Job Feeds', path: '/jobs' },
              { label: 'Proposals and offers', path: '/proposals' },
              { label: 'Saved job posts', path: '/jobs?tab=saved' },
              { label: 'My services', path: '/my-services' }
            ];

  const dealsLinks: { label: string; path: string }[] =
    activeRole === 'CLIENT'
      ? [
          { label: 'Hired talents', path: '/talents?tab=hired' },
          { label: 'Saved talents', path: '/talents' },
          { label: 'Search for talents', path: '/marketplace' },
          { label: 'Direct contracts', path: '/talents?tab=direct' }
        ]
      : activeRole === 'SCOUT'
        ? [
            { label: 'Active placements', path: '/orders?tab=active' },
            { label: 'All referrals', path: '/introductions' },
            { label: 'Commission tracker', path: '/orders?tab=diary' },
            { label: 'Direct introductions', path: '/orders?tab=direct' }
          ]
        : [
            { label: 'Active orders', path: '/orders?tab=active' },
            { label: 'All orders', path: '/orders?tab=all' },
            { label: 'Work diary', path: '/orders?tab=diary' },
            { label: 'Direct orders', path: '/orders?tab=direct' }
          ];

  const paymentsLinks: { label: string; path: string }[] =
    activeRole === 'CLIENT'
      ? [
          { label: 'Weekly summary', path: '/wallet?tab=weekly-summary' },
          { label: 'Transactions', path: '/wallet?tab=transactions' },
          { label: 'Budgets', path: '/wallet?tab=budgets' },
          { label: 'Custom export', path: '/wallet?tab=custom-export' }
        ]
      : activeRole === 'SCOUT'
        ? [
            { label: 'Overview', path: '/wallet?tab=overview' },
            { label: 'Transactions', path: '/wallet?tab=transactions' },
            { label: 'Withdraw commissions', path: '/wallet?tab=withdraw' },
            { label: 'Payouts & earnings', path: '/wallet?tab=billing' },
            { label: 'Commission reports', path: '/wallet?tab=reports' },
            { label: 'Taxes', path: '/wallet?tab=taxes' }
          ]
        : [
            { label: 'Overview', path: '/wallet?tab=overview' },
            { label: 'Transactions', path: '/wallet?tab=transactions' },
            { label: 'Withdraw earnings', path: '/wallet?tab=withdraw' },
            { label: 'Billings and earnings', path: '/wallet?tab=billing' },
            { label: 'My reports', path: '/wallet?tab=reports' },
            { label: 'Taxes', path: '/wallet?tab=taxes' }
          ];

  const prospectsMatch = [
    '/post-job',
    '/hiring',
    '/timesheets',
    '/work-diaries',
    '/proposals',
    '/my-services',
    '/scout-links',
    '/dashboard',
    '/dashboard/talent',
    '/dashboard/scout',
    '/dashboards',
    ...(activeRole === 'TALENT' ? ['/jobs', '/job-board'] : [])
  ];

  const navItems = [
    { id: 'search', label: 'Search', icon: Search, path: '/marketplace', match: ['/marketplace'] },
    { id: 'home', label: homeLabel, icon: Home, path: homePath, match: homeMatch },
    {
      id: 'messages',
      label: 'Chats',
      icon: MessageCircleMore,
      path: '/messages',
      match: ['/messages'],
      badge: unreadMessagesCount
    },
    {
      id: 'prospects',
      label: prospectsLabel,
      icon: Compass,
      path: prospectsLinks[0].path,
      match: prospectsMatch
    },
    {
      id: 'deals',
      label: activeRole === 'CLIENT' ? 'Talents' : 'Deals',
      icon: activeRole === 'CLIENT' ? Users : Briefcase,
      path: activeRole === 'CLIENT' ? '/talents' : contractsPath,
      match:
        activeRole === 'CLIENT'
          ? ['/talents', '/marketplace', '/talent', '/orders']
          : ['/orders', '/introductions', '/projects']
    },
    {
      id: 'payments',
      label: 'Payments',
      icon: Wallet,
      path: activeRole === 'CLIENT' ? '/wallet?tab=weekly-summary' : '/wallet',
      match: ['/wallet']
    },
    ...(activeRole === 'CLIENT'
      ? []
      : [
          {
            id: 'ai',
            label: 'Refrica',
            icon: RefeirAiIcon,
            path: '/refrica',
            match: ['/refrica', '/ai-wizards', '/ai-studios', '/ai-agents']
          }
        ])
  ];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (railRef.current && !railRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setSearchOpen(false);
        setMobileDrawerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
      if (hoverCloseTimer.current) window.clearTimeout(hoverCloseTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const t = window.setTimeout(() => searchInputRef.current?.focus(), 40);
    return () => window.clearTimeout(t);
  }, [searchOpen]);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileDrawerOpen]);

  const initials = currentUser
    ? `${currentUser.first_name?.charAt(0) || ''}${currentUser.last_name?.charAt(0) || ''}`.toUpperCase() || 'R'
    : 'R';

  const displayName = currentUser
    ? `${currentUser.first_name} ${currentUser.last_name}`.trim()
    : 'Refeir Member';

  const roleLabel =
    activeRole === 'CLIENT'
      ? 'Client'
      : activeRole === 'SCOUT'
        ? 'Scout'
        : activeRole === 'AGENCY'
          ? 'Agency'
          : 'Talent';

  const planLabel = currentUser?.is_pro ? `${roleLabel} • Refeir Pro` : `${roleLabel} Basic`;

  const isItemActive = (match: string[]) =>
    match.some(m => basePath === m || (m !== '/' && basePath.startsWith(`${m}/`)));

  const go = (path: string) => {
    setOpenMenu(null);
    setSearchOpen(false);
    setMobileDrawerOpen(false);
    setMobileAccountView(false);
    setMobileMoreView(false);
    setMobileAccordion(null);
    onNavigate(path);
  };

  const openOnHover = (menu: 'account' | 'notifications' | 'help' | 'prospects' | 'deals' | 'payments') => {
    if (hoverCloseTimer.current) {
      window.clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
    setOpenMenu(menu);
  };

  const scheduleClose = (menu: 'account' | 'notifications' | 'help' | 'prospects' | 'deals' | 'payments') => {
    if (hoverCloseTimer.current) window.clearTimeout(hoverCloseTimer.current);
    hoverCloseTimer.current = window.setTimeout(() => {
      setOpenMenu(prev => (prev === menu ? null : prev));
    }, 180);
  };

  const toggleOpenForWork = () => {
    setOpenForWork(prev => {
      const next = !prev;
      try {
        localStorage.setItem('refeir_avail_badge', next ? '1' : '0');
        window.dispatchEvent(new Event('refeir-pref-sync'));
      } catch {}
      return next;
    });
  };

  const toggleBoostProfile = () => {
    setBoostProfile(prev => {
      const next = !prev;
      try {
        localStorage.setItem('refeir_boost_profile', next ? '1' : '0');
        window.dispatchEvent(new Event('refeir-pref-sync'));
      } catch {}
      return next;
    });
  };

  const toggleOnlineMessages = () => {
    setOnlineForMessages(prev => {
      const next = !prev;
      try {
        localStorage.setItem('refeir_online_messages', next ? '1' : '0');
      } catch {}
      return next;
    });
  };

  const switchableRoles = (['TALENT', 'AGENCY', 'SCOUT', 'CLIENT'] as UserRole[]).filter(
    r => r !== currentUser?.active_role
  );

  return (
    <>
      <div className="rf-rail-frame" aria-hidden="true" />
      <aside className={`rf-rail${isExpanded ? ' is-expanded' : ''}`} ref={railRef} data-tour="rail-nav" aria-label="Workspace navigation">
      {/* Mobile Top Bar (< 768px) */}
      <div className="rf-rail-mobile-left">
        <button
          type="button"
          className="rf-rail-brand"
          onClick={() => go(homePath)}
          aria-label="Refeir Open Jobs"
        >
          Re
        </button>
      </div>

      <div className="rf-rail-mobile-right">
        <button
          type="button"
          className="rf-rail-icon-btn"
          onClick={() => {
            setOpenMenu(null);
            setMobileAccountView(false);
            setMobileMoreView(false);
            setMobileDrawerOpen(v => !v);
          }}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileDrawerOpen}
        >
          {mobileDrawerOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Full-Height Left Drawer or Rounded-Top Account Sheet (< 768px) */}
      {mobileDrawerOpen && mobileAccountView && (
        <div className="rf-rail-mobile-sheet-wrap" role="dialog" aria-label="Account menu">
          <div
            className="rf-rail-mobile-sheet-backdrop"
            onClick={() => {
              setMobileDrawerOpen(false);
              setMobileAccountView(false);
              setMobileMoreView(false);
            }}
          />
          <div className="rf-rail-mobile-sheet-top">
            <button
              type="button"
              className="rf-rail-brand"
              onClick={() => go(homePath)}
              aria-label="Refeir Open Jobs"
            >
              Re
            </button>
            <button
              type="button"
              className="rf-rail-drawer-close"
              onClick={() => {
                setMobileDrawerOpen(false);
                setMobileAccountView(false);
                setMobileMoreView(false);
              }}
              aria-label="Close account menu"
            >
              <X size={20} />
            </button>
          </div>

          <div className="rf-rail-mobile-sheet">
            {mobileMoreView ? (
              <div key="mobile-more" className="rf-rail-drawer-body rf-rail-submenu-anim">
                <button
                  type="button"
                  className="rf-rail-drawer-item"
                  onClick={() => setMobileMoreView(false)}
                >
                  <span className="rf-rail-drawer-item-left">
                    <ArrowLeft size={18} />
                    <span>Back</span>
                  </span>
                </button>
                <div className="rf-rail-drawer-divider" />
                <button
                  type="button"
                  className="rf-rail-drawer-item"
                  onClick={() => go('/help')}
                >
                  <span className="rf-rail-drawer-item-left">
                    <Send size={18} />
                    <span>Send product feedback</span>
                  </span>
                </button>
                <div className="rf-rail-drawer-divider" />
                <button
                  type="button"
                  className="rf-rail-drawer-item"
                  onClick={() => {
                    showToast('Refeir Desktop App for Windows & macOS is coming soon.', 'info');
                  }}
                >
                  <span className="rf-rail-drawer-item-left">
                    <Download size={18} />
                    <span>Desktop app</span>
                  </span>
                </button>
                <button
                  type="button"
                  className="rf-rail-drawer-item"
                  onClick={() => {
                    showToast('Refeir Mobile App for Android is coming soon.', 'info');
                  }}
                >
                  <span className="rf-rail-drawer-item-left">
                    <Smartphone size={18} />
                    <span>Mobile app for Android</span>
                  </span>
                </button>
                <button
                  type="button"
                  className="rf-rail-drawer-item"
                  onClick={() => {
                    showToast('Refeir Mobile App for iOS is coming soon.', 'info');
                  }}
                >
                  <span className="rf-rail-drawer-item-left">
                    <Smartphone size={18} />
                    <span>Mobile app for iOS</span>
                  </span>
                </button>
                <div className="rf-rail-drawer-divider" />
                <button
                  type="button"
                  className="rf-rail-drawer-item"
                  onClick={() => go('/disputes')}
                >
                  <span className="rf-rail-drawer-item-left">
                    <FileText size={18} />
                    <span>Trust, safety, and security</span>
                  </span>
                </button>
                <button
                  type="button"
                  className="rf-rail-drawer-item"
                  onClick={() => go('/privacy')}
                >
                  <span className="rf-rail-drawer-item-left">
                    <FileText size={18} />
                    <span>Privacy &amp; data notice</span>
                  </span>
                </button>
                <button
                  type="button"
                  className="rf-rail-drawer-item"
                  onClick={() => go('/privacy')}
                >
                  <span className="rf-rail-drawer-item-left">
                    <FileText size={18} />
                    <span>Cookie policy</span>
                  </span>
                </button>
                <button
                  type="button"
                  className="rf-rail-drawer-item"
                  onClick={() => go('/help')}
                >
                  <span className="rf-rail-drawer-item-left">
                    <FileText size={18} />
                    <span>Accessibility statement</span>
                  </span>
                </button>
              </div>
            ) : (
              <div key="mobile-account" className="rf-rail-drawer-body rf-rail-submenu-anim">
                <button
                  type="button"
                  className="rf-rail-drawer-profile"
                  onClick={() => go('/account/profile')}
                >
                  <span className="rf-rail-drawer-avatar is-lg">
                    {currentUser?.avatar_url ? (
                      <img src={currentUser.avatar_url} alt={displayName} />
                    ) : (
                      <span>{initials}</span>
                    )}
                  </span>
                  <span className="rf-rail-drawer-profile-text">
                    <span className="rf-rail-drawer-name">{displayName}</span>
                    <span className="rf-rail-drawer-plan">{planLabel}</span>
                  </span>
                </button>

                <div className="rf-rail-switch-row" style={{ padding: '0.55rem 0.75rem' }}>
                  <span>Online for messages</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={onlineForMessages}
                    className={`rf-rail-toggle ${onlineForMessages ? 'is-on' : ''}`}
                    onClick={toggleOnlineMessages}
                    aria-label="Toggle online for messages"
                  >
                    <span className="rf-rail-toggle-knob" />
                  </button>
                </div>

                <div className="rf-rail-drawer-divider" />

                <button
                  type="button"
                  className="rf-rail-drawer-item"
                  onClick={() => go('/account/profile')}
                >
                  <span className="rf-rail-drawer-item-left">
                    <User size={18} />
                    <span>My profile</span>
                  </span>
                </button>
                {activeRole === 'CLIENT' ? (
                  <button
                    type="button"
                    className="rf-rail-drawer-item"
                    onClick={() => go('/settings?tab=teams')}
                  >
                    <span className="rf-rail-drawer-item-left">
                      <Users size={18} />
                      <span>Teams</span>
                    </span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="rf-rail-drawer-item"
                      onClick={() => go(dashboardPath)}
                    >
                      <span className="rf-rail-drawer-item-left">
                        <TrendingUp size={18} />
                        <span>Stats and trends</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className="rf-rail-drawer-item"
                      onClick={() => go('/settings?tab=membership')}
                    >
                      <span className="rf-rail-drawer-item-left">
                        <CreditCard size={18} />
                        <span>Membership</span>
                      </span>
                    </button>
                  </>
                )}

                {showProCard && !currentUser?.is_pro && (
                  <div
                    className="rf-rail-pro-box"
                    role="button"
                    tabIndex={0}
                    onClick={() => go('/pricing')}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') go('/pricing');
                    }}
                  >
                    <span className="rf-rail-pro-title">
                      <span>{activeRole === 'CLIENT' ? 'Try Business Plus' : 'Try Refeir Pro'}</span>
                      <ArrowRight size={14} />
                    </span>
                    <p className="rf-rail-pro-desc">
                      {activeRole === 'CLIENT'
                        ? 'Upgrade for quicker access to the top 1% of talent. No upfront costs.'
                        : 'Subscribers get priority job pings and faster escrow payouts. Cancel anytime.'}
                    </p>
                    <button
                      type="button"
                      className="rf-rail-pro-close"
                      aria-label={activeRole === 'CLIENT' ? 'Dismiss Business Plus card' : 'Dismiss Refeir Pro card'}
                      onClick={e => {
                        e.stopPropagation();
                        setShowProCard(false);
                        try {
                          localStorage.setItem('refeir_rail_pro_dismissed', '1');
                        } catch {}
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {activeRole === 'CLIENT' ? (
                  <button
                    type="button"
                    className="rf-rail-drawer-item"
                    onClick={() => go('/settings?tab=membership')}
                  >
                    <span className="rf-rail-drawer-item-left">
                      <CreditCard size={18} />
                      <span>Membership</span>
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="rf-rail-drawer-item"
                    onClick={() => go('/wallet')}
                  >
                    <span className="rf-rail-drawer-item-left">
                      <Zap size={18} />
                      <span>Refeir Credits</span>
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  className="rf-rail-drawer-item"
                  onClick={() => go('/account-health')}
                >
                  <span className="rf-rail-drawer-item-left">
                    <ShieldCheck size={18} />
                    <span>Account health</span>
                  </span>
                </button>
                <button
                  type="button"
                  className={`rf-rail-drawer-item ${showThemeOptions ? 'is-expanded' : ''}`}
                  onClick={() => setShowThemeOptions(v => !v)}
                  aria-expanded={showThemeOptions}
                >
                  <span className="rf-rail-drawer-item-left">
                    {themePreference === 'auto' ? (
                      <Monitor size={18} />
                    ) : theme === 'dark' ? (
                      <Moon size={18} />
                    ) : (
                      <Sun size={18} />
                    )}
                    <span>
                      Theme: {themePreference === 'auto' ? 'Auto' : theme === 'dark' ? 'Dark' : 'Light'}
                    </span>
                  </span>
                  <ChevronDown
                    size={16}
                    className={`rf-rail-drawer-chevron ${showThemeOptions ? 'is-open' : ''}`}
                  />
                </button>
                {showThemeOptions && (
                  <div className="rf-rail-theme-options">
                    <button
                      type="button"
                      className={`rf-rail-theme-opt ${themePreference === 'auto' ? 'is-selected' : ''}`}
                      onClick={() => {
                        setThemePreference('auto');
                        setShowThemeOptions(false);
                      }}
                    >
                      <Monitor size={17} className="rf-rail-theme-opt-icon" />
                      <span className="rf-rail-theme-opt-copy">
                        <span className="rf-rail-theme-opt-title">Auto</span>
                        <span className="rf-rail-theme-opt-desc">
                          Use the same theme as your device
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className={`rf-rail-theme-opt ${themePreference === 'light' ? 'is-selected' : ''}`}
                      onClick={() => {
                        setThemePreference('light');
                        setShowThemeOptions(false);
                      }}
                    >
                      <Sun size={17} className="rf-rail-theme-opt-icon" />
                      <span className="rf-rail-theme-opt-copy">
                        <span className="rf-rail-theme-opt-title">Light</span>
                        <span className="rf-rail-theme-opt-desc">
                          Light background with dark text
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className={`rf-rail-theme-opt ${themePreference === 'dark' ? 'is-selected' : ''}`}
                      onClick={() => {
                        setThemePreference('dark');
                        setShowThemeOptions(false);
                      }}
                    >
                      <Moon size={17} className="rf-rail-theme-opt-icon" />
                      <span className="rf-rail-theme-opt-copy">
                        <span className="rf-rail-theme-opt-title">Dark</span>
                        <span className="rf-rail-theme-opt-desc">
                          Dark background with light text
                        </span>
                      </span>
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  className="rf-rail-drawer-item"
                  onClick={() => go('/account-settings')}
                >
                  <span className="rf-rail-drawer-item-left">
                    <Settings size={18} />
                    <span>Settings</span>
                  </span>
                </button>

                {switchableRoles.length > 0 && (
                  <>
                    <div className="rf-rail-drawer-divider" />
                    <div className="rf-rail-accounts-label">Switch accounts</div>
                    {switchableRoles.map(role => {
                      const badgeClass =
                        role === 'CLIENT'
                          ? 'is-client'
                          : role === 'SCOUT'
                            ? 'is-scout'
                            : role === 'AGENCY'
                              ? 'is-agency'
                              : 'is-talent';
                      const title =
                        role === 'CLIENT'
                          ? `${displayName} (Client)`
                          : role === 'SCOUT'
                            ? `${displayName} (Scout)`
                            : role === 'AGENCY'
                              ? `${currentUser?.agency_name || displayName} (Agency)`
                              : `${displayName} (Talent)`;
                      const sub =
                        role === 'CLIENT'
                          ? 'Client • Basic'
                          : role === 'SCOUT'
                            ? 'Scout • Verified'
                            : role === 'AGENCY'
                              ? 'Agency • Team'
                              : 'Talent • Basic';
                      return (
                        <button
                          key={role}
                          type="button"
                          className="rf-rail-account-row"
                          onClick={() => {
                            switchRole(role);
                            setMobileDrawerOpen(false);
                            setMobileAccountView(false);
                            onNavigate(role === 'CLIENT' ? '/post-job' : role === 'TALENT' ? '/connect' : '/jobs');
                          }}
                        >
                          <span className={`rf-rail-account-badge ${badgeClass}`}>
                            {role.charAt(0)}
                          </span>
                          <div>
                            <div className="rf-rail-pop-name" style={{ fontSize: '0.84rem' }}>
                              {title}
                            </div>
                            <div className="rf-rail-pop-sub">{sub}</div>
                          </div>
                        </button>
                      );
                    })}
                  </>
                )}

                <div className="rf-rail-drawer-divider" />

                <div className="rf-rail-switch-row" style={{ padding: '0.55rem 0.75rem' }}>
                  <span>New main menu</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={newMainMenu}
                    className={`rf-rail-toggle ${newMainMenu ? 'is-on' : ''}`}
                    onClick={() => {
                      setNewMainMenu(prev => {
                        const next = !prev;
                        try {
                          localStorage.setItem('refeir_new_main_menu', next ? '1' : '0');
                          window.dispatchEvent(new Event('refeir-menu-sync'));
                        } catch {}
                        return next;
                      });
                    }}
                    aria-label="Toggle new main menu"
                  >
                    <span className="rf-rail-toggle-knob" />
                  </button>
                </div>
                <button
                  type="button"
                  className="rf-rail-drawer-item is-danger"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    setMobileAccountView(false);
                    logout();
                    onNavigate('/');
                  }}
                >
                  <span className="rf-rail-drawer-item-left">
                    <LogOut size={18} />
                    <span>Log out</span>
                  </span>
                </button>
                <button
                  type="button"
                  className="rf-rail-drawer-item"
                  onClick={() => setMobileMoreView(true)}
                >
                  <span className="rf-rail-drawer-item-left">
                    <MoreHorizontal size={18} />
                    <span>More</span>
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {mobileDrawerOpen && !mobileAccountView && (
        <>
          <div
            className="rf-rail-drawer-backdrop"
            onClick={() => {
              setMobileDrawerOpen(false);
              setMobileAccountView(false);
              setMobileMoreView(false);
            }}
          />
          <div className="rf-rail-drawer" role="navigation" aria-label="Mobile workspace menu">
            <div className="rf-rail-drawer-header">
              <button
                type="button"
                className="rf-rail-drawer-logo"
                onClick={() => go(homePath)}
                aria-label="Refeir Open Jobs"
              >
                <RefeirLogo size="sm" isLight={theme === 'dark'} showTagline={false} />
              </button>
              <button
                type="button"
                className="rf-rail-drawer-close"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  setMobileAccountView(false);
                  setMobileMoreView(false);
                }}
                aria-label="Close navigation menu"
              >
                <X size={20} />
              </button>
            </div>
                <button
                  type="button"
                  className="rf-rail-drawer-profile"
                  onClick={() => setMobileAccountView(true)}
                >
                  <span className="rf-rail-drawer-avatar">
                    {currentUser?.avatar_url ? (
                      <img src={currentUser.avatar_url} alt={displayName} />
                    ) : (
                      <span>{initials}</span>
                    )}
                  </span>
                  <span className="rf-rail-drawer-profile-text">
                    <span className="rf-rail-drawer-name">{displayName}</span>
                    <span className="rf-rail-drawer-plan">{planLabel}</span>
                  </span>
                  <ChevronRight size={18} className="rf-rail-drawer-chevron" />
                </button>

                <div className="rf-rail-drawer-divider" />

                <div className="rf-rail-drawer-group">
                  <button
                    type="button"
                    className={`rf-rail-drawer-item ${searchOpen || isItemActive(['/marketplace']) ? 'is-active' : ''}`}
                    onClick={() => {
                      setMobileDrawerOpen(false);
                      setOpenMenu(null);
                      setSearchOpen(true);
                    }}
                  >
                    <span className="rf-rail-drawer-item-left">
                      <Search size={18} />
                      <span>Search</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`rf-rail-drawer-item ${isItemActive(homeMatch) ? 'is-active' : ''}`}
                    onClick={() => go(homePath)}
                  >
                    <span className="rf-rail-drawer-item-left">
                      <Home size={18} />
                      <span>{homeLabel}</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`rf-rail-drawer-item ${isItemActive(['/messages']) ? 'is-active' : ''}`}
                    onClick={() => go('/messages')}
                  >
                    <span className="rf-rail-drawer-item-left">
                      <MessageCircleMore size={18} />
                      <span>Chats</span>
                    </span>
                    {unreadMessagesCount > 0 && (
                      <span className="rf-rail-drawer-badge">{unreadMessagesCount}</span>
                    )}
                  </button>
                </div>

                <div className="rf-rail-drawer-group is-spaced">
                  <button
                    type="button"
                    className={`rf-rail-drawer-item ${isItemActive(prospectsMatch) ? 'is-active' : ''}`}
                    onClick={() => setMobileAccordion(v => (v === 'gigs' ? null : 'gigs'))}
                    aria-expanded={mobileAccordion === 'gigs'}
                  >
                    <span className="rf-rail-drawer-item-left">
                      <Compass size={18} />
                      <span>{prospectsLabel}</span>
                    </span>
                    <ChevronDown
                      size={17}
                      className={`rf-rail-drawer-chevron ${mobileAccordion === 'gigs' ? 'is-open' : ''}`}
                    />
                  </button>
                  {mobileAccordion === 'gigs' && (
                    <div className="rf-rail-drawer-sub">
                      {prospectsLinks.map(link => (
                        <React.Fragment key={link.label}>
                          <button
                            type="button"
                            className="rf-rail-drawer-sub-item"
                            onClick={() => go(link.path)}
                          >
                            {link.label}
                          </button>
                          {link.label === 'Post a job' && <div className="rf-rail-drawer-divider" />}
                        </React.Fragment>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    className={`rf-rail-drawer-item ${isItemActive(activeRole === 'CLIENT' ? ['/talents', '/marketplace', '/talent', '/orders'] : ['/orders', '/introductions', '/projects']) ? 'is-active' : ''}`}
                    onClick={() => setMobileAccordion(v => (v === 'deals' ? null : 'deals'))}
                    aria-expanded={mobileAccordion === 'deals'}
                  >
                    <span className="rf-rail-drawer-item-left">
                      {activeRole === 'CLIENT' ? <Users size={18} /> : <Briefcase size={18} />}
                      <span>{activeRole === 'CLIENT' ? 'Talents' : 'Deals'}</span>
                    </span>
                    <ChevronDown
                      size={17}
                      className={`rf-rail-drawer-chevron ${mobileAccordion === 'deals' ? 'is-open' : ''}`}
                    />
                  </button>
                  {mobileAccordion === 'deals' && (
                    <div className="rf-rail-drawer-sub">
                      {dealsLinks.map(link => (
                        <button
                          key={link.label}
                          type="button"
                          className="rf-rail-drawer-sub-item"
                          onClick={() => go(link.path)}
                        >
                          {link.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    className={`rf-rail-drawer-item ${isItemActive(['/wallet']) ? 'is-active' : ''}`}
                    onClick={() => setMobileAccordion(v => (v === 'payments' ? null : 'payments'))}
                    aria-expanded={mobileAccordion === 'payments'}
                  >
                    <span className="rf-rail-drawer-item-left">
                      <Wallet size={18} />
                      <span>Payments</span>
                    </span>
                    <ChevronDown
                      size={17}
                      className={`rf-rail-drawer-chevron ${mobileAccordion === 'payments' ? 'is-open' : ''}`}
                    />
                  </button>
                  {mobileAccordion === 'payments' && (
                    <div className="rf-rail-drawer-sub">
                      {paymentsLinks.map(link => (
                        <button
                          key={link.label}
                          type="button"
                          className="rf-rail-drawer-sub-item"
                          onClick={() => go(link.path)}
                        >
                          {link.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {activeRole !== 'CLIENT' && (
                    <button
                      type="button"
                      className={`rf-rail-drawer-item ${isItemActive(['/refrica', '/ai-wizards', '/ai-studios', '/ai-agents']) ? 'is-active' : ''}`}
                      onClick={() => go('/refrica')}
                    >
                      <span className="rf-rail-drawer-item-left">
                        <RefeirAiIcon size={18} />
                        <span>Refrica</span>
                      </span>
                    </button>
                  )}
                </div>

                <div className="rf-rail-drawer-bottom">
                  <button
                    type="button"
                    className="rf-rail-drawer-item"
                    onClick={() => {
                      setMobileDrawerOpen(false);
                      setOpenMenu('notifications');
                    }}
                  >
                    <span className="rf-rail-drawer-item-left">
                      <Bell size={18} />
                      <span>Notifications</span>
                    </span>
                    {unreadCount > 0 && (
                      <span className="rf-rail-drawer-badge">{unreadCount}</span>
                    )}
                  </button>

                  <button
                    type="button"
                    className={`rf-rail-drawer-item ${basePath === '/help' ? 'is-active' : ''}`}
                    onClick={() => setMobileAccordion(v => (v === 'help' ? null : 'help'))}
                    aria-expanded={mobileAccordion === 'help'}
                  >
                    <span className="rf-rail-drawer-item-left">
                      <HelpCircle size={18} />
                      <span>Help</span>
                    </span>
                    <ChevronDown
                      size={17}
                      className={`rf-rail-drawer-chevron ${mobileAccordion === 'help' ? 'is-open' : ''}`}
                    />
                  </button>
                  {mobileAccordion === 'help' && (
                    <div className="rf-rail-drawer-sub">
                      <button type="button" className="rf-rail-drawer-sub-item" onClick={() => go('/help')}>
                        Help &amp; support
                      </button>
                      <button type="button" className="rf-rail-drawer-sub-item" onClick={() => go('/verification')}>
                        Identity verification
                      </button>
                      <button type="button" className="rf-rail-drawer-sub-item" onClick={() => go('/disputes')}>
                        Trust &amp; disputes
                      </button>
                    </div>
                  )}
                </div>
          </div>
        </>
      )}

      {/* Desktop Left Vertical Rail (>= 768px) */}
      <div className="rf-rail-desktop">
        {!isExpanded ? (
          <>
            <div className="rf-rail-top">
              <button
                type="button"
                className="rf-rail-logo-toggle"
                onClick={toggleExpand}
                aria-label="Expand sidebar"
                title="Expand sidebar"
              >
                <span className="rf-rail-logo-mark" aria-hidden="true">
                  <RefeirLogo variant="symbol" size="sm" isLight={theme === 'dark'} />
                </span>
                <span className="rf-rail-logo-panel" aria-hidden="true">
                  <PanelLeft size={19} strokeWidth={1.8} />
                </span>
              </button>

              <div
                className="rf-rail-avatar-wrap"
                onMouseEnter={() => openOnHover('account')}
                onMouseLeave={() => scheduleClose('account')}
              >
                <button
                  type="button"
                  className={`rf-rail-avatar-btn ${openMenu === 'account' ? 'is-open' : ''}`}
                  onClick={() => setOpenMenu(v => (v === 'account' ? null : 'account'))}
                  aria-label="Account menu"
                  aria-expanded={openMenu === 'account'}
                  title={displayName}
                >
                  {currentUser?.avatar_url ? (
                    <img src={currentUser.avatar_url} alt={displayName} />
                  ) : (
                    <span>{initials}</span>
                  )}
                </button>
              </div>

              <button
                type="button"
                className={`rf-rail-icon-btn ${openMenu === 'notifications' ? 'is-active' : ''}`}
                onClick={() => setOpenMenu(v => (v === 'notifications' ? null : 'notifications'))}
                onMouseEnter={() => openOnHover('notifications')}
                onMouseLeave={() => scheduleClose('notifications')}
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell size={17} />
                {unreadCount > 0 && <span className="rf-rail-dot" />}
              </button>

              <nav className="rf-rail-nav" aria-label="Primary">
                {navItems.map(item => {
                  const Icon = item.icon;
                  const active = item.id === 'search' ? searchOpen || isItemActive(item.match) : isItemActive(item.match);
                  const hoverMenu =
                    item.id === 'prospects'
                      ? 'prospects'
                      : item.id === 'deals'
                        ? 'deals'
                        : item.id === 'payments'
                          ? 'payments'
                          : null;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (item.id === 'search') {
                          setOpenMenu(null);
                          setSearchOpen(v => !v);
                        } else {
                          go(item.path);
                        }
                      }}
                      onMouseEnter={hoverMenu ? () => openOnHover(hoverMenu) : undefined}
                      onMouseLeave={hoverMenu ? () => scheduleClose(hoverMenu) : undefined}
                      className={`rf-rail-item ${active || (hoverMenu && openMenu === hoverMenu) ? 'is-active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                      aria-label={item.label}
                      title={item.label}
                    >
                      <span className="rf-rail-item-icon">
                        <Icon size={17} strokeWidth={active ? 2.15 : 1.75} />
                        {typeof item.badge === 'number' && item.badge > 0 && (
                          <span className="rf-rail-dot" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="rf-rail-bottom">
              <div className="rf-rail-icon-divider" aria-hidden="true" />
              <button
                type="button"
                className={`rf-rail-item ${basePath.startsWith('/account/profile') ? 'is-active' : ''}`}
                onClick={() => go('/account/profile')}
                aria-label="My profile"
                title="My profile"
              >
                <span className="rf-rail-item-icon">
                  <User size={17} strokeWidth={basePath.startsWith('/account/profile') ? 2.15 : 1.75} />
                </span>
              </button>
              <button
                type="button"
                className={`rf-rail-icon-btn ${openMenu === 'help' ? 'is-active' : ''}`}
                onClick={() => setOpenMenu(v => (v === 'help' ? null : 'help'))}
                onMouseEnter={() => openOnHover('help')}
                onMouseLeave={() => scheduleClose('help')}
                aria-label="Help center"
                title="Help"
              >
                <HelpCircle size={17} />
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="rf-rail-top" style={{ alignItems: 'stretch', gap: 0 }}>
              <div className="rf-rail-exp-head">
                <button
                  type="button"
                  className="rf-rail-exp-brand"
                  onClick={() => go(homePath)}
                  aria-label="Refeir Home"
                >
                  <RefeirLogo variant="full" size="sm" isLight={theme === 'dark'} />
                </button>

                <div className="rf-rail-exp-top-actions">
                  <button
                    type="button"
                    className="rf-rail-icon-btn"
                    onClick={toggleExpand}
                    aria-label="Collapse sidebar"
                    title="Collapse sidebar"
                  >
                    <PanelLeft size={16} strokeWidth={1.85} />
                  </button>

                  <button
                    type="button"
                    className={`rf-rail-icon-btn ${openMenu === 'notifications' ? 'is-active' : ''}`}
                    onClick={() => setOpenMenu(v => (v === 'notifications' ? null : 'notifications'))}
                    onMouseEnter={() => openOnHover('notifications')}
                    onMouseLeave={() => scheduleClose('notifications')}
                    aria-label="Notifications"
                    title="Notifications"
                  >
                    <Bell size={16} />
                    {unreadCount > 0 && <span className="rf-rail-dot" />}
                  </button>

                  <div
                    className="rf-rail-avatar-wrap"
                    onMouseEnter={() => openOnHover('account')}
                    onMouseLeave={() => scheduleClose('account')}
                  >
                    <button
                      type="button"
                      className={`rf-rail-avatar-btn ${openMenu === 'account' ? 'is-open' : ''}`}
                      onClick={() => setOpenMenu(v => (v === 'account' ? null : 'account'))}
                      aria-label="Account menu"
                      aria-expanded={openMenu === 'account'}
                      title={displayName}
                    >
                      {currentUser?.avatar_url ? (
                        <img src={currentUser.avatar_url} alt={displayName} />
                      ) : (
                        <span>{initials}</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <nav className="rf-rail-exp-nav" aria-label="Primary">
                {navItems
                  .filter(item => item.id !== 'prospects' && item.id !== 'deals' && item.id !== 'payments')
                  .map(item => {
                    const Icon = item.icon;
                    const active = item.id === 'search' ? searchOpen || isItemActive(item.match) : isItemActive(item.match);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (item.id === 'search') {
                            setOpenMenu(null);
                            setSearchOpen(v => !v);
                          } else {
                            go(item.path);
                          }
                        }}
                        className={`rf-rail-exp-row ${active ? 'is-active' : ''}`}
                        aria-current={active ? 'page' : undefined}
                      >
                        <span className="rf-rail-exp-row-left">
                          <Icon size={17} strokeWidth={active ? 2.15 : 1.75} />
                          <span>{item.label}</span>
                        </span>
                        {typeof item.badge === 'number' && item.badge > 0 && (
                          <span className="rf-rail-exp-badge">{item.badge}</span>
                        )}
                      </button>
                    );
                  })}

                <div className="rf-rail-exp-section">Workspace</div>

                <button
                  type="button"
                  onClick={() => go('/account/profile')}
                  className={`rf-rail-exp-row ${basePath.startsWith('/account/profile') ? 'is-active' : ''}`}
                  aria-current={basePath.startsWith('/account/profile') ? 'page' : undefined}
                >
                  <span className="rf-rail-exp-row-left">
                    <User size={17} strokeWidth={basePath.startsWith('/account/profile') ? 2.15 : 1.75} />
                    <span>My profile</span>
                  </span>
                </button>

                {([
                  { key: 'prospects' as const, links: prospectsLinks },
                  { key: 'deals' as const, links: dealsLinks },
                  { key: 'payments' as const, links: paymentsLinks }
                ]).map(group => {
                  const item = navItems.find(n => n.id === group.key);
                  if (!item) return null;
                  const Icon = item.icon;
                  const active = isItemActive(item.match);
                  const open = expandedGroups[group.key];
                  return (
                    <div key={group.key}>
                      <button
                        type="button"
                        onClick={() => toggleGroup(group.key)}
                        className={`rf-rail-exp-row ${active ? 'is-active' : ''}`}
                        aria-expanded={open}
                      >
                        <span className="rf-rail-exp-row-left">
                          <Icon size={17} strokeWidth={active ? 2.15 : 1.75} />
                          <span>{item.label}</span>
                        </span>
                        {open ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                      </button>

                      {open && (
                        <div className="rf-rail-exp-sub">
                          {group.links.map(link => {
                            const linkActive =
                              currentPath === link.path ||
                              (!link.path.includes('?') && basePath === link.path);
                            return (
                              <button
                                key={link.label}
                                type="button"
                                className={`rf-rail-exp-sub-item ${linkActive ? 'is-active' : ''}`}
                                onClick={() => go(link.path)}
                              >
                                {link.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>
            </div>

            <div className="rf-rail-bottom" style={{ alignItems: 'stretch' }}>
              <button
                type="button"
                className={`rf-rail-exp-row ${openMenu === 'help' ? 'is-active' : ''}`}
                onClick={() => setOpenMenu(v => (v === 'help' ? null : 'help'))}
                onMouseEnter={() => openOnHover('help')}
                onMouseLeave={() => scheduleClose('help')}
                aria-label="Help center"
              >
                <span className="rf-rail-exp-row-left">
                  <HelpCircle size={17} />
                  <span>Help</span>
                </span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Rich Account Popover (Hover on Desktop, Tap on Mobile) */}
      {openMenu === 'account' && (
        <div
          className="rf-rail-popover"
          role="dialog"
          aria-label={showMoreAccountLinks ? 'More options' : 'Account menu'}
          onMouseEnter={() => openOnHover('account')}
          onMouseLeave={() => scheduleClose('account')}
        >
          {showMoreAccountLinks ? (
            <div key="desktop-more" className="rf-rail-pop-list rf-rail-submenu-anim">
              <button
                type="button"
                className="rf-rail-pop-item"
                onClick={() => setShowMoreAccountLinks(false)}
              >
                <span className="rf-rail-pop-item-left">
                  <ArrowLeft size={16} />
                  <span>Back</span>
                </span>
              </button>

              <div className="rf-rail-divider" />

              <button
                type="button"
                className="rf-rail-pop-item"
                onClick={() => {
                  setShowMoreAccountLinks(false);
                  go('/help');
                }}
              >
                <span className="rf-rail-pop-item-left">
                  <Send size={16} />
                  <span>Send product feedback</span>
                </span>
              </button>

              <div className="rf-rail-divider" />

              <button
                type="button"
                className="rf-rail-pop-item"
                onClick={() => {
                  showToast('Refeir Desktop App for Windows & macOS is coming soon.', 'info');
                }}
              >
                <span className="rf-rail-pop-item-left">
                  <Download size={16} />
                  <span>Desktop app</span>
                </span>
              </button>

              <button
                type="button"
                className="rf-rail-pop-item"
                onClick={() => {
                  showToast('Refeir Mobile App for Android is coming soon.', 'info');
                }}
              >
                <span className="rf-rail-pop-item-left">
                  <Smartphone size={16} />
                  <span>Mobile app for Android</span>
                </span>
              </button>

              <button
                type="button"
                className="rf-rail-pop-item"
                onClick={() => {
                  showToast('Refeir Mobile App for iOS is coming soon.', 'info');
                }}
              >
                <span className="rf-rail-pop-item-left">
                  <Smartphone size={16} />
                  <span>Mobile app for iOS</span>
                </span>
              </button>

              <div className="rf-rail-divider" />

              <button
                type="button"
                className="rf-rail-pop-item"
                onClick={() => {
                  setShowMoreAccountLinks(false);
                  go('/disputes');
                }}
              >
                <span className="rf-rail-pop-item-left">
                  <FileText size={16} />
                  <span>Trust, safety, and security</span>
                </span>
              </button>

              <button
                type="button"
                className="rf-rail-pop-item"
                onClick={() => {
                  setShowMoreAccountLinks(false);
                  go('/privacy');
                }}
              >
                <span className="rf-rail-pop-item-left">
                  <FileText size={16} />
                  <span>Privacy &amp; data notice</span>
                </span>
              </button>

              <button
                type="button"
                className="rf-rail-pop-item"
                onClick={() => {
                  setShowMoreAccountLinks(false);
                  go('/privacy');
                }}
              >
                <span className="rf-rail-pop-item-left">
                  <FileText size={16} />
                  <span>Cookie policy</span>
                </span>
              </button>

              <button
                type="button"
                className="rf-rail-pop-item"
                onClick={() => {
                  setShowMoreAccountLinks(false);
                  go('/help');
                }}
              >
                <span className="rf-rail-pop-item-left">
                  <FileText size={16} />
                  <span>Accessibility statement</span>
                </span>
              </button>
            </div>
          ) : (
            <>
          <button
            type="button"
            className="rf-rail-acc-head rf-rail-acc-head-btn"
            onClick={() => go('/account/profile')}
          >
            <div className="rf-rail-acc-avatar">
              {currentUser?.avatar_url ? (
                <img src={currentUser.avatar_url} alt={displayName} />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div>
              <div className="rf-rail-pop-name">{displayName}</div>
              <div className="rf-rail-pop-sub">{planLabel}</div>
            </div>
          </button>

          <div className="rf-rail-switch-row">
            <span>Online for messages</span>
            <button
              type="button"
              role="switch"
              aria-checked={onlineForMessages}
              onClick={toggleOnlineMessages}
              className={`rf-rail-toggle ${onlineForMessages ? 'is-on' : ''}`}
              aria-label="Online for messages"
            >
              <span className="rf-rail-toggle-knob" />
            </button>
          </div>

          <div className="rf-rail-divider" />

          <div className="rf-rail-pop-list">
            <button type="button" className="rf-rail-pop-item" onClick={() => go('/account/profile')}>
              <span className="rf-rail-pop-item-left">
                <User size={16} />
                <span>My profile</span>
              </span>
            </button>
            {activeRole === 'CLIENT' ? (
              <button type="button" className="rf-rail-pop-item" onClick={() => go('/settings?tab=teams')}>
                <span className="rf-rail-pop-item-left">
                  <Users size={16} />
                  <span>Teams</span>
                </span>
              </button>
            ) : (
              <>
                <button type="button" className="rf-rail-pop-item" onClick={() => go(dashboardPath)}>
                  <span className="rf-rail-pop-item-left">
                    <TrendingUp size={16} />
                    <span>Stats and trends</span>
                  </span>
                </button>
                <button type="button" className="rf-rail-pop-item" onClick={() => go('/settings?tab=membership')}>
                  <span className="rf-rail-pop-item-left">
                    <CreditCard size={16} />
                    <span>Membership</span>
                  </span>
                </button>
              </>
            )}
          </div>

          {showProCard && !currentUser?.is_pro && (
            <div
              className="rf-rail-pro-box"
              role="button"
              tabIndex={0}
              onClick={() => go('/pricing')}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') go('/pricing');
              }}
            >
              <span className="rf-rail-pro-title">
                <span>{activeRole === 'CLIENT' ? 'Try Business Plus' : 'Try Refeir Pro'}</span>
                <ArrowRight size={14} />
              </span>
              <p className="rf-rail-pro-desc">
                {activeRole === 'CLIENT'
                  ? 'Upgrade for quicker access to the top 1% of talent. No upfront costs.'
                  : 'Subscribers get priority job pings and faster escrow payouts. Cancel anytime.'}
              </p>
              <button
                type="button"
                className="rf-rail-pro-close"
                aria-label={activeRole === 'CLIENT' ? 'Dismiss Business Plus card' : 'Dismiss Refeir Pro card'}
                onClick={e => {
                  e.stopPropagation();
                  setShowProCard(false);
                  try {
                    localStorage.setItem('refeir_rail_pro_dismissed', '1');
                  } catch {}
                }}
              >
                <X size={14} />
              </button>
            </div>
          )}

          <div className="rf-rail-pop-list">
            {activeRole === 'CLIENT' ? (
              <button type="button" className="rf-rail-pop-item" onClick={() => go('/settings?tab=membership')}>
                <span className="rf-rail-pop-item-left">
                  <CreditCard size={16} />
                  <span>Membership</span>
                </span>
              </button>
            ) : (
              <button type="button" className="rf-rail-pop-item" onClick={() => go('/wallet')}>
                <span className="rf-rail-pop-item-left">
                  <Zap size={16} />
                  <span>Refeir Credits</span>
                </span>
              </button>
            )}
            <button type="button" className="rf-rail-pop-item" onClick={() => go('/account-health')}>
              <span className="rf-rail-pop-item-left">
                <ShieldCheck size={16} />
                <span>Account health</span>
              </span>
            </button>
            <button
              type="button"
              className={`rf-rail-pop-item ${showThemeOptions ? 'is-expanded' : ''}`}
              onClick={() => setShowThemeOptions(v => !v)}
              aria-expanded={showThemeOptions}
            >
              <span className="rf-rail-pop-item-left">
                {themePreference === 'auto' ? (
                  <Monitor size={16} />
                ) : theme === 'dark' ? (
                  <Moon size={16} />
                ) : (
                  <Sun size={16} />
                )}
                <span>
                  Theme: {themePreference === 'auto' ? 'Auto' : theme === 'dark' ? 'Dark' : 'Light'}
                </span>
              </span>
              <ChevronDown
                size={15}
                className={`rf-rail-drawer-chevron ${showThemeOptions ? 'is-open' : ''}`}
              />
            </button>
            {showThemeOptions && (
              <div className="rf-rail-theme-options">
                <button
                  type="button"
                  className={`rf-rail-theme-opt ${themePreference === 'auto' ? 'is-selected' : ''}`}
                  onClick={() => {
                    setThemePreference('auto');
                    setShowThemeOptions(false);
                  }}
                >
                  <Monitor size={16} className="rf-rail-theme-opt-icon" />
                  <span className="rf-rail-theme-opt-copy">
                    <span className="rf-rail-theme-opt-title">Auto</span>
                    <span className="rf-rail-theme-opt-desc">
                      Use the same theme as your device
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  className={`rf-rail-theme-opt ${themePreference === 'light' ? 'is-selected' : ''}`}
                  onClick={() => {
                    setThemePreference('light');
                    setShowThemeOptions(false);
                  }}
                >
                  <Sun size={16} className="rf-rail-theme-opt-icon" />
                  <span className="rf-rail-theme-opt-copy">
                    <span className="rf-rail-theme-opt-title">Light</span>
                    <span className="rf-rail-theme-opt-desc">
                      Light background with dark text
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  className={`rf-rail-theme-opt ${themePreference === 'dark' ? 'is-selected' : ''}`}
                  onClick={() => {
                    setThemePreference('dark');
                    setShowThemeOptions(false);
                  }}
                >
                  <Moon size={16} className="rf-rail-theme-opt-icon" />
                  <span className="rf-rail-theme-opt-copy">
                    <span className="rf-rail-theme-opt-title">Dark</span>
                    <span className="rf-rail-theme-opt-desc">
                      Dark background with light text
                    </span>
                  </span>
                </button>
              </div>
            )}
            <button type="button" className="rf-rail-pop-item" onClick={() => go('/account-settings')}>
              <span className="rf-rail-pop-item-left">
                <Settings size={16} />
                <span>Settings</span>
              </span>
            </button>
          </div>

          {switchableRoles.length > 0 && (
            <>
              <div className="rf-rail-divider" />
              <div>
                <div className="rf-rail-accounts-label">Switch accounts</div>
                {switchableRoles.map(role => {
                  const badgeClass =
                    role === 'CLIENT'
                      ? 'is-client'
                      : role === 'SCOUT'
                        ? 'is-scout'
                        : role === 'AGENCY'
                          ? 'is-agency'
                          : 'is-talent';
                  const title =
                    role === 'CLIENT'
                      ? `${displayName} (Client)`
                      : role === 'SCOUT'
                        ? `${displayName} (Scout)`
                        : role === 'AGENCY'
                          ? `${currentUser?.agency_name || displayName} (Agency)`
                          : `${displayName} (Talent)`;
                  const sub =
                    role === 'CLIENT'
                      ? 'Client • Basic'
                      : role === 'SCOUT'
                        ? 'Scout • Verified'
                        : role === 'AGENCY'
                          ? 'Agency • Team'
                          : 'Talent • Basic';
                  return (
                    <button
                      key={role}
                      type="button"
                      className="rf-rail-account-row"
                      onClick={() => {
                        switchRole(role);
                        setOpenMenu(null);
                        onNavigate(role === 'CLIENT' ? '/post-job' : role === 'TALENT' ? '/connect' : '/jobs');
                      }}
                    >
                      <span className={`rf-rail-account-badge ${badgeClass}`}>
                        {role.charAt(0)}
                      </span>
                      <div>
                        <div className="rf-rail-pop-name" style={{ fontSize: '0.84rem' }}>
                          {title}
                        </div>
                        <div className="rf-rail-pop-sub">{sub}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          <div className="rf-rail-divider" />

          <div className="rf-rail-switch-row">
            <span>New main menu</span>
            <button
              type="button"
              role="switch"
              aria-checked={newMainMenu}
              className={`rf-rail-toggle ${newMainMenu ? 'is-on' : ''}`}
              onClick={() => {
                setNewMainMenu(prev => {
                  const next = !prev;
                  try {
                    localStorage.setItem('refeir_new_main_menu', next ? '1' : '0');
                    window.dispatchEvent(new Event('refeir-menu-sync'));
                  } catch {}
                  return next;
                });
              }}
              aria-label="Toggle new main menu"
            >
              <span className="rf-rail-toggle-knob" />
            </button>
          </div>

          <button
            type="button"
            className="rf-rail-pop-item is-danger"
            onClick={() => {
              setOpenMenu(null);
              logout();
              onNavigate('/');
            }}
          >
            <span className="rf-rail-pop-item-left">
              <LogOut size={16} />
              <span>Log out</span>
            </span>
          </button>

          <button
            type="button"
            className="rf-rail-pop-item"
            onClick={() => setShowMoreAccountLinks(true)}
            aria-expanded={showMoreAccountLinks}
          >
            <span className="rf-rail-pop-item-left">
              <MoreHorizontal size={16} />
              <span>More</span>
            </span>
          </button>
            </>
          )}
        </div>
      )}

      {/* Prospects / Jobs / Network Hover Popover */}
      {openMenu === 'prospects' && (
        <div
          className="rf-rail-popover is-prospects"
          role="dialog"
          aria-label={`${prospectsLabel} menu`}
          onMouseEnter={() => openOnHover('prospects')}
          onMouseLeave={() => scheduleClose('prospects')}
        >
          <div className="rf-rail-prospects-links">
            {prospectsLinks.map(link => (
              <React.Fragment key={link.label}>
                <button
                  type="button"
                  className="rf-rail-pop-item"
                  onClick={() => go(link.path)}
                >
                  <span>{link.label}</span>
                </button>
                {link.label === 'Post a job' && <div className="rf-rail-divider" />}
              </React.Fragment>
            ))}
          </div>

          {(activeRole === 'TALENT' || activeRole === 'AGENCY' || !activeRole) && (
            <>
              <div className="rf-rail-divider" />
              <div className="rf-rail-prospects-section-title">Reach more clients</div>
              <div className="rf-rail-prospects-toggles">
                <button
                  type="button"
                  className="rf-rail-prospects-toggle"
                  onClick={toggleOpenForWork}
                >
                  <div>
                    <div className="rf-rail-prospects-toggle-name">Open for work</div>
                    <div className="rf-rail-prospects-toggle-val">{openForWork ? 'On' : 'Off'}</div>
                  </div>
                  <Pencil size={15} className="rf-rail-prospects-edit" />
                </button>

                <button
                  type="button"
                  className="rf-rail-prospects-toggle"
                  onClick={toggleBoostProfile}
                >
                  <div>
                    <div className="rf-rail-prospects-toggle-name">
                      {activeRole === 'AGENCY' ? 'Boost agency profile' : 'Boost your profile'}
                    </div>
                    <div className="rf-rail-prospects-toggle-val">{boostProfile ? 'On' : 'Off'}</div>
                  </div>
                  <Pencil size={15} className="rf-rail-prospects-edit" />
                </button>
              </div>

              <div className="rf-rail-prospects-credits">
                <div className="rf-rail-prospects-credits-row">
                  <span>Refeir Credits</span>
                  <span className="rf-rail-prospects-credits-val">{currentUser?.is_pro ? 80 : 20}</span>
                </div>
                <p className="rf-rail-prospects-credits-note">
                  <button
                    type="button"
                    className="rf-rail-prospects-credits-link"
                    onClick={() => go('/pricing')}
                  >
                    Get Refeir Credits
                  </button>{' '}
                  to send proposals or promote yourself
                </p>
              </div>
            </>
          )}

          {activeRole === 'SCOUT' && (
            <>
              <div className="rf-rail-divider" />
              <div className="rf-rail-prospects-credits">
                <div className="rf-rail-prospects-credits-row">
                  <span>Scout Commission</span>
                  <span className="rf-rail-prospects-credits-val">10%</span>
                </div>
                <p className="rf-rail-prospects-credits-note">
                  <button
                    type="button"
                    className="rf-rail-prospects-credits-link"
                    onClick={() => go('/scout-links')}
                  >
                    Share scout link
                  </button>{' '}
                  to earn lifetime referral fees
                </p>
              </div>
            </>
          )}

          {activeRole === 'CLIENT' && (
            <>
              <div className="rf-rail-divider" />
              <div className="rf-rail-prospects-credits">
                <div className="rf-rail-prospects-credits-row">
                  <span>Escrow Protection</span>
                  <span className="rf-rail-prospects-credits-val">USD</span>
                </div>
                <p className="rf-rail-prospects-credits-note">
                  <button
                    type="button"
                    className="rf-rail-prospects-credits-link"
                    onClick={() => go('/wallet')}
                  >
                    Fund escrow
                  </button>{' '}
                  to hire vetted African talent safely
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {/* Deals / Freelancers Hover Popover */}
      {openMenu === 'deals' && (
        <div
          className="rf-rail-popover is-deals"
          role="dialog"
          aria-label={activeRole === 'CLIENT' ? 'Talents menu' : 'Deals menu'}
          onMouseEnter={() => openOnHover('deals')}
          onMouseLeave={() => scheduleClose('deals')}
        >
          <div className="rf-rail-prospects-links">
            {dealsLinks.map(link => (
              <button
                key={link.label}
                type="button"
                className="rf-rail-pop-item"
                onClick={() => go(link.path)}
              >
                <span>{link.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Payments Hover Popover */}
      {openMenu === 'payments' && (
        <div
          className="rf-rail-popover is-payments"
          role="dialog"
          aria-label="Payments menu"
          onMouseEnter={() => openOnHover('payments')}
          onMouseLeave={() => scheduleClose('payments')}
        >
          <div className="rf-rail-prospects-links">
            {paymentsLinks.map(link => (
              <button
                key={link.label}
                type="button"
                className="rf-rail-pop-item"
                onClick={() => go(link.path)}
              >
                <span>{link.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Notifications Popover */}
      {openMenu === 'notifications' && (
        <div
          className="rf-rail-popover is-notif"
          role="dialog"
          aria-label="Notifications"
          onMouseEnter={() => openOnHover('notifications')}
          onMouseLeave={() => scheduleClose('notifications')}
        >
          <div className="rf-rail-notif-list">
            {notifications.length === 0 ? (
              <div className="rf-rail-pop-sub" style={{ padding: '1.25rem 1rem', textAlign: 'center' }}>
                You are all caught up.
              </div>
            ) : (
              notifications.map(n => {
                const isBrandIcon =
                  n.category === 'JOBS' || n.category === 'ESCROW' || n.category === 'REFERRALS';
                return (
                  <div
                    key={n.id}
                    className="rf-rail-notif-item"
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      markAsRead(n.id);
                      if (n.link) go(n.link);
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        markAsRead(n.id);
                        if (n.link) go(n.link);
                      }
                    }}
                  >
                    <span
                      className={`rf-rail-notif-icon ${isBrandIcon ? 'is-brand' : ''}`}
                      aria-hidden="true"
                    >
                      {isBrandIcon ? 'Re' : <User size={18} strokeWidth={1.6} />}
                    </span>

                    <div className="rf-rail-notif-content">
                      <span className="rf-rail-notif-body">{n.message}</span>
                      <span className="rf-rail-notif-time">{n.timestamp}</span>
                    </div>

                    <button
                      type="button"
                      className="rf-rail-notif-dismiss"
                      aria-label="Dismiss notification"
                      onClick={e => {
                        e.stopPropagation();
                        dismissNotification(n.id);
                      }}
                    >
                      <X size={15} />
                    </button>
                  </div>
                );
              })
            )}

            <div className="rf-rail-notif-footer">
              <button
                type="button"
                className="rf-rail-notif-all-btn"
                onClick={() => {
                  markAllAsRead();
                  go('/settings');
                }}
              >
                See All Notifications
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Help Popover */}
      {openMenu === 'help' && (
        <div
          className="rf-rail-popover is-bottom is-help"
          role="dialog"
          aria-label="Help menu"
          onMouseEnter={() => openOnHover('help')}
          onMouseLeave={() => scheduleClose('help')}
        >
          <div className="rf-rail-pop-list">
            <button
              type="button"
              className="rf-rail-pop-item"
              onClick={() => go('/help')}
            >
              <span>Help center</span>
            </button>

            <button
              type="button"
              className="rf-rail-pop-item"
              onClick={() => go(currentUser?.is_pro ? '/help' : '/membership')}
            >
              <span>Premium support</span>
              {!currentUser?.is_pro && (
                <Lock size={15} strokeWidth={1.75} style={{ color: 'var(--rf-slate-400)', flexShrink: 0 }} />
              )}
            </button>

            <button
              type="button"
              className="rf-rail-pop-item"
              onClick={() => go('/help')}
            >
              <span>My support requests</span>
            </button>

            <button
              type="button"
              className="rf-rail-pop-item"
              onClick={() => go('/ai-wizards')}
            >
              <span>What&apos;s new</span>
            </button>
          </div>
        </div>
      )}
      </aside>

      {searchOpen && (
        <div
          className="rf-rail-search-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeRole === 'CLIENT' ? 'Search for freelancers' : 'Search for jobs'}
          onClick={e => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="rf-rail-search-card">
            <form
              className="rf-rail-search-input-row"
              onSubmit={e => {
                e.preventDefault();
                const q = railSearchQuery.trim();
                setSearchOpen(false);
                go(q ? `/marketplace?q=${encodeURIComponent(q)}` : '/marketplace');
              }}
            >
              <input
                ref={searchInputRef}
                type="text"
                className="rf-rail-search-input"
                placeholder={activeRole === 'CLIENT' ? 'Search for freelancers' : 'Search for jobs'}
                value={railSearchQuery}
                onChange={e => setRailSearchQuery(e.target.value)}
                aria-label={activeRole === 'CLIENT' ? 'Search for freelancers' : 'Search for jobs'}
              />
              {railSearchQuery.length > 0 && (
                <button
                  type="button"
                  className="rf-rail-search-clear"
                  onClick={() => {
                    setRailSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </form>

            <div>
              <div className="rf-rail-search-section-label">
                <Lightbulb size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>Try searching for</span>
              </div>
              <div className="rf-rail-search-list">
                {(activeRole === 'CLIENT'
                  ? [
                      'graphic designer',
                      'virtual assistant',
                      'graphic designer in lagos',
                      'video editor',
                      'logo design'
                    ]
                  : [
                      'ui/ux designer',
                      'virtual assistant',
                      'product designer in lagos',
                      'video editor',
                      'logo design'
                    ]
                )
                  .filter(term =>
                    !railSearchQuery.trim()
                      ? true
                      : term.toLowerCase().includes(railSearchQuery.trim().toLowerCase())
                  )
                  .map(term => (
                    <button
                      key={term}
                      type="button"
                      className="rf-rail-search-item"
                      onClick={() => {
                        setRailSearchQuery(term);
                        setSearchOpen(false);
                        go(`/marketplace?q=${encodeURIComponent(term)}`);
                      }}
                    >
                      {term}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
