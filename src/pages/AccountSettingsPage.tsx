import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { StatementOfAccountModal } from '../components/wallet/StatementOfAccountModal';
import { AddPayoutMethodModal } from '../components/wallet/AddPayoutMethodModal';
import { RefeirAiIcon } from '../components/common/RefeirAiIcon';
import { RefeirLogo } from '../components/common/RefeirLogo';
import { TAX_JURISDICTIONS, getTaxJurisdiction } from '../data/taxJurisdictions';
import { TaxIdType, TaxBusinessType } from '../types';
import {
  User,
  Lock,
  Bell,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Phone,
  Globe,
  MapPin,
  Save,
  Key,
  Smartphone,
  LogOut,
  ChevronRight,
  ArrowRight,
  Shield,
  FileCheck,
  Eye,
  EyeOff,
  FileText,
  Percent,
  Building,
  Coins,
  Star,
  Plus,
  Trash2,
  Download,
  Check,
  Pencil,
  AlertCircle,
  Settings,
  Calendar,
  ChevronDown,
  ChevronUp,
  MoreHorizontal,
  Search,
  SlidersHorizontal,
  HelpCircle,
  Code2,
  CreditCard,
  Users,
  BadgeCheck,
  Copy,
  ArrowUpRight,
} from 'lucide-react';

interface AccountSettingsPageProps {
  onNavigate?: (path: string) => void;
  currentPath?: string;
}

interface TeamMemberRecord {
  id: string;
  name: string;
  email: string;
  team: string;
  roles: string[];
  isDefaultAi?: boolean;
  roleSummary?: string;
}

type SettingsSection = 'ALL' | 'BILLING' | 'MY_INFO' | 'PASSWORD_SECURITY' | 'TEAMS' | 'MEMBERSHIP' | 'REFEIR_MCP' | 'REFEIR_BADGE' | 'IDENTITY_VERIFICATION' | 'NOTIFICATION_SETTINGS' | 'TAX_INFO' | 'CONNECTED_SERVICES' | 'PERSONAL' | 'SECURITY' | 'NOTIFICATIONS' | 'VERIFICATION' | 'TAX' | 'PAYOUT';

