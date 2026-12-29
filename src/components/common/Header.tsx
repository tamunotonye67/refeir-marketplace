import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { useI18n } from '../../context/I18nContext';
import { RefeirLogo } from './RefeirLogo';
import { RefeirAiIcon } from './RefeirAiIcon';
import { AuthModal } from '../auth/AuthModal';
import {
  ChevronDown,
  ChevronRight,
  Briefcase,
  Users,
  Package,
  Code2,
  Brain,
  Palette,
  TrendingUp,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Shield,
  Lock,
  Wallet,
  Globe2,
  FileText,
  Award,
  ArrowRight,
  UserCheck,
  HelpCircle,
  X,
  LogIn,
  UserPlus,
  CheckCircle2,
  Building2,
  Sun,
  Moon,
  BookOpen,
  Star,
  Wrench,
  Handshake,
  Compass,
  LogOut,
  User,
  Settings,
  Eye,
  EyeOff,
  Bell,
  Mail,
  Zap,
  Clock,
  Trash2,
  MessageSquare,
  ArrowLeftRight,
  Headphones,
  LifeBuoy,
  Send,
  Check,
  LayoutDashboard,
  FolderKanban,
  Layers,
  Share2,
  Repeat,
  BarChart3,
  Activity,
  Search,
  Ticket,
  LineChart,
  Menu,
  Calculator
} from 'lucide-react';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isTransparent?: boolean;
}

type ActiveDropdown =
  | 'recruit'
  | 'scout'
  | 'talent'
  | 'why-refeir'
  | 'resources'
  // Talent flyouts
  | 'journey'
  | 'scale'
  | 'analytics'
  // Scout flyouts
  | 'network'
  | 'pipeline'
  | 'telemetry'
  // Client flyouts
  | 'projects'
  | 'talent-pipeline'
  | 'hiring-analytics'
  | null;

