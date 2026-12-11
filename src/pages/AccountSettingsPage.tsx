import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { StatementOfAccountModal } from '../components/wallet/StatementOfAccountModal';
import { AddPayoutMethodModal } from '../components/wallet/AddPayoutMethodModal';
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
  SlidersHorizontal
} from 'lucide-react';

interface AccountSettingsPageProps {
  onNavigate?: (path: string) => void;
  currentPath?: string;
}

type SettingsSection = 'ALL' | 'BILLING' | 'MY_INFO' | 'PASSWORD_SECURITY' | 'TEAMS' | 'MEMBERSHIP' | 'IDENTITY_VERIFICATION' | 'NOTIFICATION_SETTINGS' | 'TAX_INFO' | 'CONNECTED_SERVICES' | 'PERSONAL' | 'SECURITY' | 'NOTIFICATIONS' | 'VERIFICATION' | 'TAX' | 'PAYOUT';

export const AccountSettingsPage: React.FC<AccountSettingsPageProps> = ({ onNavigate = () => {}, currentPath = '' }) => {
  const { currentUser, updateProfile } = useAuth();
  const { getUserWallet, setDefaultPayoutMethod, deletePayoutMethod } = useMarketplace();
  const { showToast, addAppNotification } = useNotification();

  const [activeSection, setActiveSection] = useState<SettingsSection>(() => {
    const query = (currentPath || window.location.search || '').toLowerCase();
    if (query.includes('tab=billing')) return 'BILLING';
    if (query.includes('tab=my-info') || query.includes('tab=personal')) return 'MY_INFO';
    if (query.includes('tab=security') || query.includes('tab=password')) return 'PASSWORD_SECURITY';
    if (query.includes('tab=teams')) return 'TEAMS';
    if (query.includes('tab=membership')) return 'MEMBERSHIP';
    if (query.includes('tab=identity') || query.includes('tab=verification')) return 'IDENTITY_VERIFICATION';
    if (query.includes('tab=notifications')) return 'NOTIFICATION_SETTINGS';
    if (query.includes('tab=tax')) return 'TAX_INFO';
    if (query.includes('tab=connected')) return 'CONNECTED_SERVICES';
    return 'ALL';
  });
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
  const [emailUpdateChecks, setEmailUpdateChecks] = useState<Record<string, boolean>>({});
  const [memberSearch, setMemberSearch] = useState('');
  const [memberTeamFilter, setMemberTeamFilter] = useState('All teams');
  const [memberTeamSearch, setMemberTeamSearch] = useState('');
  const [memberSortBy, setMemberSortBy] = useState('Most recent');
  const [openMemberDropdown, setOpenMemberDropdown] = useState<'TEAM' | 'SORT' | null>(null);
  const [openMemberActionId, setOpenMemberActionId] = useState<string | null>(null);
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

  if (activeSection === 'TEAMS') {
    const teamTabs: { id: 'TEAMS' | 'MEMBERS' | 'INVITATIONS' | 'COMPANY'; label: string }[] = [
      { id: 'TEAMS', label: 'Teams' },
      { id: 'MEMBERS', label: 'Members' },
      { id: 'INVITATIONS', label: 'Invitations' },
      { id: 'COMPANY', label: 'Company settings' },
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
            const allMembers = [
              {
                id: 'mem-1',
                name: 'Uma Recruiter',
                email: '7jnfmyqbcgtbsq4r@sva.internal.refeir.africa',
                team: companyName || 'Taylor Tamunotonye',
                roles: ['UBO_SOURCER', 'Recruiter'],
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
                <div style={{ display: 'flex', alignItems: 'flex-end', flexWrap: 'wrap', gap: '0.9rem' }}>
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
                          width: '280px',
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
                      onClick={() => setOpenMemberDropdown(prev => (prev === 'SORT' ? null : 'SORT'))}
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
                          width: '185px',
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
                    onClick={() => setShowMemberFilterModal(true)}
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
                <div style={{ overflowX: 'auto' }}>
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
                                  background: '#cbd5e1',
                                  color: '#64748b',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                <User size={18} />
                              </div>
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: '0.94rem', fontWeight: 500, color: 'var(--rf-cream)' }}>{member.name}</div>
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
                          <td style={{ padding: '1.1rem 0.75rem', textAlign: 'right', position: 'relative' }}>
                            <button
                              type="button"
                              aria-label="Member actions"
                              onClick={() => setOpenMemberActionId(prev => (prev === member.id ? null : member.id))}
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

                            {openMemberActionId === member.id && (
                              <div
                                style={{
                                  position: 'absolute',
                                  top: 'calc(100% - 4px)',
                                  right: '0.75rem',
                                  width: '195px',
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
                                  textAlign: 'left',
                                }}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMemberActionId(null);
                                    showToast('Member Details', `${member.name} (${member.roles.join(', ')})`, 'INFO');
                                  }}
                                  style={{
                                    border: 0,
                                    background: 'transparent',
                                    color: 'var(--rf-cream)',
                                    padding: '0.58rem 0.8rem',
                                    borderRadius: '8px',
                                    fontFamily: 'inherit',
                                    fontSize: '0.9rem',
                                    fontWeight: 500,
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                  }}
                                >
                                  View user details
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMemberActionId(null);
                                    setTeamsSubTab('TEAMS');
                                    setCreatingTeamInline(true);
                                  }}
                                  style={{
                                    border: 0,
                                    background: 'transparent',
                                    color: 'var(--rf-cream)',
                                    padding: '0.58rem 0.8rem',
                                    borderRadius: '8px',
                                    fontFamily: 'inherit',
                                    fontSize: '0.9rem',
                                    fontWeight: 500,
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                  }}
                                >
                                  Invite to a new team
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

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
                    Unlock Business Plus
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rf-slate-400)', lineHeight: 1.5 }}>
                  Connect your company email domain so new teammates automatically join your company on Refeir. This feature is included in your Business Plus membership.{' '}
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

  if (activeSection === 'BILLING' || activeSection === 'MY_INFO' || activeSection === 'PASSWORD_SECURITY' || activeSection === 'MEMBERSHIP' || activeSection === 'IDENTITY_VERIFICATION' || activeSection === 'NOTIFICATION_SETTINGS' || activeSection === 'TAX_INFO' || activeSection === 'CONNECTED_SERVICES') {
    const settingsNavItems: { label: string; section?: SettingsSection; path?: string }[] = [
      { label: 'My info', section: 'MY_INFO' },
      { label: 'Billing & Payments', section: 'BILLING' },
      { label: 'Password & Security', section: 'PASSWORD_SECURITY' },
      { label: 'Teams & Members', section: 'TEAMS' },
      { label: 'Membership', section: 'MEMBERSHIP' },
      { label: 'My Referrals', path: '/scout-links' },
      { label: 'Identity Verification', section: 'IDENTITY_VERIFICATION' },
      { label: 'Notification Settings', section: 'NOTIFICATION_SETTINGS' },
      { label: 'Tax Information', section: 'TAX_INFO' },
      { label: 'Connected Services', section: 'CONNECTED_SERVICES' },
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
                flex: '0 0 210px',
                maxWidth: '100%',
                display: 'flex',
                flexDirection: 'column',
                borderLeft: '1px solid var(--rf-navy-border)',
              }}
            >
              {settingsNavItems.map(item => {
                const isActive = item.section === activeSection;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      if (item.path) {
                        onNavigate(item.path);
                      } else if (item.section) {
                        setActiveSection(item.section);
                      }
                    }}
                    style={{
                      border: 0,
                      borderLeft: isActive ? '2.5px solid var(--rf-cream)' : '2.5px solid transparent',
                      marginLeft: '-1.5px',
                      background: 'transparent',
                      color: isActive ? 'var(--rf-cream)' : 'var(--rf-slate-400)',
                      fontFamily: 'inherit',
                      fontSize: '0.9rem',
                      fontWeight: isActive ? 600 : 500,
                      textAlign: 'left',
                      padding: '0.58rem 0 0.58rem 1rem',
                      cursor: 'pointer',
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {activeSection === 'CONNECTED_SERVICES' ? (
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
                      {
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
                        title: 'Contracts',
                        selectLabel: 'Receive contract emails for:',
                        selectValue: emailUpdateContractsScope,
                        onSelectChange: setEmailUpdateContractsScope,
                        selectOptions: ['Only talents I hire', 'All company contracts', 'None'],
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
                            const isChecked = isDisabled ? true : emailUpdateChecks[item.id] !== false;
                            return (
                              <label
                                key={item.id}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.6rem',
                                  fontSize: '0.88rem',
                                  fontWeight: 600,
                                  color: isDisabled ? 'var(--rf-slate-400)' : 'var(--rf-cream)',
                                  cursor: isDisabled ? 'not-allowed' : 'pointer',
                                  opacity: isDisabled ? 0.72 : 1,
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  disabled={isDisabled}
                                  onChange={e => {
                                    if (isDisabled) return;
                                    setEmailUpdateChecks(prev => ({ ...prev, [item.id]: e.target.checked }));
                                  }}
                                  style={{ width: '17px', height: '17px', accentColor: '#108a00', cursor: isDisabled ? 'not-allowed' : 'pointer', flexShrink: 0 }}
                                />
                                <span>{item.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}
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
                      Basic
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

                {/* Card 2: Company details */}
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
                      Company details
                    </h3>
                    <button
                      type="button"
                      aria-label="Edit company details"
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
                        showToast('Company Details Updated', 'Your company name has been saved.', 'SUCCESS');
                        setEditingInfoBlock(null);
                      }}
                      style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
                    >
                      <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)', maxWidth: '360px' }}>
                        <span>Company name</span>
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

                {/* Card 3: Company contacts */}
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
                      Company contacts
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
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--rf-dark-green)', padding: '2.5rem 1rem 5rem' }}>
      <div className="rf-container" style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* Page Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.25rem', marginBottom: '2.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <span className="rf-badge rf-badge-mint rf-text-xs">Account Preferences</span>
              <span style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-400)' }}>
                • {currentUser?.email || 'chidi@refeir.africa'}
              </span>
            </div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 900, color: 'var(--rf-cream)', lineHeight: 1.2, marginBottom: '0.5rem' }}>
              Account <span style={{ color: 'var(--rf-leaf-green)' }}>Settings</span>
            </h1>
            <p style={{ color: 'var(--rf-slate-300)', fontSize: '1rem', maxWidth: '680px', lineHeight: 1.6, margin: 0 }}>
              Manage your personal credentials, tax residency, financial statements, and security across Africa.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              onClick={() => setShowStatementModal(true)}
              className="rf-btn rf-btn-mint rf-btn-md"
              style={{ fontWeight: 800, gap: '0.4rem' }}
            >
              <FileText size={16} />
              <span>Download Statement of Account</span>
            </button>
          </div>
        </div>

        {/* 4 Feature Cards Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '1.25rem',
            marginBottom: '2.5rem'
          }}
        >
          {/* Card 1: Personal Information */}
          <div
            onClick={() => setActiveSection(activeSection === 'PERSONAL' ? 'ALL' : 'PERSONAL')}
            className="rf-card"
            style={{
              padding: '1.5rem',
              cursor: 'pointer',
              border: activeSection === 'PERSONAL' ? '2px solid var(--rf-leaf-green)' : '1px solid var(--rf-navy-border)',
              background: activeSection === 'PERSONAL' ? 'rgba(102, 187, 42, 0.1)' : 'var(--rf-bg-card)',
              borderRadius: 'var(--rf-radius-lg)',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative'
            }}
          >
            <div>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: 'rgba(102, 187, 42, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                  color: 'var(--rf-leaf-green)'
                }}
              >
                <User size={22} />
              </div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
                Personal Information
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)', lineHeight: 1.5, margin: 0 }}>
                Manage your legal identity details, official email address, phone contact, and regional location.
              </p>
            </div>
            <div style={{ marginTop: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--rf-leaf-green)' }}>
              <span>{activeSection === 'PERSONAL' ? 'Active Section' : 'Configure Personal Info'}</span>
              <ChevronRight size={14} />
            </div>
          </div>

          {/* Card 2: Account Security */}
          <div
            onClick={() => setActiveSection(activeSection === 'SECURITY' ? 'ALL' : 'SECURITY')}
            className="rf-card"
            style={{
              padding: '1.5rem',
              cursor: 'pointer',
              border: activeSection === 'SECURITY' ? '2px solid var(--rf-leaf-green)' : '1px solid var(--rf-navy-border)',
              background: activeSection === 'SECURITY' ? 'rgba(102, 187, 42, 0.1)' : 'var(--rf-bg-card)',
              borderRadius: 'var(--rf-radius-lg)',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: 'rgba(56, 189, 248, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                  color: '#38BDF8'
                }}
              >
                <Lock size={22} />
              </div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
                Account Security
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)', lineHeight: 1.5, margin: 0 }}>
                Protect your Refeir account with 2FA, sovereign session management, and password credentials.
              </p>
            </div>
            <div style={{ marginTop: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 700, color: '#38BDF8' }}>
              <span>{activeSection === 'SECURITY' ? 'Active Section' : 'Manage Security'}</span>
              <ChevronRight size={14} />
            </div>
          </div>

          {/* Card 3: Notifications */}
          <div
            onClick={() => setActiveSection(activeSection === 'NOTIFICATIONS' ? 'ALL' : 'NOTIFICATIONS')}
            className="rf-card"
            style={{
              padding: '1.5rem',
              cursor: 'pointer',
              border: activeSection === 'NOTIFICATIONS' ? '2px solid var(--rf-leaf-green)' : '1px solid var(--rf-navy-border)',
              background: activeSection === 'NOTIFICATIONS' ? 'rgba(102, 187, 42, 0.1)' : 'var(--rf-bg-card)',
              borderRadius: 'var(--rf-radius-lg)',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: 'rgba(251, 191, 36, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                  color: '#FBBF24'
                }}
              >
                <Bell size={22} />
              </div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
                Notifications
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)', lineHeight: 1.5, margin: 0 }}>
                Control your real-time email alerts, escrow milestone updates, and direct negotiation push notices.
              </p>
            </div>
            <div style={{ marginTop: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 700, color: '#FBBF24' }}>
              <span>{activeSection === 'NOTIFICATIONS' ? 'Active Section' : 'Set Alerts'}</span>
              <ChevronRight size={14} />
            </div>
          </div>

          {/* Card 4: Identity Verification */}
          <div
            onClick={() => setActiveSection(activeSection === 'VERIFICATION' ? 'ALL' : 'VERIFICATION')}
            className="rf-card"
            style={{
              padding: '1.5rem',
              cursor: 'pointer',
              border: activeSection === 'VERIFICATION' ? '2px solid var(--rf-leaf-green)' : '1px solid var(--rf-navy-border)',
              background: activeSection === 'VERIFICATION' ? 'rgba(102, 187, 42, 0.1)' : 'var(--rf-bg-card)',
              borderRadius: 'var(--rf-radius-lg)',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: 'rgba(102, 187, 42, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                  color: 'var(--rf-leaf-green)'
                }}
              >
                <ShieldCheck size={22} />
              </div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
                Identity Verification
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)', lineHeight: 1.5, margin: 0 }}>
                Review your Tier 2 Sovereign Biometric verification status, verified credentials, and audit logs.
              </p>
            </div>
            <div style={{ marginTop: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--rf-leaf-green)' }}>
              <span>{activeSection === 'VERIFICATION' ? 'Active Section' : 'Review Biometric Status'}</span>
              <ChevronRight size={14} />
            </div>
          </div>

          {/* Card 5: Tax Compliance & Statements */}
          <div
            onClick={() => setActiveSection(activeSection === 'TAX' ? 'ALL' : 'TAX')}
            className="rf-card"
            style={{
              padding: '1.5rem',
              cursor: 'pointer',
              border: activeSection === 'TAX' ? '2px solid var(--rf-leaf-green)' : '1px solid var(--rf-navy-border)',
              background: activeSection === 'TAX' ? 'rgba(102, 187, 42, 0.1)' : 'var(--rf-bg-card)',
              borderRadius: 'var(--rf-radius-lg)',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: 'rgba(244, 185, 66, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                  color: '#F4B942'
                }}
              >
                <Percent size={22} />
              </div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
                Tax & Statement of Account
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)', lineHeight: 1.5, margin: 0 }}>
                Manage TIN, FIRS / KRA / GRA compliance, VAT status, and generate official audited statements.
              </p>
            </div>
            <div style={{ marginTop: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 700, color: '#F4B942' }}>
              <span>{activeSection === 'TAX' ? 'Active Section' : 'Configure Tax & Statement'}</span>
              <ChevronRight size={14} />
            </div>
          </div>

          {/* Card 6: Preferred Payout & Banking Channels */}
          <div
            onClick={() => setActiveSection(activeSection === 'PAYOUT' ? 'ALL' : 'PAYOUT')}
            className="rf-card"
            style={{
              padding: '1.5rem',
              cursor: 'pointer',
              border: activeSection === 'PAYOUT' ? '2px solid var(--rf-leaf-green)' : '1px solid var(--rf-navy-border)',
              background: activeSection === 'PAYOUT' ? 'rgba(102, 187, 42, 0.1)' : 'var(--rf-bg-card)',
              borderRadius: 'var(--rf-radius-lg)',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: 'rgba(102, 187, 42, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                  color: 'var(--rf-leaf-green)'
                }}
              >
                <Building size={22} />
              </div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
                Payout Channels & Banking
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)', lineHeight: 1.5, margin: 0 }}>
                Link your bank accounts, mobile money wallets, or stablecoin addresses for instant earnings settlement.
              </p>
            </div>
            <div style={{ marginTop: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--rf-leaf-green)' }}>
              <span>{activeSection === 'PAYOUT' ? 'Active Section' : 'Manage Payout Methods'}</span>
              <ChevronRight size={14} />
            </div>
          </div>
        </div>

        {/* ================= DETAILED SECTIONS ================= */}

        {/* 1. PERSONAL INFORMATION SECTION */}
        {(activeSection === 'ALL' || activeSection === 'PERSONAL') && (
          <div className="rf-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <User size={20} color="var(--rf-leaf-green)" />
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--rf-cream)' }}>
                  Personal Information
                </h2>
                <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-400)', margin: 0 }}>
                  Manage your legal identity details, official email address, phone contact, and regional location.
                </p>
              </div>
            </div>

            <form onSubmit={handleSavePersonal}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
                    First Name *
                  </label>
                  <input
                    type="text"
                    value={personalForm.first_name}
                    onChange={e => setPersonalForm({ ...personalForm, first_name: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--rf-radius-md)',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--rf-navy-border)',
                      color: 'var(--rf-cream)',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
                    Last Name *
                  </label>
                  <input
                    type="text"
                    value={personalForm.last_name}
                    onChange={e => setPersonalForm({ ...personalForm, last_name: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--rf-radius-md)',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--rf-navy-border)',
                      color: 'var(--rf-cream)',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
                    Official Email Address *
                  </label>
                  <input
                    type="email"
                    value={personalForm.email}
                    onChange={e => setPersonalForm({ ...personalForm, email: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--rf-radius-md)',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--rf-navy-border)',
                      color: 'var(--rf-cream)',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
                    Phone Contact *
                  </label>
                  <input
                    type="tel"
                    value={personalForm.phone}
                    onChange={e => setPersonalForm({ ...personalForm, phone: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--rf-radius-md)',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--rf-navy-border)',
                      color: 'var(--rf-cream)',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
                    Primary Country *
                  </label>
                  <select
                    value={personalForm.country}
                    onChange={e => setPersonalForm({ ...personalForm, country: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--rf-radius-md)',
                      background: '#0D2316',
                      border: '1px solid var(--rf-navy-border)',
                      color: 'var(--rf-cream)',
                      fontSize: '0.875rem'
                    }}
                  >
                    <option value="Nigeria">🇳🇬 Nigeria</option>
                    <option value="Ghana">🇬🇭 Ghana</option>
                    <option value="Kenya">🇰🇪 Kenya</option>
                    <option value="South Africa">🇿🇦 South Africa</option>
                    <option value="Rwanda">🇷🇼 Rwanda</option>
                    <option value="Egypt">🇪🇬 Egypt</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
                    City / State *
                  </label>
                  <input
                    type="text"
                    value={personalForm.city}
                    onChange={e => setPersonalForm({ ...personalForm, city: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--rf-radius-md)',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--rf-navy-border)',
                      color: 'var(--rf-cream)',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rf-btn rf-btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem' }}
                >
                  <Save size={16} />
                  <span>{isSaving ? 'Saving Changes...' : 'Save Personal Information'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 2. ACCOUNT SECURITY SECTION */}
        {(activeSection === 'ALL' || activeSection === 'SECURITY') && (
          <div className="rf-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <Lock size={20} color="#38BDF8" />
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--rf-cream)' }}>
                  Account Security
                </h2>
                <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-400)', margin: 0 }}>
                  Protect your Refeir account with 2FA, sovereign session management, and password credentials.
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '2rem' }}>
              {/* Password Change Form */}
              <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, color: 'var(--rf-cream)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Key size={16} color="var(--rf-leaf-green)" />
                  <span>Update Password</span>
                </h3>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', color: 'var(--rf-slate-300)', marginBottom: '0.35rem' }}>
                    Current Password
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    style={{
                      width: '100%',
                      padding: '0.7rem 1rem',
                      borderRadius: 'var(--rf-radius-md)',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--rf-navy-border)',
                      color: 'var(--rf-cream)',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', color: 'var(--rf-slate-300)', marginBottom: '0.35rem' }}>
                    New Password (min 8 chars)
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    required
                    style={{
                      width: '100%',
                      padding: '0.7rem 1rem',
                      borderRadius: 'var(--rf-radius-md)',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--rf-navy-border)',
                      color: 'var(--rf-cream)',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', color: 'var(--rf-slate-300)', marginBottom: '0.35rem' }}>
                    Confirm New Password
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    required
                    style={{
                      width: '100%',
                      padding: '0.7rem 1rem',
                      borderRadius: 'var(--rf-radius-md)',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--rf-navy-border)',
                      color: 'var(--rf-cream)',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ background: 'none', border: 'none', color: 'var(--rf-slate-400)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem', cursor: 'pointer' }}
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    <span>{showPassword ? 'Hide Passwords' : 'Show Passwords'}</span>
                  </button>
                  <button type="submit" className="rf-btn rf-btn-primary" style={{ padding: '0.6rem 1.25rem', fontSize: '0.8125rem' }}>
                    Update Password
                  </button>
                </div>
              </form>

              {/* 2FA & Active Sessions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ padding: '1.25rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--rf-radius-md)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Smartphone size={18} color="var(--rf-leaf-green)" />
                      <span style={{ fontSize: '0.9375rem', fontWeight: 800, color: 'var(--rf-cream)' }}>
                        Two-Factor Authentication (2FA)
                      </span>
                    </div>
                    <span className="rf-badge rf-badge-mint rf-text-xs">
                      {twoFactorEnabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)', lineHeight: 1.5, marginBottom: '0.75rem' }}>
                    Authenticates withdrawals and milestone approvals with a time-based TOTP code.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTwoFactorEnabled(!twoFactorEnabled);
                      showToast(twoFactorEnabled ? '2FA Disabled' : '2FA Enabled', 'Authenticator app integration updated.', 'INFO');
                    }}
                    className="rf-btn rf-btn-outline"
                    style={{ padding: '0.45rem 0.85rem', fontSize: '0.75rem' }}
                  >
                    {twoFactorEnabled ? 'Disable 2FA' : 'Enable Authenticator 2FA'}
                  </button>
                </div>

                <div style={{ padding: '1.25rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--rf-radius-md)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <Shield size={18} color="#38BDF8" />
                    <span style={{ fontSize: '0.9375rem', fontWeight: 800, color: 'var(--rf-cream)' }}>
                      Active Trusted Sessions
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--rf-slate-300)', marginBottom: '0.5rem' }}>
                    🟢 <strong>Current Session:</strong> Chrome on Windows • Lagos, Nigeria (IP 102.89.x.x)
                  </div>
                  <button
                    type="button"
                    onClick={() => showToast('Sessions Terminated', 'All other active sessions have been signed out.', 'SUCCESS')}
                    className="rf-btn rf-btn-outline"
                    style={{ padding: '0.45rem 0.85rem', fontSize: '0.75rem', color: '#F87171', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                  >
                    Sign Out Other Devices
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. NOTIFICATIONS SECTION */}
        {(activeSection === 'ALL' || activeSection === 'NOTIFICATIONS') && (
          <div className="rf-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <Bell size={20} color="#FBBF24" />
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--rf-cream)' }}>
                  Notifications
                </h2>
                <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-400)', margin: 0 }}>
                  Control your real-time email alerts, escrow milestone updates, and direct negotiation push notices.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
              {[
                {
                  key: 'escrowAlerts',
                  title: 'Escrow Vault & Payment Notifications',
                  desc: 'Receive immediate email and notification alerts when an escrow deposit is funded, released, or disputed.'
                },
                {
                  key: 'messagePush',
                  title: 'Direct Negotiation & Message Alerts',
                  desc: 'Get notified when a client or scout messages you regarding project terms or rate agreements.'
                },
                {
                  key: 'scoutCommissionAlerts',
                  title: '10% Scout Referral Commission Updates',
                  desc: 'Receive confirmation receipts every time a referred talent earns from an escrow milestone release.'
                },
                {
                  key: 'securityEmails',
                  title: 'Sovereign Security & Sign-in Alerts',
                  desc: 'Real-time notifications for password changes, new device logins, or biometric status modifications.'
                },
                {
                  key: 'weeklyDigest',
                  title: 'Weekly Pan-African Marketplace Digest',
                  desc: 'Curated weekly overview of top-budget client listings, hackathons, and regional chapter events.'
                }
              ].map(item => {
                const isChecked = (notifPrefs as any)[item.key];
                return (
                  <div
                    key={item.key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '1rem',
                      background: 'rgba(255, 255, 255, 0.03)',
                      borderRadius: 'var(--rf-radius-md)',
                      border: '1px solid rgba(255, 255, 255, 0.05)'
                    }}
                  >
                    <div style={{ maxWidth: '80%' }}>
                      <div style={{ fontSize: '0.9375rem', fontWeight: 800, color: 'var(--rf-cream)', marginBottom: '0.2rem' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)', lineHeight: 1.4 }}>
                        {item.desc}
                      </div>
                    </div>
                    <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => setNotifPrefs(prev => ({ ...prev, [item.key]: !isChecked }))}
                        style={{ opacity: 0, width: 0, height: 0 }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          inset: 0,
                          backgroundColor: isChecked ? 'var(--rf-leaf-green)' : 'rgba(255, 255, 255, 0.2)',
                          borderRadius: '24px',
                          transition: '0.2s ease'
                        }}
                      >
                        <span
                          style={{
                            position: 'absolute',
                            height: '18px',
                            width: '18px',
                            left: isChecked ? '22px' : '3px',
                            bottom: '3px',
                            backgroundColor: '#07160D',
                            borderRadius: '50%',
                            transition: '0.2s ease'
                          }}
                        />
                      </span>
                    </label>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={handleSaveNotifications}
                className="rf-btn rf-btn-primary"
                style={{ padding: '0.75rem 1.5rem' }}
              >
                Save Notification Preferences
              </button>
            </div>
          </div>
        )}

        {/* 4. IDENTITY VERIFICATION SECTION */}
        {(activeSection === 'ALL' || activeSection === 'VERIFICATION') && (
          <div className="rf-card rf-card-station" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--rf-bg-card-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <ShieldCheck size={24} color="var(--rf-leaf-green)" />
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--rf-cream)' }}>
                    Identity Verification
                  </h2>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-400)', margin: 0 }}>
                    Review your Tier 2 Sovereign Biometric verification status, verified credentials, and audit logs.
                  </p>
                </div>
              </div>
              <span className="rf-badge rf-badge-mint" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.75rem' }}>
                <CheckCircle2 size={14} />
                <span>Tier 2 Sovereign Verified</span>
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              <div className="rf-card-inner-box" style={{ padding: '1rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)', textTransform: 'uppercase', fontWeight: 800, marginBottom: '0.25rem' }}>
                  OCR Document Verification
                </div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 800, color: 'var(--rf-cream)' }}>
                  National ID / Passport
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--rf-leaf-green)', marginTop: '0.2rem' }}>
                  ✓ Match 100% (Name & Date of Birth)
                </div>
              </div>

              <div className="rf-card-inner-box" style={{ padding: '1rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)', textTransform: 'uppercase', fontWeight: 800, marginBottom: '0.25rem' }}>
                  Facial Liveness Audit
                </div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 800, color: 'var(--rf-cream)' }}>
                  3D Sovereign Mesh
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--rf-leaf-green)', marginTop: '0.2rem' }}>
                  ✓ Passed Anti-Spoofing
                </div>
              </div>

              <div className="rf-card-inner-box" style={{ padding: '1rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)', textTransform: 'uppercase', fontWeight: 800, marginBottom: '0.25rem' }}>
                  Trust Badge
                </div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 800, color: 'var(--rf-cream)' }}>
                  Pan-African Trust Rail
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--rf-leaf-green)', marginTop: '0.2rem' }}>
                  ✓ Certified for Escrow Vaults
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)' }}>
                Need to update your legal identity documents or upgrade to Enterprise Sovereign Tier 3?
              </div>
              <button
                onClick={() => onNavigate('/verification')}
                className="rf-btn rf-btn-outline"
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.65rem 1.25rem', borderColor: 'var(--rf-leaf-green)', color: 'var(--rf-leaf-green)' }}
              >
                <span>Launch Verification Portal</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}

        {/* 5. TAX COMPLIANCE & STATEMENT OF ACCOUNT SECTION */}
        {(activeSection === 'ALL' || activeSection === 'TAX') && (
          <div className="rf-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <Percent size={20} color="#F4B942" />
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--rf-cream)' }}>
                    Tax Information
                  </h2>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-400)', margin: 0 }}>
                    Nigeria Headquarters (FIRS TIN: 24891023-0001) and Pan-African statutory reporting.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowStatementModal(true)}
                className="rf-btn rf-btn-mint rf-btn-sm"
                style={{ fontWeight: 800, gap: '0.4rem' }}
              >
                <FileText size={15} />
                <span>Download Statement of Account</span>
              </button>
            </div>

            {/* Nigeria Headquarters Callout */}
            <div
              className="rf-card-callout-green"
              style={{
                padding: '1rem 1.25rem',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.875rem',
                marginBottom: '1.75rem'
              }}
            >
              <Building size={20} color="var(--rf-mint)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div style={{ fontSize: '0.8125rem', color: 'var(--rf-cream)', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--rf-cream)' }}>Refeir Technologies Ltd. (Nigeria Headquarters)</strong>
                <div style={{ color: 'var(--rf-slate-400)', marginTop: '2px' }}>
                  CAC RC Number: <strong>RC-1892044</strong> • FIRS Tax ID: <strong>24891023-0001</strong>. All Nigerian platform fees are subject to 7.5% statutory VAT. Withholding Tax (WHT 5%) is tracked on contractor milestone releases.
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveTax} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '1.25rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', color: 'var(--rf-slate-300)', marginBottom: '0.35rem', fontWeight: 700 }}>
                    Country of Permanent Tax Residency *
                  </label>
                  <select
                    className="rf-select"
                    value={taxForm.tax_country}
                    onChange={e => {
                      const newCountry = e.target.value;
                      let idType: TaxIdType = 'INTERNATIONAL_TAX_ID';
                      if (newCountry === 'Nigeria') idType = 'NIGERIA_TIN';
                      else if (newCountry === 'Kenya') idType = 'KENYA_KRA_PIN';
                      else if (newCountry === 'Ghana') idType = 'GHANA_CARD_TIN';
                      else if (newCountry === 'South Africa') idType = 'SA_SARS_PIN';
                      else if (newCountry === 'United States') idType = 'US_W8BEN_EIN_SSN';
                      else if (newCountry === 'United Kingdom') idType = 'UK_UTR_NIN';

                      setTaxForm({
                        ...taxForm,
                        tax_country: newCountry,
                        tax_id_type: idType
                      });
                    }}
                    style={{ width: '100%' }}
                  >
                    {Object.keys(TAX_JURISDICTIONS).map(c => (
                      <option key={c} value={c}>
                        {c} {c === 'Nigeria' ? '★ (Platform Headquarters - FIRS)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', color: 'var(--rf-slate-300)', marginBottom: '0.35rem', fontWeight: 700 }}>
                    {getTaxJurisdiction(taxForm.tax_country).primary_tax_id_name} *
                  </label>
                  <input
                    type="text"
                    required
                    value={taxForm.tax_id_number}
                    onChange={e => setTaxForm({ ...taxForm, tax_id_number: e.target.value })}
                    placeholder={getTaxJurisdiction(taxForm.tax_country).tax_id_placeholder}
                    className="rf-input"
                    style={{ width: '100%', fontFamily: 'var(--rf-font-mono)' }}
                  />
                </div>
              </div>

              {taxForm.tax_country === 'Nigeria' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', color: 'var(--rf-slate-300)', marginBottom: '0.35rem', fontWeight: 700 }}>
                    CAC RC Registration Number (if Registered Business / Entity)
                  </label>
                  <input
                    type="text"
                    value={taxForm.registered_company_rc}
                    onChange={e => setTaxForm({ ...taxForm, registered_company_rc: e.target.value })}
                    placeholder="e.g. RC-1892044"
                    className="rf-input"
                    style={{ width: '100%', fontFamily: 'var(--rf-font-mono)' }}
                  />
                </div>
              )}

              <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--rf-navy-border)', borderRadius: 'var(--rf-radius-md)', padding: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                      VAT Registration with {getTaxJurisdiction(taxForm.tax_country).tax_authority.split('(')[0].trim()}
                    </span>
                    <p style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)', margin: '2px 0 0 0' }}>
                      Statutory tax rate: {getTaxJurisdiction(taxForm.tax_country).vat_rate_percent}%
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={taxForm.vat_registered}
                    onChange={e => setTaxForm({ ...taxForm, vat_registered: e.target.checked })}
                    style={{ width: '18px', height: '18px', accentColor: 'var(--rf-mint)' }}
                  />
                </div>

                {taxForm.vat_registered && (
                  <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--rf-navy-border)' }}>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--rf-cream)', marginBottom: '0.3rem' }}>
                      VAT Identification Number
                    </label>
                    <input
                      type="text"
                      value={taxForm.vat_id_number}
                      onChange={e => setTaxForm({ ...taxForm, vat_id_number: e.target.value })}
                      placeholder="e.g. NG-VAT-1892044"
                      className="rf-input"
                      style={{ width: '100%', fontFamily: 'var(--rf-font-mono)' }}
                    />
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rf-btn rf-btn-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 800, padding: '0.75rem 1.75rem' }}
                >
                  <Save size={16} />
                  <span>{isSaving ? 'Saving...' : 'Save Tax Profile'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 6. PAYOUT & BANKING CHANNELS SECTION */}
        {(activeSection === 'ALL' || activeSection === 'PAYOUT') && (
          <div className="rf-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <Building size={20} color="var(--rf-leaf-green)" />
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--rf-cream)', margin: 0 }}>
                    Payout Methods
                  </h3>
                  <span className="rf-badge rf-badge-mint rf-text-xs">
                    {wallet.payout_methods.length} Active
                  </span>
                </div>
                <p style={{ color: 'var(--rf-slate-300)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                  Manage bank accounts, mobile money wallets, and crypto addresses for automated milestone payouts and referral split earnings.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAddPayoutModal(true)}
                className="rf-btn rf-btn-mint rf-btn-sm"
                style={{ fontWeight: 800, gap: '0.45rem', padding: '0.55rem 1.15rem' }}
              >
                <Plus size={15} />
                <span>Link Payout Channel</span>
              </button>
            </div>

            {wallet.payout_methods.length === 0 ? (
              <div
                style={{
                  padding: '2.5rem 1.5rem',
                  textAlign: 'center',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px dashed var(--rf-navy-border)',
                  borderRadius: 'var(--rf-radius-lg)'
                }}
              >
                <Building size={32} color="var(--rf-slate-400)" style={{ margin: '0 auto 0.75rem' }} />
                <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--rf-cream)', marginBottom: '0.25rem' }}>
                  No Payout Channels Linked Yet
                </h4>
                <p style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-400)', maxWidth: '420px', margin: '0 auto 1.25rem' }}>
                  Link your local bank account, mobile money wallet (M-Pesa, MTN MoMo), or USDT/USDC address to receive instant project funds.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddPayoutModal(true)}
                  className="rf-btn rf-btn-primary rf-btn-sm"
                  style={{ fontWeight: 800 }}
                >
                  <Plus size={14} />
                  <span>Link Bank / Mobile Money</span>
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '1rem' }}>
                {wallet.payout_methods.map(pm => (
                  <div
                    key={pm.id}
                    style={{
                      background: 'var(--rf-navy-surface)',
                      border: `1.5px solid ${pm.is_default ? 'rgba(102, 187, 42, 0.5)' : 'var(--rf-navy-border)'}`,
                      borderRadius: 'var(--rf-radius-lg)',
                      padding: '1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '1rem',
                      position: 'relative'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                      <div
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '12px',
                          background: pm.is_default ? 'rgba(102, 187, 42, 0.18)' : 'rgba(36, 87, 255, 0.12)',
                          border: `1px solid ${pm.is_default ? 'rgba(102, 187, 42, 0.35)' : 'rgba(36, 87, 255, 0.25)'}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        {pm.type === 'MOBILE_MONEY' ? (
                          <Smartphone size={22} color="var(--rf-leaf-green)" />
                        ) : pm.type === 'OTHER' ? (
                          <Coins size={22} color="var(--rf-golden-yellow)" />
                        ) : (
                          <Building size={22} color="var(--rf-leaf-green)" />
                        )}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--rf-cream)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {pm.institution_name}
                          </span>
                          {pm.is_default && (
                            <span className="rf-badge rf-badge-mint rf-text-xs" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                              <Star size={10} fill="currentColor" />
                              <span>Primary Payout</span>
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-400)', fontFamily: 'var(--rf-font-mono)', marginTop: '3px' }}>
                          {pm.masked_identifier}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--rf-slate-300)', marginTop: '2px' }}>
                          {pm.account_holder_name} • <span style={{ color: 'var(--rf-leaf-green)', fontWeight: 700 }}>{pm.currency} ({pm.country})</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: '0.75rem' }}>
                      {!pm.is_default ? (
                        <button
                          type="button"
                          onClick={() => setDefaultPayoutMethod(userId, pm.id)}
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            color: 'var(--rf-leaf-green)',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            padding: 0
                          }}
                        >
                          <Star size={12} />
                          <span>Set as Default</span>
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <CheckCircle2 size={12} color="var(--rf-leaf-green)" />
                          <span>Preferred Destination</span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => deletePayoutMethod(userId, pm.id)}
                        title="Remove Payout Channel"
                        style={{
                          fontSize: '0.75rem',
                          color: 'var(--rf-slate-400)',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          padding: '0.2rem 0.4rem',
                          borderRadius: '4px',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.color = '#EF4444';
                          e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.color = 'var(--rf-slate-400)';
                          e.currentTarget.style.background = 'none';
                        }}
                      >
                        <Trash2 size={13} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Statement of Account Modal */}
      {showStatementModal && (
        <StatementOfAccountModal
          user={currentUser}
          onClose={() => setShowStatementModal(false)}
          onOpenTaxSettings={() => {
            setShowStatementModal(false);
            setActiveSection('TAX');
          }}
        />
      )}

      {/* Add Payout Method Modal */}
      <AddPayoutMethodModal
        userId={userId}
        isOpen={showAddPayoutModal}
        onClose={() => setShowAddPayoutModal(false)}
      />
    </div>
  );
};
