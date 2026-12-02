import React, { useEffect, useRef, useState } from 'react';
import {
  Aperture,
  Bell,
  Briefcase,
  DollarSign,
  HelpCircle,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Settings,
  Sun,
  TrendingUp,
  User,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { useTheme } from '../../context/ThemeContext';
import { UserRole } from '../../types';
import '../../styles/app-rail.css';

interface AppRailNavProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const AppRailNav: React.FC<AppRailNavProps> = ({ currentPath, onNavigate }) => {
  const { currentUser, logout, switchRole } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    unreadMessagesCount
  } = useNotification();

  const [openMenu, setOpenMenu] = useState<'account' | 'notifications' | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const railRef = useRef<HTMLElement>(null);

  const basePath = currentPath.split('?')[0];
  const activeRole = currentUser?.active_role;

  const dashboardPath =
    activeRole === 'CLIENT'
      ? '/dashboard/client'
      : activeRole === 'SCOUT'
        ? '/dashboard/scout'
        : '/dashboard/talent';

  const contractsPath = activeRole === 'SCOUT' ? '/introductions' : dashboardPath;

  const navItems = [
    { id: 'search', label: 'Search', icon: Search, path: '/marketplace', match: ['/marketplace'] },
    { id: 'home', label: 'Home', icon: Home, path: '/jobs', match: ['/jobs'] },
    {
      id: 'messages',
      label: 'Messages',
      icon: MessageSquare,
      path: '/messages',
      match: ['/messages'],
      badge: unreadMessagesCount
    },
    {
      id: 'opportunities',
      label: 'Opportunities',
      icon: TrendingUp,
      path: dashboardPath,
      match: ['/dashboard', '/dashboard/talent', '/dashboard/scout', '/dashboard/client']
    },
    {
      id: 'contracts',
      label: 'Contracts',
      icon: Briefcase,
      path: contractsPath,
      match: ['/introductions', '/projects']
    },
    { id: 'finances', label: 'Finances', icon: DollarSign, path: '/wallet', match: ['/wallet'] },
    {
      id: 'ai',
      label: 'Refeir AI',
      icon: Aperture,
      path: '/ai-wizards',
      match: ['/ai-wizards', '/ai-studios', '/ai-agents']
    }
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
        setMobileDrawerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const initials = currentUser
    ? `${currentUser.first_name?.charAt(0) || ''}${currentUser.last_name?.charAt(0) || ''}`.toUpperCase() || 'R'
    : 'R';

  const displayName = currentUser
    ? `${currentUser.first_name} ${currentUser.last_name}`.trim()
    : 'Refeir Member';

  const isItemActive = (match: string[]) =>
    match.some(m => basePath === m || (m !== '/' && basePath.startsWith(`${m}/`)));

  const go = (path: string) => {
    setOpenMenu(null);
    setMobileDrawerOpen(false);
    onNavigate(path);
  };

  return (
    <aside className="rf-rail" ref={railRef} aria-label="Workspace navigation">
      {/* Mobile Top Bar (< 768px) */}
      <div className="rf-rail-mobile-left">
        <button
          type="button"
          className="rf-rail-brand"
          onClick={() => go('/jobs')}
          aria-label="Refeir Open Jobs"
        >
          Rf
        </button>
        <button
          type="button"
          className="rf-rail-icon-btn"
          onClick={() => setMobileDrawerOpen(v => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileDrawerOpen}
        >
          {mobileDrawerOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <div className="rf-rail-mobile-right">
        <button
          type="button"
          className="rf-rail-icon-btn"
          onClick={() => go('/marketplace')}
          aria-label="Search marketplace"
        >
          <Search size={18} />
        </button>
        <button
          type="button"
          className="rf-rail-icon-btn"
          onClick={() => setOpenMenu(v => (v === 'notifications' ? null : 'notifications'))}
          aria-label="Notifications"
        >
          <Bell size={18} />
          {unreadCount > 0 && <span className="rf-rail-dot" />}
        </button>
        <button
          type="button"
          className="rf-rail-avatar-btn"
          onClick={() => setOpenMenu(v => (v === 'account' ? null : 'account'))}
          aria-label="Account menu"
        >
          {currentUser?.avatar_url ? (
            <img src={currentUser.avatar_url} alt={displayName} />
          ) : (
            <span>{initials}</span>
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <>
          <div className="rf-rail-drawer-backdrop" onClick={() => setMobileDrawerOpen(false)} />
          <div className="rf-rail-drawer" role="navigation" aria-label="Mobile workspace links">
            {navItems.map(item => {
              const Icon = item.icon;
              const active = isItemActive(item.match);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.path)}
                  className={`rf-rail-drawer-btn ${active ? 'is-active' : ''}`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => go('/help')}
              className={`rf-rail-drawer-btn ${basePath === '/help' ? 'is-active' : ''}`}
            >
              <HelpCircle size={16} />
              <span>Help</span>
            </button>
          </div>
        </>
      )}

      {/* Desktop Left Vertical Rail (>= 768px) */}
      <div className="rf-rail-desktop">
        <div className="rf-rail-top">
          <button
            type="button"
            className="rf-rail-brand"
            onClick={() => go('/jobs')}
            aria-label="Refeir Open Jobs"
            title="Refeir"
          >
            Rf
          </button>

          <button
            type="button"
            className="rf-rail-avatar-btn"
            onClick={() => setOpenMenu(v => (v === 'account' ? null : 'account'))}
            aria-label="Account menu"
            title={displayName}
          >
            {currentUser?.avatar_url ? (
              <img src={currentUser.avatar_url} alt={displayName} />
            ) : (
              <span>{initials}</span>
            )}
          </button>

          <nav className="rf-rail-nav" aria-label="Primary">
            {navItems.map(item => {
              const Icon = item.icon;
              const active = isItemActive(item.match);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.path)}
                  className={`rf-rail-item ${active ? 'is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  <span className="rf-rail-item-icon">
                    <Icon size={18} strokeWidth={active ? 2.2 : 1.75} />
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="rf-rail-dot" />
                    )}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="rf-rail-bottom">
          <button
            type="button"
            className="rf-rail-icon-btn"
            onClick={() => setOpenMenu(v => (v === 'notifications' ? null : 'notifications'))}
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && <span className="rf-rail-dot" />}
          </button>

          <button
            type="button"
            className="rf-rail-icon-btn"
            onClick={() => go('/help')}
            aria-label="Help center"
            title="Help"
          >
            <HelpCircle size={18} />
          </button>
        </div>
      </div>

      {/* Account Popover */}
      {openMenu === 'account' && (
        <div className="rf-rail-popover" role="dialog" aria-label="Account menu">
          <div className="rf-rail-pop-head">
            <div>
              <div className="rf-rail-pop-name">{displayName}</div>
              <div className="rf-rail-pop-sub">{currentUser?.email}</div>
            </div>
          </div>

          {currentUser && currentUser.roles.length > 0 && (
            <div className="rf-rail-pop-roles">
              {(['TALENT', 'SCOUT', 'CLIENT'] as UserRole[])
                .filter(r => currentUser.roles.includes(r))
                .map(role => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      switchRole(role);
                      setOpenMenu(null);
                    }}
                    className={`rf-rail-role-chip ${currentUser.active_role === role ? 'is-active' : ''}`}
                  >
                    {role}
                  </button>
                ))}
            </div>
          )}

          <button type="button" className="rf-rail-pop-item" onClick={() => go('/account/profile')}>
            <User size={15} />
            <span>My Profile</span>
          </button>
          <button type="button" className="rf-rail-pop-item" onClick={() => go('/account-settings')}>
            <Settings size={15} />
            <span>Account Settings</span>
          </button>
          <button
            type="button"
            className="rf-rail-pop-item"
            onClick={() => toggleTheme()}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
          <button
            type="button"
            className="rf-rail-pop-item is-danger"
            onClick={() => {
              setOpenMenu(null);
              logout();
              onNavigate('/');
            }}
          >
            <LogOut size={15} />
            <span>Log out</span>
          </button>
        </div>
      )}

      {/* Notifications Popover */}
      {openMenu === 'notifications' && (
        <div className="rf-rail-popover is-bottom" role="dialog" aria-label="Notifications">
          <div className="rf-rail-pop-head">
            <span className="rf-rail-pop-name">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                className="rf-jb-side-link"
                onClick={markAllAsRead}
              >
                Mark all read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="rf-rail-pop-sub" style={{ padding: '0.5rem 0' }}>
              You are all caught up.
            </div>
          ) : (
            notifications.slice(0, 6).map(n => (
              <button
                key={n.id}
                type="button"
                className={`rf-rail-notif-item ${!n.read ? 'is-unread' : ''}`}
                onClick={() => {
                  markAsRead(n.id);
                  if (n.link) go(n.link);
                }}
              >
                <span className="rf-rail-notif-title">{n.title}</span>
                <span className="rf-rail-notif-body">{n.message}</span>
              </button>
            ))
          )}
        </div>
      )}
    </aside>
  );
};