export const Header: React.FC<HeaderProps> = ({ currentPath, onNavigate, isTransparent = false }) => {
  const { theme, toggleTheme } = useTheme();
  const { currentUser, login, loginWithSocial, signup, logout, switchRole } = useAuth();
  const { language, setLanguage, languages, currentLangInfo } = useI18n();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearAllNotifications,
    addAppNotification,
    directChats,
    unreadMessagesCount,
    markChatAsRead,
    markAllChatsAsRead
  } = useNotification();

  const [activeDropdown, setActiveDropdown] = useState<ActiveDropdown>(null);
  const [, setPrevDropdown] = useState<ActiveDropdown>(null);
  const [switchDirection, setSwitchDirection] = useState<'left' | 'right' | null>(null);
  const [showMobileDrawer, setShowMobileDrawer] = useState(false);
  const [mobileExpandedSection, setMobileExpandedSection] = useState<string | null>(null);

  const toggleMobileSection = (section: string) => {
    setMobileExpandedSection(prev => prev === section ? null : section);
  };
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotificationBox, setShowNotificationBox] = useState(false);
  const [showInboxBox, setShowInboxBox] = useState(false);
  const [headerSearchOpen, setHeaderSearchOpen] = useState(false);
  const [headerSearchQuery, setHeaderSearchQuery] = useState('');
  const [showHelpMenu, setShowHelpMenu] = useState(false);
  const [showSwitchProfile, setShowSwitchProfile] = useState(true);
  const [notificationFilter, setNotificationFilter] = useState<'ALL' | 'ADMIN' | 'VERIFICATION' | 'ESCROW' | 'JOBS' | 'REFERRALS' | 'SYSTEM'>('ALL');

  // Help Center Specific Header States
  const [showHelpLangDropdown, setShowHelpLangDropdown] = useState(false);
  const [showHelpUserMenu, setShowHelpUserMenu] = useState(false);
  const [showSupportRequestsModal, setShowSupportRequestsModal] = useState(false);

  const headerRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const inboxRef = useRef<HTMLDivElement>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const helpLangRef = useRef<HTMLDivElement>(null);
  const helpUserMenuRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const getRoleDashboardPath = (role?: string) => {
    const r = role || currentUser?.active_role;
    if (r === 'TALENT') return '/dashboard/talent';
    if (r === 'CLIENT') return '/dashboards';
    if (r === 'ADMIN') return '/admin';
    return '/dashboard/scout';
  };

  // Lock body scroll when mobile drawer is open to prevent background viewport movement
  useEffect(() => {
    if (showMobileDrawer) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [showMobileDrawer]);

  // Close dropdowns and flyouts on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (headerRef.current && !headerRef.current.contains(target)) {
        setActiveDropdown(null);
      }
      if (notificationRef.current && !notificationRef.current.contains(target)) {
        setShowNotificationBox(false);
      }
      if (inboxRef.current && !inboxRef.current.contains(target)) {
        setShowInboxBox(false);
      }
      if (helpRef.current && !helpRef.current.contains(target)) {
        setShowHelpMenu(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setShowUserMenu(false);
      }
      if (helpLangRef.current && !helpLangRef.current.contains(target)) {
        setShowHelpLangDropdown(false);
      }
      if (helpUserMenuRef.current && !helpUserMenuRef.current.contains(target)) {
        setShowHelpUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMouseEnter = (dropdown: ActiveDropdown) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    if (activeDropdown && dropdown && activeDropdown !== dropdown) {
      const allGroups: string[][] = [
        ['recruit', 'scout', 'talent', 'resources'],
        ['journey', 'scale', 'analytics'],
        ['projects', 'talent-pipeline', 'hiring-analytics'],
        ['network', 'pipeline', 'telemetry']
      ];
      let prevIdx = -1;
      let newIdx = -1;
      for (const group of allGroups) {
        const p = group.indexOf(activeDropdown);
        const n = group.indexOf(dropdown);
        if (p !== -1 && n !== -1) {
          prevIdx = p;
          newIdx = n;
          break;
        }
      }
      if (prevIdx !== -1 && newIdx !== -1) {
        setSwitchDirection(newIdx > prevIdx ? 'right' : 'left');
      } else {
        setSwitchDirection('right');
      }
      setPrevDropdown(activeDropdown);
    } else if (!activeDropdown) {
      setSwitchDirection(null);
      setPrevDropdown(null);
    }
    setActiveDropdown(dropdown);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
      setPrevDropdown(null);
      setSwitchDirection(null);
    }, 180);
  };

  const handleDropdownClick = (dropdown: ActiveDropdown) => {
    setActiveDropdown(prev => (prev === dropdown ? null : dropdown));
  };

  const handleLinkClick = (path: string) => {
    setActiveDropdown(null);
    onNavigate(path);
  };

  const handleExploreCategoryClick = (categoryName: string) => {
    setActiveDropdown(null);
    setShowMobileDrawer(false);
    const targetUrl = `/?exploreCategory=${encodeURIComponent(categoryName)}`;
    if (window.location.pathname === '/') {
      window.history.pushState({}, '', targetUrl);
      window.dispatchEvent(new CustomEvent('rf-select-talent-category', { detail: categoryName }));
    } else {
      onNavigate(targetUrl);
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('rf-select-talent-category', { detail: categoryName }));
      }, 150);
    }
  };

  const isDarkTheme = theme === 'dark';
  const navPopoverBg = isDarkTheme ? '#07160D' : '#FFFFFF';
  const navPopoverBorder = isDarkTheme ? '1px solid rgba(102, 187, 42, 0.28)' : '1px solid rgba(18, 43, 26, 0.12)';
  const navPopoverShadow = isDarkTheme ? '0 24px 60px rgba(0, 0, 0, 0.75), 0 0 30px rgba(102, 187, 42, 0.12)' : '0 20px 50px rgba(0, 0, 0, 0.12), 0 0 20px rgba(102, 187, 42, 0.05)';
  const isDark = isDarkTheme;
  const borderDivider = isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';
  const navBorderDivider = borderDivider;
  const navTextCream = isDarkTheme ? 'var(--rf-cream)' : '#0F2E1B';
  const navTextMuted = isDarkTheme ? 'var(--rf-slate-400)' : '#527560';
  const userDisplayName = currentUser ? `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim() || currentUser.email : '';
  const userFirstName = currentUser?.first_name || currentUser?.email?.split('@')[0] || 'User';
  const userInitial = currentUser?.first_name?.charAt(0) || currentUser?.email?.charAt(0) || 'U';

  const renderNavFlyoutItem = (
    icon: React.ReactNode,
    title: string,
    desc: string,
    onClick: () => void,
    badge?: string,
    isGoldBadge?: boolean
  ) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.65rem',
        padding: '0.55rem 0.65rem',
        borderRadius: 'var(--rf-radius-md)',
        background: 'transparent',
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        textAlign: 'left',
        width: '100%'
      }}
      onClick={onClick}
      onMouseEnter={e => {
        e.currentTarget.style.background = isDarkTheme ? 'rgba(102, 187, 42, 0.08)' : 'rgba(102, 187, 42, 0.12)';
        const titleEl = e.currentTarget.querySelector('.rf-flyout-item-title') as HTMLElement;
        if (titleEl) titleEl.style.color = 'var(--rf-leaf-green)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'transparent';
        const titleEl = e.currentTarget.querySelector('.rf-flyout-item-title') as HTMLElement;
        if (titleEl) titleEl.style.color = navTextCream;
      }}
    >
      <div
        style={{
          width: '28px',
          height: '28px',
          borderRadius: '6px',
          background: isDarkTheme ? 'rgba(102, 187, 42, 0.12)' : 'rgba(102, 187, 42, 0.15)',
          color: 'var(--rf-leaf-green)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginTop: '1px'
        }}
      >
        {icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <span
            className="rf-flyout-item-title"
            style={{ fontSize: '0.8125rem', fontWeight: 700, color: navTextCream, transition: 'color 0.15s ease' }}
          >
            {title}
          </span>
          {badge && (
            <span
              style={{
                fontSize: '0.625rem',
                fontWeight: 800,
                padding: '0.1rem 0.4rem',
                borderRadius: '100px',
                background: isGoldBadge ? 'rgba(244, 185, 66, 0.2)' : 'rgba(102, 187, 42, 0.2)',
                color: isGoldBadge ? '#F4B942' : 'var(--rf-leaf-green)',
                border: isGoldBadge ? '1px solid rgba(244, 185, 66, 0.4)' : '1px solid rgba(102, 187, 42, 0.35)'
              }}
            >
              {badge}
            </span>
          )}
        </div>
        <div style={{ fontSize: '0.6875rem', color: navTextMuted, marginTop: '1px', lineHeight: 1.3 }}>
          {desc}
        </div>
      </div>
    </div>
  );

  const renderNavFlyoutHeading = (title: string, isGold?: boolean) => (
    <div
      style={{
        padding: '0.5rem 0.65rem 0.25rem',
        marginTop: '0.35rem',
        borderTop: `1px solid ${navBorderDivider}`,
        display: 'flex',
        alignItems: 'center',
        gap: '0.35rem'
      }}
    >
      <span
        style={{
          fontSize: '0.6875rem',
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          color: isGold ? '#F4B942' : 'var(--rf-leaf-green)'
        }}
      >
        {title}
      </span>
    </div>
  );

  const showTransparentNav = isTransparent && !isScrolled;

  let headerDynamicStyle: React.CSSProperties = {
    transition: 'background 0.35s ease, backdrop-filter 0.35s ease, -webkit-backdrop-filter 0.35s ease, border-color 0.35s ease'
  };

  if (showTransparentNav) {
    headerDynamicStyle = {
      ...headerDynamicStyle,
      background: 'transparent',
      backdropFilter: 'none',
      WebkitBackdropFilter: 'none',
      borderBottom: 'none',
      boxShadow: 'none'
    };
  } else if (isTransparent && isScrolled) {
    headerDynamicStyle = {
      ...headerDynamicStyle,
      background: isDark ? 'rgba(10, 23, 15, 0.78)' : 'rgba(255, 255, 255, 0.85)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid rgba(0, 0, 0, 0.06)',
      boxShadow: 'none'
    };
  } else {
    headerDynamicStyle = {
      ...headerDynamicStyle,
      borderBottom: 'none',
      boxShadow: 'none'
    };
  }

  return (
    <>
      <header
        className={`rf-header ${isTransparent ? (isScrolled ? 'rf-header--scrolled' : 'rf-header--transparent') : ''}`}
        ref={headerRef}
        style={headerDynamicStyle}
      >
        {currentPath === '/help' || currentPath.startsWith('/help') ? (
          /* =========================================================================
             DEDICATED HELP & SUPPORT NAVBAR
             ========================================================================= */
          <div className="rf-container-wide rf-header-inner" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            {/* LEFT: Logo */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <button
                onClick={() => handleLinkClick('/')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  textAlign: 'left',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  flexShrink: 0
                }}
                aria-label="Refeir Home"
              >
                <RefeirLogo size="md" isLight={theme === 'dark'} showTagline={false} />
              </button>
            </div>

            {/* RIGHT: Items aligned starting from 1 to 5 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              {/* 1. Go to Refeir */}
              <button
                onClick={() => handleLinkClick('/')}
                className="rf-btn rf-btn-ghost rf-btn-sm"
                style={{
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  color: isDark ? 'var(--rf-cream)' : '#0F2E1B',
                  padding: '0.4rem 0.75rem',
                  borderRadius: 'var(--rf-radius-md)'
                }}
              >
                <span>Go to Refeir</span>
              </button>

              {/* 2. Go to Refeir Pro */}
              <button
                onClick={() => handleLinkClick('/business')}
                className="rf-btn rf-btn-ghost rf-btn-sm"
                style={{
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  color: isDark ? 'var(--rf-cream)' : '#0F2E1B',
                  padding: '0.4rem 0.75rem',
                  borderRadius: 'var(--rf-radius-md)'
                }}
              >
                <span>Go to Refeir Pro</span>
              </button>

              {/* 3. My support requests */}
              <button
                onClick={() => setShowSupportRequestsModal(true)}
                className="rf-btn rf-btn-ghost rf-btn-sm"
                style={{
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  color: isDark ? 'var(--rf-cream)' : '#0F2E1B',
                  padding: '0.4rem 0.75rem',
                  borderRadius: 'var(--rf-radius-md)'
                }}
              >
                <span>My support requests</span>
              </button>

              {/* 4. Language selector dropdown (Default: English (United States)) */}
              <div style={{ position: 'relative' }} ref={helpLangRef}>
                <button
                  onClick={() => setShowHelpLangDropdown(!showHelpLangDropdown)}
                  className="rf-btn rf-btn-ghost rf-btn-sm"
                  style={{
                    fontWeight: 700,
                    fontSize: '0.82rem',
                    color: isDark ? 'var(--rf-cream)' : '#0F2E1B',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    background: isDark ? 'rgba(255, 255, 255, 0.05)' : '#F0F7F2',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(0, 0, 0, 0.08)',
                    borderRadius: 'var(--rf-radius-full)',
                    padding: '0.4rem 0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  <span>{currentLangInfo.name}</span>
                  <ChevronDown size={13} style={{ transform: showHelpLangDropdown ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }} />
                </button>

                {showHelpLangDropdown && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      right: 0,
                      minWidth: '230px',
                      background: navPopoverBg,
                      border: `1px solid ${borderDivider}`,
                      borderRadius: 'var(--rf-radius-lg)',
                      boxShadow: '0 12px 35px rgba(0, 0, 0, 0.25)',
                      padding: '0.5rem',
                      zIndex: 1000,
                      backdropFilter: 'blur(12px)'
                    }}
                  >
                    <div style={{ fontSize: '0.6875rem', fontWeight: 800, color: 'var(--rf-leaf-green)', textTransform: 'uppercase', padding: '0.4rem 0.6rem 0.2rem', letterSpacing: '0.04em' }}>
                      Select Language
                    </div>
                    {languages.map(lang => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang.code);
                          setShowHelpLangDropdown(false);
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.55rem 0.75rem',
                          borderRadius: 'var(--rf-radius-md)',
                          background: language === lang.code ? (isDark ? 'rgba(102, 187, 42, 0.15)' : 'rgba(102, 187, 42, 0.12)') : 'none',
                          border: 'none',
                          color: language === lang.code ? 'var(--rf-leaf-green)' : (isDark ? 'var(--rf-cream)' : '#0F2E1B'),
                          fontWeight: language === lang.code ? 800 : 500,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'background 0.15s ease'
                        }}
                      >
                        <span>{lang.name}</span>
                        <span style={{ fontSize: '0.72rem', color: isDark ? 'var(--rf-slate-400)' : '#527560' }}>{lang.native_name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 5. User Login / Profile Area */}
              {currentUser ? (
                <div style={{ position: 'relative' }} ref={helpUserMenuRef}>
                  <button
                    onClick={() => setShowHelpUserMenu(!showHelpUserMenu)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      background: isDark ? 'rgba(255, 255, 255, 0.05)' : '#FFFFFF',
                      border: '1.5px solid rgba(102, 187, 42, 0.35)',
                      borderRadius: 'var(--rf-radius-full)',
                      padding: '0.35rem 0.75rem 0.35rem 0.75rem',
                      cursor: 'pointer'
                    }}
                  >
                    <span style={{ fontWeight: 800, fontSize: '0.84rem', color: isDark ? 'var(--rf-cream)' : '#0F2E1B' }}>
                      {userFirstName}
                    </span>
                    <ChevronDown size={13} style={{ transform: showHelpUserMenu ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s', color: 'var(--rf-slate-400)' }} />
                  </button>

                  {showHelpUserMenu && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 8px)',
                        right: 0,
                        minWidth: '220px',
                        background: navPopoverBg,
                        border: `1px solid ${borderDivider}`,
                        borderRadius: 'var(--rf-radius-lg)',
                        boxShadow: '0 12px 35px rgba(0, 0, 0, 0.25)',
                        padding: '0.5rem',
                        zIndex: 1000,
                        backdropFilter: 'blur(12px)'
                      }}
                    >
                      {/* Profile info header */}
                      <div style={{ padding: '0.5rem 0.75rem 0.45rem', borderBottom: `1px solid ${borderDivider}`, marginBottom: '0.35rem' }}>
                        <div style={{ fontWeight: 800, color: isDark ? 'var(--rf-cream)' : '#0F2E1B', fontSize: '0.875rem' }}>{userDisplayName}</div>
                        <div style={{ fontSize: '0.72rem', color: isDark ? 'var(--rf-slate-400)' : '#527560' }}>{currentUser.email}</div>
                      </div>

                      {/* a. Profile */}
                      <button
                        onClick={() => {
                          setShowHelpUserMenu(false);
                          handleLinkClick('/account/profile');
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          padding: '0.55rem 0.75rem',
                          borderRadius: 'var(--rf-radius-md)',
                          background: 'none',
                          border: 'none',
                          color: isDark ? 'var(--rf-cream)' : '#0F2E1B',
                          fontWeight: 600,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          textAlign: 'left'
                        }}
                      >
                        <span>Profile</span>
                      </button>

                      {/* b. Contact details */}
                      <button
                        onClick={() => {
                          setShowHelpUserMenu(false);
                          handleLinkClick('/settings');
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          padding: '0.55rem 0.75rem',
                          borderRadius: 'var(--rf-radius-md)',
                          background: 'none',
                          border: 'none',
                          color: isDark ? 'var(--rf-cream)' : '#0F2E1B',
                          fontWeight: 600,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          textAlign: 'left'
                        }}
                      >
                        <span>Contact details</span>
                      </button>

                      {/* c. Sign Out */}
                      <div style={{ borderTop: `1px solid ${borderDivider}`, marginTop: '0.35rem', paddingTop: '0.35rem' }}>
                        <button
                          onClick={() => {
                            logout();
                            setShowHelpUserMenu(false);
                            handleLinkClick('/');
                          }}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '0.55rem 0.75rem',
                            borderRadius: 'var(--rf-radius-md)',
                            background: 'none',
                            border: 'none',
                            color: '#EF4444',
                            fontWeight: 700,
                            fontSize: '0.84rem',
                            cursor: 'pointer',
                            textAlign: 'left'
                          }}
                        >
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => onNavigate('/login')}
                  className="rf-btn rf-btn-primary rf-btn-sm rf-header-login-btn"
                  style={{
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    padding: '0.5rem 1.3rem',
                    borderRadius: '999px',
                    boxShadow: '0 4px 12px rgba(102, 187, 42, 0.28)'
                  }}
                >
                  <span>Login</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          /* =========================================================================
             STANDARD MARKETPLACE & APP NAVBAR
             ========================================================================= */
          <div className="rf-container-wide rf-header-inner">
            
            {/* LEFT SIDE: Mobile Hamburger Toggle + Brand Logo + Navigation Menus */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {/* Mobile Hamburger Menu Toggle Button (Left of logo on mobile) */}
              <button
                onClick={() => setShowMobileDrawer(!showMobileDrawer)}
                className="rf-mobile-menu-btn"
                aria-label={showMobileDrawer ? 'Close navigation menu' : 'Open navigation menu'}
                title="Navigation Menu"
                style={{ flexShrink: 0 }}
              >
                {showMobileDrawer ? <X size={20} /> : <Menu size={20} />}
              </button>

              {/* Logo */}
              <button
                onClick={() => handleLinkClick(currentUser ? getRoleDashboardPath(currentUser.active_role) : '/')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  textAlign: 'left',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  flexShrink: 0
                }}
                aria-label="Refeir Home"
              >
                <RefeirLogo size="md" isLight={theme === 'dark'} showTagline={false} />
              </button>

            {/* Navigation Menus */}
            <nav className="rf-nav-links" style={{ display: 'flex', alignItems: 'center', gap: '0.95rem' }}>
              {currentUser ? (
                /* =========================================================================
                   LOGGED-IN ROLE-SPECIFIC NAVIGATION
                   ========================================================================= */
                currentUser.active_role === 'TALENT' ? (
                  /* --- 1. TALENT NAVIGATION --- */
                  <>
                    {/* Direct Dashboard */}
                    <button
                      className={`rf-nav-dropdown-trigger ${currentPath === '/dashboard/talent' ? 'active' : ''}`}
                      onClick={() => handleLinkClick('/dashboard/talent')}
                      style={{ fontWeight: 700 }}
                    >
                      <LayoutDashboard size={14} style={{ marginRight: '0.2rem' }} />
                      <span>Dashboard</span>
                    </button>

                    {/* My Journey (Flyout) */}
                    <div
                      className="rf-nav-dropdown-wrapper"
                      onMouseEnter={() => handleMouseEnter('journey')}
                      onMouseLeave={handleMouseLeave}
                    >
                      <button
                        className={`rf-nav-dropdown-trigger ${activeDropdown === 'journey' ? 'active' : ''}`}
                        onClick={() => handleDropdownClick('journey')}
                        aria-expanded={activeDropdown === 'journey'}
                      >
                        <span>My Journey</span>
                        <ChevronDown size={13} className="chevron" />
                      </button>

                      {activeDropdown === 'journey' && (
                        <div
                          className={`rf-nav-flyout-panel ${switchDirection === 'right' ? 'is-switch-right' : switchDirection === 'left' ? 'is-switch-left' : ''}`}
                          style={{ minWidth: '270px' }}
                          onMouseEnter={() => handleMouseEnter('journey')}
                          onMouseLeave={handleMouseLeave}
                        >
                          {renderNavFlyoutItem(<Compass size={15} />, 'Connect', 'Talent Connect home workspace', () => handleLinkClick('/connect'))}
                          {renderNavFlyoutItem(<Briefcase size={15} />, 'Job Feeds', 'Browse live client job feeds', () => handleLinkClick('/jobs'))}
                          {renderNavFlyoutItem(<FolderKanban size={15} />, 'Orders', 'Active milestones & deliverables', () => handleLinkClick('/orders'))}
                          {renderNavFlyoutItem(<Layers size={15} />, 'Gigs', 'Manage published service packages', () => handleLinkClick('/my-services'))}
                          {renderNavFlyoutItem(<User size={15} />, 'Profile', 'Public portfolio & skills bio', () => handleLinkClick('/profile'))}
                          {renderNavFlyoutItem(<Wallet size={15} />, 'Earnings', 'Escrow payouts & multi-currency wallet', () => handleLinkClick('/wallet'))}
                        </div>
                      )}
                    </div>

                    {/* Scale Metrics (Flyout) */}
                    <div
                      className="rf-nav-dropdown-wrapper"
                      onMouseEnter={() => handleMouseEnter('scale')}
                      onMouseLeave={handleMouseLeave}
                    >
                      <button
                        className={`rf-nav-dropdown-trigger ${activeDropdown === 'scale' ? 'active' : ''}`}
                        onClick={() => handleDropdownClick('scale')}
                        aria-expanded={activeDropdown === 'scale'}
                      >
                        <span>Scale Metrics</span>
                        <ChevronDown size={13} className="chevron" />
                      </button>

                      {activeDropdown === 'scale' && (
                        <div
                          className={`rf-nav-flyout-panel ${switchDirection === 'right' ? 'is-switch-right' : switchDirection === 'left' ? 'is-switch-left' : ''}`}
                          style={{ minWidth: '285px' }}
                          onMouseEnter={() => handleMouseEnter('scale')}
                          onMouseLeave={handleMouseLeave}
                        >
                          {renderNavFlyoutItem(<Award size={15} />, 'Level Overview', 'KYC status & verified badge tier', () => handleLinkClick('/verification'))}
                          {renderNavFlyoutItem(<CheckCircle2 size={15} />, 'Endorsements', 'Reputation & verified reviews', () => handleLinkClick('/dashboard/talent'))}
                          {renderNavFlyoutItem(<MessageSquare size={15} />, 'Contacts', 'Client & scout messaging threads', () => handleLinkClick('/messages'))}
                          {renderNavFlyoutHeading('Talent Pro', true)}
                          {renderNavFlyoutItem(<Award size={15} color="#F4B942" />, 'Program Benefits', 'Featured carousel boost & 0% fee rate', () => handleLinkClick('/pricing'), 'Pro', true)}
                        </div>
                      )}
                    </div>

                    {/* Analytics (Flyout) */}
                    <div
                      className="rf-nav-dropdown-wrapper"
                      onMouseEnter={() => handleMouseEnter('analytics')}
                      onMouseLeave={handleMouseLeave}
                    >
                      <button
                        className={`rf-nav-dropdown-trigger ${activeDropdown === 'analytics' ? 'active' : ''}`}
                        onClick={() => handleDropdownClick('analytics')}
                        aria-expanded={activeDropdown === 'analytics'}
                      >
                        <span>Analytics</span>
                        <ChevronDown size={13} className="chevron" />
                      </button>

                      {activeDropdown === 'analytics' && (
                        <div
                          className={`rf-nav-flyout-panel ${switchDirection === 'right' ? 'is-switch-right' : switchDirection === 'left' ? 'is-switch-left' : ''}`}
                          style={{ minWidth: '280px' }}
                          onMouseEnter={() => handleMouseEnter('analytics')}
                          onMouseLeave={handleMouseLeave}
                        >
                          {renderNavFlyoutItem(<BarChart3 size={15} />, 'Overview', 'Profile views, impressions & conversion', () => handleLinkClick('/dashboard/talent'))}
                          {renderNavFlyoutItem(<Repeat size={15} />, 'Repeat Service', 'Returning client retention & loyalty', () => handleLinkClick('/dashboard/talent'))}
                          {renderNavFlyoutHeading('Keyword Research')}
                          {renderNavFlyoutItem(<Search size={15} />, 'Keyword Research', 'High-demand pan-African skills index', () => handleLinkClick('/marketplace'))}
                        </div>
                      )}
                    </div>
                  </>
                ) : currentUser.active_role === 'SCOUT' ? (
                  /* --- 2. SCOUT NAVIGATION --- */
                  <>
                    {/* Direct Dashboard */}
                    <button
                      className={`rf-nav-dropdown-trigger ${currentPath === '/dashboard/scout' ? 'active' : ''}`}
                      onClick={() => handleLinkClick('/dashboard/scout')}
                      style={{ fontWeight: 700 }}
                    >
                      <LayoutDashboard size={14} style={{ marginRight: '0.2rem' }} />
                      <span>Dashboard</span>
                    </button>

                    {/* My Network (Flyout) */}
                    <div
                      className="rf-nav-dropdown-wrapper"
                      onMouseEnter={() => handleMouseEnter('network')}
                      onMouseLeave={handleMouseLeave}
                    >
                      <button
                        className={`rf-nav-dropdown-trigger ${activeDropdown === 'network' ? 'active' : ''}`}
                        onClick={() => handleDropdownClick('network')}
                        aria-expanded={activeDropdown === 'network'}
                      >
                        <span>My Network</span>
                        <ChevronDown size={13} className="chevron" />
                      </button>

                      {activeDropdown === 'network' && (
                        <div
                          className={`rf-nav-flyout-panel ${switchDirection === 'right' ? 'is-switch-right' : switchDirection === 'left' ? 'is-switch-left' : ''}`}
                          style={{ minWidth: '270px' }}
                          onMouseEnter={() => handleMouseEnter('network')}
                          onMouseLeave={handleMouseLeave}
                        >
                          {renderNavFlyoutItem(<Users size={15} />, 'Active Introductions', 'Live client-talent connections', () => handleLinkClick('/introductions'))}
                          {renderNavFlyoutItem(<Share2 size={15} />, 'Scout Links & QR', 'Encrypted referral tracking links', () => handleLinkClick('/scout-links'))}
                          {renderNavFlyoutItem(<User size={15} />, 'Profile', 'Scout credentials & reputation status', () => handleLinkClick('/profile'))}
                          {renderNavFlyoutItem(<Wallet size={15} />, 'Earnings', '10% automatic escrow splits ledger', () => handleLinkClick('/wallet'))}
                        </div>
                      )}
                    </div>

                    {/* Pipeline Metrics (Flyout) */}
                    <div
                      className="rf-nav-dropdown-wrapper"
                      onMouseEnter={() => handleMouseEnter('pipeline')}
                      onMouseLeave={handleMouseLeave}
                    >
                      <button
                        className={`rf-nav-dropdown-trigger ${activeDropdown === 'pipeline' ? 'active' : ''}`}
                        onClick={() => handleDropdownClick('pipeline')}
                        aria-expanded={activeDropdown === 'pipeline'}
                      >
                        <span>Pipeline Metrics</span>
                        <ChevronDown size={13} className="chevron" />
                      </button>

                      {activeDropdown === 'pipeline' && (
                        <div
                          className={`rf-nav-flyout-panel ${switchDirection === 'right' ? 'is-switch-right' : switchDirection === 'left' ? 'is-switch-left' : ''}`}
                          style={{ minWidth: '285px' }}
                          onMouseEnter={() => handleMouseEnter('pipeline')}
                          onMouseLeave={handleMouseLeave}
                        >
                          {renderNavFlyoutItem(<Award size={15} />, 'Scout Tier & Levels', 'Elite Scout ranking & badges', () => handleLinkClick('/verification'))}
                          {renderNavFlyoutItem(<Compass size={15} />, 'Talent Roster', 'Browse & endorse African talent', () => handleLinkClick('/marketplace'))}
                          {renderNavFlyoutItem(<MessageSquare size={15} />, 'Contacts', 'Client negotiations & introductions', () => handleLinkClick('/messages'))}
                          {renderNavFlyoutHeading('Scout Pro', true)}
                          {renderNavFlyoutItem(<Ticket size={15} color="#F4B942" />, 'Airfee & Token Yields', 'Monthly token grants & 0% fee rate', () => handleLinkClick('/pricing'), 'Pro', true)}
                        </div>
                      )}
                    </div>

                    {/* Telemetry (Flyout) */}
                    <div
                      className="rf-nav-dropdown-wrapper"
                      onMouseEnter={() => handleMouseEnter('telemetry')}
                      onMouseLeave={handleMouseLeave}
                    >
                      <button
                        className={`rf-nav-dropdown-trigger ${activeDropdown === 'telemetry' ? 'active' : ''}`}
                        onClick={() => handleDropdownClick('telemetry')}
                        aria-expanded={activeDropdown === 'telemetry'}
                      >
                        <span>Telemetry</span>
                        <ChevronDown size={13} className="chevron" />
                      </button>

                      {activeDropdown === 'telemetry' && (
                        <div
                          className={`rf-nav-flyout-panel ${switchDirection === 'right' ? 'is-switch-right' : switchDirection === 'left' ? 'is-switch-left' : ''}`}
                          style={{ minWidth: '280px' }}
                          onMouseEnter={() => handleMouseEnter('telemetry')}
                          onMouseLeave={handleMouseLeave}
                        >
                          {renderNavFlyoutItem(<Activity size={15} />, 'Link Telemetry', 'Live referral clicks & audit logs', () => handleLinkClick('/telemetry'))}
                          {renderNavFlyoutItem(<TrendingUp size={15} />, 'Conversion Rates', 'Milestone settlement conversion rate', () => handleLinkClick('/conversions'))}
                          {renderNavFlyoutHeading('Opportunity Sourcing')}
                          {renderNavFlyoutItem(<Briefcase size={15} />, 'Hot Market Niches', 'High-budget client hiring briefs', () => handleLinkClick('/jobs'))}
                        </div>
                      )}
                    </div>
                  </>
                ) : currentUser.active_role === 'CLIENT' ? (
                  /* --- 3. CLIENT NAVIGATION (matches New main menu) --- */
                  <>
                    {/* Jobs (Flyout) */}
                    <div
                      className="rf-nav-dropdown-wrapper"
                      onMouseEnter={() => handleMouseEnter('projects')}
                      onMouseLeave={handleMouseLeave}
                    >
                      <button
                        className={`rf-nav-dropdown-trigger ${activeDropdown === 'projects' || currentPath.startsWith('/post-job') || currentPath.startsWith('/hiring') || currentPath.startsWith('/timesheets') || currentPath.startsWith('/work-diaries') ? 'active' : ''}`}
                        onClick={() => handleDropdownClick('projects')}
                        aria-expanded={activeDropdown === 'projects'}
                      >
                        <span>Jobs</span>
                        <ChevronDown size={13} className="chevron" />
                      </button>

                      {activeDropdown === 'projects' && (
                        <div
                          className={`rf-nav-flyout-panel ${switchDirection === 'right' ? 'is-switch-right' : switchDirection === 'left' ? 'is-switch-left' : ''}`}
                          style={{ minWidth: '270px' }}
                          onMouseEnter={() => handleMouseEnter('projects')}
                          onMouseLeave={handleMouseLeave}
                        >
                          {renderNavFlyoutItem(<FileText size={15} />, 'Post a job', 'Launch 6-step job brief', () => handleLinkClick('/post-job'))}
                          {renderNavFlyoutItem(<Briefcase size={15} />, 'Hiring', 'Manage active posts, proposals & hires', () => handleLinkClick('/hiring'))}
                          {renderNavFlyoutItem(<FolderKanban size={15} />, 'Contracts', 'Live milestone protected contracts', () => handleLinkClick('/hiring?tab=contracts'))}
                          {renderNavFlyoutItem(<Clock size={15} />, 'Timesheets', 'Review hourly logs and approvals', () => handleLinkClick('/timesheets'))}
                          {renderNavFlyoutItem(<FileText size={15} />, 'Work diaries', 'Inspect verified work diary snapshots', () => handleLinkClick('/work-diaries'))}
                        </div>
                      )}
                    </div>

                    {/* Talents (Flyout) */}
                    <div
                      className="rf-nav-dropdown-wrapper"
                      onMouseEnter={() => handleMouseEnter('talent-pipeline')}
                      onMouseLeave={handleMouseLeave}
                    >
                      <button
                        className={`rf-nav-dropdown-trigger ${activeDropdown === 'talent-pipeline' || currentPath.startsWith('/talents') || currentPath.startsWith('/marketplace') ? 'active' : ''}`}
                        onClick={() => handleDropdownClick('talent-pipeline')}
                        aria-expanded={activeDropdown === 'talent-pipeline'}
                      >
                        <span>Talents</span>
                        <ChevronDown size={13} className="chevron" />
                      </button>

                      {activeDropdown === 'talent-pipeline' && (
                        <div
                          className={`rf-nav-flyout-panel ${switchDirection === 'right' ? 'is-switch-right' : switchDirection === 'left' ? 'is-switch-left' : ''}`}
                          style={{ minWidth: '275px' }}
                          onMouseEnter={() => handleMouseEnter('talent-pipeline')}
                          onMouseLeave={handleMouseLeave}
                        >
                          {renderNavFlyoutItem(<UserCheck size={15} />, 'Hired talents', 'Active & past hires across teams', () => handleLinkClick('/talents?tab=hired'))}
                          {renderNavFlyoutItem(<Star size={15} />, 'Saved talents', 'Your saved talent shortlists', () => handleLinkClick('/talents'))}
                          {renderNavFlyoutItem(<Search size={15} />, 'Search for talents', 'Discover vetted talent across 54 nations', () => handleLinkClick('/marketplace'))}
                          {renderNavFlyoutItem(<Briefcase size={15} />, 'Direct contracts', 'Invite and contract talent directly', () => handleLinkClick('/talents?tab=direct'))}
                        </div>
                      )}
                    </div>

                    {/* Payments (Flyout) */}
                    <div
                      className="rf-nav-dropdown-wrapper"
                      onMouseEnter={() => handleMouseEnter('hiring-analytics')}
                      onMouseLeave={handleMouseLeave}
                    >
                      <button
                        className={`rf-nav-dropdown-trigger ${activeDropdown === 'hiring-analytics' || currentPath.startsWith('/wallet') ? 'active' : ''}`}
                        onClick={() => handleDropdownClick('hiring-analytics')}
                        aria-expanded={activeDropdown === 'hiring-analytics'}
                      >
                        <span>Payments</span>
                        <ChevronDown size={13} className="chevron" />
                      </button>

                      {activeDropdown === 'hiring-analytics' && (
                        <div
                          className={`rf-nav-flyout-panel ${switchDirection === 'right' ? 'is-switch-right' : switchDirection === 'left' ? 'is-switch-left' : ''}`}
                          style={{ minWidth: '275px' }}
                          onMouseEnter={() => handleMouseEnter('hiring-analytics')}
                          onMouseLeave={handleMouseLeave}
                        >
                          {renderNavFlyoutItem(<BarChart3 size={15} />, 'Weekly summary', 'Hourly & fixed-price weekly breakdown', () => handleLinkClick('/wallet?tab=weekly-summary'))}
                          {renderNavFlyoutItem(<Wallet size={15} />, 'Transactions', 'Payments & charges history', () => handleLinkClick('/wallet?tab=transactions'))}
                          {renderNavFlyoutItem(<TrendingUp size={15} />, 'Budgets', 'Budgets & activity codes', () => handleLinkClick('/wallet?tab=budgets'))}
                          {renderNavFlyoutItem(<FileText size={15} />, 'Custom export', 'Generate CSV & PDF spend exports', () => handleLinkClick('/wallet?tab=custom-export'))}
                        </div>
                      )}
                    </div>

                    {/* Direct Chats */}
                    <button
                      className={`rf-nav-dropdown-trigger ${currentPath.startsWith('/messages') ? 'active' : ''}`}
                      onClick={() => handleLinkClick('/messages')}
                      style={{ fontWeight: 700 }}
                    >
                      <MessageSquare size={14} style={{ marginRight: '0.2rem' }} />
                      <span>Chats</span>
                    </button>
                  </>
                ) : (
                  /* --- 4. ADMIN NAVIGATION --- */
                  <>
                    <button
                      className={`rf-nav-dropdown-trigger ${currentPath === '/admin' ? 'active' : ''}`}
                      onClick={() => handleLinkClick('/admin')}
                      style={{ fontWeight: 700 }}
                    >
                      <span>Admin Portal</span>
                    </button>
                    <button
                      className={`rf-nav-dropdown-trigger ${currentPath === '/disputes' ? 'active' : ''}`}
                      onClick={() => handleLinkClick('/disputes')}
                      style={{ fontWeight: 700 }}
                    >
                      <span>Arbitration</span>
                    </button>
                    <button
                      className={`rf-nav-dropdown-trigger ${currentPath === '/marketplace' ? 'active' : ''}`}
                      onClick={() => handleLinkClick('/marketplace')}
                      style={{ fontWeight: 700 }}
                    >
                      <span>Talent Pool</span>
                    </button>
                    <button
                      className={`rf-nav-dropdown-trigger ${currentPath === '/wallet' ? 'active' : ''}`}
                      onClick={() => handleLinkClick('/wallet')}
                      style={{ fontWeight: 700 }}
                    >
                      <span>Escrow Ledger</span>
                    </button>
                  </>
                )
              ) : (
                /* =========================================================================
                   PUBLIC GUEST NAVIGATION (RECRUIT, SCOUT, TALENT, PRICING, BUSINESS, RESOURCES)
                   ========================================================================= */
                <>
                  {/* 1. RECRUIT DROPDOWN */}
                  <div
                    className="rf-nav-dropdown-wrapper"
                    onMouseEnter={() => handleMouseEnter('recruit')}
                    onMouseLeave={handleMouseLeave}
                  >
                    <button
                      className={`rf-nav-dropdown-trigger ${activeDropdown === 'recruit' ? 'active' : ''}`}
                      onClick={() => handleDropdownClick('recruit')}
                      aria-expanded={activeDropdown === 'recruit'}
                    >
                      <span>Recruit</span>
                      <ChevronDown size={13} className="chevron" />
                    </button>

                {activeDropdown === 'recruit' && (
                  <div
                    className={`rf-mega-menu rf-mega-menu-right ${switchDirection === 'right' ? 'is-switch-right' : switchDirection === 'left' ? 'is-switch-left' : ''}`}
                    style={{ minWidth: '640px' }}
                    onMouseEnter={() => handleMouseEnter('recruit')}
                    onMouseLeave={handleMouseLeave}
                  >
                    <div className="rf-mega-menu-grid">
                      {/* Left: Specialties */}
                      <div>
                        <div className="rf-mega-menu-col-title">
                          <span>Hire Top African Talent</span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleExploreCategoryClick('Software & Mobile')}
                          >
                            <div className="rf-mega-menu-item-title">Software & Mobile Engineering</div>
                            <div className="rf-mega-menu-item-desc">Fullstack, Mobile, DevOps, and Backend engineers</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleExploreCategoryClick('AI & Data Science')}
                          >
                            <div className="rf-mega-menu-item-title">AI Studios & Data Science</div>
                            <div className="rf-mega-menu-item-desc">Generative Video, Autonomous Agents & LLM Engineers</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleExploreCategoryClick('Product & UI/UX Design')}
                          >
                            <div className="rf-mega-menu-item-title">Design & UI/UX</div>
                            <div className="rf-mega-menu-item-desc">Product designers, Design systems, Brand architects</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleExploreCategoryClick('Growth & Marketing')}
                          >
                            <div className="rf-mega-menu-item-title">Growth & Marketing</div>
                            <div className="rf-mega-menu-item-desc">Pan-African GTM, Performance marketers & SEO</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleExploreCategoryClick('Legal & FinTech IP')}
                          >
                            <div className="rf-mega-menu-item-title">Legal & FinTech Operations</div>
                            <div className="rf-mega-menu-item-desc">Regulatory compliance, African FinTech advisory</div>
                          </div>
                        </div>
                      </div>

                      {/* Right: Client Action Sidebar */}
                      <div className="rf-mega-menu-sidebar">
                        <div>
                          <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--rf-leaf-green)', marginBottom: '0.5rem' }}>
                            CLIENT HIRING
                          </div>
                          <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--rf-cream)', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                            Vetted Talent with Trust Vault
                          </h4>
                          <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-400)', lineHeight: 1.5, marginBottom: '1rem' }}>
                            Hire talent recommended by industry scouts. Funds stay protected in milestone Trust Vault until you approve the deliverable.
                          </p>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          <button
                            onClick={() => handleLinkClick('/jobs')}
                            className="rf-btn rf-btn-primary rf-btn-sm"
                            style={{ width: '100%', justifyContent: 'space-between' }}
                          >
                            <span>Post a Job Requirement</span>
                            <ArrowRight size={14} />
                          </button>
                          <button
                            onClick={() => handleLinkClick('/marketplace')}
                            className="rf-btn rf-btn-secondary rf-btn-sm"
                            style={{ width: '100%', justifyContent: 'space-between' }}
                          >
                            <span>Browse All 54 Nations</span>
                            <Globe2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. SCOUT DROPDOWN */}
              <div
                className="rf-nav-dropdown-wrapper"
                onMouseEnter={() => handleMouseEnter('scout')}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  className={`rf-nav-dropdown-trigger ${activeDropdown === 'scout' ? 'active' : ''}`}
                  onClick={() => handleDropdownClick('scout')}
                  aria-expanded={activeDropdown === 'scout'}
                >
                  <span>Scout</span>
                  <ChevronDown size={13} className="chevron" />
                </button>

                {activeDropdown === 'scout' && (
                  <div
                    className={`rf-mega-menu rf-mega-menu-right ${switchDirection === 'right' ? 'is-switch-right' : switchDirection === 'left' ? 'is-switch-left' : ''}`}
                    style={{ minWidth: '600px' }}
                    onMouseEnter={() => handleMouseEnter('scout')}
                    onMouseLeave={handleMouseLeave}
                  >
                    <div className="rf-mega-menu-grid">
                      {/* Left: Scouting Links */}
                      <div>
                        <div className="rf-mega-menu-col-title">
                          <span>The Referral Economy</span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/dashboard/scout')}
                          >
                            <div className="rf-mega-menu-item-title">Scout Dashboard</div>
                            <div className="rf-mega-menu-item-desc">Track active referrals, conversion rates & locked rewards</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/marketplace')}
                          >
                            <div className="rf-mega-menu-item-title">Refer a Talent to Clients</div>
                            <div className="rf-mega-menu-item-desc">Generate one-click referral links & endorse peers</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/scout-sourcing')}
                          >
                            <div className="rf-mega-menu-item-title">How Scouting Works</div>
                            <div className="rf-mega-menu-item-desc">Learn about the 10% lifetime locked referral architecture</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/wallet')}
                          >
                            <div className="rf-mega-menu-item-title">Trust Vault Payouts & Multi-Currency</div>
                            <div className="rf-mega-menu-item-desc">Withdraw in USD, NGN, KES, GHS, or Mobile Money</div>
                          </div>
                        </div>
                      </div>

                      {/* Right: Scout Commission Box */}
                      <div className="rf-mega-menu-sidebar" style={{ background: 'linear-gradient(135deg, rgba(102, 187, 42, 0.08) 0%, rgba(246, 178, 26, 0.08) 100%)' }}>
                        <div>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.25rem 0.625rem', borderRadius: '9999px', background: 'rgba(102, 187, 42, 0.18)', border: '1px solid rgba(102, 187, 42, 0.35)', marginBottom: '0.75rem' }}>
                            <Lock size={12} color="var(--rf-leaf-green)" />
                            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--rf-leaf-green)' }}>10% GUARANTEED</span>
                          </div>
                          <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--rf-cream)', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                            Earn from Who You Know
                          </h4>
                          <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-400)', lineHeight: 1.5, marginBottom: '1rem' }}>
                            Introduce a developer, designer, or specialist to a client and earn 10% on every milestone they ever complete on Refeir.
                          </p>
                        </div>

                        <button
                          onClick={() => handleLinkClick('/dashboard/scout')}
                          className="rf-btn rf-btn-primary rf-btn-sm"
                          style={{ width: '100%', justifyContent: 'space-between' }}
                        >
                          <span>Go to Scout Hub</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. TALENT DROPDOWN */}
              <div
                className="rf-nav-dropdown-wrapper"
                onMouseEnter={() => handleMouseEnter('talent')}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  className={`rf-nav-dropdown-trigger ${activeDropdown === 'talent' ? 'active' : ''}`}
                  onClick={() => handleDropdownClick('talent')}
                  aria-expanded={activeDropdown === 'talent'}
                >
                  <span>Talent</span>
                  <ChevronDown size={13} className="chevron" />
                </button>

                {activeDropdown === 'talent' && (
                  <div
                    className={`rf-mega-menu rf-mega-menu-right ${switchDirection === 'right' ? 'is-switch-right' : switchDirection === 'left' ? 'is-switch-left' : ''}`}
                    style={{ minWidth: '600px' }}
                    onMouseEnter={() => handleMouseEnter('talent')}
                    onMouseLeave={handleMouseLeave}
                  >
                    <div className="rf-mega-menu-grid">
                      {/* Left: For Talent */}
                      <div>
                        <div className="rf-mega-menu-col-title">
                          <span>For African Professionals</span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/jobs')}
                          >
                            <div className="rf-mega-menu-item-title">Browse Open Jobs</div>
                            <div className="rf-mega-menu-item-desc">Explore cross-border and remote opportunities</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/dashboard/talent')}
                          >
                            <div className="rf-mega-menu-item-title">Talent Workspace</div>
                            <div className="rf-mega-menu-item-desc">Manage ongoing contracts, deliverables & milestone releases</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/verification')}
                          >
                            <div className="rf-mega-menu-item-title">Get Verified</div>
                            <div className="rf-mega-menu-item-desc">Verify your identity and portfolio for 4x hire rate</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/disputes')}
                          >
                            <div className="rf-mega-menu-item-title">Payment & Milestone Protection</div>
                            <div className="rf-mega-menu-item-desc">Trust Vault security ensures you always get paid for approved work</div>
                          </div>
                        </div>
                      </div>

                      {/* Right: Talent CTA Box */}
                      <div className="rf-mega-menu-sidebar">
                        <div>
                          <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--rf-leaf-green)', marginBottom: '0.5rem' }}>
                            GET REFERRED
                          </div>
                          <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--rf-cream)', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                            Work Globally. Earn Fairly.
                          </h4>
                          <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-400)', lineHeight: 1.5, marginBottom: '1rem' }}>
                            Join thousands of skilled engineers, designers, and creators connecting with verified international clients.
                          </p>
                        </div>

                        <button
                          onClick={() => handleLinkClick('/dashboard/talent')}
                          className="rf-btn rf-btn-primary rf-btn-sm"
                          style={{ width: '100%', justifyContent: 'space-between' }}
                        >
                          <span>Enter Talent Portal</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 4. WHY REFEIR DROPDOWN */}
              <div
                className="rf-nav-dropdown-wrapper"
                onMouseEnter={() => handleMouseEnter('why-refeir')}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  className={`rf-nav-dropdown-trigger ${activeDropdown === 'why-refeir' || currentPath === '/why-refeir' ? 'active' : ''}`}
                  onClick={() => handleDropdownClick('why-refeir')}
                  aria-expanded={activeDropdown === 'why-refeir'}
                >
                  <span>Why Refeir</span>
                  <ChevronDown size={13} className="chevron" />
                </button>

                {activeDropdown === 'why-refeir' && (
                  <div
                    className={`rf-mega-menu rf-mega-menu-right ${switchDirection === 'right' ? 'is-switch-right' : switchDirection === 'left' ? 'is-switch-left' : ''}`}
                    style={{ minWidth: '620px' }}
                    onMouseEnter={() => handleMouseEnter('why-refeir')}
                    onMouseLeave={handleMouseLeave}
                  >
                    <div className="rf-mega-menu-grid">
                      {/* Left: Why Refeir Links (Extracted from Resources) */}
                      <div>
                        <div className="rf-mega-menu-col-title">
                          <span>The Refeir Advantage</span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/why-refeir')}
                          >
                            <div className="rf-mega-menu-item-title">Why Refeir &amp; Our Vision</div>
                            <div className="rf-mega-menu-item-desc">Pan-African escrow model &amp; 10% referral guarantee</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/success-stories')}
                          >
                            <div className="rf-mega-menu-item-title">Success Stories</div>
                            <div className="rf-mega-menu-item-desc">Real earnings &amp; case studies from verified Scouts and Talent</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/reviews')}
                          >
                            <div className="rf-mega-menu-item-title">Refeir Reviews (4.9/5.0)</div>
                            <div className="rf-mega-menu-item-desc">Over 2,400+ verified ratings across the continent</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/demo-tour')}
                          >
                            <div className="rf-mega-menu-item-title">Cross-Border Demo Tour</div>
                            <div className="rf-mega-menu-item-desc">Interactive live walkthrough of a Refeir project lifecycle</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/about')}
                          >
                            <div className="rf-mega-menu-item-title">About Refeir &amp; Leadership</div>
                            <div className="rf-mega-menu-item-desc">Meet the team building pan-African infrastructure</div>
                          </div>
                        </div>
                      </div>

                      {/* Right: Trust & Governance Sidebar */}
                      <div className="rf-mega-menu-sidebar">
                        <div>
                          <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--rf-leaf-green)', marginBottom: '0.5rem' }}>
                            TRUST &amp; GOVERNANCE
                          </div>
                          <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--rf-cream)', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                            100% Escrow Protected
                          </h4>
                          <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-400)', lineHeight: 1.5, marginBottom: '1rem' }}>
                            Every contract is safeguarded by licensed payment rails with guaranteed milestone protection.
                          </p>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          <button
                            onClick={() => handleLinkClick('/why-refeir')}
                            className="rf-btn rf-btn-primary rf-btn-sm"
                            style={{ width: '100%', justifyContent: 'space-between' }}
                          >
                            <span>Explore Why Refeir</span>
                            <ArrowRight size={14} />
                          </button>
                          <button
                            onClick={() => handleLinkClick('/protection')}
                            className="rf-btn rf-btn-secondary rf-btn-sm"
                            style={{ width: '100%', justifyContent: 'space-between' }}
                          >
                            <span>Pay Protection Notice</span>
                            <ShieldCheck size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 5. PRICING (Landing page link — hidden when logged in) */}
              {!currentUser && (
                <button
                  className={`rf-nav-dropdown-trigger ${currentPath === '/pricing' ? 'active' : ''}`}
                  onClick={() => handleLinkClick('/pricing')}
                >
                  <span>Pricing</span>
                </button>
              )}

              {/* 6. BUSINESS (Direct link) */}
              <button
                className={`rf-nav-dropdown-trigger ${currentPath === '/business' ? 'active' : ''}`}
                onClick={() => handleLinkClick('/business')}
              >
                <span>Business</span>
              </button>

              {/* 7. RESOURCES & DISCOVER DROPDOWN */}
              <div
                className="rf-nav-dropdown-wrapper"
                onMouseEnter={() => handleMouseEnter('resources')}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  className={`rf-nav-dropdown-trigger ${activeDropdown === 'resources' ? 'active' : ''}`}
                  onClick={() => handleDropdownClick('resources')}
                  aria-expanded={activeDropdown === 'resources'}
                >
                  <span>Resources</span>
                  <ChevronDown size={13} className="chevron" />
                </button>

                {activeDropdown === 'resources' && (
                  <div
                    className={`rf-mega-menu rf-mega-menu-center ${switchDirection === 'right' ? 'is-switch-right' : switchDirection === 'left' ? 'is-switch-left' : ''}`}
                    style={{ minWidth: '800px', maxWidth: 'calc(100vw - 2rem)' }}
                    onMouseEnter={() => handleMouseEnter('resources')}
                    onMouseLeave={handleMouseLeave}
                  >
                    <div className="rf-mega-menu-grid" style={{ gridTemplateColumns: '1.15fr 1.15fr 1fr', gap: '1.5rem' }}>
                      {/* Left: Ecosystem & Discovery */}
                      <div>
                        <div className="rf-mega-menu-col-title">
                          <span>Ecosystem &amp; Discovery</span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/countries')}
                          >
                            <div className="rf-mega-menu-item-title">54 African Countries Hub</div>
                            <div className="rf-mega-menu-item-desc">Browse sovereign talent pools &amp; local currencies</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/catalog')}
                          >
                            <div className="rf-mega-menu-item-title">Project Catalog</div>
                            <div className="rf-mega-menu-item-desc">Browse fixed-price service packages &amp; scopes</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/community')}
                          >
                            <div className="rf-mega-menu-item-title">Community Hub</div>
                            <div className="rf-mega-menu-item-desc">Peer discussions, events &amp; regional meetups</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/release-notes')}
                          >
                            <div className="rf-mega-menu-item-title">Platform Release Notes</div>
                            <div className="rf-mega-menu-item-desc">Latest Refeir product updates &amp; escrow features</div>
                          </div>
                        </div>
                      </div>

                      {/* Middle: Tools & Knowledge */}
                      <div>
                        <div className="rf-mega-menu-col-title">
                          <span>Tools &amp; Knowledge</span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/tools')}
                          >
                            <div className="rf-mega-menu-item-title">Free Business Tools</div>
                            <div className="rf-mega-menu-item-desc">Freelance rate calculator &amp; multi-currency converter</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/blog')}
                          >
                            <div className="rf-mega-menu-item-title">Refeir Blog &amp; Guides</div>
                            <div className="rf-mega-menu-item-desc">Scout tips, African tech trends &amp; hiring strategies</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/help')}
                          >
                            <div className="rf-mega-menu-item-title">Help &amp; Support Center</div>
                            <div className="rf-mega-menu-item-desc">Frequently asked questions &amp; 24/7 mediation assistance</div>
                          </div>

                          <div
                            className="rf-mega-menu-item"
                            onClick={() => handleLinkClick('/partnerships')}
                          >
                            <div className="rf-mega-menu-item-title">Sponsorship &amp; Partnerships</div>
                            <div className="rf-mega-menu-item-desc">Collaborate with Africa&apos;s fastest-growing talent network</div>
                          </div>
                        </div>
                      </div>

                      {/* Right: Quick Action Sidebar */}
                      <div className="rf-mega-menu-sidebar">
                        <div>
                          <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--rf-leaf-green)', marginBottom: '0.5rem' }}>
                            TOOLS &amp; SUPPORT
                          </div>
                          <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--rf-cream)', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                            24/7 Help &amp; Governance
                          </h4>
                          <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-400)', lineHeight: 1.5, marginBottom: '1rem' }}>
                            Estimate cross-border rates, browse guides, or access our dedicated mediation &amp; admin portals.
                          </p>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          <button
                            onClick={() => handleLinkClick('/help')}
                            className="rf-btn rf-btn-primary rf-btn-sm"
                            style={{ width: '100%', justifyContent: 'space-between' }}
                          >
                            <span>Open Help Center</span>
                            <ArrowRight size={14} />
                          </button>
                          <button
                            onClick={() => handleLinkClick('/admin-login')}
                            className="rf-btn rf-btn-secondary rf-btn-sm"
                            style={{ width: '100%', justifyContent: 'space-between' }}
                          >
                            <span>Admin Portal Access</span>
                            <Shield size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

        </nav>
      </div>

          {/* RIGHT SIDE: Theme Toggle, Direct Inbox, Notification Box, Help & Resources, User Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            {(() => {
              const isDark = theme === 'dark';
              const popoverBg = isDark ? '#07160D' : '#FFFFFF';
              const popoverBorder = isDark ? '1px solid rgba(102, 187, 42, 0.28)' : '1px solid rgba(18, 43, 26, 0.12)';
              const popoverShadow = isDark ? '0 24px 60px rgba(0, 0, 0, 0.7), 0 0 30px rgba(102, 187, 42, 0.1)' : '0 20px 50px rgba(0, 0, 0, 0.12), 0 0 20px rgba(102, 187, 42, 0.05)';
              const headerBg = isDark
                ? 'linear-gradient(135deg, rgba(102, 187, 42, 0.14) 0%, rgba(10, 23, 15, 0.95) 100%)'
                : 'linear-gradient(135deg, rgba(102, 187, 42, 0.12) 0%, #F4FAF6 100%)';
              const textCream = isDark ? 'var(--rf-cream)' : '#0F2E1B';
              const textMuted = isDark ? 'var(--rf-slate-400)' : '#527560';
              const textBody = isDark ? 'var(--rf-slate-300)' : '#2D4A38';
              const borderDivider = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';
              const footerBg = isDark ? 'rgba(0, 0, 0, 0.4)' : '#F0F7F2';
              const itemHoverBg = isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.03)';
              const itemUnreadBg = isDark ? 'rgba(102, 187, 42, 0.08)' : 'rgba(102, 187, 42, 0.12)';

              return (
                <>
                  {/* 1. Search Bar (matches left rail Search) */}
                  {currentUser && (
                    <div style={{ position: 'relative' }} ref={inboxRef}>
                      <form
                        onSubmit={e => {
                          e.preventDefault();
                          const q = headerSearchQuery.trim();
                          setHeaderSearchOpen(false);
                          onNavigate(q ? `/marketplace?q=${encodeURIComponent(q)}` : '/marketplace');
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          height: '36px',
                          width: 'clamp(170px, 22vw, 260px)',
                          padding: '0 0.75rem',
                          borderRadius: '999px',
                          background: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(18, 43, 26, 0.05)',
                          border: headerSearchOpen
                            ? '1.5px solid var(--rf-leaf-green)'
                            : '1px solid var(--rf-bg-card-border)',
                          transition: 'border-color 0.15s ease',
                        }}
                      >
                        <Search size={15} color={textMuted} style={{ flexShrink: 0 }} />
                        <input
                          type="text"
                          value={headerSearchQuery}
                          onFocus={() => {
                            setHeaderSearchOpen(true);
                            setShowNotificationBox(false);
                            setShowHelpMenu(false);
                            setShowUserMenu(false);
                          }}
                          onChange={e => setHeaderSearchQuery(e.target.value)}
                          className="rf-bare-input"
                          placeholder={currentUser.active_role === 'CLIENT' ? 'Search for talent' : 'Search for jobs'}
                          aria-label={currentUser.active_role === 'CLIENT' ? 'Search for talent' : 'Search for jobs'}
                          style={{
                            border: 0,
                            outline: 'none',
                            background: 'transparent',
                            color: textCream,
                            fontFamily: 'inherit',
                            fontSize: '0.84rem',
                            width: '100%',
                            minWidth: 0,
                          }}
                        />
                        {headerSearchQuery.length > 0 && (
                          <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => setHeaderSearchQuery('')}
                            style={{
                              border: 0,
                              background: 'transparent',
                              color: textMuted,
                              padding: 0,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                            }}
                          >
                            <X size={14} />
                          </button>
                        )}
                      </form>

                      {headerSearchOpen && (
                        <div
                          style={{
                            position: 'absolute',
                            top: 'calc(100% + 10px)',
                            right: 0,
                            width: '320px',
                            maxWidth: '92vw',
                            background: popoverBg,
                            border: popoverBorder,
                            borderRadius: 'var(--rf-radius-xl)',
                            boxShadow: popoverShadow,
                            padding: '0.85rem',
                            zIndex: 1000,
                            animation: 'fadeIn 0.15s ease-out',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.55rem' }}>
                            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: textMuted }}>
                              Try searching for
                            </span>
                            <button
                              type="button"
                              aria-label="Close search suggestions"
                              onClick={() => setHeaderSearchOpen(false)}
                              style={{ border: 0, background: 'transparent', color: textMuted, cursor: 'pointer', padding: '0.1rem' }}
                            >
                              <X size={14} />
                            </button>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                            {(currentUser.active_role === 'CLIENT'
                              ? [
                                  'graphic designer',
                                  'virtual assistant',
                                  'graphic designer in lagos',
                                  'video editor',
                                  'logo design',
                                ]
                              : [
                                  'ui/ux designer',
                                  'virtual assistant',
                                  'react developer',
                                  'video editor',
                                  'copywriter',
                                ]
                            ).map(term => (
                              <button
                                key={term}
                                type="button"
                                onClick={() => {
                                  setHeaderSearchQuery(term);
                                  setHeaderSearchOpen(false);
                                  onNavigate(`/marketplace?q=${encodeURIComponent(term)}`);
                                }}
                                style={{
                                  border: 0,
                                  background: 'transparent',
                                  color: textCream,
                                  padding: '0.45rem 0.6rem',
                                  borderRadius: '8px',
                                  fontFamily: 'inherit',
                                  fontSize: '0.84rem',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '0.55rem',
                                  cursor: 'pointer',
                                  textAlign: 'left',
                                }}
                                onMouseEnter={e => {
                                  e.currentTarget.style.background = itemHoverBg;
                                }}
                                onMouseLeave={e => {
                                  e.currentTarget.style.background = 'transparent';
                                }}
                              >
                                <Search size={14} color={textMuted} />
                                <span>{term}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}



            {/* 2. Universal Notification Bell Icon & Sovereign Inbox (Only when Logged In) */}
            {currentUser && (
              <div style={{ position: 'relative' }} ref={notificationRef}>
              <button
                onClick={() => {
                  setShowNotificationBox(!showNotificationBox);
                  setShowInboxBox(false);
                  setShowHelpMenu(false);
                  setShowUserMenu(false);
                }}
                aria-label="Open Notifications"
                title="Notifications"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: showNotificationBox ? 'rgba(102, 187, 42, 0.2)' : theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(18, 43, 26, 0.06)',
                  border: showNotificationBox ? '1.5px solid var(--rf-leaf-green)' : '1px solid var(--rf-bg-card-border)',
                  color: showNotificationBox ? 'var(--rf-leaf-green)' : 'var(--rf-cream)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  padding: 0,
                  position: 'relative'
                }}
              >
                <Bell size={17} />
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-2px',
                      right: '-2px',
                      minWidth: '18px',
                      height: '18px',
                      padding: '0 4px',
                      borderRadius: '50%',
                      background: 'var(--rf-leaf-green)',
                      color: 'var(--rf-dark-green)',
                      fontSize: '0.65rem',
                      fontWeight: 900,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 0 10px rgba(102, 187, 42, 0.8)'
                    }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Universal Notification Dropdown Box */}
              {showNotificationBox && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 10px)',
                    right: 0,
                    width: '380px',
                    maxWidth: '92vw',
                    background: popoverBg,
                    border: popoverBorder,
                    borderRadius: 'var(--rf-radius-xl)',
                    boxShadow: popoverShadow,
                    zIndex: 1000,
                    overflow: 'hidden',
                    animation: 'fadeIn 0.2s ease'
                  }}
                  onClick={e => e.stopPropagation()}
                >
                  {/* Top Bar Header */}
                  <div style={{ padding: '0.9rem 1.15rem', borderBottom: `1px solid ${borderDivider}`, background: headerBg, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(102, 187, 42, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Bell size={16} color="var(--rf-leaf-green)" />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left', minWidth: 0 }}>
                        <span style={{ fontSize: '0.925rem', fontWeight: 800, color: textCream, lineHeight: 1.2, display: 'block', textAlign: 'left', whiteSpace: 'nowrap' }}>
                          Notifications
                        </span>
                        <span style={{ fontSize: '0.7rem', color: textMuted, fontWeight: 500, lineHeight: 1.2, marginTop: '2px', display: 'block', textAlign: 'left', whiteSpace: 'nowrap' }}>
                          Updates & Alerts
                        </span>
                      </div>
                    </div>

                    {/* Aligned Right Badges & Mark All Read Button */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          style={{
                            background: 'rgba(102, 187, 42, 0.12)',
                            border: '1px solid rgba(102, 187, 42, 0.35)',
                            color: 'var(--rf-leaf-green)',
                            fontSize: '0.6875rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                            padding: '0.22rem 0.55rem',
                            borderRadius: '100px',
                            whiteSpace: 'nowrap',
                            transition: 'all 0.15s ease'
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.background = 'rgba(102, 187, 42, 0.25)';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.background = 'rgba(102, 187, 42, 0.12)';
                          }}
                          title="Mark all notifications as read"
                        >
                          Mark all as Read
                        </button>
                      )}
                      <span
                        className="rf-badge rf-badge-mint rf-text-xs"
                        style={{
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                          padding: '0.22rem 0.55rem',
                          fontSize: '0.6875rem',
                          fontWeight: 800
                        }}
                      >
                        {unreadCount > 0 ? `${unreadCount} Unread` : 'All Read'}
                      </span>
                      <button
                        onClick={clearAllNotifications}
                        title="Clear all notifications"
                        style={{
                          background: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                          border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.08)',
                          color: textMuted,
                          cursor: 'pointer',
                          padding: '0.3rem',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.color = '#EF4444';
                          e.currentTarget.style.borderColor = '#EF4444';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.color = textMuted;
                          e.currentTarget.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)';
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Filter Categories */}
                  <div style={{ display: 'flex', gap: '0.25rem', padding: '0.6rem 0.75rem', background: isDark ? 'rgba(0, 0, 0, 0.3)' : '#F0F7F2', borderBottom: `1px solid ${borderDivider}`, overflowX: 'auto' }}>
                    {(currentUser?.roles.includes('ADMIN')
                      ? (['ALL', 'ADMIN', 'ESCROW', 'VERIFICATION', 'JOBS', 'REFERRALS'] as const)
                      : (['ALL', 'VERIFICATION', 'ESCROW', 'JOBS', 'REFERRALS'] as const)
                    ).map(cat => (
                      <button
                        key={cat}
                        onClick={() => setNotificationFilter(cat)}
                        style={{
                          padding: '0.25rem 0.55rem',
                          borderRadius: '9999px',
                          border: notificationFilter === cat ? '1px solid var(--rf-leaf-green)' : '1px solid transparent',
                          background: notificationFilter === cat ? 'rgba(102, 187, 42, 0.2)' : 'transparent',
                          color: notificationFilter === cat ? 'var(--rf-leaf-green)' : textMuted,
                          fontSize: '0.6875rem',
                          fontWeight: 800,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Notification List Scrollable */}
                  <div style={{ maxHeight: '380px', overflowY: 'auto', padding: '0.65rem' }}>
                    {notifications
                      .filter(n => {
                        if (!currentUser?.roles.includes('ADMIN') && (n.category === 'ADMIN' || n.role_target === 'ADMIN')) {
                          return false;
                        }
                        return notificationFilter === 'ALL' || n.category === notificationFilter;
                      }).length > 0 ? (
                      notifications
                        .filter(n => {
                          if (!currentUser?.roles.includes('ADMIN') && (n.category === 'ADMIN' || n.role_target === 'ADMIN')) {
                            return false;
                          }
                          return notificationFilter === 'ALL' || n.category === notificationFilter;
                        })
                        .map(n => (
                          <div
                            key={n.id}
                            onClick={() => markAsRead(n.id)}
                            style={{
                              padding: '0.875rem',
                              borderRadius: 'var(--rf-radius-md)',
                              marginBottom: '0.5rem',
                              background: n.read ? (isDark ? 'rgba(255, 255, 255, 0.02)' : '#F8FAF8') : (isDark ? 'rgba(102, 187, 42, 0.07)' : 'rgba(102, 187, 42, 0.12)'),
                              border: n.read ? (isDark ? '1px solid rgba(255, 255, 255, 0.04)' : '1px solid rgba(0, 0, 0, 0.06)') : (isDark ? '1px solid rgba(102, 187, 42, 0.25)' : '1px solid rgba(102, 187, 42, 0.35)'),
                              cursor: 'pointer',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.35rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <span
                                  style={{
                                    width: '7px',
                                    height: '7px',
                                    borderRadius: '50%',
                                    background: n.type === 'SUCCESS' ? 'var(--rf-leaf-green)' : n.type === 'WARNING' ? '#F4B942' : n.type === 'ERROR' ? '#EF4444' : '#7DA2FF',
                                    display: 'inline-block'
                                  }}
                                />
                                <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: textCream }}>
                                  {n.title}
                                </span>
                              </div>
                              <span style={{ fontSize: '0.65rem', color: textMuted, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                <Clock size={10} /> {n.timestamp}
                              </span>
                            </div>

                            <p style={{ fontSize: '0.78rem', color: textBody, lineHeight: 1.45, margin: '0 0 0.5rem 0' }}>
                              {n.message}
                            </p>

                            {/* Email Dispatched Note */}
                            {n.email_dispatched && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.6875rem', color: 'var(--rf-leaf-green)', marginBottom: '0.5rem', background: 'rgba(102, 187, 42, 0.1)', padding: '0.2rem 0.5rem', borderRadius: '4px', width: 'fit-content' }}>
                                <Mail size={11} />
                                <span>Dispatched to email: {n.email_recipient || currentUser?.email || 'user@refeir.africa'}</span>
                              </div>
                            )}

                            {n.link && (
                              <button
                                onClick={e => {
                                  e.stopPropagation();
                                  handleLinkClick(n.link!);
                                  setShowNotificationBox(false);
                                }}
                                className="rf-btn rf-btn-mint rf-btn-sm"
                                style={{ width: '100%', padding: '0.35rem 0.65rem', fontSize: '0.72rem', fontWeight: 800, justifyContent: 'center' }}
                              >
                                <span>{n.action_label || 'View Details'}</span>
                                <ArrowRight size={11} />
                              </button>
                            )}
                          </div>
                        ))
                    ) : (
                      <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: textMuted, fontSize: '0.8125rem' }}>
                        <Mail size={24} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
                        <div>You are all caught up!</div>
                        <div style={{ fontSize: '0.72rem', marginTop: '0.25rem' }}>All biometric verification notices, job matches, and escrow updates will appear here.</div>
                      </div>
                    )}
                  </div>

                  {/* Footer Bar */}
                  <div style={{ padding: '0.6rem 1rem', background: footerBg, borderTop: `1px solid ${borderDivider}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: textMuted }}>
                    <span>Universal Inbox: Active</span>
                    <button
                      onClick={() => {
                        addAppNotification({
                          title: 'Verification Multi-Factor Check Passed',
                          message: 'Your NIN details, Date of Birth, and 3D Biometric Video match were approved with 99.6% confidence.',
                          type: 'SUCCESS',
                          category: 'VERIFICATION',
                          link: '/verification',
                          action_label: 'View Verified Badge',
                          email_dispatched: true,
                          email_recipient: currentUser?.email || 'user@refeir.africa'
                        });
                      }}
                      style={{
                        background: 'rgba(102, 187, 42, 0.15)',
                        border: '1px solid rgba(102, 187, 42, 0.35)',
                        color: 'var(--rf-leaf-green)',
                        fontSize: '0.6875rem',
                        fontWeight: 800,
                        padding: '0.2rem 0.5rem',
                        borderRadius: '100px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}
                    >
                      <Zap size={10} /> Test Live Notification
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

            {/* 3. Help and Resources (Question Mark Encircled) - Only when Logged In */}
            {currentUser && (
              <div style={{ position: 'relative' }} ref={helpRef}>
                <button
                  onClick={() => {
                    setShowHelpMenu(!showHelpMenu);
                    setShowNotificationBox(false);
                    setShowInboxBox(false);
                    setShowUserMenu(false);
                  }}
                  aria-label="Help and Resources"
                  title="Help and Resources"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: showHelpMenu ? 'rgba(102, 187, 42, 0.2)' : theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(18, 43, 26, 0.06)',
                    border: showHelpMenu ? '1.5px solid var(--rf-leaf-green)' : '1px solid var(--rf-bg-card-border)',
                    color: showHelpMenu ? 'var(--rf-leaf-green)' : 'var(--rf-cream)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    padding: 0,
                    position: 'relative'
                  }}
                >
                  <HelpCircle size={18} />
                </button>

                {/* Help and Resources Dropdown Box with 3 specific options */}
                {showHelpMenu && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 10px)',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      right: 'auto',
                      width: '290px',
                      background: popoverBg,
                      border: popoverBorder,
                      borderRadius: 'var(--rf-radius-xl)',
                      boxShadow: popoverShadow,
                      padding: '0.75rem',
                      zIndex: 1000,
                      animation: 'fadeIn 0.2s ease'
                    }}
                    onClick={e => e.stopPropagation()}
                  >
                    <div style={{ padding: '0.4rem 0.5rem 0.6rem', borderBottom: `1px solid ${borderDivider}`, marginBottom: '0.4rem' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 800, color: textCream, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <HelpCircle size={15} color="var(--rf-leaf-green)" />
                        <span>Help and Resources</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      {/* Option 1: Community Hub */}
                      <button
                        onClick={() => {
                          setShowHelpMenu(false);
                          onNavigate('/community');
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.65rem',
                          padding: '0.6rem 0.75rem',
                          borderRadius: 'var(--rf-radius-md)',
                          background: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAF8',
                          border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid rgba(0, 0, 0, 0.06)',
                          color: textCream,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.borderColor = 'var(--rf-leaf-green)';
                          e.currentTarget.style.background = isDark ? 'rgba(102, 187, 42, 0.08)' : 'rgba(102, 187, 42, 0.12)';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)';
                          e.currentTarget.style.background = isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAF8';
                        }}
                      >
                        <Users size={16} color="var(--rf-leaf-green)" style={{ marginTop: '2px', flexShrink: 0 }} />
                        <div>
                          <div style={{ fontSize: '0.8125rem', fontWeight: 800, color: textCream }}>
                            Community Hub
                          </div>
                          <div style={{ fontSize: '0.6875rem', color: textMuted, marginTop: '0.1rem' }}>
                            Scout & talent network forum & discussions
                          </div>
                        </div>
                      </button>

                      {/* Option 2: Refeir Forum */}
                      <button
                        onClick={() => {
                          setShowHelpMenu(false);
                          onNavigate('/community?tab=forum');
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.65rem',
                          padding: '0.6rem 0.75rem',
                          borderRadius: 'var(--rf-radius-md)',
                          background: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAF8',
                          border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid rgba(0, 0, 0, 0.06)',
                          color: textCream,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.borderColor = 'var(--rf-leaf-green)';
                          e.currentTarget.style.background = isDark ? 'rgba(102, 187, 42, 0.08)' : 'rgba(102, 187, 42, 0.12)';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)';
                          e.currentTarget.style.background = isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAF8';
                        }}
                      >
                        <MessageSquare size={16} color="var(--rf-leaf-green)" style={{ marginTop: '2px', flexShrink: 0 }} />
                        <div>
                          <div style={{ fontSize: '0.8125rem', fontWeight: 800, color: textCream }}>
                            Refeir Forum
                          </div>
                          <div style={{ fontSize: '0.6875rem', color: textMuted, marginTop: '0.1rem' }}>
                            Pan-African technical discussions & peer boards
                          </div>
                        </div>
                      </button>

                      {/* Option 3: Support */}
                      <button
                        onClick={() => {
                          setShowHelpMenu(false);
                          onNavigate('/help');
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.65rem',
                          padding: '0.6rem 0.75rem',
                          borderRadius: 'var(--rf-radius-md)',
                          background: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAF8',
                          border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid rgba(0, 0, 0, 0.06)',
                          color: textCream,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.borderColor = 'var(--rf-leaf-green)';
                          e.currentTarget.style.background = isDark ? 'rgba(102, 187, 42, 0.08)' : 'rgba(102, 187, 42, 0.12)';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)';
                          e.currentTarget.style.background = isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAF8';
                        }}
                      >
                        <LifeBuoy size={16} color="var(--rf-leaf-green)" style={{ marginTop: '2px', flexShrink: 0 }} />
                        <div>
                          <div style={{ fontSize: '0.8125rem', fontWeight: 800, color: textCream }}>
                            Support
                          </div>
                          <div style={{ fontSize: '0.6875rem', color: textMuted, marginTop: '0.1rem' }}>
                            Knowledge base, Escrow FAQ & mediation guides
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Modern Sliding Theme Toggle (Light / Dark Mode) — Shown only when logged out; logged-in users switch theme inside Profile menu */}
            {!currentUser && (
              <button
                type="button"
                role="switch"
                aria-checked={theme === 'dark'}
                onClick={toggleTheme}
                className="rf-header-theme-btn"
                aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                style={{
                  position: 'relative',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '62px',
                  height: '34px',
                  padding: '3px',
                  borderRadius: '999px',
                  background: theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.055)',
                  border: theme === 'dark' ? '1px solid rgba(163, 245, 91, 0.22)' : '1px solid rgba(15, 23, 42, 0.08)',
                  cursor: 'pointer',
                  transition: 'background 0.25s ease, border-color 0.25s ease',
                  flexShrink: 0,
                  boxSizing: 'border-box'
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: '2px',
                    left: '2px',
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: theme === 'dark' ? '#172A1E' : '#FFFFFF',
                    border: theme === 'dark' ? '1px solid rgba(163, 245, 91, 0.35)' : '1px solid rgba(15, 23, 42, 0.06)',
                    boxShadow: theme === 'dark'
                      ? '0 2px 8px rgba(0, 0, 0, 0.4)'
                      : '0 2px 6px rgba(15, 23, 42, 0.1)',
                    transform: theme === 'dark' ? 'translateX(28px)' : 'translateX(0)',
                    transition: 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), background 0.25s ease, border-color 0.25s ease'
                  }}
                />
                <span
                  aria-hidden="true"
                  style={{
                    position: 'relative',
                    zIndex: 1,
                    width: '26px',
                    height: '26px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: theme === 'dark' ? 'rgba(255, 255, 255, 0.45)' : '#111827',
                    transition: 'color 0.25s ease'
                  }}
                >
                  <Sun size={14} strokeWidth={2.1} />
                </span>
                <span
                  aria-hidden="true"
                  style={{
                    position: 'relative',
                    zIndex: 1,
                    width: '26px',
                    height: '26px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: theme === 'dark' ? '#A3F55B' : 'rgba(15, 23, 42, 0.42)',
                    transition: 'color 0.25s ease'
                  }}
                >
                  <Moon size={14} strokeWidth={2.1} />
                </span>
              </button>
            )}

            {currentUser ? (
              <div style={{ position: 'relative' }} ref={userMenuRef}>
                <button
                  onClick={() => {
                    setShowUserMenu(!showUserMenu);
                    setShowNotificationBox(false);
                  }}
                  className="rf-header-user-btn"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.3rem 0.65rem 0.3rem 0.35rem',
                    borderRadius: '100px',
                    background: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(18, 43, 26, 0.06)',
                    border: '1px solid var(--rf-bg-card-border)',
                    cursor: 'pointer',
                    color: textCream,
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = 'var(--rf-leaf-green)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--rf-bg-card-border)';
                  }}
                >
                  <img
                    src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=100&q=80'}
                    alt={currentUser.first_name}
                    className="rf-header-avatar"
                    style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div className="rf-header-user-info" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, lineHeight: 1.1 }}>
                      {currentUser.first_name}
                    </span>
                    <span style={{ fontSize: '0.625rem', color: 'var(--rf-leaf-green)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {currentUser.active_role}
                    </span>
                  </div>
                  <ChevronDown className="rf-header-user-chevron" size={14} color={textMuted} />
                </button>

                {/* User Dropdown Menu */}
                {showUserMenu && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      right: 0,
                      width: '280px',
                      background: popoverBg,
                      border: popoverBorder,
                      borderRadius: 'var(--rf-radius-lg)',
                      boxShadow: popoverShadow,
                      padding: '0.75rem',
                      zIndex: 1000
                    }}
                  >
                    {/* User Info Header */}
                    <div style={{ padding: '0.5rem 0.5rem 0.75rem', borderBottom: `1px solid ${borderDivider}` }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: 800, color: textCream }}>
                        {currentUser.first_name} {currentUser.last_name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: textMuted }}>
                        {currentUser.active_role === 'CLIENT'
                          ? currentUser.is_pro
                            ? 'Client · Business Pro'
                            : 'Client · Free'
                          : currentUser.active_role === 'SCOUT'
                            ? currentUser.is_pro
                              ? 'Scout · Pro'
                              : 'Scout · Free'
                            : currentUser.active_role === 'AGENCY'
                              ? 'Agency · Free'
                              : currentUser.is_pro
                                ? 'Talent · Pro'
                                : 'Talent · Free'}
                      </div>
                    </div>

                    {/* Workspace & Profile Links (aligned with New main menu) */}
                    <div style={{ padding: '0.5rem 0', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      {/* 1. My profile */}
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          onNavigate('/account/profile');
                        }}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderRadius: 'var(--rf-radius-sm)', background: 'none', border: 'none', color: textCream, cursor: 'pointer', textAlign: 'left', fontSize: '0.8125rem' }}
                        onMouseEnter={e => {
                          e.currentTarget.style.background = isDark ? 'rgba(102, 187, 42, 0.08)' : 'rgba(102, 187, 42, 0.12)';
                          e.currentTarget.style.color = 'var(--rf-leaf-green)';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.background = 'none';
                          e.currentTarget.style.color = textCream;
                        }}
                      >
                        <User size={14} color="var(--rf-leaf-green)" />
                        <span>My profile</span>
                      </button>

                      {/* 2. Role-specific primary item */}
                      {currentUser.active_role === 'CLIENT' ? (
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                            onNavigate('/settings?tab=teams');
                          }}
                          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderRadius: 'var(--rf-radius-sm)', background: 'none', border: 'none', color: textCream, cursor: 'pointer', textAlign: 'left', fontSize: '0.8125rem' }}
                          onMouseEnter={e => {
                            e.currentTarget.style.background = isDark ? 'rgba(102, 187, 42, 0.08)' : 'rgba(102, 187, 42, 0.12)';
                            e.currentTarget.style.color = 'var(--rf-leaf-green)';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.background = 'none';
                            e.currentTarget.style.color = textCream;
                          }}
                        >
                          <Users size={14} color="var(--rf-leaf-green)" />
                          <span>Teams</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                            onNavigate(currentUser.active_role === 'SCOUT' ? '/dashboard/scout' : '/dashboard/talent');
                          }}
                          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderRadius: 'var(--rf-radius-sm)', background: 'none', border: 'none', color: textCream, cursor: 'pointer', textAlign: 'left', fontSize: '0.8125rem' }}
                          onMouseEnter={e => {
                            e.currentTarget.style.background = isDark ? 'rgba(102, 187, 42, 0.08)' : 'rgba(102, 187, 42, 0.12)';
                            e.currentTarget.style.color = 'var(--rf-leaf-green)';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.background = 'none';
                            e.currentTarget.style.color = textCream;
                          }}
                        >
                          <TrendingUp size={14} color="var(--rf-leaf-green)" />
                          <span>{currentUser.active_role === 'SCOUT' ? 'Scout pipeline' : 'Stats and trends'}</span>
                        </button>
                      )}

                      {/* 3. Membership */}
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          onNavigate('/settings?tab=membership');
                        }}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderRadius: 'var(--rf-radius-sm)', background: 'none', border: 'none', color: textCream, cursor: 'pointer', textAlign: 'left', fontSize: '0.8125rem' }}
                        onMouseEnter={e => {
                          e.currentTarget.style.background = isDark ? 'rgba(102, 187, 42, 0.08)' : 'rgba(102, 187, 42, 0.12)';
                          e.currentTarget.style.color = 'var(--rf-leaf-green)';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.background = 'none';
                          e.currentTarget.style.color = textCream;
                        }}
                      >
                        <Award size={14} color="var(--rf-leaf-green)" />
                        <span>Membership</span>
                      </button>

                      {/* 4. Refeir Credits / Wallet (non-Client) */}
                      {currentUser.active_role !== 'CLIENT' && (
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                            onNavigate('/wallet');
                          }}
                          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderRadius: 'var(--rf-radius-sm)', background: 'none', border: 'none', color: textCream, cursor: 'pointer', textAlign: 'left', fontSize: '0.8125rem' }}
                          onMouseEnter={e => {
                            e.currentTarget.style.background = isDark ? 'rgba(102, 187, 42, 0.08)' : 'rgba(102, 187, 42, 0.12)';
                            e.currentTarget.style.color = 'var(--rf-leaf-green)';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.background = 'none';
                            e.currentTarget.style.color = textCream;
                          }}
                        >
                          <Wallet size={14} color="var(--rf-leaf-green)" />
                          <span>{currentUser.active_role === 'SCOUT' ? 'Wallet & payouts' : 'Refeir Credits'}</span>
                        </button>
                      )}

                      {/* 5. Account health */}
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          onNavigate('/account-health');
                        }}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderRadius: 'var(--rf-radius-sm)', background: 'none', border: 'none', color: textCream, cursor: 'pointer', textAlign: 'left', fontSize: '0.8125rem' }}
                        onMouseEnter={e => {
                          e.currentTarget.style.background = isDark ? 'rgba(102, 187, 42, 0.08)' : 'rgba(102, 187, 42, 0.12)';
                          e.currentTarget.style.color = 'var(--rf-leaf-green)';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.background = 'none';
                          e.currentTarget.style.color = textCream;
                        }}
                      >
                        <ShieldCheck size={14} color="var(--rf-leaf-green)" />
                        <span>Account health</span>
                      </button>

                      {/* 6. Settings */}
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          onNavigate('/settings');
                        }}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderRadius: 'var(--rf-radius-sm)', background: isDark ? 'rgba(102, 187, 42, 0.08)' : 'rgba(102, 187, 42, 0.12)', border: '1px solid rgba(102, 187, 42, 0.25)', color: 'var(--rf-leaf-green)', cursor: 'pointer', textAlign: 'left', fontSize: '0.8125rem', fontWeight: 700 }}
                      >
                        <Settings size={14} color="var(--rf-leaf-green)" />
                        <span>Settings</span>
                      </button>

                      {/* --- SWITCH PROFILE (Parent with Left-Arc Animated Children) --- */}
                      <div style={{ marginTop: '0.35rem', paddingTop: '0.35rem', borderTop: `1px solid ${borderDivider}`, position: 'relative' }}>
                        <button
                          type="button"
                          onClick={() => setShowSwitchProfile(!showSwitchProfile)}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.5rem',
                            borderRadius: 'var(--rf-radius-sm)',
                            background: showSwitchProfile ? (isDark ? 'rgba(102, 187, 42, 0.12)' : 'rgba(102, 187, 42, 0.15)') : (isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAF8'),
                            border: showSwitchProfile ? '1px solid var(--rf-leaf-green)' : (isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.08)'),
                            color: showSwitchProfile ? 'var(--rf-leaf-green)' : textCream,
                            cursor: 'pointer',
                            fontSize: '0.8125rem',
                            fontWeight: 800,
                            transition: 'all 0.18s ease'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <ArrowLeftRight size={14} color="var(--rf-leaf-green)" />
                            <span>Switch Profile</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            {showSwitchProfile && (
                              <span style={{ fontSize: '0.625rem', color: 'var(--rf-leaf-green)', fontWeight: 800, textTransform: 'uppercase' }}>Arc Open</span>
                            )}
                            <ChevronDown
                              size={14}
                              color={textMuted}
                              style={{
                                transform: showSwitchProfile ? 'rotate(180deg)' : 'rotate(0deg)',
                                transition: 'transform 0.2s ease'
                              }}
                            />
                          </div>
                        </button>

                        {/* Arc Opening to the Left Tray */}
                        {showSwitchProfile && (
                          <div
                            style={{
                              position: 'absolute',
                              right: 'calc(100% + 14px)',
                              bottom: '-10px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '0.55rem',
                              width: '245px',
                              zIndex: 1100,
                              pointerEvents: 'auto'
                            }}
                          >
                            {/* Decorative curved SVG connecting arc line */}
                            <svg
                              width="40"
                              height="140"
                              viewBox="0 0 40 140"
                              style={{
                                position: 'absolute',
                                right: '-24px',
                                top: '0px',
                                pointerEvents: 'none',
                                zIndex: -1
                              }}
                            >
                              <path
                                d="M 0,20 Q 30,70 38,125"
                                fill="none"
                                stroke="rgba(102, 187, 42, 0.45)"
                                strokeWidth="2"
                                strokeDasharray="4 3"
                              />
                            </svg>

                            {/* Child 1: Scout Network Hub (Top of Arc) */}
                            <div className="rf-arc-child-1">
                              <button
                                onClick={() => {
                                  switchRole('SCOUT');
                                  setShowUserMenu(false);
                                  onNavigate('/dashboard/scout');
                                }}
                                style={{
                                  width: '100%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  padding: '0.65rem 0.85rem',
                                  borderRadius: 'var(--rf-radius-lg)',
                                  background: currentUser.active_role === 'SCOUT' ? (isDark ? '#0D2716' : '#EAF7EE') : (isDark ? '#07160D' : '#FFFFFF'),
                                  border: currentUser.active_role === 'SCOUT' ? '1.5px solid var(--rf-leaf-green)' : (isDark ? '1px solid rgba(102, 187, 42, 0.35)' : '1px solid rgba(102, 187, 42, 0.3)'),
                                  boxShadow: isDark ? '-8px 12px 28px rgba(0, 0, 0, 0.8)' : '-8px 12px 28px rgba(0, 0, 0, 0.12)',
                                  color: currentUser.active_role === 'SCOUT' ? 'var(--rf-leaf-green)' : textCream,
                                  cursor: 'pointer',
                                  textAlign: 'left',
                                  transition: 'all 0.18s ease'
                                }}
                                onMouseEnter={e => {
                                  e.currentTarget.style.borderColor = 'var(--rf-leaf-green)';
                                  e.currentTarget.style.transform = 'translateX(-3px)';
                                }}
                                onMouseLeave={e => {
                                  e.currentTarget.style.borderColor = currentUser.active_role === 'SCOUT' ? 'var(--rf-leaf-green)' : (isDark ? 'rgba(102, 187, 42, 0.35)' : 'rgba(102, 187, 42, 0.3)');
                                  e.currentTarget.style.transform = 'translateX(0)';
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(102, 187, 42, 0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Users size={14} color="var(--rf-leaf-green)" />
                                  </div>
                                  <div>
                                    <div style={{ fontSize: '0.8125rem', fontWeight: 800, color: textCream }}>Scout</div>
                                    <div style={{ fontSize: '0.68rem', color: 'var(--rf-leaf-green)', fontWeight: 600 }}>{currentUser.is_pro ? 'Scout Pro' : 'Scout Free'}</div>
                                  </div>
                                </div>
                                {currentUser.active_role === 'SCOUT' ? (
                                  <span style={{ fontSize: '0.6rem', background: 'var(--rf-leaf-green)', color: 'var(--rf-dark-green)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontWeight: 900 }}>ACTIVE</span>
                                ) : (
                                  <ChevronRight size={13} color={textMuted} />
                                )}
                              </button>
                            </div>

                            {/* Child 2: Talent (Apex of Arc - Extending furthest to left) */}
                            <div className="rf-arc-child-2">
                              <button
                                onClick={() => {
                                  switchRole('TALENT');
                                  setShowUserMenu(false);
                                  onNavigate('/jobs');
                                }}
                                style={{
                                  width: '100%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  padding: '0.65rem 0.85rem',
                                  borderRadius: 'var(--rf-radius-lg)',
                                  background: currentUser.active_role === 'TALENT' ? (isDark ? '#0D2716' : '#EAF7EE') : (isDark ? '#07160D' : '#FFFFFF'),
                                  border: currentUser.active_role === 'TALENT' ? '1.5px solid var(--rf-leaf-green)' : (isDark ? '1px solid rgba(102, 187, 42, 0.35)' : '1px solid rgba(102, 187, 42, 0.3)'),
                                  boxShadow: isDark ? '-8px 12px 28px rgba(0, 0, 0, 0.8)' : '-8px 12px 28px rgba(0, 0, 0, 0.12)',
                                  color: currentUser.active_role === 'TALENT' ? 'var(--rf-leaf-green)' : textCream,
                                  cursor: 'pointer',
                                  textAlign: 'left',
                                  transition: 'all 0.18s ease'
                                }}
                                onMouseEnter={e => {
                                  e.currentTarget.style.borderColor = 'var(--rf-leaf-green)';
                                  e.currentTarget.style.transform = 'translateX(-3px)';
                                }}
                                onMouseLeave={e => {
                                  e.currentTarget.style.borderColor = currentUser.active_role === 'TALENT' ? 'var(--rf-leaf-green)' : (isDark ? 'rgba(102, 187, 42, 0.35)' : 'rgba(102, 187, 42, 0.3)');
                                  e.currentTarget.style.transform = 'translateX(0)';
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(102, 187, 42, 0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <UserCheck size={14} color="var(--rf-leaf-green)" />
                                  </div>
                                  <div>
                                    <div style={{ fontSize: '0.8125rem', fontWeight: 800, color: textCream }}>Talent</div>
                                    <div style={{ fontSize: '0.68rem', color: 'var(--rf-leaf-green)', fontWeight: 600 }}>{currentUser.is_pro ? 'Talent Pro' : 'Talent Free'}</div>
                                  </div>
                                </div>
                                {currentUser.active_role === 'TALENT' ? (
                                  <span style={{ fontSize: '0.6rem', background: 'var(--rf-leaf-green)', color: 'var(--rf-dark-green)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontWeight: 900 }}>ACTIVE</span>
                                ) : (
                                  <ChevronRight size={13} color={textMuted} />
                                )}
                              </button>
                            </div>

                            {/* Child 3: Client (Bottom of Arc) */}
                            <div className="rf-arc-child-3">
                              <button
                                onClick={() => {
                                  switchRole('CLIENT');
                                  setShowUserMenu(false);
                                  onNavigate('/jobs');
                                }}
                                style={{
                                  width: '100%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  padding: '0.65rem 0.85rem',
                                  borderRadius: 'var(--rf-radius-lg)',
                                  background: currentUser.active_role === 'CLIENT' ? (isDark ? '#0D2716' : '#EAF7EE') : (isDark ? '#07160D' : '#FFFFFF'),
                                  border: currentUser.active_role === 'CLIENT' ? '1.5px solid var(--rf-leaf-green)' : (isDark ? '1px solid rgba(102, 187, 42, 0.35)' : '1px solid rgba(102, 187, 42, 0.3)'),
                                  boxShadow: isDark ? '-8px 12px 28px rgba(0, 0, 0, 0.8)' : '-8px 12px 28px rgba(0, 0, 0, 0.12)',
                                  color: currentUser.active_role === 'CLIENT' ? 'var(--rf-leaf-green)' : textCream,
                                  cursor: 'pointer',
                                  textAlign: 'left',
                                  transition: 'all 0.18s ease'
                                }}
                                onMouseEnter={e => {
                                  e.currentTarget.style.borderColor = 'var(--rf-leaf-green)';
                                  e.currentTarget.style.transform = 'translateX(-3px)';
                                }}
                                onMouseLeave={e => {
                                  e.currentTarget.style.borderColor = currentUser.active_role === 'CLIENT' ? 'var(--rf-leaf-green)' : (isDark ? 'rgba(102, 187, 42, 0.35)' : 'rgba(102, 187, 42, 0.3)');
                                  e.currentTarget.style.transform = 'translateX(0)';
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(102, 187, 42, 0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Briefcase size={14} color="var(--rf-leaf-green)" />
                                  </div>
                                  <div>
                                    <div style={{ fontSize: '0.8125rem', fontWeight: 800, color: textCream }}>Client</div>
                                    <div style={{ fontSize: '0.68rem', color: 'var(--rf-leaf-green)', fontWeight: 600 }}>{currentUser.is_pro ? 'Client Business Pro' : 'Client Free'}</div>
                                  </div>
                                </div>
                                {currentUser.active_role === 'CLIENT' ? (
                                  <span style={{ fontSize: '0.6rem', background: 'var(--rf-leaf-green)', color: 'var(--rf-dark-green)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontWeight: 900 }}>ACTIVE</span>
                                ) : (
                                  <ChevronRight size={13} color={textMuted} />
                                )}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {currentUser.roles.includes('ADMIN') && (
                        <button
                          onClick={() => {
                            switchRole('ADMIN');
                            setShowUserMenu(false);
                            onNavigate('/admin-portal');
                          }}
                          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderRadius: 'var(--rf-radius-sm)', background: isDark ? 'rgba(102, 187, 42, 0.1)' : 'rgba(102, 187, 42, 0.15)', border: '1px solid rgba(102, 187, 42, 0.3)', color: 'var(--rf-leaf-green)', cursor: 'pointer', textAlign: 'left', fontSize: '0.8125rem', fontWeight: 700 }}
                        >
                          <Wrench size={14} color="var(--rf-leaf-green)" />
                          <span>Admin Console</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={toggleTheme}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', padding: '0.5rem', borderRadius: 'var(--rf-radius-sm)', background: 'none', border: 'none', color: textCream, cursor: 'pointer', textAlign: 'left', fontSize: '0.8125rem' }}
                        onMouseEnter={e => {
                          e.currentTarget.style.background = isDark ? 'rgba(102, 187, 42, 0.08)' : 'rgba(102, 187, 42, 0.12)';
                          e.currentTarget.style.color = 'var(--rf-leaf-green)';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.background = 'none';
                          e.currentTarget.style.color = textCream;
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                          {isDark ? <Moon size={14} color="var(--rf-leaf-green)" /> : <Sun size={14} color="var(--rf-leaf-green)" />}
                          <span>Theme: {isDark ? 'Dark' : 'Light'}</span>
                        </span>
                      </button>
                    </div>

                    {/* Logout Button */}
                    <div style={{ borderTop: `1px solid ${borderDivider}`, paddingTop: '0.5rem', marginTop: '0.15rem' }}>
                      <button
                        onClick={() => {
                          logout();
                          setShowUserMenu(false);
                          onNavigate('/');
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.5rem',
                          borderRadius: 'var(--rf-radius-sm)',
                          background: 'none',
                          border: 'none',
                          color: '#EF4444',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontSize: '0.8125rem',
                          fontWeight: 600
                        }}
                      >
                        <LogOut size={14} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button
                  onClick={() => onNavigate('/login')}
                  className="rf-btn rf-btn-ghost rf-btn-sm rf-header-login-btn"
                  style={{
                    height: '44px',
                    fontWeight: 500,
                    fontSize: '0.9rem',
                    color: isDark ? 'var(--rf-cream)' : '#122B1A',
                    border: 'none',
                    background: 'transparent',
                    padding: '0 10px',
                    borderRadius: '999px',
                    letterSpacing: '-0.01em',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <span>Log in</span>
                </button>

                <button
                  onClick={() => onNavigate('/signup')}
                  className={isScrolled ? 'rf-btn rf-btn-primary rf-btn-sm' : 'rf-btn rf-btn-ghost rf-btn-sm'}
                  style={
                    isScrolled
                      ? {
                          height: '44px',
                          fontWeight: 600,
                          fontSize: '0.9rem',
                          padding: '0 22px',
                          borderRadius: '999px',
                          letterSpacing: '-0.01em',
                          boxShadow: 'none',
                          whiteSpace: 'nowrap',
                          transition: 'all 0.2s ease'
                        }
                      : {
                          height: '44px',
                          fontWeight: 500,
                          fontSize: '0.9rem',
                          color: isDark ? 'var(--rf-cream)' : '#122B1A',
                          border: 'none',
                          background: 'transparent',
                          padding: '0 10px',
                          borderRadius: '999px',
                          letterSpacing: '-0.01em',
                          boxShadow: 'none',
                          whiteSpace: 'nowrap',
                          transition: 'all 0.2s ease'
                        }
                  }
                >
                  <span>Sign up</span>
                </button>
              </>
            )}

                </>
              );
            })()}
          </div>

        </div>
        )}
      </header>

      {/* =========================================================================
          MOBILE SLIDE-OUT NAVIGATION DRAWER (NO OVERLAY, FULL VIEWPORT)
          ========================================================================= */}
      {showMobileDrawer && (
        <aside
          className="rf-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          {/* Top Bar: Close + Logo on left, Theme + Search on right */}
          <div className="rf-mobile-drawer-topbar">
            <div className="rf-mobile-drawer-top-left">
              <button
                type="button"
                onClick={() => setShowMobileDrawer(false)}
                className="rf-mobile-drawer-icon-btn"
                aria-label="Close menu"
              >
                <X size={22} />
              </button>
              <div onClick={() => { setShowMobileDrawer(false); onNavigate('/'); }} style={{ cursor: 'pointer' }}>
                <RefeirLogo size="sm" isLight={isDarkTheme} showTagline={false} />
              </div>
            </div>

            <div className="rf-mobile-drawer-top-right">
              <button
                type="button"
                onClick={toggleTheme}
                className="rf-mobile-drawer-theme-btn"
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              >
                {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowMobileDrawer(false);
                  onNavigate('/marketplace');
                }}
                className="rf-mobile-drawer-icon-btn"
                aria-label="Search marketplace"
              >
                <Search size={20} />
              </button>
            </div>
          </div>

          <div className="rf-mobile-drawer-body">
            {/* Logged-in User Profile Card */}
            {currentUser && (
              <div style={{ padding: '0.875rem', borderRadius: 'var(--rf-radius-lg)', background: isDarkTheme ? 'rgba(102, 187, 42, 0.08)' : 'rgba(102, 187, 42, 0.12)', border: '1px solid rgba(102, 187, 42, 0.25)', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.65rem' }}>
                  <img
                    src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=100&q=80'}
                    alt={currentUser.first_name}
                    style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem', color: navTextCream, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {currentUser.first_name} {currentUser.last_name}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--rf-leaf-green)', fontWeight: 800 }}>
                      ACTIVE ROLE: {currentUser.active_role}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  {(['SCOUT', 'TALENT', 'CLIENT'] as const).map(role => (
                    <button
                      key={role}
                      onClick={() => {
                        switchRole(role);
                        onNavigate(getRoleDashboardPath(role));
                        setShowMobileDrawer(false);
                      }}
                      style={{
                        flex: 1,
                        padding: '0.35rem 0.25rem',
                        borderRadius: '6px',
                        fontSize: '0.6875rem',
                        fontWeight: 800,
                        border: currentUser.active_role === role ? '1.5px solid var(--rf-leaf-green)' : '1px solid var(--rf-bg-card-border)',
                        background: currentUser.active_role === role ? 'var(--rf-leaf-green)' : 'var(--rf-bg-surface)',
                        color: currentUser.active_role === role ? 'var(--rf-dark-green)' : navTextCream,
                        cursor: 'pointer'
                      }}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <nav className="rf-mobile-nav-list" aria-label="Mobile Menu Navigation">
              {!currentUser ? (
                /* Public Guest Navigation */
                <>
                  {/* 1. Recruit */}
                  <div className="rf-mobile-nav-section">
                    <button
                      className="rf-mobile-nav-trigger"
                      onClick={() => toggleMobileSection('recruit')}
                      aria-expanded={mobileExpandedSection === 'recruit'}
                    >
                      <span>Recruit</span>
                      <ChevronDown
                        size={16}
                        style={{
                          transform: mobileExpandedSection === 'recruit' ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease',
                          color: navTextMuted
                        }}
                      />
                    </button>
                    {mobileExpandedSection === 'recruit' && (
                      <div className="rf-mobile-nav-subitems">
                        <button onClick={() => handleExploreCategoryClick('Software & Mobile')} className="rf-mobile-nav-sublink">
                          <span>Software &amp; Mobile Engineering</span>
                          <ChevronRight size={16} />
                        </button>
                        <button onClick={() => handleExploreCategoryClick('AI & Data Science')} className="rf-mobile-nav-sublink">
                          <span>AI Studios &amp; Data Science</span>
                          <ChevronRight size={16} />
                        </button>
                        <button onClick={() => handleExploreCategoryClick('Product & UI/UX Design')} className="rf-mobile-nav-sublink">
                          <span>Design &amp; UI/UX</span>
                          <ChevronRight size={16} />
                        </button>
                        <button onClick={() => handleExploreCategoryClick('Growth & Marketing')} className="rf-mobile-nav-sublink">
                          <span>Growth &amp; Marketing</span>
                          <ChevronRight size={16} />
                        </button>
                        <button onClick={() => handleExploreCategoryClick('Legal & FinTech IP')} className="rf-mobile-nav-sublink">
                          <span>Legal &amp; FinTech Operations</span>
                          <ChevronRight size={16} />
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/jobs'); }} className="rf-mobile-nav-green-link">
                          <span>Post a Job Requirement</span>
                          <ChevronRight size={15} />
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/marketplace'); }} className="rf-mobile-nav-green-link">
                          <span>Browse All 54 Nations</span>
                          <ChevronRight size={15} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 2. Scout */}
                  <div className="rf-mobile-nav-section">
                    <button
                      className="rf-mobile-nav-trigger"
                      onClick={() => toggleMobileSection('scout')}
                      aria-expanded={mobileExpandedSection === 'scout'}
                    >
                      <span>Scout</span>
                      <ChevronDown
                        size={16}
                        style={{
                          transform: mobileExpandedSection === 'scout' ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease',
                          color: navTextMuted
                        }}
                      />
                    </button>
                    {mobileExpandedSection === 'scout' && (
                      <div className="rf-mobile-nav-subitems">
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/dashboard/scout'); }} className="rf-mobile-nav-sublink">
                          <span>Scout Dashboard</span>
                          <ChevronRight size={16} />
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/marketplace'); }} className="rf-mobile-nav-sublink">
                          <span>Refer a Talent to Clients</span>
                          <ChevronRight size={16} />
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/scout-sourcing'); }} className="rf-mobile-nav-sublink">
                          <span>How Scouting Works</span>
                          <ChevronRight size={16} />
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/wallet'); }} className="rf-mobile-nav-sublink">
                          <span>Trust Vault Payouts &amp; Multi-Currency</span>
                          <ChevronRight size={16} />
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/scouts'); }} className="rf-mobile-nav-green-link">
                          <span>Start referring</span>
                          <ChevronRight size={15} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 3. Talent */}
                  <div className="rf-mobile-nav-section">
                    <button
                      className="rf-mobile-nav-trigger"
                      onClick={() => toggleMobileSection('talent')}
                      aria-expanded={mobileExpandedSection === 'talent'}
                    >
                      <span>Talent</span>
                      <ChevronDown
                        size={16}
                        style={{
                          transform: mobileExpandedSection === 'talent' ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease',
                          color: navTextMuted
                        }}
                      />
                    </button>
                    {mobileExpandedSection === 'talent' && (
                      <div className="rf-mobile-nav-subitems">
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/jobs'); }} className="rf-mobile-nav-sublink">
                          <span>AI &amp; Automation</span>
                          <ChevronRight size={16} />
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/jobs'); }} className="rf-mobile-nav-sublink">
                          <span>Development &amp; IT</span>
                          <ChevronRight size={16} />
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/jobs'); }} className="rf-mobile-nav-sublink">
                          <span>Design &amp; Creative</span>
                          <ChevronRight size={16} />
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/jobs'); }} className="rf-mobile-nav-sublink">
                          <span>Video &amp; Audio</span>
                          <ChevronRight size={16} />
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/jobs'); }} className="rf-mobile-nav-sublink">
                          <span>Marketing</span>
                          <ChevronRight size={16} />
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/jobs'); }} className="rf-mobile-nav-green-link">
                          <span>See all jobs</span>
                          <ChevronRight size={15} />
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/dashboard/talent'); }} className="rf-mobile-nav-green-link">
                          <span>Talent Workspace</span>
                          <ChevronRight size={15} />
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/verification'); }} className="rf-mobile-nav-green-link">
                          <span>Get Verified</span>
                          <ChevronRight size={15} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 4. Why Refeir */}
                  <div className="rf-mobile-nav-section">
                    <button
                      className="rf-mobile-nav-trigger"
                      onClick={() => toggleMobileSection('why-refeir')}
                      aria-expanded={mobileExpandedSection === 'why-refeir'}
                    >
                      <span>Why Refeir</span>
                      <ChevronDown
                        size={16}
                        style={{
                          transform: mobileExpandedSection === 'why-refeir' ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease',
                          color: navTextMuted
                        }}
                      />
                    </button>
                    {mobileExpandedSection === 'why-refeir' && (
                      <div className="rf-mobile-nav-subitems">
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/why-refeir'); }} className="rf-mobile-nav-rich-item">
                          <span className="rf-mobile-nav-rich-title" style={{ fontSize: '1.05rem' }}>Learn about Refeir</span>
                          <span className="rf-mobile-nav-rich-desc">Get to know the Pan-African platform built for trusted referrals and escrow work</span>
                        </button>

                        <div className="rf-mobile-nav-eyebrow">Resources</div>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/success-stories'); }} className="rf-mobile-nav-rich-item">
                          <span className="rf-mobile-nav-rich-title">Success stories</span>
                          <span className="rf-mobile-nav-rich-desc">Discover how teams work strategically to grow</span>
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/protection'); }} className="rf-mobile-nav-rich-item">
                          <span className="rf-mobile-nav-rich-title">Milestone Pay Protection</span>
                          <span className="rf-mobile-nav-rich-desc">Learn how Trust Vault secures every project</span>
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/reviews'); }} className="rf-mobile-nav-rich-item">
                          <span className="rf-mobile-nav-rich-title">Refeir Reviews (4.9/5.0)</span>
                          <span className="rf-mobile-nav-rich-desc">See what it’s like to collaborate on Refeir</span>
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/demo-tour'); }} className="rf-mobile-nav-rich-item">
                          <span className="rf-mobile-nav-rich-title">Cross-Border Demo Tour</span>
                          <span className="rf-mobile-nav-rich-desc">Explore how payouts work across 54 nations</span>
                        </button>

                        <div className="rf-mobile-nav-eyebrow">What’s New</div>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/countries'); }} className="rf-mobile-nav-rich-item">
                          <span className="rf-mobile-nav-rich-title">54 African Countries Hub</span>
                          <span className="rf-mobile-nav-rich-desc">Regional hubs, currencies &amp; compliance</span>
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/about'); }} className="rf-mobile-nav-rich-item">
                          <span className="rf-mobile-nav-rich-title">About Refeir &amp; Leadership</span>
                          <span className="rf-mobile-nav-rich-desc">Fair opportunities across the continent</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 5. Pricing (Direct link) */}
                  <div className="rf-mobile-nav-section">
                    <button
                      className="rf-mobile-nav-trigger"
                      onClick={() => { setShowMobileDrawer(false); onNavigate('/pricing'); }}
                    >
                      <span>Pricing</span>
                    </button>
                  </div>

                  {/* 6. Business (Direct link) */}
                  <div className="rf-mobile-nav-section">
                    <button
                      className="rf-mobile-nav-trigger"
                      onClick={() => { setShowMobileDrawer(false); onNavigate('/business'); }}
                    >
                      <span>Business</span>
                    </button>
                  </div>

                  {/* 7. Resources */}
                  <div className="rf-mobile-nav-section">
                    <button
                      className="rf-mobile-nav-trigger"
                      onClick={() => toggleMobileSection('resources')}
                      aria-expanded={mobileExpandedSection === 'resources'}
                    >
                      <span>Resources</span>
                      <ChevronDown
                        size={16}
                        style={{
                          transform: mobileExpandedSection === 'resources' ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease',
                          color: navTextMuted
                        }}
                      />
                    </button>
                    {mobileExpandedSection === 'resources' && (
                      <div className="rf-mobile-nav-subitems">
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/tools'); }} className="rf-mobile-nav-rich-item">
                          <span className="rf-mobile-nav-rich-title">Free Business Tools</span>
                          <span className="rf-mobile-nav-rich-desc">Calculators, generators &amp; contract helpers</span>
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/catalog'); }} className="rf-mobile-nav-rich-item">
                          <span className="rf-mobile-nav-rich-title">Project Catalog</span>
                          <span className="rf-mobile-nav-rich-desc">Fixed-price deliverables ready to book</span>
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/ai-wizards'); }} className="rf-mobile-nav-rich-item">
                          <span className="rf-mobile-nav-rich-title">AI Studios &amp; Wizards</span>
                          <span className="rf-mobile-nav-rich-desc">Vetted AI engineers, agents &amp; creative specialists</span>
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/blog'); }} className="rf-mobile-nav-rich-item">
                          <span className="rf-mobile-nav-rich-title">Refeir Blog &amp; Guides</span>
                          <span className="rf-mobile-nav-rich-desc">Playbooks for African remote teams &amp; scouts</span>
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/community'); }} className="rf-mobile-nav-rich-item">
                          <span className="rf-mobile-nav-rich-title">Community Hub</span>
                          <span className="rf-mobile-nav-rich-desc">Connect with Scouts, Talent &amp; Agencies</span>
                        </button>
                        <button onClick={() => { setShowMobileDrawer(false); onNavigate('/help'); }} className="rf-mobile-nav-rich-item">
                          <span className="rf-mobile-nav-rich-title">Help &amp; Support Center</span>
                          <span className="rf-mobile-nav-rich-desc">Policies, Trust &amp; Safety, and account help</span>
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                /* Logged-In User Role Navigation */
                currentUser.active_role === 'TALENT' ? (
                  <>
                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => { setShowMobileDrawer(false); onNavigate('/dashboard/talent'); }}
                      >
                        <span>Dashboard</span>
                      </button>
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => toggleMobileSection('journey')}
                        aria-expanded={mobileExpandedSection === 'journey'}
                      >
                        <span>My Journey</span>
                        <ChevronDown
                          size={16}
                          style={{
                            transform: mobileExpandedSection === 'journey' ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.2s ease',
                            color: navTextMuted
                          }}
                        />
                      </button>
                      {mobileExpandedSection === 'journey' && (
                        <div className="rf-mobile-nav-subitems">
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/connect'); }} className="rf-mobile-nav-sublink">Connect</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/jobs'); }} className="rf-mobile-nav-sublink">Job Feeds</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/orders'); }} className="rf-mobile-nav-sublink">Orders</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/my-services'); }} className="rf-mobile-nav-sublink">Gigs</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/profile'); }} className="rf-mobile-nav-sublink">Profile</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/wallet'); }} className="rf-mobile-nav-sublink">Earnings</button>
                        </div>
                      )}
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => toggleMobileSection('scale')}
                        aria-expanded={mobileExpandedSection === 'scale'}
                      >
                        <span>Scale Metrics</span>
                        <ChevronDown
                          size={16}
                          style={{
                            transform: mobileExpandedSection === 'scale' ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.2s ease',
                            color: navTextMuted
                          }}
                        />
                      </button>
                      {mobileExpandedSection === 'scale' && (
                        <div className="rf-mobile-nav-subitems">
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/verification'); }} className="rf-mobile-nav-sublink">Level Overview</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/dashboard/talent'); }} className="rf-mobile-nav-sublink">Endorsements</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/messages'); }} className="rf-mobile-nav-sublink">Contacts</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/pricing'); }} className="rf-mobile-nav-sublink">Program Benefits</button>
                        </div>
                      )}
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => toggleMobileSection('analytics')}
                        aria-expanded={mobileExpandedSection === 'analytics'}
                      >
                        <span>Analytics</span>
                        <ChevronDown
                          size={16}
                          style={{
                            transform: mobileExpandedSection === 'analytics' ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.2s ease',
                            color: navTextMuted
                          }}
                        />
                      </button>
                      {mobileExpandedSection === 'analytics' && (
                        <div className="rf-mobile-nav-subitems">
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/dashboard/talent'); }} className="rf-mobile-nav-sublink">Overview</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/dashboard/talent'); }} className="rf-mobile-nav-sublink">Repeat Service</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/marketplace'); }} className="rf-mobile-nav-sublink">Keyword Research</button>
                        </div>
                      )}
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => { setShowMobileDrawer(false); onNavigate('/messages'); }}
                      >
                        <span>Messages</span>
                      </button>
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => { setShowMobileDrawer(false); onNavigate('/wallet'); }}
                      >
                        <span>Wallet</span>
                      </button>
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => { setShowMobileDrawer(false); onNavigate('/verification'); }}
                      >
                        <span>Verification</span>
                      </button>
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => { setShowMobileDrawer(false); onNavigate('/settings'); }}
                      >
                        <span>Settings</span>
                      </button>
                    </div>

                    <div className="rf-mobile-nav-section" style={{ borderBottom: 'none', paddingTop: '0.5rem' }}>
                      <button
                        onClick={async () => {
                          setShowMobileDrawer(false);
                          await logout();
                          onNavigate('/');
                        }}
                        className="rf-mobile-nav-trigger"
                        style={{ color: '#EF4444' }}
                      >
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                ) : currentUser.active_role === 'SCOUT' ? (
                  <>
                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => { setShowMobileDrawer(false); onNavigate('/dashboard/scout'); }}
                      >
                        <span>Dashboard</span>
                      </button>
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => toggleMobileSection('network')}
                        aria-expanded={mobileExpandedSection === 'network'}
                      >
                        <span>My Network</span>
                        <ChevronDown
                          size={16}
                          style={{
                            transform: mobileExpandedSection === 'network' ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.2s ease',
                            color: navTextMuted
                          }}
                        />
                      </button>
                      {mobileExpandedSection === 'network' && (
                        <div className="rf-mobile-nav-subitems">
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/introductions'); }} className="rf-mobile-nav-sublink">Active Introductions</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/scout-links'); }} className="rf-mobile-nav-sublink">Scout Links & QR</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/profile'); }} className="rf-mobile-nav-sublink">Profile</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/wallet'); }} className="rf-mobile-nav-sublink">Earnings</button>
                        </div>
                      )}
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => toggleMobileSection('pipeline')}
                        aria-expanded={mobileExpandedSection === 'pipeline'}
                      >
                        <span>Pipeline Metrics</span>
                        <ChevronDown
                          size={16}
                          style={{
                            transform: mobileExpandedSection === 'pipeline' ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.2s ease',
                            color: navTextMuted
                          }}
                        />
                      </button>
                      {mobileExpandedSection === 'pipeline' && (
                        <div className="rf-mobile-nav-subitems">
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/conversions'); }} className="rf-mobile-nav-sublink">Conversion Rates</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/telemetry'); }} className="rf-mobile-nav-sublink">Telemetry Logs</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/verification'); }} className="rf-mobile-nav-sublink">Reputation Rank</button>
                        </div>
                      )}
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => { setShowMobileDrawer(false); onNavigate('/telemetry'); }}
                      >
                        <span>Scout Telemetry</span>
                      </button>
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => { setShowMobileDrawer(false); onNavigate('/messages'); }}
                      >
                        <span>Messages</span>
                      </button>
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => { setShowMobileDrawer(false); onNavigate('/wallet'); }}
                      >
                        <span>Wallet</span>
                      </button>
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => { setShowMobileDrawer(false); onNavigate('/verification'); }}
                      >
                        <span>Verification</span>
                      </button>
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => { setShowMobileDrawer(false); onNavigate('/settings'); }}
                      >
                        <span>Settings</span>
                      </button>
                    </div>

                    <div className="rf-mobile-nav-section" style={{ borderBottom: 'none', paddingTop: '0.5rem' }}>
                      <button
                        onClick={async () => {
                          setShowMobileDrawer(false);
                          await logout();
                          onNavigate('/');
                        }}
                        className="rf-mobile-nav-trigger"
                        style={{ color: '#EF4444' }}
                      >
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                ) : (
                  /* Client Role */
                  <>
                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => { setShowMobileDrawer(false); onNavigate('/dashboards'); }}
                      >
                        <span>Dashboard</span>
                      </button>
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => toggleMobileSection('talent-escrow')}
                        aria-expanded={mobileExpandedSection === 'talent-escrow'}
                      >
                        <span>Talent & Escrow</span>
                        <ChevronDown
                          size={16}
                          style={{
                            transform: mobileExpandedSection === 'talent-escrow' ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.2s ease',
                            color: navTextMuted
                          }}
                        />
                      </button>
                      {mobileExpandedSection === 'talent-escrow' && (
                        <div className="rf-mobile-nav-subitems">
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/marketplace'); }} className="rf-mobile-nav-sublink">Browse Marketplace</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/dashboards'); }} className="rf-mobile-nav-sublink">Active Milestones</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/marketplace'); }} className="rf-mobile-nav-sublink">Saved Shortlists</button>
                        </div>
                      )}
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => toggleMobileSection('pulse')}
                        aria-expanded={mobileExpandedSection === 'pulse'}
                      >
                        <span>Project Pulse</span>
                        <ChevronDown
                          size={16}
                          style={{
                            transform: mobileExpandedSection === 'pulse' ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.2s ease',
                            color: navTextMuted
                          }}
                        />
                      </button>
                      {mobileExpandedSection === 'pulse' && (
                        <div className="rf-mobile-nav-subitems">
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/dashboards'); }} className="rf-mobile-nav-sublink">Milestone Approvals</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/dashboards'); }} className="rf-mobile-nav-sublink">Delivery Tracker</button>
                        </div>
                      )}
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => toggleMobileSection('financials')}
                        aria-expanded={mobileExpandedSection === 'financials'}
                      >
                        <span>Financials</span>
                        <ChevronDown
                          size={16}
                          style={{
                            transform: mobileExpandedSection === 'financials' ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.2s ease',
                            color: navTextMuted
                          }}
                        />
                      </button>
                      {mobileExpandedSection === 'financials' && (
                        <div className="rf-mobile-nav-subitems">
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/wallet'); }} className="rf-mobile-nav-sublink">Trust Vault Escrow</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/dashboards'); }} className="rf-mobile-nav-sublink">Invoices & Receipts</button>
                          <button onClick={() => { setShowMobileDrawer(false); onNavigate('/settings'); }} className="rf-mobile-nav-sublink">Billing Methods</button>
                        </div>
                      )}
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => { setShowMobileDrawer(false); onNavigate('/messages'); }}
                      >
                        <span>Messages</span>
                      </button>
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => { setShowMobileDrawer(false); onNavigate('/wallet'); }}
                      >
                        <span>Wallet</span>
                      </button>
                    </div>

                    <div className="rf-mobile-nav-section">
                      <button
                        className="rf-mobile-nav-trigger"
                        onClick={() => { setShowMobileDrawer(false); onNavigate('/settings'); }}
                      >
                        <span>Settings</span>
                      </button>
                    </div>

                    <div className="rf-mobile-nav-section" style={{ borderBottom: 'none', paddingTop: '0.5rem' }}>
                      <button
                        onClick={async () => {
                          setShowMobileDrawer(false);
                          await logout();
                          onNavigate('/');
                        }}
                        className="rf-mobile-nav-trigger"
                        style={{ color: '#EF4444' }}
                      >
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                )
              )}
            </nav>
          </div>

          {/* Pinned Bottom CTA Bar */}
          <div className="rf-mobile-drawer-footer">
            {!currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowMobileDrawer(false);
                    onNavigate('/login');
                  }}
                  className="rf-mobile-footer-login"
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMobileDrawer(false);
                    onNavigate('/signup');
                  }}
                  className="rf-mobile-footer-signup"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    setShowMobileDrawer(false);
                    await logout();
                    onNavigate('/');
                  }}
                  className="rf-mobile-footer-login"
                  style={{ color: '#EF4444' }}
                >
                  Sign out
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMobileDrawer(false);
                    onNavigate(getRoleDashboardPath(currentUser.active_role));
                  }}
                  className="rf-mobile-footer-signup"
                >
                  Go to Workspace
                </button>
              </>
            )}
          </div>
        </aside>
      )}

      {/* =========================================================================
          MY SUPPORT REQUESTS MODAL (For Help Center Navigation)
          ========================================================================= */}
      {showSupportRequestsModal && (
        <div className="rf-modal-backdrop" onClick={() => setShowSupportRequestsModal(false)}>
          <div
            className="rf-modal-content"
            style={{ maxWidth: '580px', padding: '2rem' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(102, 187, 42, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--rf-leaf-green)' }}>
                  <LifeBuoy size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--rf-cream)', margin: 0 }}>My Support Requests</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)' }}>Active dispute inquiries, tickets &amp; milestone reviews</span>
                </div>
              </div>
              <button
                onClick={() => setShowSupportRequestsModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--rf-slate-400)', padding: '0.25rem' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem' }}>
              {/* Ticket 1 */}
              <div style={{ padding: '1rem', borderRadius: 'var(--rf-radius-lg)', background: isDark ? 'rgba(255,255,255,0.03)' : '#F6FAF7', border: '1px solid var(--rf-bg-card-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--rf-leaf-green)' }}>TICKET #REF-8921</span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, background: 'rgba(246,178,26,0.18)', color: '#F6B21A', padding: '0.15rem 0.5rem', borderRadius: '100px' }}>IN REVIEW</span>
                </div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: isDark ? 'var(--rf-cream)' : '#0F2E1B', marginBottom: '0.25rem' }}>
                  Milestone Escrow Inspection &amp; Sign-off Inquiry
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', display: 'flex', justifyContent: 'space-between' }}>
                  <span>Project: FinTech Mobile Gateway UI</span>
                  <span>Updated 2h ago</span>
                </div>
              </div>

              {/* Ticket 2 */}
              <div style={{ padding: '1rem', borderRadius: 'var(--rf-radius-lg)', background: isDark ? 'rgba(255,255,255,0.03)' : '#F6FAF7', border: '1px solid var(--rf-bg-card-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--rf-leaf-green)' }}>TICKET #REF-8452</span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, background: 'rgba(102,187,42,0.18)', color: 'var(--rf-leaf-green)', padding: '0.15rem 0.5rem', borderRadius: '100px' }}>RESOLVED</span>
                </div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: isDark ? 'var(--rf-cream)' : '#0F2E1B', marginBottom: '0.25rem' }}>
                  Commercial Bank Payout Settlement Confirmation
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', display: 'flex', justifyContent: 'space-between' }}>
                  <span>Wallet: USD to NGN Direct Wire</span>
                  <span>Resolved Yesterday</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  setShowSupportRequestsModal(false);
                  onNavigate('/disputes');
                }}
                className="rf-btn rf-btn-secondary"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                <ShieldCheck size={16} />
                <span>Open Resolution Center</span>
              </button>

              <button
                onClick={() => {
                  setShowSupportRequestsModal(false);
                  onNavigate('/contact');
                }}
                className="rf-btn rf-btn-primary"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                <Send size={16} />
                <span>Submit New Ticket</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upwork-Standard Sign In / Sign Up Popup */}
      <AuthModal
        isOpen={showLoginModal || showSignupModal}
        initialMode={showSignupModal ? 'SIGNUP' : 'LOGIN'}
        onClose={() => {
          setShowLoginModal(false);
          setShowSignupModal(false);
        }}
        onSuccess={role => {
          onNavigate(role === 'ADMIN' ? '/admin' : role === 'CLIENT' ? '/dashboards' : role === 'TALENT' ? '/connect' : '/jobs');
        }}
        onNavigate={onNavigate}
      />
    </>
  );
};