export const AccountSettingsPage: React.FC<AccountSettingsPageProps> = ({ onNavigate = () => {}, currentPath = '' }) => {
  const { currentUser, updateProfile, logout } = useAuth();
  const { getUserWallet, setDefaultPayoutMethod, deletePayoutMethod } = useMarketplace();
  const { showToast, addAppNotification } = useNotification();

  const [activeSection, setActiveSection] = useState<SettingsSection>(() => {
    const query = (currentPath || window.location.search || '').toLowerCase();
    if (query.includes('tab=billing')) return 'BILLING';
    if (query.includes('tab=my-info') || query.includes('tab=personal')) return 'MY_INFO';
    if (query.includes('tab=security') || query.includes('tab=password')) return 'PASSWORD_SECURITY';
    if (query.includes('tab=teams')) return 'TEAMS';
    if (query.includes('tab=membership')) return 'MEMBERSHIP';
    if (query.includes('tab=mcp')) return 'REFEIR_MCP';
    if (query.includes('tab=badge')) return 'REFEIR_BADGE';
    if (query.includes('tab=identity') || query.includes('tab=verification')) return 'IDENTITY_VERIFICATION';
    if (query.includes('tab=notifications')) return 'NOTIFICATION_SETTINGS';
    if (query.includes('tab=tax')) return 'TAX_INFO';
    if (query.includes('tab=connected')) return 'CONNECTED_SERVICES';
    return 'MY_INFO';
  });
  useEffect(() => {
    const query = (currentPath || '').toLowerCase();
    if (query.includes('tab=teams')) setActiveSection('TEAMS');
    else if (query.includes('tab=membership')) setActiveSection('MEMBERSHIP');
    else if (query.includes('tab=badge')) setActiveSection('REFEIR_BADGE');
  }, [currentPath]);
  const [badgeButtonTheme, setBadgeButtonTheme] = useState<'dark' | 'light'>('dark');
  const [taxInfoUnlocked, setTaxInfoUnlocked] = useState(false);
  const [taxPasswordInput, setTaxPasswordInput] = useState('');
  const [taxResidenceForm, setTaxResidenceForm] = useState({
    country: '',
    address1: '',
    address2: '',
    city: '',
    postalCode: '',
  });
  const [notifTab, setNotifTab] = useState<'MESSAGES' | 'EMAIL_UPDATES'>('MESSAGES');
  const [msgNotifSettings, setMsgNotifSettings] = useState({
    desktopShow: 'All activity',
    desktopSound: true,
    desktopCounter: 'All activity',
    mobileShow: 'All activity',
    mobileCounter: 'All activity',
    emailActivity: 'All activity',
    emailFrequency: 'Every 15 minutes',
    emailOnlyOffline: false,
  });
  const [emailUpdateRecruitingScope, setEmailUpdateRecruitingScope] = useState('Only jobs I post');
  const [emailUpdateContractsScope, setEmailUpdateContractsScope] = useState('Only talents I hire');
  const [emailUpdateChecks, setEmailUpdateChecks] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('refeir_email_update_prefs_v1');
      if (raw) return JSON.parse(raw);
    } catch {}
    return {};
  });
  useEffect(() => {
    try {
      localStorage.setItem('refeir_email_update_prefs_v1', JSON.stringify(emailUpdateChecks));
    } catch {}
  }, [emailUpdateChecks]);
  const [memberSearch, setMemberSearch] = useState('');
  const [memberTeamFilter, setMemberTeamFilter] = useState('All teams');
  const [memberTeamSearch, setMemberTeamSearch] = useState('');
  const [memberSortBy, setMemberSortBy] = useState('Most recent');
  const [openMemberDropdown, setOpenMemberDropdown] = useState<'TEAM' | 'SORT' | null>(null);
  const [openMemberActionId, setOpenMemberActionId] = useState<string | null>(null);
  const [memberActionMenuPos, setMemberActionMenuPos] = useState<{
    top?: number;
    bottom?: number;
    left: number;
    width: number;
  } | null>(null);
  const [selectedMemberDetail, setSelectedMemberDetail] = useState<TeamMemberRecord | null>(null);
  const memberActionTriggerRef = useRef<HTMLButtonElement | null>(null);
  const memberActionMenuRef = useRef<HTMLDivElement | null>(null);
  const memberFiltersRef = useRef<HTMLDivElement | null>(null);
  const [showMemberFilterModal, setShowMemberFilterModal] = useState(false);
  const [memberFilterUserType, setMemberFilterUserType] = useState('User type');
  const [memberFilterFromDate, setMemberFilterFromDate] = useState('');
  const [memberFilterToDate, setMemberFilterToDate] = useState('');
  const [memberFilterRoles, setMemberFilterRoles] = useState<string[]>([]);
  const [pendingInvites, setPendingInvites] = useState<{ id: string; email: string; role: string }[]>([]);
  const [showInviteMemberModal, setShowInviteMemberModal] = useState(false);
  const [inviteMemberEmail, setInviteMemberEmail] = useState('');
  const [teamsSubTab, setTeamsSubTab] = useState<'TEAMS' | 'MEMBERS' | 'INVITATIONS' | 'COMPANY'>('TEAMS');
  const [teamsList, setTeamsList] = useState<{ id: string; name: string; members: number }[]>([]);
  const [creatingTeamInline, setCreatingTeamInline] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [showStatementModal, setShowStatementModal] = useState(false);
  const [showAddPayoutModal, setShowAddPayoutModal] = useState(false);
  const [isAddingBillingMethod, setIsAddingBillingMethod] = useState(false);
  const [selectedBillingMethodType, setSelectedBillingMethodType] = useState<'card' | null>(null);
  const [companyName, setCompanyName] = useState(() => `${currentUser?.first_name || 'Taylor'} ${currentUser?.last_name || 'Tamunotonye'}`.trim());
  const [aiTrainingOptIn, setAiTrainingOptIn] = useState(true);
  const [editingInfoBlock, setEditingInfoBlock] = useState<'ACCOUNT' | 'COMPANY' | 'CONTACTS' | null>(null);
  const [googleLoginConnected, setGoogleLoginConnected] = useState(true);
  const [appleLoginConnected, setAppleLoginConnected] = useState(false);
  const [changingPasswordInline, setChangingPasswordInline] = useState(false);
  const [twoStepPrefs, setTwoStepPrefs] = useState({
    mobileApp: true,
    sms: true,
    authenticator: true,
    emailPasscode: true,
  });

  const userId = currentUser ? currentUser.id : 'user-sarah';
  const wallet = getUserWallet(userId);
  const activeRole = (currentUser?.active_role || 'CLIENT').toUpperCase();
  const isClient = activeRole === 'CLIENT';
  const isTalent = activeRole === 'TALENT';
  const isScout = activeRole === 'SCOUT';
  const isAgency = activeRole === 'AGENCY';

  const closeMemberActionMenu = useCallback(() => {
    setOpenMemberActionId(null);
    setMemberActionMenuPos(null);
    memberActionTriggerRef.current = null;
  }, []);

  const computeMemberActionMenuPos = useCallback((buttonEl: HTMLButtonElement) => {
    const rect = buttonEl.getBoundingClientRect();
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const margin = 8;
    const width = Math.min(212, Math.max(160, viewportW - margin * 2));
    const estimatedHeight = 112;
    const left = Math.max(margin, Math.min(rect.right - width, viewportW - width - margin));
    const spaceBelow = viewportH - rect.bottom - margin;
    const spaceAbove = rect.top - margin;

    if (spaceBelow < estimatedHeight + 8 && spaceAbove >= estimatedHeight + 8) {
      return {
        bottom: Math.max(margin, viewportH - rect.top + 8),
        left,
        width,
      };
    }

    return {
      top: Math.max(margin, Math.min(rect.bottom + 8, viewportH - estimatedHeight - margin)),
      left,
      width,
    };
  }, []);

  useEffect(() => {
    if (!openMemberActionId) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (memberActionMenuRef.current?.contains(target)) return;
      if (memberActionTriggerRef.current?.contains(target)) return;
      closeMemberActionMenu();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const trigger = memberActionTriggerRef.current;
        closeMemberActionMenu();
        trigger?.focus();
      }
    };

    const handleReposition = () => {
      const trigger = memberActionTriggerRef.current;
      if (!trigger || !document.body.contains(trigger)) {
        closeMemberActionMenu();
        return;
      }
      const rect = trigger.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight || rect.right < 0 || rect.left > window.innerWidth) {
        closeMemberActionMenu();
        return;
      }
      setMemberActionMenuPos(computeMemberActionMenuPos(trigger));
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [openMemberActionId, closeMemberActionMenu, computeMemberActionMenuPos]);

  useEffect(() => {
    if (!openMemberDropdown) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (target && memberFiltersRef.current?.contains(target)) return;
      setOpenMemberDropdown(null);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMemberDropdown(null);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMemberDropdown]);

  useEffect(() => {
    closeMemberActionMenu();
    setOpenMemberDropdown(null);
  }, [teamsSubTab, activeSection, closeMemberActionMenu]);

  useEffect(() => {
    if (activeSection === 'TEAMS' && !isClient && !isAgency) {
      setActiveSection('MY_INFO');
    }
  }, [activeSection, isClient, isAgency]);

  // Personal Information State
  const [personalForm, setPersonalForm] = useState({
    first_name: currentUser?.first_name || 'Chidi',
    last_name: currentUser?.last_name || 'Eze',
    email: currentUser?.email || 'chidi@refeir.africa',
    phone: currentUser?.phone || '+234 803 123 4567',
    country: currentUser?.country || 'Nigeria',
    city: currentUser?.city || 'Lagos',
    primary_language: currentUser?.primary_language || 'English',
    timezone: currentUser?.timezone || 'Africa/Lagos'
  });

  // Tax & Statutory State
  const [taxForm, setTaxForm] = useState({
    tax_country: currentUser?.tax_country || currentUser?.country || 'Nigeria',
    tax_id_type: currentUser?.tax_id_type || (currentUser?.country === 'Nigeria' ? 'NIGERIA_TIN' : 'INTERNATIONAL_TAX_ID'),
    tax_id_number: currentUser?.tax_id_number || (currentUser?.country === 'Nigeria' ? '23891024-0001' : ''),
    tax_business_type: currentUser?.tax_business_type || 'INDIVIDUAL_FREELANCER',
    registered_company_rc: currentUser?.registered_company_rc || '',
    vat_registered: currentUser?.vat_registered || false,
    vat_id_number: currentUser?.vat_id_number || ''
  });

  // Security State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  // Notification Preferences State
  const [notifPrefs, setNotifPrefs] = useState({
    escrowAlerts: true,
    messagePush: true,
    scoutCommissionAlerts: true,
    securityEmails: true,
    weeklyDigest: false
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 500));

    updateProfile({
      first_name: personalForm.first_name,
      last_name: personalForm.last_name,
      email: personalForm.email,
      phone: personalForm.phone,
      country: personalForm.country,
      city: personalForm.city,
      primary_language: personalForm.primary_language,
      timezone: personalForm.timezone
    });

    setIsSaving(false);
    showToast('Personal Information Updated', 'Your legal contact and identity details have been saved.', 'SUCCESS');
    addAppNotification({
      title: 'Personal Info Updated',
      message: 'Your account contact and personal details were modified successfully.',
      type: 'INFO',
      category: 'SYSTEM'
    });
  };

  const handleSaveTax = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 500));

    updateProfile({
      tax_country: taxForm.tax_country,
      tax_id_type: taxForm.tax_id_type as any,
      tax_id_number: taxForm.tax_id_number,
      tax_business_type: taxForm.tax_business_type as any,
      registered_company_rc: taxForm.registered_company_rc || undefined,
      vat_registered: taxForm.vat_registered,
      vat_id_number: taxForm.vat_id_number || undefined
    });

    setIsSaving(false);
    showToast('Tax Profile Updated', `Your ${taxForm.tax_country} tax configuration has been updated.`, 'SUCCESS');
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword !== confirmPassword) {
      showToast('Password Mismatch', 'New password and confirmation do not match.', 'ERROR');
      return;
    }
    if (newPassword.length < 8) {
      showToast('Password Too Short', 'Password must be at least 8 characters long.', 'WARNING');
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    showToast('Password Updated', 'Your account credentials have been securely updated.', 'SUCCESS');
  };

  const handleSaveNotifications = () => {
    showToast('Notification Preferences Saved', 'Your real-time alert preferences have been applied.', 'SUCCESS');
  };

  if (activeSection === 'TEAMS' && (isClient || isAgency)) {
    const teamTabs: { id: 'TEAMS' | 'MEMBERS' | 'INVITATIONS' | 'COMPANY'; label: string }[] = [
      { id: 'TEAMS', label: 'Teams' },
      { id: 'MEMBERS', label: 'Members' },
      { id: 'INVITATIONS', label: 'Invitations' },
      { id: 'COMPANY', label: isAgency ? 'Agency settings' : 'Company settings' },
    ];

    return (
      <div style={{ minHeight: '100vh', background: 'var(--rf-bg-base)', padding: '2rem 1.25rem 4rem' }}>
        <div style={{ maxWidth: '1160px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          <div>
            <button
              type="button"
              onClick={() => setActiveSection('BILLING')}
              style={{
                border: 0,
                background: 'transparent',
                color: 'var(--rf-cream)',
                padding: 0,
                fontFamily: 'inherit',
                fontSize: '0.88rem',
                fontWeight: 500,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                cursor: 'pointer',
              }}
            >
              <span>&lt;</span>
              <span>Back to settings</span>
            </button>
          </div>

          {/* Horizontal Sub-tabs */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1.75rem',
              borderBottom: '1px solid var(--rf-navy-border)',
              overflowX: 'auto',
            }}
          >
            {teamTabs.map(tab => {
              const active = teamsSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTeamsSubTab(tab.id)}
                  style={{
                    border: 0,
                    borderBottom: active ? '2.5px solid var(--rf-cream)' : '2.5px solid transparent',
                    background: 'transparent',
                    color: active ? 'var(--rf-cream)' : 'var(--rf-slate-400)',
                    padding: '0.55rem 0 0.75rem',
                    fontFamily: 'inherit',
                    fontSize: '0.96rem',
                    fontWeight: active ? 600 : 500,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {teamsSubTab === 'TEAMS' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h1 style={{ margin: 0, fontSize: 'clamp(1.45rem, 2.8vw, 1.85rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                Teams
              </h1>

              {teamsList.length === 0 ? (
                <div
                  style={{
                    background: 'var(--rf-bg-deep)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: '3.75rem 1.5rem',
                    minHeight: '360px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    gap: '1rem',
                  }}
                >
                  {/* Connected Team Avatars SVG */}
                  <svg width="136" height="126" viewBox="0 0 136 126" fill="none" aria-hidden="true">
                    <circle cx="68" cy="64" r="30" stroke="#cbd5e1" strokeWidth="2.5" />
                    {/* Top person */}
                    <circle cx="68" cy="28" r="20" fill="#dcfce7" />
                    <path d="M53 43C56 36 80 36 83 43" fill="#16a34a" />
                    <circle cx="68" cy="24" r="7" fill="#d97706" />
                    <path d="M62 21C62 17 74 17 74 21" fill="#fde047" />
                    {/* Left person */}
                    <circle cx="38" cy="84" r="20" fill="#e2e8f0" />
                    <path d="M23 99C26 92 50 92 53 99" fill="#9333ea" />
                    <circle cx="38" cy="80" r="7" fill="#fdba74" />
                    {/* Right person */}
                    <circle cx="98" cy="84" r="20" fill="#e2e8f0" />
                    <path d="M83 99C86 92 110 92 113 99" fill="#dc2626" />
                    <circle cx="98" cy="80" r="7" fill="#92400e" />
                    {/* Chat bubbles */}
                    <rect x="16" y="28" width="26" height="16" rx="8" fill="#ffffff" stroke="#e2e8f0" />
                    <line x1="22" y1="34" x2="36" y2="34" stroke="#f9a8d4" strokeWidth="2" strokeLinecap="round" />
                    <line x1="22" y1="38" x2="32" y2="38" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
                    <rect x="94" y="28" width="26" height="16" rx="8" fill="#ffffff" stroke="#e2e8f0" />
                    <circle cx="101" cy="36" r="2" fill="#22c55e" />
                    <circle cx="107" cy="36" r="2" fill="#22c55e" />
                    <circle cx="113" cy="36" r="2" fill="#22c55e" />
                  </svg>

                  <h2 style={{ margin: '0.25rem 0 0', fontSize: '1.25rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    Create your first team
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--rf-slate-400)', maxWidth: '460px', lineHeight: 1.5 }}>
                    Invite teammates to streamline hiring, manage contracts, and collaborate in one place.
                  </p>

                  {creatingTeamInline ? (
                    <form
                      onSubmit={e => {
                        e.preventDefault();
                        if (!newTeamName.trim()) return;
                        setTeamsList(prev => [...prev, { id: `${Date.now()}`, name: newTeamName.trim(), members: 1 }]);
                        setNewTeamName('');
                        setCreatingTeamInline(false);
                        showToast('Team Created', 'Your new team workspace is ready.', 'SUCCESS');
                      }}
                      style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', gap: '0.6rem', marginTop: '0.5rem' }}
                    >
                      <input
                        type="text"
                        required
                        value={newTeamName}
                        onChange={e => setNewTeamName(e.target.value)}
                        placeholder="Team name (e.g. Product Design)"
                        style={{
                          padding: '0.55rem 0.9rem',
                          borderRadius: '999px',
                          border: '1px solid var(--rf-navy-border)',
                          background: 'var(--rf-bg-card)',
                          color: 'var(--rf-cream)',
                          fontFamily: 'inherit',
                          fontSize: '16px',
                          minWidth: '220px',
                        }}
                      />
                      <button
                        type="submit"
                        style={{
                          border: 0,
                          borderRadius: '999px',
                          background: '#108a00',
                          color: '#ffffff',
                          padding: '0.58rem 1.25rem',
                          fontFamily: 'inherit',
                          fontSize: '0.88rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Create
                      </button>
                      <button
                        type="button"
                        onClick={() => setCreatingTeamInline(false)}
                        style={{
                          border: '1px solid var(--rf-navy-border)',
                          borderRadius: '999px',
                          background: 'transparent',
                          color: 'var(--rf-cream)',
                          padding: '0.58rem 1.1rem',
                          fontFamily: 'inherit',
                          fontSize: '0.88rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCreatingTeamInline(true)}
                      style={{
                        border: 0,
                        borderRadius: '999px',
                        background: '#108a00',
                        color: '#ffffff',
                        padding: '0.62rem 1.4rem',
                        fontFamily: 'inherit',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        cursor: 'pointer',
                        marginTop: '0.35rem',
                      }}
                    >
                      <Plus size={17} />
                      <span>Create a team</span>
                    </button>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {teamsList.map(team => (
                    <div
                      key={team.id}
                      style={{
                        background: 'var(--rf-bg-card)',
                        border: '1px solid var(--rf-navy-border)',
                        borderRadius: '14px',
                        padding: '1.25rem 1.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '1rem',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '1.02rem', fontWeight: 600, color: 'var(--rf-cream)' }}>{team.name}</div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--rf-slate-400)' }}>{team.members} member</div>
                      </div>
                      <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#108a00' }}>Active</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : teamsSubTab === 'MEMBERS' ? (() => {
            const allMembers: TeamMemberRecord[] = [
              {
                id: 'mem-1',
                name: 'Refrica Recruiter',
                email: '7jnfmyqbcgtbsq4r@sva.internal.refeir.africa',
                team: companyName || 'Taylor Tamunotonye',
                roles: ['REFEIR_AI', 'Recruiter'],
                isDefaultAi: true,
                roleSummary:
                  'Added as a team member by default so Refeir AI (Refrica) can handle talent sourcing, proposal screening, and recruiting for your jobs.',
              },
            ];
            const filteredMembers = allMembers
              .filter(m => {
                const q = memberSearch.trim().toLowerCase();
                if (q && !m.name.toLowerCase().includes(q) && !m.email.toLowerCase().includes(q)) return false;
                if (memberTeamFilter !== 'All teams' && m.team !== memberTeamFilter) return false;
                if (memberFilterRoles.length > 0 && !memberFilterRoles.some(r => m.roles.includes(r))) return false;
                return true;
              })
              .sort((a, b) => {
                if (memberSortBy === 'A to Z') return a.name.localeCompare(b.name);
                if (memberSortBy === 'Z to A') return b.name.localeCompare(a.name);
                return 0;
              });
            const activeActionMember = openMemberActionId
              ? filteredMembers.find(m => m.id === openMemberActionId) || null
              : null;

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                  <h1 style={{ margin: 0, fontSize: 'clamp(1.45rem, 2.8vw, 1.85rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    Members
                  </h1>
                  <button
                    type="button"
                    onClick={() => setTeamsSubTab('INVITATIONS')}
                    style={{
                      border: 0,
                      borderRadius: '999px',
                      background: '#108a00',
                      color: '#ffffff',
                      padding: '0.62rem 1.4rem',
                      fontFamily: 'inherit',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Invite Members
                  </button>
                </div>

                {/* Filter & Search Bar */}
                <div
                  ref={memberFiltersRef}
                  className="rf-members-filter-bar"
                  style={{ display: 'flex', alignItems: 'flex-end', flexWrap: 'wrap', gap: '0.9rem' }}
                >
                  {/* Search by name or email */}
                  <div style={{ flex: '2 1 250px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Search by name or email
                    </span>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.55rem',
                        border: '1px solid var(--rf-navy-border)',
                        borderRadius: '999px',
                        padding: '0.5rem 0.95rem',
                        background: 'var(--rf-bg-card)',
                      }}
                    >
                      <Search size={16} color="var(--rf-slate-400)" style={{ flexShrink: 0 }} />
                      <input
                        type="text"
                        className="rf-members-search-input"
                        value={memberSearch}
                        onChange={e => setMemberSearch(e.target.value)}
                        placeholder="Search by name or email"
                        style={{
                          border: 0,
                          outline: 'none',
                          background: 'transparent',
                          color: 'var(--rf-cream)',
                          fontFamily: 'inherit',
                          fontSize: '0.9rem',
                          width: '100%',
                          minWidth: 0,
                        }}
                      />
                    </div>
                  </div>

                  {/* Team Dropdown */}
                  <div style={{ position: 'relative', flex: '2 1 230px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>Team</span>
                    <button
                      type="button"
                      onClick={() => {
                        closeMemberActionMenu();
                        setMemberTeamSearch('');
                        setOpenMemberDropdown(prev => (prev === 'TEAM' ? null : 'TEAM'));
                      }}
                      style={{
                        width: '100%',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        padding: '0.55rem 0.95rem',
                        borderRadius: '10px',
                        border: openMemberDropdown === 'TEAM' ? '1.5px solid var(--rf-cream)' : '1px solid var(--rf-navy-border)',
                        background: 'var(--rf-bg-card)',
                        color: 'var(--rf-cream)',
                        fontFamily: 'inherit',
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                      }}
                    >
                      <span>{memberTeamFilter === 'All teams' ? 'Team' : memberTeamFilter}</span>
                      {openMemberDropdown === 'TEAM' ? <ChevronUp size={16} /> : <ChevronDown size={16} color="var(--rf-slate-400)" />}
                    </button>

                    {openMemberDropdown === 'TEAM' && (
                      <div
                        style={{
                          position: 'absolute',
                          top: 'calc(100% + 6px)',
                          left: 0,
                          width: 'min(280px, calc(100vw - 2rem))',
                          maxWidth: 'calc(100vw - 2rem)',
                          background: 'var(--rf-bg-card)',
                          border: '1px solid var(--rf-navy-border)',
                          borderRadius: '14px',
                          boxShadow: '0 14px 36px rgba(15, 23, 42, 0.16)',
                          padding: '0.85rem',
                          zIndex: 30,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.65rem',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            border: '1px solid var(--rf-cream)',
                            borderRadius: '999px',
                            padding: '0.42rem 0.85rem',
                            background: 'var(--rf-bg-deep)',
                          }}
                        >
                          <Search size={15} color="var(--rf-slate-400)" />
                          <input
                            type="text"
                            className="rf-members-search-input"
                            value={memberTeamSearch}
                            onChange={e => setMemberTeamSearch(e.target.value)}
                            placeholder="Search"
                            style={{
                              border: 0,
                              outline: 'none',
                              background: 'transparent',
                              color: 'var(--rf-cream)',
                              fontFamily: 'inherit',
                              fontSize: '0.88rem',
                              width: '100%',
                              minWidth: 0,
                            }}
                          />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                          {['All teams', companyName || 'Taylor Tamunotonye']
                            .filter(opt => opt.toLowerCase().includes(memberTeamSearch.trim().toLowerCase()))
                            .map(opt => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  setMemberTeamFilter(opt);
                                  setOpenMemberDropdown(null);
                                }}
                                style={{
                                  border: 0,
                                  background: memberTeamFilter === opt ? 'rgba(148, 163, 184, 0.14)' : 'transparent',
                                  color: 'var(--rf-cream)',
                                  padding: '0.5rem 0.7rem',
                                  borderRadius: '8px',
                                  fontFamily: 'inherit',
                                  fontSize: '0.9rem',
                                  fontWeight: 500,
                                  textAlign: 'left',
                                  cursor: 'pointer',
                                }}
                              >
                                {opt}
                              </button>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Sorted by Dropdown */}
                  <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>Sorted by</span>
                    <button
                      type="button"
                      onClick={() => {
                        closeMemberActionMenu();
                        setOpenMemberDropdown(prev => (prev === 'SORT' ? null : 'SORT'));
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.65rem',
                        padding: '0.55rem 0.95rem',
                        borderRadius: '10px',
                        border: openMemberDropdown === 'SORT' ? '1.5px solid var(--rf-cream)' : '1px solid var(--rf-navy-border)',
                        background: 'var(--rf-bg-card)',
                        color: 'var(--rf-cream)',
                        fontFamily: 'inherit',
                        fontSize: '0.9rem',
                        minWidth: '130px',
                        cursor: 'pointer',
                      }}
                    >
                      <span>{memberSortBy === 'Most recent' ? 'Sorted by' : memberSortBy}</span>
                      {openMemberDropdown === 'SORT' ? <ChevronUp size={16} /> : <ChevronDown size={16} color="var(--rf-slate-400)" />}
                    </button>

                    {openMemberDropdown === 'SORT' && (
                      <div
                        style={{
                          position: 'absolute',
                          top: 'calc(100% + 6px)',
                          left: 0,
                          width: 'min(185px, calc(100vw - 2rem))',
                          maxWidth: 'calc(100vw - 2rem)',
                          background: 'var(--rf-bg-card)',
                          border: '1px solid var(--rf-navy-border)',
                          borderRadius: '14px',
                          boxShadow: '0 14px 36px rgba(15, 23, 42, 0.16)',
                          padding: '0.5rem',
                          zIndex: 30,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.15rem',
                        }}
                      >
                        {['Most recent', 'Least recent', 'Z to A', 'A to Z'].map(opt => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setMemberSortBy(opt);
                              setOpenMemberDropdown(null);
                            }}
                            style={{
                              border: 0,
                              background: memberSortBy === opt ? 'rgba(148, 163, 184, 0.14)' : 'transparent',
                              color: 'var(--rf-cream)',
                              padding: '0.55rem 0.75rem',
                              borderRadius: '8px',
                              fontFamily: 'inherit',
                              fontSize: '0.9rem',
                              fontWeight: 500,
                              textAlign: 'left',
                              cursor: 'pointer',
                            }}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Filters button */}
                  <button
                    type="button"
                    onClick={() => {
                      closeMemberActionMenu();
                      setOpenMemberDropdown(null);
                      setShowMemberFilterModal(true);
                    }}
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: 'var(--rf-cream)',
                      padding: '0.55rem 0.45rem',
                      fontFamily: 'inherit',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      cursor: 'pointer',
                    }}
                  >
                    <SlidersHorizontal size={16} />
                    <span>Filters</span>
                  </button>
                </div>

                {/* Members Table */}
                <div className="rf-members-table-wrap">
                  <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '580px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--rf-navy-border)', textAlign: 'left' }}>
                        <th style={{ padding: '0.85rem 0.75rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--rf-cream)' }}>Member</th>
                        <th style={{ padding: '0.85rem 0.75rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--rf-cream)' }}>Team</th>
                        <th style={{ padding: '0.85rem 0.75rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--rf-cream)' }}>Roles</th>
                        <th style={{ padding: '0.85rem 0.75rem', width: '56px' }} />
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMembers.map(member => (
                        <tr key={member.id} style={{ borderBottom: '1px solid var(--rf-navy-border)' }}>
                          <td style={{ padding: '1.1rem 0.75rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                              <div
                                style={{
                                  width: '40px',
                                  height: '40px',
                                  borderRadius: '50%',
                                  background: member.isDefaultAi ? 'rgba(16, 138, 0, 0.12)' : '#cbd5e1',
                                  border: member.isDefaultAi ? '1px solid rgba(16, 138, 0, 0.25)' : 'none',
                                  color: member.isDefaultAi ? '#108a00' : '#64748b',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                {member.isDefaultAi ? <RefeirAiIcon variant="2d" size={20} /> : <User size={18} />}
                              </div>
                              <div style={{ minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.45rem' }}>
                                  <span style={{ fontSize: '0.94rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                                    {member.name}
                                  </span>
                                  {member.isDefaultAi && (
                                    <span
                                      style={{
                                        fontSize: '0.7rem',
                                        fontWeight: 600,
                                        color: '#108a00',
                                        background: 'rgba(16, 138, 0, 0.1)',
                                        border: '1px solid rgba(16, 138, 0, 0.22)',
                                        borderRadius: '999px',
                                        padding: '0.1rem 0.5rem',
                                        lineHeight: 1.4,
                                        whiteSpace: 'nowrap',
                                      }}
                                    >
                                      Default AI
                                    </span>
                                  )}
                                </div>
                                <div style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', wordBreak: 'break-all' }}>{member.email}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '1.1rem 0.75rem', fontSize: '0.9rem', color: 'var(--rf-cream)' }}>
                            {member.team}
                          </td>
                          <td style={{ padding: '1.1rem 0.75rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                              {member.roles.map(role => (
                                <span
                                  key={role}
                                  style={{
                                    border: '1px solid var(--rf-navy-border)',
                                    borderRadius: '6px',
                                    padding: '0.32rem 0.7rem',
                                    fontSize: '0.78rem',
                                    fontWeight: 500,
                                    color: 'var(--rf-cream)',
                                    background: 'var(--rf-bg-card)',
                                  }}
                                >
                                  {role}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td style={{ padding: '1.1rem 0.75rem', textAlign: 'right' }}>
                            <button
                              type="button"
                              aria-label={`Actions for ${member.name}`}
                              aria-haspopup="menu"
                              aria-expanded={openMemberActionId === member.id}
                              onClick={e => {
                                if (openMemberActionId === member.id) {
                                  closeMemberActionMenu();
                                  return;
                                }
                                setOpenMemberDropdown(null);
                                memberActionTriggerRef.current = e.currentTarget;
                                setMemberActionMenuPos(computeMemberActionMenuPos(e.currentTarget));
                                setOpenMemberActionId(member.id);
                              }}
                              style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                border: '1px solid var(--rf-navy-border)',
                                background: openMemberActionId === member.id ? 'rgba(148, 163, 184, 0.14)' : 'transparent',
                                color: 'var(--rf-cream)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <MoreHorizontal size={17} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Portaled Member Action Menu (renders outside overflow-x container so it is never clipped) */}
                {activeActionMember && memberActionMenuPos && typeof document !== 'undefined' && createPortal(
                  <div
                    ref={memberActionMenuRef}
                    role="menu"
                    aria-label={`${activeActionMember.name} actions`}
                    className="rf-member-action-menu"
                    style={{
                      top: memberActionMenuPos.top,
                      bottom: memberActionMenuPos.bottom,
                      left: memberActionMenuPos.left,
                      width: `${memberActionMenuPos.width}px`,
                    }}
                  >
                    <button
                      type="button"
                      role="menuitem"
                      className="rf-member-action-item"
                      onClick={() => {
                        closeMemberActionMenu();
                        setSelectedMemberDetail(activeActionMember);
                      }}
                    >
                      View user details
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="rf-member-action-item"
                      onClick={() => {
                        closeMemberActionMenu();
                        setTeamsSubTab('TEAMS');
                        setCreatingTeamInline(true);
                      }}
                    >
                      Invite to a new team
                    </button>
                  </div>,
                  document.body
                )}

                {/* Member Details Modal */}
                {selectedMemberDetail && (
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={`${selectedMemberDetail.name} details`}
                    onClick={e => {
                      if (e.target === e.currentTarget) setSelectedMemberDetail(null);
                    }}
                    style={{
                      position: 'fixed',
                      inset: 0,
                      zIndex: 90,
                      background: 'rgba(15, 23, 42, 0.45)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '1rem',
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        maxWidth: 'min(calc(100vw - 1rem), 480px)',
                        maxHeight: 'calc(100dvh - 2rem)',
                        overflowY: 'auto',
                        background: 'var(--rf-bg-card)',
                        border: '1px solid var(--rf-navy-border)',
                        borderRadius: '18px',
                        padding: '1.5rem',
                        boxShadow: '0 22px 48px rgba(15, 23, 42, 0.25)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1.15rem',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.85rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
                          <div
                            style={{
                              width: '44px',
                              height: '44px',
                              borderRadius: '50%',
                              background: selectedMemberDetail.isDefaultAi ? 'rgba(16, 138, 0, 0.12)' : '#cbd5e1',
                              border: selectedMemberDetail.isDefaultAi ? '1px solid rgba(16, 138, 0, 0.25)' : 'none',
                              color: selectedMemberDetail.isDefaultAi ? '#108a00' : '#64748b',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {selectedMemberDetail.isDefaultAi ? <RefeirAiIcon variant="2d" size={22} /> : <User size={20} />}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                              {selectedMemberDetail.name}
                            </h3>
                            <div style={{ fontSize: '0.8rem', color: 'var(--rf-slate-400)', wordBreak: 'break-all', marginTop: '0.15rem' }}>
                              {selectedMemberDetail.email}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label="Close member details"
                          onClick={() => setSelectedMemberDetail(null)}
                          style={{
                            border: 0,
                            background: 'transparent',
                            color: 'var(--rf-slate-400)',
                            fontSize: '1.5rem',
                            lineHeight: 1,
                            cursor: 'pointer',
                            padding: '0.15rem 0.35rem',
                            flexShrink: 0,
                          }}
                        >
                          &times;
                        </button>
                      </div>

                      {selectedMemberDetail.roleSummary && (
                        <div
                          style={{
                            background: 'rgba(16, 138, 0, 0.08)',
                            border: '1px solid rgba(16, 138, 0, 0.22)',
                            borderRadius: '12px',
                            padding: '0.85rem 1rem',
                            fontSize: '0.86rem',
                            lineHeight: 1.5,
                            color: 'var(--rf-cream)',
                          }}
                        >
                          {selectedMemberDetail.roleSummary}
                        </div>
                      )}

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', borderTop: '1px solid var(--rf-navy-border)', paddingTop: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem', fontSize: '0.88rem' }}>
                          <span style={{ color: 'var(--rf-slate-400)' }}>Team</span>
                          <span style={{ color: 'var(--rf-cream)', fontWeight: 600 }}>{selectedMemberDetail.team}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.88rem' }}>
                          <span style={{ color: 'var(--rf-slate-400)' }}>Assigned roles</span>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                            {selectedMemberDetail.roles.map(role => (
                              <span
                                key={role}
                                style={{
                                  border: '1px solid var(--rf-navy-border)',
                                  borderRadius: '6px',
                                  padding: '0.24rem 0.6rem',
                                  fontSize: '0.76rem',
                                  fontWeight: 500,
                                  color: 'var(--rf-cream)',
                                  background: 'var(--rf-bg-deep)',
                                }}
                              >
                                {role}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.25rem' }}>
                        <button
                          type="button"
                          onClick={() => setSelectedMemberDetail(null)}
                          style={{
                            border: 0,
                            background: 'transparent',
                            color: 'var(--rf-cream)',
                            padding: '0.55rem 0.85rem',
                            fontFamily: 'inherit',
                            fontSize: '0.9rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Close
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMemberDetail(null);
                            setTeamsSubTab('TEAMS');
                            setCreatingTeamInline(true);
                          }}
                          style={{
                            border: 0,
                            borderRadius: '999px',
                            background: '#108a00',
                            color: '#ffffff',
                            padding: '0.58rem 1.35rem',
                            fontFamily: 'inherit',
                            fontSize: '0.9rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Invite to a new team
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Filter by Modal */}
                {showMemberFilterModal && (
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Filter by"
                    style={{
                      position: 'fixed',
                      inset: 0,
                      zIndex: 80,
                      background: 'rgba(15, 23, 42, 0.45)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '1rem',
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        maxWidth: 'min(calc(100vw - 1rem), 680px)',
                        background: 'var(--rf-bg-card)',
                        border: '1px solid var(--rf-navy-border)',
                        borderRadius: '18px',
                        padding: '1.75rem',
                        boxShadow: '0 22px 48px rgba(15, 23, 42, 0.25)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1.25rem',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                        <h3 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          Filter by
                        </h3>
                        <button
                          type="button"
                          aria-label="Close filter modal"
                          onClick={() => setShowMemberFilterModal(false)}
                          style={{
                            border: 0,
                            background: 'transparent',
                            color: 'var(--rf-slate-400)',
                            fontSize: '1.5rem',
                            lineHeight: 1,
                            cursor: 'pointer',
                            padding: '0.15rem 0.35rem',
                          }}
                        >
                          &times;
                        </button>
                      </div>

                      <label style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', maxWidth: '320px' }}>
                        <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>User type</span>
                        <select
                          value={memberFilterUserType}
                          onChange={e => setMemberFilterUserType(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '0.58rem 0.9rem',
                            borderRadius: '10px',
                            border: '1px solid var(--rf-navy-border)',
                            background: 'var(--rf-bg-deep)',
                            color: 'var(--rf-cream)',
                            fontFamily: 'inherit',
                            fontSize: '0.9rem',
                            cursor: 'pointer',
                          }}
                        >
                          <option value="User type">User type</option>
                          <option value="Owner">Owner</option>
                          <option value="Admin">Admin</option>
                          <option value="Recruiter">Recruiter</option>
                          <option value="Member">Member</option>
                        </select>
                      </label>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem' }}>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                          <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>From date added</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid var(--rf-navy-border)', borderRadius: '10px', padding: '0.52rem 0.85rem', background: 'var(--rf-bg-deep)' }}>
                            <input
                              type="text"
                              value={memberFilterFromDate}
                              onChange={e => setMemberFilterFromDate(e.target.value)}
                              placeholder="Mmm d, yyyy"
                              style={{ border: 0, outline: 'none', background: 'transparent', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px', width: '100%', minWidth: 0 }}
                            />
                            <Calendar size={16} color="var(--rf-slate-400)" style={{ flexShrink: 0 }} />
                          </div>
                        </label>

                        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                          <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>To date added</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid var(--rf-navy-border)', borderRadius: '10px', padding: '0.52rem 0.85rem', background: 'var(--rf-bg-deep)' }}>
                            <input
                              type="text"
                              value={memberFilterToDate}
                              onChange={e => setMemberFilterToDate(e.target.value)}
                              placeholder="Mmm d, yyyy"
                              style={{ border: 0, outline: 'none', background: 'transparent', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px', width: '100%', minWidth: 0 }}
                            />
                            <Calendar size={16} color="var(--rf-slate-400)" style={{ flexShrink: 0 }} />
                          </div>
                        </label>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                        <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>Roles</span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                          {['Messenger', 'Recruiter', 'Hiring manager', 'Finance admin', 'Account admin', 'API Key Manager'].map(role => {
                            const checked = memberFilterRoles.includes(role);
                            return (
                              <label key={role} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--rf-cream)', cursor: 'pointer' }}>
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={e => {
                                    setMemberFilterRoles(prev =>
                                      e.target.checked ? [...prev, role] : prev.filter(r => r !== role)
                                    );
                                  }}
                                  style={{ width: '18px', height: '18px', accentColor: '#108a00', cursor: 'pointer' }}
                                />
                                <span>{role}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '0.85rem', marginTop: '0.5rem' }}>
                        <button
                          type="button"
                          onClick={() => setShowMemberFilterModal(false)}
                          style={{ border: 0, background: 'transparent', color: 'var(--rf-cream)', padding: '0.55rem 0.75rem', fontFamily: 'inherit', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMemberFilterUserType('User type');
                            setMemberFilterFromDate('');
                            setMemberFilterToDate('');
                            setMemberFilterRoles([]);
                          }}
                          style={{ border: '1.5px solid #108a00', borderRadius: '999px', background: 'transparent', color: '#108a00', padding: '0.55rem 1.35rem', fontFamily: 'inherit', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Reset
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowMemberFilterModal(false)}
                          style={{ border: 0, borderRadius: '999px', background: '#108a00', color: '#ffffff', padding: '0.58rem 1.4rem', fontFamily: 'inherit', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Apply filters
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })() : teamsSubTab === 'INVITATIONS' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <h1 style={{ margin: 0, fontSize: 'clamp(1.45rem, 2.8vw, 1.85rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  Pending invites
                </h1>
                <button
                  type="button"
                  onClick={() => setShowInviteMemberModal(true)}
                  style={{
                    border: 0,
                    borderRadius: '999px',
                    background: '#108a00',
                    color: '#ffffff',
                    padding: '0.62rem 1.4rem',
                    fontFamily: 'inherit',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Invite Members
                </button>
              </div>

              {pendingInvites.length === 0 ? (
                <div
                  style={{
                    padding: '4.5rem 1.5rem',
                    minHeight: '340px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    gap: '0.75rem',
                  }}
                >
                  {/* Target & Arrow SVG */}
                  <svg width="118" height="118" viewBox="0 0 118 118" fill="none" aria-hidden="true">
                    {/* Wooden stand legs */}
                    <path d="M56 72L48 96" stroke="#9a3412" strokeWidth="6" strokeLinecap="round" />
                    <path d="M78 72L86 96" stroke="#9a3412" strokeWidth="6" strokeLinecap="round" />
                    <path d="M68 74L72 92" stroke="#7c2d12" strokeWidth="5" strokeLinecap="round" />
                    {/* Target outer rings */}
                    <ellipse cx="69" cy="48" rx="26" ry="28" fill="#6b7280" />
                    <ellipse cx="66" cy="48" rx="26" ry="28" fill="#8b5cf6" />
                    <ellipse cx="66" cy="48" rx="19" ry="21" fill="#a78bfa" />
                    <ellipse cx="66" cy="48" rx="12" ry="13.5" fill="#7c3aed" />
                    <ellipse cx="66" cy="48" rx="5.5" ry="6.5" fill="#ec4899" />
                    {/* Arrow */}
                    <path d="M22 68L48 98" stroke="#ec4899" strokeWidth="3" strokeLinecap="round" />
                    <path d="M18 62L25 74L28 66L36 69L18 62Z" fill="#16a34a" />
                  </svg>

                  <h2 style={{ margin: '0.5rem 0 0', fontSize: '1.25rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                    You have no pending invitations yet
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rf-slate-400)' }}>
                    Get started by inviting someone to join you.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {pendingInvites.map(inv => (
                    <div
                      key={inv.id}
                      style={{
                        background: 'var(--rf-bg-card)',
                        border: '1px solid var(--rf-navy-border)',
                        borderRadius: '14px',
                        padding: '1.15rem 1.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.75rem',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--rf-cream)' }}>{inv.email}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)' }}>Role: {inv.role} • Pending</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPendingInvites(prev => prev.filter(p => p.id !== inv.id))}
                        style={{
                          border: '1px solid var(--rf-navy-border)',
                          borderRadius: '999px',
                          background: 'transparent',
                          color: 'var(--rf-cream)',
                          padding: '0.4rem 0.95rem',
                          fontFamily: 'inherit',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Revoke
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {showInviteMemberModal && (
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Invite Members"
                  style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 80,
                    background: 'rgba(15, 23, 42, 0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '1rem',
                  }}
                >
                  <form
                    onSubmit={e => {
                      e.preventDefault();
                      if (!inviteMemberEmail.trim()) return;
                      setPendingInvites(prev => [
                        { id: `${Date.now()}`, email: inviteMemberEmail.trim(), role: 'Recruiter' },
                        ...prev,
                      ]);
                      setInviteMemberEmail('');
                      setShowInviteMemberModal(false);
                      showToast('Invitation Sent', 'Team invitation has been sent.', 'SUCCESS');
                    }}
                    style={{
                      width: '100%',
                      maxWidth: 'min(calc(100vw - 1rem), 460px)',
                      background: 'var(--rf-bg-card)',
                      border: '1px solid var(--rf-navy-border)',
                      borderRadius: '18px',
                      padding: '1.75rem',
                      boxShadow: '0 22px 48px rgba(15, 23, 42, 0.25)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '1.15rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                      <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        Invite Members
                      </h3>
                      <button
                        type="button"
                        aria-label="Close invite modal"
                        onClick={() => setShowInviteMemberModal(false)}
                        style={{ border: 0, background: 'transparent', color: 'var(--rf-slate-400)', fontSize: '1.5rem', lineHeight: 1, cursor: 'pointer' }}
                      >
                        &times;
                      </button>
                    </div>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      <span>Email address</span>
                      <input
                        type="email"
                        required
                        value={inviteMemberEmail}
                        onChange={e => setInviteMemberEmail(e.target.value)}
                        placeholder="colleague@company.com"
                        style={{ padding: '0.58rem 0.9rem', borderRadius: '10px', border: '1px solid var(--rf-navy-border)', background: 'var(--rf-bg-deep)', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px' }}
                      />
                    </label>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                      <button
                        type="button"
                        onClick={() => setShowInviteMemberModal(false)}
                        style={{ border: 0, background: 'transparent', color: 'var(--rf-cream)', padding: '0.55rem 0.85rem', fontFamily: 'inherit', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        style={{ border: 0, borderRadius: '999px', background: '#108a00', color: '#ffffff', padding: '0.58rem 1.35rem', fontFamily: 'inherit', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Send invite
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                background: 'var(--rf-bg-card)',
                border: '1px solid rgba(16, 138, 0, 0.45)',
                borderRadius: '16px',
                padding: '1.65rem 1.75rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.15rem',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem' }}>
                  <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    Link your email domain to easily add teammates
                  </h2>
                  <span
                    style={{
                      background: 'rgba(134, 239, 172, 0.35)',
                      color: '#15803d',
                      padding: '0.2rem 0.55rem',
                      borderRadius: '6px',
                      fontSize: '0.76rem',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {isAgency ? 'Unlock Agency Plus' : 'Unlock Business Plus'}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rf-slate-400)', lineHeight: 1.5 }}>
                  {isAgency
                    ? 'Connect your agency email domain so new teammates automatically join your agency on Refeir. This feature is included in your Agency Plus membership.'
                    : 'Connect your company email domain so new teammates automatically join your company on Refeir. This feature is included in your Business Plus membership.'}{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('/pricing')}
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: '#108a00',
                      padding: 0,
                      fontFamily: 'inherit',
                      fontSize: 'inherit',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Learn more
                  </button>
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('/pricing')}
                  style={{
                    border: '1.5px solid #108a00',
                    borderRadius: '999px',
                    background: 'transparent',
                    color: '#108a00',
                    padding: '0.48rem 1.35rem',
                    fontFamily: 'inherit',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Upgrade
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  type SidebarNavItem = {
    label: string;
    icon: React.ElementType;
    section?: SettingsSection;
    path?: string;
    action?: () => void;
  };

  const settingsNavGroups: { group: string; items: SidebarNavItem[] }[] = [
    {
      group: 'GLOBAL',
      items: [
        { label: 'My info', icon: User, section: 'MY_INFO' },
        { label: 'Password & Security', icon: Lock, section: 'PASSWORD_SECURITY' },
        { label: 'Notification Settings', icon: Mail, section: 'NOTIFICATION_SETTINGS' },
        { label: 'Membership', icon: CreditCard, section: 'MEMBERSHIP' },
        { label: 'Refeir MCP', icon: Code2, section: 'REFEIR_MCP' },
        { label: 'Connected Services', icon: Globe, section: 'CONNECTED_SERVICES' },
      ],
    },
    {
      group: 'WORKSPACE',
      items: [
        {
          label: isTalent
            ? 'Get Paid & Payouts'
            : isScout
              ? 'Payouts & Commissions'
              : isAgency
                ? 'Billing & Payouts'
                : 'Billing & Payments',
          icon: CreditCard,
          section: 'BILLING',
        },
        ...(isClient || isAgency
          ? [{ label: 'Teams & Members', icon: Users, section: 'TEAMS' as SettingsSection }]
          : []),
        ...(isTalent ? [{ label: 'Profile Settings', icon: SlidersHorizontal, path: '/profile-settings' }] : []),
        { label: 'My Referrals', icon: Star, path: isClient ? '/client-referrals' : '/scout-links' },
        { label: 'Refeir Badge', icon: ShieldCheck, section: 'REFEIR_BADGE' },
        { label: 'Identity Verification', icon: BadgeCheck, section: 'IDENTITY_VERIFICATION' },
        { label: 'Tax Information', icon: FileText, section: 'TAX_INFO' },
      ],
    },
    {
      group: 'OTHER',
      items: [
        { label: 'Help', icon: HelpCircle, path: '/help' },
        {
          label: 'Log out',
          icon: LogOut,
          action: async () => {
            await logout();
            onNavigate('/');
          },
        },
      ],
    },
  ];

    const fullName = `${personalForm.first_name} ${personalForm.last_name}`.trim() || 'Taylor Tamunotonye';
    const maskToken = (val: string, lead = 1, tail = 0) => {
      const s = val.trim();
      if (!s) return '****';
      if (s.length <= lead + tail) return `${s.charAt(0)}***`;
      return `${s.slice(0, lead)}${'*'.repeat(Math.min(10, Math.max(3, s.length - lead - tail)))}${tail > 0 ? s.slice(-tail) : ''}`;
    };
    const maskedFullName = `${maskToken(personalForm.first_name, 1, 0)} ${maskToken(personalForm.last_name, 1, 0)}`;
    const emailParts = (personalForm.email || 'user@gmail.com').split('@');
    const maskedEmail = `${maskToken(emailParts[0] || 'u', 1, 0)}@${emailParts[1] || 'gmail.com'}`;
    const maskedPhone = personalForm.phone ? `+***${personalForm.phone.slice(-4)}` : '+***3736';
    const roleText = (currentUser?.active_role || 'CLIENT').toLowerCase();

    const renderToggle = (checked: boolean, onToggle: () => void, ariaLabel: string) => (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        onClick={onToggle}
        style={{
          width: '44px',
          height: '24px',
          borderRadius: '999px',
          border: 0,
          background: checked ? '#1f2937' : 'rgba(148, 163, 184, 0.35)',
          padding: '2px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: checked ? 'flex-end' : 'flex-start',
          cursor: 'pointer',
          flexShrink: 0,
          transition: 'background 0.15s ease',
        }}
      >
        <span
          style={{
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            background: '#ffffff',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.25)',
          }}
        />
      </button>
    );

    return (
      <div style={{ minHeight: '100vh', background: 'var(--rf-bg-base)', padding: '2.25rem 1.25rem 4rem' }}>
        <div style={{ maxWidth: '1160px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <h1 style={{ margin: 0, fontSize: 'clamp(1.6rem, 3vw, 2.15rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
            Settings
          </h1>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '2.25rem' }}>
            {/* Left Settings Navigation */}
            <nav
              aria-label="Settings sections"
              style={{
                flex: '0 0 230px',
                maxWidth: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
              }}
            >
              {settingsNavGroups.map(group => (
                <div key={group.group} style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <div
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      letterSpacing: '0.07em',
                      textTransform: 'uppercase',
                      color: 'var(--rf-slate-400)',
                      padding: '0 0.75rem 0.25rem',
                    }}
                  >
                    {group.group}
                  </div>
                  {group.items.map(item => {
                    const Icon = item.icon;
                    const isActive = item.section === activeSection;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          if (item.action) {
                            item.action();
                          } else if (item.path) {
                            onNavigate(item.path);
                          } else if (item.section) {
                            setActiveSection(item.section);
                          }
                        }}
                        style={{
                          border: 0,
                          borderRadius: '10px',
                          background: isActive ? 'rgba(148, 163, 184, 0.14)' : 'transparent',
                          color: isActive ? 'var(--rf-cream)' : 'var(--rf-slate-300)',
                          fontFamily: 'inherit',
                          fontSize: '0.9rem',
                          fontWeight: isActive ? 600 : 500,
                          textAlign: 'left',
                          padding: '0.58rem 0.75rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.7rem',
                          transition: 'background-color 140ms ease, color 140ms ease',
                        }}
                      >
                        <Icon size={17} strokeWidth={1.75} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>

            {activeSection === 'REFEIR_MCP' ? (
              <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h2 style={{ margin: 0, fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  Refeir MCP
                </h2>

                <div
                  style={{
                    borderRadius: '14px',
                    border: '1px solid var(--rf-navy-border)',
                    background: 'var(--rf-bg-surface)',
                    padding: '1.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.5rem',
                  }}
                >
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--rf-slate-400)' }}>
                    Connect your AI tools to Refeir and work directly from your agent chat.
                  </p>

                  {/* PROMPT YOUR AGENT */}
                  <div>
                    <div
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        color: 'var(--rf-slate-400)',
                        marginBottom: '0.6rem',
                      }}
                    >
                      PROMPT YOUR AGENT
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        flexWrap: 'wrap',
                        background: 'var(--rf-bg-deep)',
                        border: '1px solid var(--rf-navy-border)',
                        borderRadius: '10px',
                        padding: '0.55rem 0.65rem 0.55rem 1rem',
                      }}
                    >
                      <code
                        style={{
                          fontFamily: 'inherit',
                          fontSize: '0.88rem',
                          color: 'var(--rf-cream)',
                          wordBreak: 'break-word',
                        }}
                      >
                        Connect to the Refeir MCP server at https://refeir.com/mcp
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText('Connect to the Refeir MCP server at https://refeir.com/mcp');
                          showToast('Copied', 'Refeir MCP prompt copied to clipboard.', 'SUCCESS');
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          padding: '0.45rem 0.85rem',
                          borderRadius: '8px',
                          border: '1px solid var(--rf-navy-border)',
                          background: 'var(--rf-bg-surface)',
                          color: 'var(--rf-cream)',
                          fontSize: '0.84rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        <Copy size={14} />
                        <span>Copy</span>
                      </button>
                    </div>
                  </div>

                  {/* CONNECT YOUR TOOLS */}
                  <div>
                    <div
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        color: 'var(--rf-slate-400)',
                        marginBottom: '0.65rem',
                      }}
                    >
                      CONNECT YOUR TOOLS
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                        gap: '0.75rem',
                      }}
                    >
                      {[
                        {
                          name: 'Claude',
                          url: 'https://claude.ai',
                          bg: 'rgba(217, 119, 87, 0.12)',
                          icon: (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="#D97757" aria-hidden="true">
                              <path d="m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z" />
                            </svg>
                          ),
                        },
                        {
                          name: 'Codex',
                          url: 'https://chatgpt.com/codex',
                          bg: 'rgba(15, 23, 42, 0.06)',
                          icon: (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true">
                              <path
                                clipRule="evenodd"
                                d="M8.086.457a6.105 6.105 0 013.046-.415c1.333.153 2.521.72 3.564 1.7a.117.117 0 00.107.029c1.408-.346 2.762-.224 4.061.366l.063.03.154.076c1.357.703 2.33 1.77 2.918 3.198.278.679.418 1.388.421 2.126a5.655 5.655 0 01-.18 1.631.167.167 0 00.04.155 5.982 5.982 0 011.578 2.891c.385 1.901-.01 3.615-1.183 5.14l-.182.22a6.063 6.063 0 01-2.934 1.851.162.162 0 00-.108.102c-.255.736-.511 1.364-.987 1.992-1.199 1.582-2.962 2.462-4.948 2.451-1.583-.008-2.986-.587-4.21-1.736a.145.145 0 00-.14-.032c-.518.167-1.04.191-1.604.185a5.924 5.924 0 01-2.595-.622 6.058 6.058 0 01-2.146-1.781c-.203-.269-.404-.522-.551-.821a7.74 7.74 0 01-.495-1.283 6.11 6.11 0 01-.017-3.064.166.166 0 00.008-.074.115.115 0 00-.037-.064 5.958 5.958 0 01-1.38-2.202 5.196 5.196 0 01-.333-1.589 6.915 6.915 0 01.188-2.132c.45-1.484 1.309-2.648 2.577-3.493.282-.188.55-.334.802-.438.286-.12.573-.22.861-.304a.129.129 0 00.087-.087A6.016 6.016 0 015.635 2.31C6.315 1.464 7.132.846 8.086.457zm-.804 7.85a.848.848 0 00-1.473.842l1.694 2.965-1.688 2.848a.849.849 0 001.46.864l1.94-3.272a.849.849 0 00.007-.854l-1.94-3.393zm5.446 6.24a.849.849 0 000 1.695h4.848a.849.849 0 000-1.696h-4.848z"
                              />
                            </svg>
                          ),
                        },
                        {
                          name: 'Cursor',
                          url: 'https://cursor.com',
                          bg: 'rgba(15, 23, 42, 0.08)',
                          icon: (
                            <svg width="18" height="18" viewBox="0 0 466.73 532.09" fill="#26251e" aria-hidden="true">
                              <path d="M457.43 125.94 244.42 2.96a22.13 22.13 0 0 0-22.12 0L9.3 125.94C3.55 129.26 0 135.4 0 142.05v247.99c0 6.65 3.55 12.79 9.3 16.11l213.01 122.98a22.13 22.13 0 0 0 22.12 0l213.01-122.98c5.75-3.32 9.3-9.46 9.3-16.11V142.05c0-6.65-3.55-12.79-9.3-16.11zm-13.38 26.05L238.42 508.15c-1.39 2.4-5.06 1.42-5.06-1.36V273.58c0-4.66-2.49-8.97-6.53-11.31L24.87 145.67c-2.4-1.39-1.42-5.06 1.36-5.06h411.26c5.84 0 9.49 6.33 6.57 11.39h-.01Z" />
                            </svg>
                          ),
                        },
                        {
                          name: 'Grokbot',
                          url: 'https://grok.com',
                          bg: '#0F172A',
                          icon: (
                            <svg width="18" height="18" viewBox="0 0 1024 1024" fill="none" aria-hidden="true">
                              <path d="M395.479 633.828L735.91 381.105C752.599 368.715 776.454 373.548 784.406 392.792C826.26 494.285 807.561 616.253 724.288 699.996C641.016 783.739 525.151 802.104 419.247 760.277L303.556 814.143C469.49 928.202 670.987 899.995 796.901 773.282C896.776 672.843 927.708 535.937 898.785 412.476L899.047 412.739C857.105 231.37 909.358 158.874 1016.4 10.6326C1018.93 7.11771 1021.47 3.60279 1024 0L883.144 141.651V141.212L395.392 633.916" fill="#FFFFFF" />
                              <path d="M325.226 695.251C206.128 580.84 226.662 403.776 328.285 301.668C403.431 226.097 526.549 195.254 634.026 240.596L749.454 186.994C728.657 171.88 702.007 155.623 671.424 144.2C533.19 86.9942 367.693 115.465 255.323 228.382C147.234 337.081 113.244 504.215 171.613 646.833C215.216 753.423 143.739 828.818 71.7385 904.916C46.2237 931.893 20.6216 958.87 0 987.429L325.139 695.339" fill="#FFFFFF" />
                            </svg>
                          ),
                        },
                        {
                          name: 'Muse',
                          url: 'https://muse.ai',
                          bg: 'rgba(0, 130, 251, 0.1)',
                          icon: (
                            <svg width="18" height="18" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                              <defs>
                                <linearGradient id="rfMuseGrad" x1="133.25" x2="24.92" y1="109.05" y2="-12.56" gradientUnits="userSpaceOnUse">
                                  <stop offset=".25" stopColor="#0082fb" />
                                  <stop offset=".7" stopColor="#0064e0" />
                                  <stop offset="1" stopColor="#0040dc" />
                                </linearGradient>
                              </defs>
                              <path
                                fill="url(#rfMuseGrad)"
                                d="M24.63 16.12c3.6 0 6.19 2.82 6.19 7.24s-.71 8.42-1.9 16.89c-.85 5.93-2.3 15-2.9 18.76 1.16-2.23 3.89-7.43 4.37-8.41a347 347 0 0 1 13.4-24.57c2.27-3.65 4.27-5.1 7.37-5.1 1.6 0 3.52.8 4.47 1.89 1.29 1.47 1.56 3.84 1.51 6.42-.07 3.97-.58 10.29-1.28 17.33-.32 3.14-.92 9.54-1.33 13.83 3.66-6.55 10.43-18.59 13.16-22.8 2.38-3.66 4.78-6.02 8-6.02 2.77 0 6.2 1.96 5.99 7.18-.3 7.7-1.41 24.46-1.92 31.99 3.4-4.96 7.88-12.3 9.55-15.05 1.7-2.8 3.44-5.05 6.08-5.12 2.7-.08 4.52 1.76 4.6 4.6.09 2.85-1.6 6.05-3.86 9.68a101 101 0 0 1-8.5 12.09c-3.32 3.94-6.37 6.93-11.03 6.93-4.18 0-7.11-2.78-7.32-7.85-.1-2.67.4-8.39.78-12.86.44-5.18.97-10.18 1.34-13.5-3.67 6.73-11.39 20.8-14.87 26.29-3.4 5.37-5.05 7.27-8.64 7.27s-5.17-2.59-5.22-6.48c-.06-4.22 3.12-29.57 4.19-38.01a1170 1170 0 0 1-8.7 18.3c-2.6 5.27-6.96 14.36-10.12 19.6-2.27 3.77-4.83 6.59-8.62 6.59-3.8 0-5.94-2.55-5.94-6.65s1.2-10.93 2.47-19.4c.63-4.1 1.36-8.57 2.18-13.3l2.29-13.17-9.76 15.18c-1.78 2.74-3.37 4.74-6.01 4.74C1.73 50.63 0 48.35 0 45.7s1.34-4.68 3.52-8.26c2.8-4.6 7.84-10.88 10.6-14.18 3.25-3.88 6.5-7.15 10.5-7.15"
                              />
                            </svg>
                          ),
                        },
                        {
                          name: 'Dot',
                          url: 'https://new.computer',
                          bg: 'rgba(100, 116, 139, 0.14)',
                          icon: (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                              <circle cx="12" cy="12" r="7" fill="#94A3B8" />
                              <circle cx="12" cy="12" r="2.5" fill="#FFFFFF" />
                            </svg>
                          ),
                        },
                        {
                          name: 'ChatGPT',
                          url: 'https://chatgpt.com',
                          bg: 'rgba(16, 163, 127, 0.12)',
                          icon: (
                            <svg width="18" height="18" viewBox="180.5 180.5 354.674 354.674" fill="#10A37F" aria-hidden="true">
                              <path d="M508.749 317.399c8.028-30.085.242-63.515-23.36-87.117-23.601-23.601-57.029-31.387-87.116-23.359-22.042-21.995-54.883-31.967-87.125-23.327-32.242 8.638-55.698 33.696-63.788 63.765-30.069 8.09-55.127 31.549-63.765 63.788-8.638 32.242 1.332 65.083 23.329 87.125-8.028 30.085-.241 63.515 23.36 87.117 23.601 23.601 57.029 31.388 87.117 23.359 22.041 21.995 54.885 31.967 87.124 23.329 32.242-8.638 55.698-33.695 63.788-63.764 30.07-8.091 55.127-31.549 63.765-63.789s-1.331-65.083-23.329-87.124zm-37.85-72.623c15.993 15.994 22.589 37.825 19.788 58.636l-75.11-43.366a10.23 10.23 0 0 0-10.232 0l-87.944 50.774v-33.294a6.59 6.59 0 0 1 3.275-5.689l66.968-38.663c26.534-14.821 60.702-10.951 83.257 11.602zm-113.062 66.368 40.438 23.347v46.694l-40.438 23.347-40.439-23.347v-46.694zm-93.061-41.451c.431-30.388 20.868-58.044 51.677-66.3 21.847-5.853 44.052-.649 60.674 12.18l-75.113 43.364a10.23 10.23 0 0 0-5.116 8.861v101.548l-28.833-16.647a6.59 6.59 0 0 1-3.289-5.682v-77.326zm-61.385 46.761c5.853-21.846 21.463-38.476 40.885-46.455v86.731c0 3.654 1.95 7.033 5.116 8.861l87.945 50.774-28.834 16.648a6.59 6.59 0 0 1-6.564.007l-66.968-38.663c-26.103-15.568-39.833-47.096-31.58-77.903M244.775 470.9c-15.994-15.994-22.589-37.825-19.789-58.636l75.11 43.366a10.24 10.24 0 0 0 10.232 0l87.945-50.774v33.293a6.59 6.59 0 0 1-3.276 5.69l-66.968 38.663c-26.534 14.82-60.702 10.95-83.257-11.602zm206.122-24.918c-.431 30.389-20.868 58.045-51.677 66.301-21.847 5.853-44.052.649-60.673-12.181l75.112-43.364a10.23 10.23 0 0 0 5.116-8.861V346.329l28.834 16.648a6.59 6.59 0 0 1 3.288 5.682v77.326zm61.385-46.761c-5.853 21.847-21.463 38.476-40.885 46.455v-86.73a10.23 10.23 0 0 0-5.116-8.861l-87.945-50.774 28.834-16.648a6.59 6.59 0 0 1 6.564-.008l66.968 38.663c26.103 15.569 39.834 47.097 31.58 77.903" />
                            </svg>
                          ),
                        },
                        {
                          name: 'Gemini',
                          url: 'https://gemini.google.com',
                          bg: 'rgba(66, 133, 244, 0.1)',
                          icon: (
                            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z" />
                              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z" />
                              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z" />
                              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z" />
                            </svg>
                          ),
                        },
                      ].map(tool => (
                        <button
                          key={tool.name}
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText('Connect to the Refeir MCP server at https://refeir.com/mcp');
                            showToast(
                              `Connect ${tool.name}`,
                              `MCP prompt copied — paste it into ${tool.name} to connect.`,
                              'INFO'
                            );
                            window.open(tool.url, '_blank', 'noopener,noreferrer');
                          }}
                          style={{
                            position: 'relative',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            padding: '0.85rem 0.95rem',
                            borderRadius: '12px',
                            border: '1px solid var(--rf-navy-border)',
                            background: 'var(--rf-bg-surface)',
                            color: 'var(--rf-cream)',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'border-color 140ms ease, background-color 140ms ease',
                          }}
                        >
                          <span
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              background: tool.bg,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {tool.icon}
                          </span>
                          <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{tool.name}</span>
                          <ArrowUpRight
                            size={14}
                            style={{
                              position: 'absolute',
                              top: '0.55rem',
                              right: '0.55rem',
                              color: 'var(--rf-slate-400)',
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : activeSection === 'REFEIR_BADGE' ? (
              (() => {
                const badgeUsername =
                  `${currentUser?.first_name || ''}_${currentUser?.last_name || ''}`
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '_')
                    .replace(/^_+|_+$/g, '') || 'refeir_member';
                const badgeUserId = currentUser?.id || 'rf_user_001';
                const isDarkBtn = badgeButtonTheme === 'dark';
                const badgeDataTheme = isDarkBtn ? 'light' : 'dark';
                const badgeHtmlSnippet = `<div class="refeir-hire-me-button" data-analyticsUserId="${badgeUserId}" data-theme="${badgeDataTheme}" data-username="${badgeUsername}"></div><script async src="https://refeir.com/static/embed/sdk.js" charset="utf-8"></script>`;

                return (
                  <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <h2 style={{ margin: 0, fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Hire Me on Refeir Badge
                    </h2>

                    <div
                      style={{
                        borderRadius: '14px',
                        border: '1px solid var(--rf-navy-border)',
                        background: 'var(--rf-bg-surface)',
                        padding: 'clamp(1.15rem, 3vw, 1.75rem)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1.25rem',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          gap: '1rem',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', minWidth: 0 }}>
                          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                            Link to your Refeir profile
                          </h3>
                          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rf-slate-400)', lineHeight: 1.5 }}>
                            Choose the badge that best suits your website and paste the HTML code onto your site
                          </p>
                        </div>

                        <div
                          role="tablist"
                          aria-label="Badge button theme"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '0.25rem',
                            borderRadius: '9999px',
                            background: 'var(--rf-bg-deep)',
                            border: '1px solid var(--rf-navy-border)',
                            gap: '0.25rem',
                            flexShrink: 0,
                          }}
                        >
                          <button
                            type="button"
                            role="tab"
                            aria-selected={isDarkBtn}
                            onClick={() => setBadgeButtonTheme('dark')}
                            style={{
                              padding: '0.4rem 0.9rem',
                              borderRadius: '9999px',
                              border: 'none',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                              background: isDarkBtn ? 'var(--rf-cream)' : 'transparent',
                              color: isDarkBtn ? 'var(--rf-bg-deep)' : 'var(--rf-slate-400)',
                            }}
                          >
                            Dark Button
                          </button>
                          <button
                            type="button"
                            role="tab"
                            aria-selected={!isDarkBtn}
                            onClick={() => setBadgeButtonTheme('light')}
                            style={{
                              padding: '0.4rem 0.9rem',
                              borderRadius: '9999px',
                              border: 'none',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                              background: !isDarkBtn ? 'var(--rf-cream)' : 'transparent',
                              color: !isDarkBtn ? 'var(--rf-bg-deep)' : 'var(--rf-slate-400)',
                            }}
                          >
                            Light Button
                          </button>
                        </div>
                      </div>

                      {/* Preview & Embed Card */}
                      <div
                        style={{
                          borderRadius: '14px',
                          border: isDarkBtn ? '1px solid #E5E7EB' : '1px solid #1F2937',
                          background: isDarkBtn ? '#FFFFFF' : '#111827',
                          overflow: 'hidden',
                          transition: 'background 0.2s ease, border-color 0.2s ease',
                        }}
                      >
                        {/* Live Badge Preview */}
                        <div
                          style={{
                            padding: '2rem 1.25rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderBottom: isDarkBtn ? '1px solid #E5E7EB' : '1px solid #1F2937',
                          }}
                        >
                          <a
                            href={`https://refeir.com/${badgeUsername}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.6rem',
                              padding: '0.7rem 1.35rem',
                              borderRadius: '9999px',
                              textDecoration: 'none',
                              fontWeight: 600,
                              fontSize: '0.92rem',
                              background: isDarkBtn ? '#111827' : '#F3F4F6',
                              color: isDarkBtn ? '#FFFFFF' : '#111827',
                              boxShadow: isDarkBtn
                                ? '0 4px 12px rgba(17, 24, 39, 0.15)'
                                : '0 4px 12px rgba(0, 0, 0, 0.35)',
                            }}
                          >
                            <RefeirLogo variant="symbol" size="sm" isLight={isDarkBtn} />
                            <span>Hire Me on Refeir</span>
                          </a>
                        </div>

                        {/* HTML Code Snippet + Copy CTA */}
                        <div
                          style={{
                            padding: 'clamp(1rem, 2.5vw, 1.35rem)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem',
                          }}
                        >
                          <code
                            style={{
                              display: 'block',
                              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                              fontSize: '0.82rem',
                              lineHeight: 1.55,
                              color: isDarkBtn ? '#374151' : '#E5E7EB',
                              overflowWrap: 'anywhere',
                              wordBreak: 'break-word',
                            }}
                          >
                            {badgeHtmlSnippet}
                          </code>

                          <div>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(badgeHtmlSnippet);
                                showToast('Copied', 'Badge HTML code copied to clipboard.', 'SUCCESS');
                              }}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.45rem',
                                padding: '0.58rem 1.25rem',
                                borderRadius: '9999px',
                                fontSize: '0.86rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                background: isDarkBtn ? '#FFFFFF' : '#1F2937',
                                color: isDarkBtn ? '#111827' : '#FFFFFF',
                                border: isDarkBtn ? '1px solid #111827' : '1px solid #374151',
                              }}
                            >
                              <Copy size={14} />
                              <span>Copy HTML Code</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : activeSection === 'CONNECTED_SERVICES' ? (
              <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h2 style={{ margin: 0, fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  Connected services
                </h2>

                <div
                  style={{
                    background: 'var(--rf-bg-deep)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: '4rem 1.5rem',
                    minHeight: '300px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    gap: '1rem',
                  }}
                >
                  {/* Open Portfolio Briefcase SVG */}
                  <svg width="112" height="104" viewBox="0 0 112 104" fill="none" aria-hidden="true">
                    {/* Top handle */}
                    <path d="M51 16C51 13.7909 52.7909 12 55 12H57C59.2091 12 61 13.7909 61 16V20H51V16Z" stroke="#f59e0b" strokeWidth="2.5" />
                    {/* Open back flap */}
                    <path d="M26 20H86L76 52H36L26 20Z" fill="#b45309" />
                    <path d="M28 20H84L76 46H36L28 20Z" fill="#c2410c" />
                    {/* Side accordion folds */}
                    <path d="M24 44L36 46V86H24V44Z" fill="#7c2d12" />
                    <path d="M88 44L76 46V86H88V44Z" fill="#7c2d12" />
                    {/* Front pocket */}
                    <rect x="20" y="46" width="72" height="40" rx="3" fill="#9a3412" />
                    <rect x="24" y="46" width="64" height="40" rx="2" fill="#b45309" />
                    {/* Clasp */}
                    <rect x="52" y="56" width="8" height="12" rx="2" fill="#fde047" />
                    <circle cx="56" cy="63" r="1.5" fill="#92400e" />
                    {/* Clean green accent lines */}
                    <line x1="56" y1="31" x2="56" y2="39" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
                    <line x1="47" y1="34" x2="51" y2="40" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
                    <line x1="65" y1="34" x2="61" y2="40" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>

                  <div style={{ fontSize: '0.96rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                    You have no connected services yet
                  </div>
                </div>
              </div>
            ) : activeSection === 'TAX_INFO' ? (
              <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.75rem', position: 'relative' }}>
                <div>
                  <h2 style={{ margin: '0 0 0.55rem', fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    Tax information
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rf-slate-400)', lineHeight: 1.55 }}>
                    We&apos;re required to comply with the tax laws of the countries where we do business. Providing your tax information helps ensure accurate tax reporting and support payment processing. Learn more in our{' '}
                    <button
                      type="button"
                      onClick={() => onNavigate('/help')}
                      style={{
                        border: 0,
                        background: 'transparent',
                        color: 'var(--rf-cream)',
                        textDecoration: 'underline',
                        padding: 0,
                        fontFamily: 'inherit',
                        fontSize: 'inherit',
                        cursor: 'pointer',
                      }}
                    >
                      help article
                    </button>
                    .
                  </p>
                </div>

                {!taxInfoUnlocked ? (
                  <>
                    {/* Skeleton background while locked */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }} aria-hidden="true">
                      <div style={{ height: '18px', borderRadius: '8px', background: 'rgba(148, 163, 184, 0.16)' }} />
                      <div style={{ height: '110px', borderRadius: '14px', background: 'rgba(148, 163, 184, 0.14)' }} />
                      <div style={{ height: '18px', borderRadius: '8px', background: 'rgba(148, 163, 184, 0.16)' }} />
                      <div style={{ height: '110px', borderRadius: '14px', background: 'rgba(148, 163, 184, 0.14)' }} />
                    </div>

                    {/* Re-enter password modal */}
                    <div
                      role="dialog"
                      aria-modal="true"
                      aria-label="Re-enter password"
                      style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 80,
                        background: 'rgba(15, 23, 42, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '1rem',
                      }}
                    >
                      <form
                        onSubmit={e => {
                          e.preventDefault();
                          setTaxInfoUnlocked(true);
                          setTaxPasswordInput('');
                        }}
                        style={{
                          width: '100%',
                          maxWidth: 'min(calc(100vw - 1rem), 490px)',
                          background: 'var(--rf-bg-card)',
                          border: '1px solid var(--rf-navy-border)',
                          borderRadius: '18px',
                          padding: '1.75rem',
                          boxShadow: '0 22px 48px rgba(15, 23, 42, 0.25)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '1.15rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                          <h3 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                            Re-enter password
                          </h3>
                          <button
                            type="button"
                            aria-label="Close password prompt"
                            onClick={() => setActiveSection('MY_INFO')}
                            style={{
                              border: 0,
                              background: 'transparent',
                              color: 'var(--rf-slate-400)',
                              fontSize: '1.5rem',
                              lineHeight: 1,
                              cursor: 'pointer',
                              padding: '0.15rem 0.35rem',
                            }}
                          >
                            &times;
                          </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>Email</span>
                          <span style={{ fontSize: '0.88rem', color: 'var(--rf-cream)' }}>{maskedEmail}</span>
                          <div>
                            <button
                              type="button"
                              onClick={() => onNavigate('/login')}
                              style={{
                                border: 0,
                                background: 'transparent',
                                color: 'var(--rf-cream)',
                                textDecoration: 'underline',
                                padding: 0,
                                fontFamily: 'inherit',
                                fontSize: '0.82rem',
                                cursor: 'pointer',
                              }}
                            >
                              Not you?
                            </button>
                          </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                          <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                            Password
                          </label>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.55rem',
                              border: '1px solid var(--rf-navy-border)',
                              borderRadius: '10px',
                              padding: '0.55rem 0.85rem',
                              background: 'var(--rf-bg-deep)',
                            }}
                          >
                            <Lock size={16} color="var(--rf-slate-400)" style={{ flexShrink: 0 }} />
                            <input
                              type="password"
                              required
                              value={taxPasswordInput}
                              onChange={e => setTaxPasswordInput(e.target.value)}
                              placeholder="Enter your password"
                              style={{
                                border: 0,
                                outline: 'none',
                                background: 'transparent',
                                color: 'var(--rf-cream)',
                                fontFamily: 'inherit',
                                fontSize: '16px',
                                width: '100%',
                                minWidth: 0,
                              }}
                            />
                          </div>
                          <div>
                            <button
                              type="button"
                              onClick={() => setActiveSection('PASSWORD_SECURITY')}
                              style={{
                                border: 0,
                                background: 'transparent',
                                color: 'var(--rf-cream)',
                                textDecoration: 'underline',
                                padding: 0,
                                fontFamily: 'inherit',
                                fontSize: '0.82rem',
                                cursor: 'pointer',
                              }}
                            >
                              Forgot password?
                            </button>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '1rem', marginTop: '0.5rem' }}>
                          <button
                            type="button"
                            onClick={() => setActiveSection('MY_INFO')}
                            style={{
                              border: 0,
                              background: 'transparent',
                              color: 'var(--rf-cream)',
                              padding: '0.55rem 0.75rem',
                              fontFamily: 'inherit',
                              fontSize: '0.9rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            style={{
                              border: 0,
                              borderRadius: '999px',
                              background: '#108a00',
                              color: '#ffffff',
                              padding: '0.6rem 1.45rem',
                              fontFamily: 'inherit',
                              fontSize: '0.9rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Continue
                          </button>
                        </div>
                      </form>
                    </div>
                  </>
                ) : (
                  <form
                    onSubmit={e => {
                      e.preventDefault();
                      showToast('Tax Information Saved', 'Your tax residence address has been updated for invoices.', 'SUCCESS');
                    }}
                    style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
                  >
                    <div>
                      <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.25rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                        Tax residence
                      </h3>
                      <p style={{ margin: '0 0 0.65rem', fontSize: '0.86rem', color: 'var(--rf-slate-400)' }}>
                        This address will be displayed on invoices.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setTaxResidenceForm(prev => ({
                            ...prev,
                            country: personalForm.country || 'Nigeria',
                            city: personalForm.city || 'Lagos',
                            address1: prev.address1 || '14 Adeola Odeku Street',
                          }));
                          showToast('Profile Address Applied', 'Populated tax residence from your profile.', 'INFO');
                        }}
                        style={{
                          border: 0,
                          background: 'transparent',
                          color: '#108a00',
                          padding: 0,
                          fontFamily: 'inherit',
                          fontSize: '0.9rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Use my profile address
                      </button>
                    </div>

                    <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxWidth: '340px' }}>
                      <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-cream)' }}>Country</span>
                      <select
                        value={taxResidenceForm.country}
                        onChange={e => setTaxResidenceForm(p => ({ ...p, country: e.target.value }))}
                        style={{
                          width: '100%',
                          padding: '0.62rem 0.9rem',
                          borderRadius: '10px',
                          border: '1px solid var(--rf-navy-border)',
                          background: 'var(--rf-bg-card)',
                          color: 'var(--rf-cream)',
                          fontFamily: 'inherit',
                          fontSize: '0.9rem',
                          cursor: 'pointer',
                        }}
                      >
                        <option value="">Select country</option>
                        <option value="Nigeria">Nigeria</option>
                        <option value="Ghana">Ghana</option>
                        <option value="Kenya">Kenya</option>
                        <option value="South Africa">South Africa</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="United States">United States</option>
                        <option value="Canada">Canada</option>
                      </select>
                    </label>

                    <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-cream)' }}>Address line 1</span>
                      <input
                        type="text"
                        value={taxResidenceForm.address1}
                        onChange={e => setTaxResidenceForm(p => ({ ...p, address1: e.target.value }))}
                        style={{
                          width: '100%',
                          padding: '0.62rem 0.9rem',
                          borderRadius: '10px',
                          border: '1px solid var(--rf-navy-border)',
                          background: 'var(--rf-bg-card)',
                          color: 'var(--rf-cream)',
                          fontFamily: 'inherit',
                          fontSize: '16px',
                        }}
                      />
                    </label>

                    <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-cream)' }}>Address line 2 - optional</span>
                      <input
                        type="text"
                        value={taxResidenceForm.address2}
                        onChange={e => setTaxResidenceForm(p => ({ ...p, address2: e.target.value }))}
                        style={{
                          width: '100%',
                          padding: '0.62rem 0.9rem',
                          borderRadius: '10px',
                          border: '1px solid var(--rf-navy-border)',
                          background: 'var(--rf-bg-card)',
                          color: 'var(--rf-cream)',
                          fontFamily: 'inherit',
                          fontSize: '16px',
                        }}
                      />
                    </label>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem' }}>
                      <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-cream)' }}>City</span>
                        <input
                          type="text"
                          value={taxResidenceForm.city}
                          onChange={e => setTaxResidenceForm(p => ({ ...p, city: e.target.value }))}
                          style={{
                            width: '100%',
                            padding: '0.62rem 0.9rem',
                            borderRadius: '10px',
                            border: '1px solid var(--rf-navy-border)',
                            background: 'var(--rf-bg-card)',
                            color: 'var(--rf-cream)',
                            fontFamily: 'inherit',
                            fontSize: '16px',
                          }}
                        />
                      </label>

                      <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-cream)' }}>Postal code</span>
                        <input
                          type="text"
                          value={taxResidenceForm.postalCode}
                          onChange={e => setTaxResidenceForm(p => ({ ...p, postalCode: e.target.value }))}
                          style={{
                            width: '100%',
                            padding: '0.62rem 0.9rem',
                            borderRadius: '10px',
                            border: '1px solid var(--rf-navy-border)',
                            background: 'var(--rf-bg-card)',
                            color: 'var(--rf-cream)',
                            fontFamily: 'inherit',
                            fontSize: '16px',
                          }}
                        />
                      </label>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '1rem', marginTop: '0.75rem' }}>
                      <button
                        type="button"
                        onClick={() => setTaxInfoUnlocked(false)}
                        style={{
                          border: 0,
                          background: 'transparent',
                          color: 'var(--rf-cream)',
                          padding: '0.55rem 0.75rem',
                          fontFamily: 'inherit',
                          fontSize: '0.9rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        style={{
                          border: 0,
                          borderRadius: '999px',
                          background: '#108a00',
                          color: '#ffffff',
                          padding: '0.6rem 1.45rem',
                          fontFamily: 'inherit',
                          fontSize: '0.9rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Save
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : activeSection === 'NOTIFICATION_SETTINGS' ? (
              <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
                <div>
                  <h2 style={{ margin: '0 0 1rem', fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    Notification settings
                  </h2>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1.75rem',
                      borderBottom: '1px solid var(--rf-navy-border)',
                    }}
                  >
                    {(
                      [
                        { id: 'MESSAGES', label: 'Messages' },
                        { id: 'EMAIL_UPDATES', label: 'Email updates' },
                      ] as const
                    ).map(tab => {
                      const active = notifTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setNotifTab(tab.id)}
                          style={{
                            border: 0,
                            borderBottom: active ? '2.5px solid var(--rf-cream)' : '2.5px solid transparent',
                            background: 'transparent',
                            color: active ? 'var(--rf-cream)' : 'var(--rf-slate-400)',
                            padding: '0.45rem 0 0.7rem',
                            fontFamily: 'inherit',
                            fontSize: '0.95rem',
                            fontWeight: active ? 600 : 500,
                            cursor: 'pointer',
                          }}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {notifTab === 'MESSAGES' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Desktop */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', paddingBottom: '2rem', borderBottom: '1px solid var(--rf-navy-border)' }}>
                      <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                        Desktop
                      </h3>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                        <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          Show notifications for:
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
                          <select
                            value={msgNotifSettings.desktopShow}
                            onChange={e => setMsgNotifSettings(s => ({ ...s, desktopShow: e.target.value }))}
                            style={{
                              width: '100%',
                              maxWidth: '340px',
                              padding: '0.58rem 0.9rem',
                              borderRadius: '10px',
                              border: '1px solid var(--rf-navy-border)',
                              background: 'var(--rf-bg-card)',
                              color: 'var(--rf-cream)',
                              fontFamily: 'inherit',
                              fontSize: '0.9rem',
                              cursor: 'pointer',
                            }}
                          >
                            <option value="All activity">All activity</option>
                            <option value="Important activity only">Important activity only</option>
                            <option value="Nothing">Nothing</option>
                          </select>

                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)', cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={msgNotifSettings.desktopSound}
                              onChange={e => setMsgNotifSettings(s => ({ ...s, desktopSound: e.target.checked }))}
                              style={{ width: '17px', height: '17px', accentColor: '#108a00', cursor: 'pointer' }}
                            />
                            <span>Also play a sound</span>
                          </label>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                        <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          Increment message counter for:
                        </span>
                        <select
                          value={msgNotifSettings.desktopCounter}
                          onChange={e => setMsgNotifSettings(s => ({ ...s, desktopCounter: e.target.value }))}
                          style={{
                            width: '100%',
                            maxWidth: '340px',
                            padding: '0.58rem 0.9rem',
                            borderRadius: '10px',
                            border: '1px solid var(--rf-navy-border)',
                            background: 'var(--rf-bg-card)',
                            color: 'var(--rf-cream)',
                            fontFamily: 'inherit',
                            fontSize: '0.9rem',
                            cursor: 'pointer',
                          }}
                        >
                          <option value="All activity">All activity</option>
                          <option value="Mentions & direct messages">Mentions &amp; direct messages</option>
                          <option value="Nothing">Nothing</option>
                        </select>
                      </div>
                    </div>

                    {/* Mobile */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', paddingBottom: '2rem', borderBottom: '1px solid var(--rf-navy-border)' }}>
                      <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                        Mobile
                      </h3>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                        <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          Show notifications for:
                        </span>
                        <select
                          value={msgNotifSettings.mobileShow}
                          onChange={e => setMsgNotifSettings(s => ({ ...s, mobileShow: e.target.value }))}
                          style={{
                            width: '100%',
                            maxWidth: '340px',
                            padding: '0.58rem 0.9rem',
                            borderRadius: '10px',
                            border: '1px solid var(--rf-navy-border)',
                            background: 'var(--rf-bg-card)',
                            color: 'var(--rf-cream)',
                            fontFamily: 'inherit',
                            fontSize: '0.9rem',
                            cursor: 'pointer',
                          }}
                        >
                          <option value="All activity">All activity</option>
                          <option value="Important activity only">Important activity only</option>
                          <option value="Nothing">Nothing</option>
                        </select>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                        <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          Increment message counter for:
                        </span>
                        <select
                          value={msgNotifSettings.mobileCounter}
                          onChange={e => setMsgNotifSettings(s => ({ ...s, mobileCounter: e.target.value }))}
                          style={{
                            width: '100%',
                            maxWidth: '340px',
                            padding: '0.58rem 0.9rem',
                            borderRadius: '10px',
                            border: '1px solid var(--rf-navy-border)',
                            background: 'var(--rf-bg-card)',
                            color: 'var(--rf-cream)',
                            fontFamily: 'inherit',
                            fontSize: '0.9rem',
                            cursor: 'pointer',
                          }}
                        >
                          <option value="All activity">All activity</option>
                          <option value="Mentions & direct messages">Mentions &amp; direct messages</option>
                          <option value="Nothing">Nothing</option>
                        </select>
                      </div>
                    </div>

                    {/* Email */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                      <div>
                        <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.2rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                          Email
                        </h3>
                        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--rf-slate-400)' }}>
                          (Sending to {maskedEmail})
                        </p>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                        <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          Send an email with unread activity for:
                        </span>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '0.9rem', maxWidth: '700px' }}>
                          <select
                            value={msgNotifSettings.emailActivity}
                            onChange={e => setMsgNotifSettings(s => ({ ...s, emailActivity: e.target.value }))}
                            style={{
                              width: '100%',
                              padding: '0.58rem 0.9rem',
                              borderRadius: '10px',
                              border: '1px solid var(--rf-navy-border)',
                              background: 'var(--rf-bg-card)',
                              color: 'var(--rf-cream)',
                              fontFamily: 'inherit',
                              fontSize: '0.9rem',
                              cursor: 'pointer',
                            }}
                          >
                            <option value="All activity">All activity</option>
                            <option value="Mentions & direct messages">Mentions &amp; direct messages</option>
                            <option value="Never">Never</option>
                          </select>

                          <select
                            value={msgNotifSettings.emailFrequency}
                            onChange={e => setMsgNotifSettings(s => ({ ...s, emailFrequency: e.target.value }))}
                            style={{
                              width: '100%',
                              padding: '0.58rem 0.9rem',
                              borderRadius: '10px',
                              border: '1px solid var(--rf-navy-border)',
                              background: 'var(--rf-bg-card)',
                              color: 'var(--rf-cream)',
                              fontFamily: 'inherit',
                              fontSize: '0.9rem',
                              cursor: 'pointer',
                            }}
                          >
                            <option value="Every 15 minutes">Every 15 minutes</option>
                            <option value="Once an hour">Once an hour</option>
                            <option value="Once a day">Once a day</option>
                          </select>
                        </div>
                      </div>

                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={msgNotifSettings.emailOnlyOffline}
                          onChange={e => setMsgNotifSettings(s => ({ ...s, emailOnlyOffline: e.target.checked }))}
                          style={{ width: '17px', height: '17px', accentColor: '#108a00', cursor: 'pointer' }}
                        />
                        <span>Only send when offline or idle</span>
                      </label>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--rf-slate-400)' }}>
                      Send email updates to {maskedEmail} for the following:
                    </p>

                    {[
                      isTalent
                        ? {
                            title: 'Job alerts',
                            selectLabel: 'Receive job alerts for:',
                            selectValue: emailUpdateRecruitingScope,
                            onSelectChange: setEmailUpdateRecruitingScope,
                            selectOptions: ['Only jobs matching my skills', 'All recommended jobs', 'None'],
                            items: [
                              { id: 'rec_proposal', label: 'A client invites me to a job' },
                              { id: 'rec_interview_mod', label: 'My proposal is viewed or shortlisted' },
                              { id: 'rec_declined', label: 'An interview or offer is declined or withdrawn' },
                              { id: 'rec_offer_acc', label: 'A new job matches my saved skills' },
                              { id: 'rec_expiring', label: 'A saved job is closing soon' },
                              { id: 'rec_no_interviews', label: 'Weekly job matches summary' },
                            ],
                          }
                        : isScout
                          ? {
                              title: 'Referrals & deals',
                              selectLabel: 'Receive referral emails for:',
                              selectValue: emailUpdateRecruitingScope,
                              onSelectChange: setEmailUpdateRecruitingScope,
                              selectOptions: ['Only deals I refer', 'All scout opportunities', 'None'],
                              items: [
                                { id: 'rec_proposal', label: 'A referred talent or client signs up' },
                                { id: 'rec_interview_mod', label: 'A referred deal enters escrow' },
                                { id: 'rec_declined', label: 'A referral or offer is declined' },
                                { id: 'rec_offer_acc', label: 'A scout commission is approved' },
                                { id: 'rec_expiring', label: 'A referral link milestone is reached' },
                                { id: 'rec_no_interviews', label: 'Weekly scout commission summary' },
                              ],
                            }
                          : {
                              title: 'Recruiting',
                              selectLabel: 'Receive recruiting emails for:',
                              selectValue: emailUpdateRecruitingScope,
                              onSelectChange: setEmailUpdateRecruitingScope,
                              selectOptions: ['Only jobs I post', 'All company jobs', 'None'],
                              items: [
                                { id: 'rec_proposal', label: 'A proposal is received' },
                                { id: 'rec_interview_mod', label: 'An interview is accepted or offer terms are modified' },
                                { id: 'rec_declined', label: 'An interview or offer is declined or withdrawn' },
                                { id: 'rec_offer_acc', label: 'An offer is accepted' },
                                { id: 'rec_expiring', label: 'A job posting will expire soon' },
                                { id: 'rec_no_interviews', label: 'No interviews have been initiated' },
                              ],
                            },
                      {
                        title: 'Talent and agency proposals',
                        items: [
                          { id: 'prop_interview', label: 'An interview is initiated' },
                          { id: 'prop_invite', label: 'An offer or interview invitation is received' },
                          { id: 'prop_withdrawn', label: 'An offer or interview invitation is withdrawn' },
                          { id: 'prop_rejected', label: 'A proposal is rejected' },
                          { id: 'prop_cancelled', label: 'A job I applied to has been cancelled or closed' },
                          { id: 'prop_self_withdrawn', label: 'A proposal is withdrawn' },
                        ],
                      },
                      {
                        title: isScout ? 'Commissions & contracts' : 'Contracts',
                        selectLabel: 'Receive contract emails for:',
                        selectValue: emailUpdateContractsScope,
                        onSelectChange: setEmailUpdateContractsScope,
                        selectOptions: isTalent
                          ? ['Only my contracts', 'All contracts', 'None']
                          : isScout
                            ? ['Only deals I refer', 'All scout deals', 'None']
                            : ['Only talents I hire', 'All company contracts', 'None'],
                        items: [
                          { id: 'con_hire', label: 'A hire is made or a contract begins' },
                          { id: 'con_time_start', label: 'Time logging begins' },
                          { id: 'con_terms', label: 'Contract terms are modified' },
                          { id: 'con_ends', label: 'A contract ends' },
                          { id: 'con_timelog', label: 'A timelog is ready for review' },
                          { id: 'con_feedback', label: 'Feedback changes are made' },
                          { id: 'con_snapshot', label: 'Daily snapshot of time recorded by your talents' },
                          { id: 'con_digest', label: 'Weekly billing digest' },
                          { id: 'con_other', label: 'Other contract related messages' },
                          { id: 'con_receipts', label: 'Payment receipts and other financial related emails', disabled: true },
                        ],
                      },
                      {
                        title: 'Groups and invitations',
                        items: [
                          { id: 'grp_events', label: 'Group membership events occur' },
                          { id: 'grp_forward', label: "Someone forwards me a talent's profile" },
                          { id: 'grp_invite', label: 'Someone sends me an invitation' },
                          { id: 'grp_revoked', label: 'Team access is revoked' },
                        ],
                      },
                      {
                        title: 'Membership',
                        items: [
                          { id: 'mem_sub', label: 'Subscription related event occur' },
                        ],
                      },
                      {
                        title: 'Miscellaneous',
                        items: [
                          { id: 'misc_tip', label: 'Refeir has a tip to help me start' },
                          { id: 'misc_events', label: 'Notify me of Refeir events happening in my local area' },
                        ],
                      },
                      {
                        title: 'Communications from Refeir',
                        items: [
                          { id: 'comm_useful', label: 'Send me genuinely useful emails every now and then to help me get the most out of Refeir' },
                          { id: 'comm_marketing', label: 'Product news, offers and Refeir updates' },
                          { id: 'comm_profile_suggestions', label: 'Ideas to strengthen your profile and visibility' },
                          { id: 'comm_newsletter', label: 'The latest Refeir stories, features and events' },
                          { id: 'comm_feed', label: 'Activity on posts, followers and community' },
                          { id: 'comm_challenges', label: 'New challenges and hackathon updates' },
                          { id: 'comm_availability', label: 'Prompts to keep your availability current' },
                          { id: 'comm_support', label: 'Direct replies from the Refeir support team' },
                        ],
                      },
                    ].map((section, idx, arr) => (
                      <div
                        key={section.title}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '1rem',
                          paddingBottom: idx < arr.length - 1 ? '1.75rem' : 0,
                          borderBottom: idx < arr.length - 1 ? '1px solid var(--rf-navy-border)' : 'none',
                        }}
                      >
                        <h3 style={{ margin: 0, fontSize: '1.22rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                          {section.title}
                        </h3>

                        {section.selectLabel && section.selectOptions && section.onSelectChange && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                            <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                              {section.selectLabel}
                            </span>
                            <select
                              value={section.selectValue}
                              onChange={e => section.onSelectChange!(e.target.value)}
                              style={{
                                width: '100%',
                                maxWidth: '340px',
                                padding: '0.58rem 0.9rem',
                                borderRadius: '10px',
                                border: '1px solid var(--rf-navy-border)',
                                background: 'var(--rf-bg-card)',
                                color: 'var(--rf-cream)',
                                fontFamily: 'inherit',
                                fontSize: '0.9rem',
                                cursor: 'pointer',
                              }}
                            >
                              {section.selectOptions.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          </div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                          {section.items.map(item => {
                            const isDisabled = 'disabled' in item && Boolean(item.disabled);
                            const isDefaultUnchecked = 'defaultUnchecked' in item && Boolean(item.defaultUnchecked);
                            const isPaused = Boolean(emailUpdateChecks['pause_optional_emails']) && section.title === 'Communications from Refeir' && item.id !== 'pause_optional_emails';
                            const isChecked = isDisabled
                              ? true
                              : isDefaultUnchecked
                                ? Boolean(emailUpdateChecks[item.id])
                                : isPaused
                                  ? false
                                  : emailUpdateChecks[item.id] !== false;
                            return (
                              <label
                                key={item.id}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.6rem',
                                  fontSize: '0.88rem',
                                  fontWeight: 600,
                                  color: isDisabled || isPaused ? 'var(--rf-slate-400)' : 'var(--rf-cream)',
                                  cursor: isDisabled || isPaused ? 'not-allowed' : 'pointer',
                                  opacity: isDisabled || isPaused ? 0.72 : 1,
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  disabled={isDisabled || isPaused}
                                  onChange={e => {
                                    if (isDisabled || isPaused) return;
                                    setEmailUpdateChecks(prev => ({ ...prev, [item.id]: e.target.checked }));
                                  }}
                                  style={{ width: '17px', height: '17px', accentColor: '#108a00', cursor: isDisabled || isPaused ? 'not-allowed' : 'pointer', flexShrink: 0 }}
                                />
                                <span>{item.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}

                    <div
                      style={{
                        borderTop: '1px solid var(--rf-navy-border)',
                        paddingTop: '1.35rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1.25rem',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '1rem',
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                            Pause all optional emails
                          </div>
                          <div style={{ fontSize: '0.84rem', color: 'var(--rf-slate-400)', marginTop: '0.15rem' }}>
                            Transactional and security messages will still deliver.
                          </div>
                        </div>
                        {renderToggle(
                          Boolean(emailUpdateChecks['pause_optional_emails']),
                          () =>
                            setEmailUpdateChecks(prev => ({
                              ...prev,
                              pause_optional_emails: !prev['pause_optional_emails'],
                            })),
                          'Pause all optional emails'
                        )}
                      </div>

                      <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--rf-slate-400)', lineHeight: 1.55 }}>
                        Refeir will only communicate via a <span style={{ textDecoration: 'underline' }}>refeir.com</span> email domain or directly through the Refeir platform. We will never reach out via Telegram, WhatsApp, or similar messaging apps. If you&apos;re ever unsure about the legitimacy of a message, please contact{' '}
                        <a href="mailto:hello@refeir.com" style={{ color: 'var(--rf-cream)', textDecoration: 'underline' }}>
                          hello@refeir.com
                        </a>{' '}
                        to verify.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : activeSection === 'IDENTITY_VERIFICATION' ? (
              <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h2 style={{ margin: 0, fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  Identity verification
                </h2>

                <div
                  style={{
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: '1.85rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.35rem',
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    You&apos;re all set
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>Your status:</span>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.94rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                      <CheckCircle2 size={18} color="#ffffff" fill="#2563eb" />
                      <span>Verified</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', fontSize: '0.86rem', color: 'var(--rf-slate-400)', lineHeight: 1.5 }}>
                    <Shield size={17} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                    <span>
                      We encrypt your data and will securely share it with our ID verification partner.{' '}
                      <button
                        type="button"
                        onClick={() => onNavigate('/privacy')}
                        style={{
                          border: 0,
                          background: 'transparent',
                          color: 'var(--rf-cream)',
                          textDecoration: 'underline',
                          padding: 0,
                          fontFamily: 'inherit',
                          fontSize: 'inherit',
                          cursor: 'pointer',
                        }}
                      >
                        Privacy Policy
                      </button>
                    </span>
                  </div>
                </div>
              </div>
            ) : activeSection === 'MEMBERSHIP' ? (
              <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h2 style={{ margin: 0, fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  Membership Settings
                </h2>

                <div
                  style={{
                    background: 'var(--rf-bg-deep)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: '1.75rem',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '1.25rem',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', minWidth: 0 }}>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        letterSpacing: '0.04em',
                        color: 'var(--rf-slate-400)',
                        textTransform: 'uppercase',
                      }}
                    >
                      CURRENT PLAN
                    </span>
                    <div style={{ fontSize: '1.5rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                      {isTalent ? 'Talent Free' : isScout ? 'Scout Standard' : isAgency ? 'Agency Basic' : 'Basic'}
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--rf-slate-400)', marginTop: '0.35rem' }}>
                      Plan start date: 8/24/2026{' '}
                      <button
                        type="button"
                        onClick={() => onNavigate('/pricing')}
                        style={{
                          border: 0,
                          background: 'transparent',
                          color: 'var(--rf-cream)',
                          textDecoration: 'underline',
                          padding: 0,
                          fontFamily: 'inherit',
                          fontSize: 'inherit',
                          fontWeight: 500,
                          cursor: 'pointer',
                          marginLeft: '0.35rem',
                        }}
                      >
                        See your plans benefits
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('/pricing')}
                    style={{
                      border: 0,
                      borderRadius: '999px',
                      background: '#108a00',
                      color: '#ffffff',
                      padding: '0.62rem 1.4rem',
                      fontFamily: 'inherit',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    Upgrade membership
                  </button>
                </div>
              </div>
            ) : activeSection === 'PASSWORD_SECURITY' ? (
              <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h2 style={{ margin: 0, fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  Password and security
                </h2>

                {twoStepPrefs.emailPasscode && (
                  <div
                    style={{
                      background: 'rgba(250, 204, 21, 0.12)',
                      border: '1px solid rgba(234, 179, 8, 0.28)',
                      borderRadius: '10px',
                      padding: '0.85rem 1rem',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.75rem',
                      fontSize: '0.86rem',
                      color: 'var(--rf-cream)',
                      lineHeight: 1.5,
                    }}
                  >
                    <AlertCircle size={18} color="#eab308" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                    <span>
                      For stronger account protection, we recommend{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setTwoStepPrefs(p => ({ ...p, emailPasscode: false }));
                          showToast('Email Passcode Disabled', 'Email passcode has been turned off for stronger protection.', 'SUCCESS');
                        }}
                        style={{
                          border: 0,
                          background: 'transparent',
                          color: 'inherit',
                          textDecoration: 'underline',
                          padding: 0,
                          fontFamily: 'inherit',
                          fontSize: 'inherit',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        disabling email passcode
                      </button>{' '}
                      when other two-step verification options are enabled.
                    </span>
                  </div>
                )}

                {/* Login Card */}
                <div
                  style={{
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ padding: '1.65rem 1.75rem', borderBottom: '1px solid var(--rf-navy-border)' }}>
                    <h3 style={{ margin: '0 0 1.25rem', fontSize: '1.35rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Login
                    </h3>
                    <div style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.45rem' }}>
                      Refeir password
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--rf-slate-400)' }}>
                      You&apos;ve set a Refeir password.{' '}
                      <button
                        type="button"
                        onClick={() => setChangingPasswordInline(v => !v)}
                        style={{
                          border: 0,
                          background: 'transparent',
                          color: '#108a00',
                          textDecoration: 'underline',
                          padding: 0,
                          fontFamily: 'inherit',
                          fontSize: 'inherit',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Change password
                      </button>
                    </div>

                    {changingPasswordInline && (
                      <form
                        onSubmit={e => {
                          handleUpdatePassword(e);
                          setChangingPasswordInline(false);
                        }}
                        style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '1.1rem', maxWidth: '420px' }}
                      >
                        <input
                          type="password"
                          required
                          placeholder="Current password"
                          value={currentPassword}
                          onChange={e => setCurrentPassword(e.target.value)}
                          style={{ padding: '0.55rem 0.85rem', borderRadius: '10px', border: '1px solid var(--rf-navy-border)', background: 'var(--rf-bg-deep)', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px' }}
                        />
                        <input
                          type="password"
                          required
                          placeholder="New password"
                          value={newPassword}
                          onChange={e => setNewPassword(e.target.value)}
                          style={{ padding: '0.55rem 0.85rem', borderRadius: '10px', border: '1px solid var(--rf-navy-border)', background: 'var(--rf-bg-deep)', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px' }}
                        />
                        <input
                          type="password"
                          required
                          placeholder="Confirm new password"
                          value={confirmPassword}
                          onChange={e => setConfirmPassword(e.target.value)}
                          style={{ padding: '0.55rem 0.85rem', borderRadius: '10px', border: '1px solid var(--rf-navy-border)', background: 'var(--rf-bg-deep)', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px' }}
                        />
                        <div style={{ display: 'flex', gap: '0.6rem' }}>
                          <button
                            type="submit"
                            style={{ border: 0, borderRadius: '999px', background: '#108a00', color: '#ffffff', padding: '0.45rem 1.2rem', fontFamily: 'inherit', fontSize: '0.86rem', fontWeight: 600, cursor: 'pointer' }}
                          >
                            Save password
                          </button>
                          <button
                            type="button"
                            onClick={() => setChangingPasswordInline(false)}
                            style={{ border: '1px solid var(--rf-navy-border)', borderRadius: '999px', background: 'transparent', color: 'var(--rf-cream)', padding: '0.45rem 1.1rem', fontFamily: 'inherit', fontSize: '0.86rem', fontWeight: 600, cursor: 'pointer' }}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>

                  {/* Log in with Google */}
                  <div
                    style={{
                      padding: '1.35rem 1.75rem',
                      borderBottom: '1px solid var(--rf-navy-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '1rem',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', minWidth: 0 }}>
                      <div style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        Log in with Google
                      </div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--rf-slate-400)', wordBreak: 'break-word' }}>
                        {googleLoginConnected
                          ? `You've set up login with your Google account (${maskedEmail}).`
                          : 'Not connected. You can choose to log in with Google.'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setGoogleLoginConnected(v => !v);
                        showToast(
                          googleLoginConnected ? 'Google Disconnected' : 'Google Connected',
                          googleLoginConnected ? 'Google sign-in has been disconnected.' : 'Google sign-in is now connected.',
                          'INFO'
                        );
                      }}
                      style={{
                        border: '1.5px solid #108a00',
                        borderRadius: '999px',
                        background: 'transparent',
                        color: '#108a00',
                        padding: '0.48rem 1.85rem',
                        fontFamily: 'inherit',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      {googleLoginConnected ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>

                  {/* Log in with Apple */}
                  <div
                    style={{
                      padding: '1.35rem 1.75rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '1rem',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', minWidth: 0 }}>
                      <div style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        Log in with Apple
                      </div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--rf-slate-400)' }}>
                        {appleLoginConnected
                          ? 'Your Apple ID is connected for sign-in.'
                          : 'Not connected. You can choose to log in with Apple.'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAppleLoginConnected(v => !v);
                        showToast(
                          appleLoginConnected ? 'Apple Disconnected' : 'Apple Connected',
                          appleLoginConnected ? 'Apple sign-in has been disconnected.' : 'Apple sign-in is now connected.',
                          'INFO'
                        );
                      }}
                      style={{
                        border: '1.5px solid #108a00',
                        borderRadius: '999px',
                        background: 'transparent',
                        color: '#108a00',
                        padding: '0.48rem 2.15rem',
                        fontFamily: 'inherit',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      {appleLoginConnected ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                </div>

                {/* Two-step verification Card */}
                <div
                  style={{
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      padding: '1.5rem 1.75rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                    }}
                  >
                    <h3 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Two-step verification
                    </h3>
                    <button
                      type="button"
                      aria-label="Two-step verification settings"
                      onClick={() => showToast('Two-step Verification', 'Manage your preferred 2FA methods below.', 'INFO')}
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        border: '1.5px solid #108a00',
                        background: 'transparent',
                        color: '#108a00',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      <Settings size={16} />
                    </button>
                  </div>

                  {/* Mobile app notifications */}
                  <div
                    style={{
                      padding: '1.25rem 1.75rem',
                      borderBottom: '1px solid var(--rf-navy-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', minWidth: 0 }}>
                      <div style={{ fontSize: '1.02rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        Mobile app notifications
                      </div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--rf-slate-400)' }}>
                        Verify notifications with your Refeir mobile app.
                      </div>
                    </div>
                    {renderToggle(twoStepPrefs.mobileApp, () => setTwoStepPrefs(p => ({ ...p, mobileApp: !p.mobileApp })), 'Toggle mobile app notifications')}
                  </div>

                  {/* SMS text messages */}
                  <div
                    style={{
                      padding: '1.25rem 1.75rem',
                      borderBottom: '1px solid var(--rf-navy-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', minWidth: 0 }}>
                      <div style={{ fontSize: '1.02rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        SMS text messages
                      </div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--rf-slate-400)' }}>
                        Verify one-time codes sent to your mobile number.{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSection('MY_INFO');
                            setEditingInfoBlock('CONTACTS');
                          }}
                          style={{
                            border: 0,
                            background: 'transparent',
                            color: '#108a00',
                            textDecoration: 'underline',
                            padding: 0,
                            fontFamily: 'inherit',
                            fontSize: 'inherit',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Update mobile number
                        </button>
                      </div>
                    </div>
                    {renderToggle(twoStepPrefs.sms, () => setTwoStepPrefs(p => ({ ...p, sms: !p.sms })), 'Toggle SMS text messages')}
                  </div>

                  {/* Authenticator app codes */}
                  <div
                    style={{
                      padding: '1.25rem 1.75rem',
                      borderBottom: '1px solid var(--rf-navy-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', minWidth: 0 }}>
                      <div style={{ fontSize: '1.02rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        Authenticator app codes
                      </div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--rf-slate-400)' }}>
                        Verify one-time codes generated in your preferred third party authenticator app.
                      </div>
                    </div>
                    {renderToggle(twoStepPrefs.authenticator, () => setTwoStepPrefs(p => ({ ...p, authenticator: !p.authenticator })), 'Toggle authenticator app codes')}
                  </div>

                  {/* Security question and answer */}
                  <div
                    style={{
                      padding: '1.25rem 1.75rem',
                      borderBottom: '1px solid var(--rf-navy-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.35rem',
                    }}
                  >
                    <div style={{ fontSize: '1.02rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Security question and answer
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--rf-slate-400)' }}>
                      You&apos;ve set up a question to answer when you can&apos;t use your mobile device for two-step verification.
                    </div>
                    <div style={{ marginTop: '0.2rem' }}>
                      <button
                        type="button"
                        onClick={() => showToast('Security Question', 'Your security question and answer are up to date.', 'INFO')}
                        style={{
                          border: 0,
                          background: 'transparent',
                          color: '#108a00',
                          textDecoration: 'underline',
                          padding: 0,
                          fontFamily: 'inherit',
                          fontSize: '0.86rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Update question and answer
                      </button>
                    </div>
                  </div>

                  {/* Email passcode */}
                  <div
                    style={{
                      padding: '1.25rem 1.75rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', minWidth: 0 }}>
                      <div style={{ fontSize: '1.02rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        Email passcode
                      </div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--rf-slate-400)' }}>
                        Receive passcode from your email to confirm it&apos;s you.
                      </div>
                    </div>
                    {renderToggle(twoStepPrefs.emailPasscode, () => setTwoStepPrefs(p => ({ ...p, emailPasscode: !p.emailPasscode })), 'Toggle email passcode')}
                  </div>
                </div>
              </div>
            ) : activeSection === 'MY_INFO' ? (
              <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                  <h2 style={{ margin: '0 0 0.3rem', fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    My Info
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rf-slate-400)' }}>
                    This is a {roleText} account
                  </p>
                </div>

                {/* Card 1: Account */}
                <div
                  style={{
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: '1.65rem 1.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.25rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Account
                    </h3>
                    <button
                      type="button"
                      aria-label="Edit account"
                      onClick={() => setEditingInfoBlock(prev => (prev === 'ACCOUNT' ? null : 'ACCOUNT'))}
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        border: '1.5px solid #108a00',
                        background: 'transparent',
                        color: '#108a00',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      <Pencil size={16} />
                    </button>
                  </div>

                  {editingInfoBlock === 'ACCOUNT' ? (
                    <form
                      onSubmit={e => {
                        e.preventDefault();
                        handleSavePersonal(e);
                        setEditingInfoBlock(null);
                      }}
                      style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
                    >
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '0.85rem' }}>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          <span>First name</span>
                          <input
                            type="text"
                            value={personalForm.first_name}
                            onChange={e => setPersonalForm(p => ({ ...p, first_name: e.target.value }))}
                            style={{ padding: '0.55rem 0.85rem', borderRadius: '10px', border: '1px solid var(--rf-navy-border)', background: 'var(--rf-bg-deep)', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px' }}
                          />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          <span>Last name</span>
                          <input
                            type="text"
                            value={personalForm.last_name}
                            onChange={e => setPersonalForm(p => ({ ...p, last_name: e.target.value }))}
                            style={{ padding: '0.55rem 0.85rem', borderRadius: '10px', border: '1px solid var(--rf-navy-border)', background: 'var(--rf-bg-deep)', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px' }}
                          />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          <span>Email</span>
                          <input
                            type="email"
                            value={personalForm.email}
                            onChange={e => setPersonalForm(p => ({ ...p, email: e.target.value }))}
                            style={{ padding: '0.55rem 0.85rem', borderRadius: '10px', border: '1px solid var(--rf-navy-border)', background: 'var(--rf-bg-deep)', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px' }}
                          />
                        </label>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                        <button
                          type="button"
                          onClick={() => setEditingInfoBlock(null)}
                          style={{ border: '1px solid var(--rf-navy-border)', borderRadius: '999px', background: 'transparent', color: 'var(--rf-cream)', padding: '0.45rem 1.1rem', fontFamily: 'inherit', fontSize: '0.86rem', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          style={{ border: 0, borderRadius: '999px', background: '#108a00', color: '#ffffff', padding: '0.45rem 1.25rem', fontFamily: 'inherit', fontSize: '0.86rem', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Save
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
                      <div
                        style={{
                          width: '72px',
                          height: '72px',
                          borderRadius: '50%',
                          overflow: 'hidden',
                          background: 'rgba(16, 138, 0, 0.14)',
                          color: '#108a00',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.5rem',
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        {currentUser?.avatar_url ? (
                          <img src={currentUser.avatar_url} alt={fullName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          fullName.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', minWidth: 0 }}>
                        <div style={{ fontSize: '1.08rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          {maskedFullName}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>Basic</span>
                          <span style={{ fontSize: '0.9rem', color: 'var(--rf-cream)' }}>{fullName}</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>Email</span>
                          <span style={{ fontSize: '0.9rem', color: 'var(--rf-cream)', wordBreak: 'break-word' }}>{maskedEmail}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Card 2: Company / Agency details (Client & Agency only) */}
                {(isClient || isAgency) && (
                <div
                  style={{
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: '1.65rem 1.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.25rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      {isAgency ? 'Agency details' : 'Company details'}
                    </h3>
                    <button
                      type="button"
                      aria-label={isAgency ? 'Edit agency details' : 'Edit company details'}
                      onClick={() => setEditingInfoBlock(prev => (prev === 'COMPANY' ? null : 'COMPANY'))}
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        border: '1.5px solid #108a00',
                        background: 'transparent',
                        color: '#108a00',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      <Pencil size={16} />
                    </button>
                  </div>

                  {editingInfoBlock === 'COMPANY' ? (
                    <form
                      onSubmit={e => {
                        e.preventDefault();
                        showToast(
                          isAgency ? 'Agency Details Updated' : 'Company Details Updated',
                          isAgency ? 'Your agency name has been saved.' : 'Your company name has been saved.',
                          'SUCCESS'
                        );
                        setEditingInfoBlock(null);
                      }}
                      style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
                    >
                      <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)', maxWidth: '360px' }}>
                        <span>{isAgency ? 'Agency name' : 'Company name'}</span>
                        <input
                          type="text"
                          value={companyName}
                          onChange={e => setCompanyName(e.target.value)}
                          style={{ padding: '0.55rem 0.85rem', borderRadius: '10px', border: '1px solid var(--rf-navy-border)', background: 'var(--rf-bg-deep)', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px' }}
                        />
                      </label>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                        <button
                          type="button"
                          onClick={() => setEditingInfoBlock(null)}
                          style={{ border: '1px solid var(--rf-navy-border)', borderRadius: '999px', background: 'transparent', color: 'var(--rf-cream)', padding: '0.45rem 1.1rem', fontFamily: 'inherit', fontSize: '0.86rem', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          style={{ border: 0, borderRadius: '999px', background: '#108a00', color: '#ffffff', padding: '0.45rem 1.25rem', fontFamily: 'inherit', fontSize: '0.86rem', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Save
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                      <div
                        style={{
                          width: '72px',
                          height: '72px',
                          borderRadius: '50%',
                          background: '#cbd5e1',
                          color: '#64748b',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Building size={26} strokeWidth={1.7} />
                      </div>
                      <div style={{ fontSize: '0.94rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                        {companyName}
                      </div>
                    </div>
                  )}
                </div>
                )}

                {/* Card 3: Company contacts / Contact & location */}
                <div
                  style={{
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: '1.65rem 1.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.25rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      {isAgency ? 'Agency contacts' : isClient ? 'Company contacts' : 'Contact & location'}
                    </h3>
                    <button
                      type="button"
                      aria-label="Edit company contacts"
                      onClick={() => setEditingInfoBlock(prev => (prev === 'CONTACTS' ? null : 'CONTACTS'))}
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        border: '1.5px solid #108a00',
                        background: 'transparent',
                        color: '#108a00',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      <Pencil size={16} />
                    </button>
                  </div>

                  {editingInfoBlock === 'CONTACTS' ? (
                    <form
                      onSubmit={e => {
                        e.preventDefault();
                        handleSavePersonal(e);
                        setEditingInfoBlock(null);
                      }}
                      style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
                    >
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '0.85rem' }}>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          <span>Phone</span>
                          <input
                            type="text"
                            value={personalForm.phone}
                            onChange={e => setPersonalForm(p => ({ ...p, phone: e.target.value }))}
                            style={{ padding: '0.55rem 0.85rem', borderRadius: '10px', border: '1px solid var(--rf-navy-border)', background: 'var(--rf-bg-deep)', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px' }}
                          />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          <span>Time Zone</span>
                          <input
                            type="text"
                            value={personalForm.timezone}
                            onChange={e => setPersonalForm(p => ({ ...p, timezone: e.target.value }))}
                            style={{ padding: '0.55rem 0.85rem', borderRadius: '10px', border: '1px solid var(--rf-navy-border)', background: 'var(--rf-bg-deep)', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px' }}
                          />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          <span>City</span>
                          <input
                            type="text"
                            value={personalForm.city}
                            onChange={e => setPersonalForm(p => ({ ...p, city: e.target.value }))}
                            style={{ padding: '0.55rem 0.85rem', borderRadius: '10px', border: '1px solid var(--rf-navy-border)', background: 'var(--rf-bg-deep)', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px' }}
                          />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          <span>Country</span>
                          <input
                            type="text"
                            value={personalForm.country}
                            onChange={e => setPersonalForm(p => ({ ...p, country: e.target.value }))}
                            style={{ padding: '0.55rem 0.85rem', borderRadius: '10px', border: '1px solid var(--rf-navy-border)', background: 'var(--rf-bg-deep)', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px' }}
                          />
                        </label>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                        <button
                          type="button"
                          onClick={() => setEditingInfoBlock(null)}
                          style={{ border: '1px solid var(--rf-navy-border)', borderRadius: '999px', background: 'transparent', color: 'var(--rf-cream)', padding: '0.45rem 1.1rem', fontFamily: 'inherit', fontSize: '0.86rem', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          style={{ border: 0, borderRadius: '999px', background: '#108a00', color: '#ffffff', padding: '0.45rem 1.25rem', fontFamily: 'inherit', fontSize: '0.86rem', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Save
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>Owner</span>
                        <span style={{ fontSize: '0.9rem', color: 'var(--rf-cream)' }}>{maskToken(personalForm.first_name, 1, 2)}</span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>Phone</span>
                        <span style={{ fontSize: '0.9rem', color: 'var(--rf-cream)' }}>{maskedPhone}</span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>Time Zone</span>
                        <span style={{ fontSize: '0.9rem', color: 'var(--rf-cream)' }}>UTC+01:00 {personalForm.timezone}</span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>Address</span>
                        <span style={{ fontSize: '0.9rem', color: 'var(--rf-cream)', lineHeight: 1.5 }}>
                          {personalForm.country} • {personalForm.city}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Card 4: Account actions */}
                <div
                  style={{
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: '1.65rem 1.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                  }}
                >
                  <div style={{ fontSize: '0.9rem', color: 'var(--rf-cream)' }}>
                    This is a {roleText} account
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
                    <button
                      type="button"
                      onClick={() => onNavigate('/signup')}
                      style={{
                        border: 0,
                        borderRadius: '999px',
                        background: '#108a00',
                        color: '#ffffff',
                        padding: '0.58rem 1.35rem',
                        fontFamily: 'inherit',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Create New Account
                    </button>
                    <button
                      type="button"
                      onClick={() => showToast('Close Account', 'Contact Refeir Support to schedule account closure.', 'INFO')}
                      style={{
                        border: 0,
                        background: 'transparent',
                        color: '#108a00',
                        padding: '0.35rem 0',
                        fontFamily: 'inherit',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Close account
                    </button>
                    {(isClient || isAgency) && (
                      <button
                        type="button"
                        onClick={() => showToast('Transfer Ownership', 'Ownership transfer requests require 2FA confirmation.', 'INFO')}
                        style={{
                          border: 0,
                          background: 'transparent',
                          color: '#108a00',
                          padding: '0.35rem 0',
                          fontFamily: 'inherit',
                          fontSize: '0.9rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Transfer Ownership
                      </button>
                    )}
                  </div>
                </div>

                {/* Card 5: AI preference */}
                <div
                  style={{
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: '1.65rem 1.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.15rem',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      AI preference
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--rf-slate-400)', lineHeight: 1.5 }}>
                      Choose how your data helps train and improve the AI models that power Refeir.{' '}
                      <button
                        type="button"
                        onClick={() => onNavigate('/help')}
                        style={{
                          border: 0,
                          background: 'transparent',
                          color: 'var(--rf-cream)',
                          textDecoration: 'underline',
                          padding: 0,
                          fontFamily: 'inherit',
                          fontSize: 'inherit',
                          cursor: 'pointer',
                        }}
                      >
                        Learn more
                      </button>
                    </p>
                  </div>

                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.9rem', color: 'var(--rf-cream)' }}>
                    <Check size={17} />
                    <span>
                      {aiTrainingOptIn
                        ? 'Your data is helping train our AI'
                        : 'Your data is opted out of AI model training'}
                    </span>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setAiTrainingOptIn(v => !v);
                        showToast(
                          'AI Preference Updated',
                          !aiTrainingOptIn ? 'Your data is now helping improve Refeir AI.' : 'Opted out of AI model training.',
                          'SUCCESS'
                        );
                      }}
                      style={{
                        border: '1.5px solid #108a00',
                        borderRadius: '999px',
                        background: 'transparent',
                        color: '#108a00',
                        padding: '0.52rem 1.35rem',
                        fontFamily: 'inherit',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Change preference
                    </button>
                  </div>
                </div>
              </div>
            ) : !isClient ? (
            <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h2 style={{ margin: 0, fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                {isTalent ? 'Get paid & payouts' : isScout ? 'Payouts & commissions' : 'Billing & payouts'}
              </h2>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                  gap: '1.25rem',
                }}
              >
                {/* Available balance card */}
                <div
                  style={{
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: '1.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1.35rem',
                    minHeight: '190px',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Available balance
                    </h3>
                    <div style={{ fontSize: '1.2rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                      ${((wallet?.balances?.USD?.available_minor ?? 0) / 100).toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => onNavigate('/wallet')}
                      style={{
                        border: 0,
                        borderRadius: '999px',
                        padding: '0.55rem 1.35rem',
                        background: '#108a00',
                        color: '#ffffff',
                        fontFamily: 'inherit',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Get paid now
                    </button>
                  </div>
                </div>

                {/* Payout schedule card */}
                <div
                  style={{
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: '1.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1.35rem',
                    minHeight: '190px',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Payout schedule
                    </h3>
                    <div style={{ fontSize: '0.92rem', color: 'var(--rf-slate-400)' }}>
                      {isScout ? 'On milestone release' : 'Weekly'}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.92rem', color: 'var(--rf-cream)' }}>
                    Terms: <strong>Standard escrow</strong>
                  </div>
                </div>
              </div>

              {/* Withdrawal methods card */}
              <div
                style={{
                  background: 'var(--rf-bg-card)',
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: '16px',
                  padding: '1.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1.5rem',
                  minHeight: '190px',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    Withdrawal methods
                  </h3>
                  {wallet?.payout_methods && wallet.payout_methods.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.35rem' }}>
                      {wallet.payout_methods.map(method => (
                        <div
                          key={method.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '0.75rem',
                            padding: '0.85rem 1rem',
                            borderRadius: '12px',
                            border: '1px solid var(--rf-navy-border)',
                            background: 'var(--rf-bg-deep)',
                          }}
                        >
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', minWidth: 0 }}>
                            <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                              {method.institution_name} ({method.currency}) {method.is_default ? '• Default' : ''}
                            </div>
                            <div style={{ fontSize: '0.84rem', color: 'var(--rf-slate-400)' }}>
                              {method.masked_identifier} • {method.account_holder_name}
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            {!method.is_default && (
                              <button
                                type="button"
                                onClick={() => setDefaultPayoutMethod(userId, method.id)}
                                style={{
                                  border: 0,
                                  background: 'transparent',
                                  color: '#108a00',
                                  padding: 0,
                                  fontFamily: 'inherit',
                                  fontSize: '0.84rem',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                Set default
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => deletePayoutMethod(userId, method.id)}
                              style={{
                                border: 0,
                                background: 'transparent',
                                color: 'var(--rf-slate-400)',
                                padding: 0,
                                fontFamily: 'inherit',
                                fontSize: '0.84rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--rf-slate-400)', lineHeight: 1.5 }}>
                      You haven&apos;t set up any withdrawal methods yet. Add a bank account or mobile money wallet to withdraw your earnings on Refeir.
                    </p>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setShowAddPayoutModal(true)}
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: '#108a00',
                      padding: 0,
                      fontFamily: 'inherit',
                      fontSize: '0.94rem',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      cursor: 'pointer',
                    }}
                  >
                    <Plus size={18} />
                    <span>Add a payout method</span>
                  </button>
                </div>
              </div>
            </div>
            ) : (
            <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h2 style={{ margin: 0, fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                Billing &amp; payments
              </h2>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                  gap: '1.25rem',
                }}
              >
                {/* Outstanding balance card */}
                <div
                  style={{
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: '1.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1.35rem',
                    minHeight: '190px',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Outstanding balance
                    </h3>
                    <div style={{ fontSize: '1.2rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                      $0.00
                    </div>
                  </div>
                  <div>
                    <button
                      type="button"
                      disabled
                      style={{
                        border: 0,
                        borderRadius: '999px',
                        padding: '0.55rem 1.35rem',
                        background: 'rgba(148, 163, 184, 0.22)',
                        color: 'var(--rf-slate-400)',
                        fontFamily: 'inherit',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        cursor: 'not-allowed',
                      }}
                    >
                      Pay now
                    </button>
                  </div>
                </div>

                {/* Company billing cycle card */}
                <div
                  style={{
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: '1.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1.35rem',
                    minHeight: '190px',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Company billing cycle
                    </h3>
                    <div style={{ fontSize: '0.92rem', color: 'var(--rf-slate-400)' }}>
                      Weekly
                    </div>
                  </div>
                  <div style={{ fontSize: '0.92rem', color: 'var(--rf-cream)' }}>
                    Terms: <strong>Standard</strong>
                  </div>
                </div>
              </div>

              {/* Billing methods card */}
              <div
                style={{
                  background: 'var(--rf-bg-card)',
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: '16px',
                  padding: '1.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1.75rem',
                  minHeight: '190px',
                }}
              >
                {isAddingBillingMethod ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                      <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        Add a billing method
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingBillingMethod(false);
                          setSelectedBillingMethodType(null);
                        }}
                        style={{
                          border: '1px solid var(--rf-navy-border)',
                          borderRadius: '999px',
                          background: 'transparent',
                          color: '#108a00',
                          padding: '0.45rem 1.2rem',
                          fontFamily: 'inherit',
                          fontSize: '0.88rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Cancel
                      </button>
                    </div>

                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.65rem',
                        cursor: 'pointer',
                        fontSize: '0.94rem',
                        fontWeight: 500,
                        color: 'var(--rf-cream)',
                      }}
                    >
                      <input
                        type="radio"
                        name="billingMethodType"
                        checked={selectedBillingMethodType === 'card'}
                        onChange={() => setSelectedBillingMethodType('card')}
                        style={{ width: '18px', height: '18px', accentColor: '#108a00', cursor: 'pointer' }}
                      />
                      <span>Debit or credit card</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                        {/* VISA */}
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: '22px', padding: '0 6px', borderRadius: '4px', border: '1px solid var(--rf-navy-border)', background: '#ffffff', color: '#1a1f71', fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.03em' }}>
                          VISA
                        </span>
                        {/* Mastercard */}
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '22px', borderRadius: '4px', border: '1px solid var(--rf-navy-border)', background: '#ffffff' }}>
                          <svg width="20" height="12" viewBox="0 0 20 12" aria-hidden="true">
                            <circle cx="7" cy="6" r="5" fill="#eb001b" />
                            <circle cx="13" cy="6" r="5" fill="#f79e1b" fillOpacity="0.88" />
                          </svg>
                        </span>
                        {/* AMEX */}
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: '22px', padding: '0 5px', borderRadius: '4px', background: '#006fcf', color: '#ffffff', fontSize: '0.62rem', fontWeight: 800, lineHeight: 1 }}>
                          AMEX
                        </span>
                        {/* DISCOVER */}
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: '22px', padding: '0 5px', borderRadius: '4px', border: '1px solid var(--rf-navy-border)', background: '#ffffff', color: '#f97316', fontSize: '0.58rem', fontWeight: 800 }}>
                          DISCOVER
                        </span>
                        {/* Diners Club */}
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '22px', borderRadius: '4px', background: '#004b93', color: '#ffffff', fontSize: '0.66rem', fontWeight: 800 }}>
                          DC
                        </span>
                      </span>
                    </label>

                    {selectedBillingMethodType === 'card' && (
                      <form
                        onSubmit={e => {
                          e.preventDefault();
                          showToast('Billing Method Added', 'Your debit or credit card has been saved.', 'SUCCESS');
                          setIsAddingBillingMethod(false);
                          setSelectedBillingMethodType(null);
                        }}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '1rem',
                          paddingTop: '0.75rem',
                          borderTop: '1px solid var(--rf-navy-border)',
                        }}
                      >
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '0.9rem' }}>
                          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                            <span>Card number</span>
                            <input
                              type="text"
                              required
                              placeholder="1234 5678 9012 3456"
                              style={{ padding: '0.58rem 0.85rem', borderRadius: '10px', border: '1px solid var(--rf-navy-border)', background: 'var(--rf-bg-deep)', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px' }}
                            />
                          </label>
                          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                            <span>Expiration date</span>
                            <input
                              type="text"
                              required
                              placeholder="MM / YY"
                              style={{ padding: '0.58rem 0.85rem', borderRadius: '10px', border: '1px solid var(--rf-navy-border)', background: 'var(--rf-bg-deep)', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px' }}
                            />
                          </label>
                          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                            <span>Security code</span>
                            <input
                              type="text"
                              required
                              placeholder="CVV"
                              style={{ padding: '0.58rem 0.85rem', borderRadius: '10px', border: '1px solid var(--rf-navy-border)', background: 'var(--rf-bg-deep)', color: 'var(--rf-cream)', fontFamily: 'inherit', fontSize: '16px' }}
                            />
                          </label>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <button
                            type="submit"
                            style={{
                              border: 0,
                              borderRadius: '999px',
                              background: '#108a00',
                              color: '#ffffff',
                              padding: '0.58rem 1.45rem',
                              fontFamily: 'inherit',
                              fontSize: '0.9rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Save card
                          </button>
                        </div>
                      </form>
                    )}
                  </>
                ) : (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        Billing methods
                      </h3>
                      <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--rf-slate-400)', lineHeight: 1.5 }}>
                        You haven&apos;t set up any billing methods yet. Set up your billing methods so you&apos;ll be able to hire and pay on Refeir.
                      </p>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingBillingMethod(true);
                          setSelectedBillingMethodType(null);
                        }}
                        style={{
                          border: 0,
                          background: 'transparent',
                          color: '#108a00',
                          padding: 0,
                          fontFamily: 'inherit',
                          fontSize: '0.94rem',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          cursor: 'pointer',
                        }}
                      >
                        <Plus size={18} />
                        <span>Add a billing method</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
            )}
          </div>
        </div>

        <AddPayoutMethodModal
          userId={userId}
          isOpen={showAddPayoutModal}
          onClose={() => setShowAddPayoutModal(false)}
        />
      </div>
    );
};
