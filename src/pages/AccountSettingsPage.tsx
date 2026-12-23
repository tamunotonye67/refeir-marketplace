import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { StatementOfAccountModal } from '../components/wallet/StatementOfAccountModal';
import { AddPayoutMethodModal } from '../components/wallet/AddPayoutMethodModal';
import { RefeirAiIcon } from '../components/common/RefeirAiIcon';
import { RefeirLogo } from '../components/common/RefeirLogo';
import { AgencyProfileSettingsSection } from '../components/settings/AgencyProfileSettingsSection';
import { ModernSelect } from '../components/common/ModernSelect';
import { TAX_JURISDICTIONS, getTaxJurisdiction } from '../data/taxJurisdictions';
import { GLOBAL_COUNTRIES } from '../data/countries';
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
  Building2,
  Coins,
  DollarSign,
  ExternalLink,
  History,
  Star,
  Plus,
  Trash2,
  Download,
  Check,
  X,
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
  Palette,
  AppWindow,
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

type SettingsSection = 'ALL' | 'BILLING' | 'MY_INFO' | 'PASSWORD_SECURITY' | 'TEAMS' | 'MY_TEAMS' | 'AGENCY_SETTINGS' | 'WITHDRAWALS' | 'PROFILE_SETTINGS' | 'MEMBERSHIP' | 'REFEIR_MCP' | 'REFEIR_BADGE' | 'BRANDING' | 'EMBEDDED_COMPONENTS' | 'IDENTITY_VERIFICATION' | 'NOTIFICATION_SETTINGS' | 'TAX_INFO' | 'CONNECTED_SERVICES' | 'PERSONAL' | 'SECURITY' | 'NOTIFICATIONS' | 'VERIFICATION' | 'TAX' | 'PAYOUT';

export const AccountSettingsPage: React.FC<AccountSettingsPageProps> = ({ onNavigate = () => {}, currentPath = '' }) => {
  const { currentUser, updateProfile, logout } = useAuth();
  const { getUserWallet, setDefaultPayoutMethod, deletePayoutMethod } = useMarketplace();
  const { showToast, addAppNotification } = useNotification();

  const SECTION_TO_TAB: Partial<Record<SettingsSection, string>> = {
    MY_INFO: 'my-info',
    BILLING: 'billing',
    PASSWORD_SECURITY: 'security',
    TEAMS: 'teams',
    MY_TEAMS: 'my-teams',
    AGENCY_SETTINGS: 'agency-settings',
    WITHDRAWALS: 'withdrawals',
    PROFILE_SETTINGS: 'profile-settings',
    MEMBERSHIP: 'membership',
    REFEIR_MCP: 'mcp',
    REFEIR_BADGE: 'badge',
    BRANDING: 'branding',
    EMBEDDED_COMPONENTS: 'embedded',
    IDENTITY_VERIFICATION: 'identity',
    NOTIFICATION_SETTINGS: 'notifications',
    TAX_INFO: 'tax',
    CONNECTED_SERVICES: 'connected',
  };

  const resolveSectionFromQuery = (rawQuery: string): SettingsSection | null => {
    const query = rawQuery.toLowerCase();
    if (query.includes('tab=billing')) return 'BILLING';
    if (query.includes('tab=my-info') || query.includes('tab=personal')) return 'MY_INFO';
    if (query.includes('tab=security') || query.includes('tab=password')) return 'PASSWORD_SECURITY';
    if (query.includes('tab=my-teams')) return 'MY_TEAMS';
    if (query.includes('tab=agency-settings')) return 'AGENCY_SETTINGS';
    if (query.includes('tab=withdrawals')) return 'WITHDRAWALS';
    if (query.includes('tab=profile-settings')) return 'PROFILE_SETTINGS';
    if (query.includes('tab=teams')) return 'TEAMS';
    if (query.includes('tab=membership')) return 'MEMBERSHIP';
    if (query.includes('tab=mcp')) return 'REFEIR_MCP';
    if (query.includes('tab=badge')) return 'REFEIR_BADGE';
    if (query.includes('tab=branding')) return 'BRANDING';
    if (query.includes('tab=embedded')) return 'EMBEDDED_COMPONENTS';
    if (query.includes('tab=identity') || query.includes('tab=verification')) return 'IDENTITY_VERIFICATION';
    if (query.includes('tab=notifications')) return 'NOTIFICATION_SETTINGS';
    if (query.includes('tab=tax')) return 'TAX_INFO';
    if (query.includes('tab=connected')) return 'CONNECTED_SERVICES';
    return null;
  };

  const [activeSection, setActiveSection] = useState<SettingsSection>(() => {
    const fromQuery = resolveSectionFromQuery(currentPath || (typeof window !== 'undefined' ? window.location.search : ''));
    if (fromQuery) return fromQuery;
    try {
      const saved = sessionStorage.getItem('refeir_settings_active_section_v1') as SettingsSection | null;
      if (saved && SECTION_TO_TAB[saved]) return saved;
    } catch {}
    return 'MY_INFO';
  });

  useEffect(() => {
    const fromQuery = resolveSectionFromQuery(currentPath || '');
    if (fromQuery) {
      setActiveSection(fromQuery);
    }
  }, [currentPath]);

  useEffect(() => {
    const tabSlug = SECTION_TO_TAB[activeSection];
    if (!tabSlug) return;
    try {
      sessionStorage.setItem('refeir_settings_active_section_v1', activeSection);
      const url = new URL(window.location.href);
      if (url.searchParams.get('tab') !== tabSlug) {
        url.searchParams.set('tab', tabSlug);
        window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      }
    } catch {}
  }, [activeSection]);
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
      window.dispatchEvent(new Event('refeir-email-prefs-sync'));
    } catch {}
  }, [emailUpdateChecks]);
  const [connectedServices, setConnectedServices] = useState<
    Record<string, { connected: boolean; accountLabel: string; connectedAt: string }>
  >(() => {
    try {
      const raw = localStorage.getItem('refeir_connected_services_v1');
      if (raw) return JSON.parse(raw);
    } catch {}
    return {};
  });
  const [connectingServiceId, setConnectingServiceId] = useState<string | null>(null);
  const [serviceHandleInput, setServiceHandleInput] = useState('');
  useEffect(() => {
    try {
      localStorage.setItem('refeir_connected_services_v1', JSON.stringify(connectedServices));
    } catch {}
  }, [connectedServices]);
  const [spendCardWaitlistJoined, setSpendCardWaitlistJoined] = useState<boolean>(() => {
    try {
      return localStorage.getItem('refeir_spend_card_waitlist_v1') === 'true';
    } catch {}
    return false;
  });
  const [spendCardBannerDismissed, setSpendCardBannerDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('refeir_spend_card_banner_dismissed_v1') === 'true';
    } catch {}
    return false;
  });
  const [walletHireBannerDismissed, setWalletHireBannerDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('refeir_wallet_hire_banner_dismissed_v1') === 'true';
    } catch {}
    return false;
  });
  const brandLogoInputRef = useRef<HTMLInputElement | null>(null);
  const [workspaceBrandLogo, setWorkspaceBrandLogo] = useState<string>(() => {
    try {
      return localStorage.getItem('refeir_workspace_brand_logo_v1') || '';
    } catch {}
    return '';
  });
  const DEFAULT_EMBED_COLORS = {
    primaryText: '#14171F',
    secondaryText: '#677084',
    placeholderText: '#9BA2B0',
    buttonBg: '#222834',
    buttonLabel: '#FFFFFF',
  };
  const [embedAllowedSites, setEmbedAllowedSites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('refeir_embed_allowed_sites_v1');
      if (raw) return JSON.parse(raw);
    } catch {}
    return [];
  });
  const [embedSiteInput, setEmbedSiteInput] = useState('');
  const [embedSavedColors, setEmbedSavedColors] = useState<typeof DEFAULT_EMBED_COLORS>(() => {
    try {
      const raw = localStorage.getItem('refeir_embed_colors_v1');
      if (raw) return { ...DEFAULT_EMBED_COLORS, ...JSON.parse(raw) };
    } catch {}
    return DEFAULT_EMBED_COLORS;
  });
  const [embedColors, setEmbedColors] = useState<typeof DEFAULT_EMBED_COLORS>(() => embedSavedColors);
  const [embedPreviewDevice, setEmbedPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  useEffect(() => {
    try {
      localStorage.setItem('refeir_embed_allowed_sites_v1', JSON.stringify(embedAllowedSites));
    } catch {}
  }, [embedAllowedSites]);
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
  const [showLocalWalletPromoModal, setShowLocalWalletPromoModal] = useState(false);
  const [showLocalWalletHowItWorks, setShowLocalWalletHowItWorks] = useState(false);

  useEffect(() => {
    if (activeSection !== 'WITHDRAWALS') return;
    const uid = currentUser?.id || 'guest';
    try {
      const dismissedKey = `refeir_local_wallet_promo_seen_${uid}`;
      if (sessionStorage.getItem(dismissedKey) === '1') return;
    } catch {}
    setShowLocalWalletPromoModal(true);
  }, [activeSection, currentUser?.id]);
  const [isAddingBillingMethod, setIsAddingBillingMethod] = useState(false);
  const [selectedBillingMethodType, setSelectedBillingMethodType] = useState<'card' | null>(null);
  const [agencyBillingMethods, setAgencyBillingMethods] = useState<Array<{
    id: string;
    brand: string;
    last4: string;
    expMonth: string;
    expYear: string;
    holderName: string;
    country: string;
    address1: string;
    city: string;
  }>>(() => {
    try {
      const raw = localStorage.getItem('refeir_agency_billing_methods_v1');
      if (raw) return JSON.parse(raw);
    } catch {}
    return [];
  });
  const [agencyCardNumber, setAgencyCardNumber] = useState('');
  const [agencyCardFirstName, setAgencyCardFirstName] = useState(() => currentUser?.first_name || 'Tamunotonye');
  const [agencyCardLastName, setAgencyCardLastName] = useState(() => currentUser?.last_name || 'Taylor');
  const [agencyCardExpMonth, setAgencyCardExpMonth] = useState('');
  const [agencyCardExpYear, setAgencyCardExpYear] = useState('');
  const [agencyCardCvv, setAgencyCardCvv] = useState('');
  const [agencyBillingCountry, setAgencyBillingCountry] = useState(() => currentUser?.country || 'Nigeria');
  const [agencyBillingAddress1, setAgencyBillingAddress1] = useState('');
  const [agencyBillingAddress2, setAgencyBillingAddress2] = useState('');
  const [agencyBillingCity, setAgencyBillingCity] = useState('');
  const [agencyBillingPostalCode, setAgencyBillingPostalCode] = useState('');
  const [agencyCountryDropdownOpen, setAgencyCountryDropdownOpen] = useState(false);
  const [agencyCountrySearch, setAgencyCountrySearch] = useState('');
  const agencyCountryDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!agencyCountryDropdownOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (agencyCountryDropdownRef.current && !agencyCountryDropdownRef.current.contains(e.target as Node)) {
        setAgencyCountryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [agencyCountryDropdownOpen]);
  const [companyName, setCompanyName] = useState(() => `${currentUser?.first_name || 'Taylor'} ${currentUser?.last_name || 'Tamunotonye'}`.trim());
  const [aiTrainingOptIn, setAiTrainingOptIn] = useState(true);
  const [editingInfoBlock, setEditingInfoBlock] = useState<'ACCOUNT' | 'COMPANY' | 'CONTACTS' | null>(null);
  const [googleLoginConnected, setGoogleLoginConnected] = useState(true);
  const [appleLoginConnected, setAppleLoginConnected] = useState(false);
  const [changingPasswordInline, setChangingPasswordInline] = useState(false);
  const [showTwoStepPrefsModal, setShowTwoStepPrefsModal] = useState(false);
  const [twoStepPreferredMethod, setTwoStepPreferredMethod] = useState<'authenticator' | 'mobileApp' | 'sms'>(() => {
    try {
      const saved = localStorage.getItem('refeir_2fa_preferred_method_v1');
      if (saved === 'authenticator' || saved === 'mobileApp' || saved === 'sms') return saved;
    } catch {}
    return 'authenticator';
  });
  const [twoStepVerifyFrequency, setTwoStepVerifyFrequency] = useState<'risky' | 'every_login'>(() => {
    try {
      const saved = localStorage.getItem('refeir_2fa_verify_frequency_v1');
      if (saved === 'risky' || saved === 'every_login') return saved;
    } catch {}
    return 'risky';
  });
  const [draftTwoStepMethod, setDraftTwoStepMethod] = useState<'authenticator' | 'mobileApp' | 'sms'>(twoStepPreferredMethod);
  const [draftTwoStepFrequency, setDraftTwoStepFrequency] = useState<'risky' | 'every_login'>(twoStepVerifyFrequency);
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

  useEffect(() => {
    if (isTalent) {
      setEmailUpdateRecruitingScope('Only jobs matching my skills');
      setEmailUpdateContractsScope('Only my contracts');
    } else if (isScout) {
      setEmailUpdateRecruitingScope('Only deals I refer');
      setEmailUpdateContractsScope('Only deals I refer');
    } else {
      setEmailUpdateRecruitingScope('Only jobs I post');
      setEmailUpdateContractsScope('Only talents I hire');
    }
  }, [isTalent, isScout]);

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

  const [defaultTeam, setDefaultTeam] = useState<string>(() => currentUser?.company_name || 'Skillerville Enterprise');
  const [showAgencyPhoneModal, setShowAgencyPhoneModal] = useState(false);
  const [agencyPhoneCountryCode, setAgencyPhoneCountryCode] = useState('+234');
  const [agencyPhoneInput, setAgencyPhoneInput] = useState(() =>
    (currentUser?.phone || '09090733736').replace(/^\+\d+\s*/, '')
  );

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
      ...(isClient ? [{ id: 'COMPANY' as const, label: 'Company settings' }] : []),
    ];

    return (
      <div style={{ minHeight: '100vh', background: 'var(--rf-bg-base)', padding: '2rem 1.25rem 4rem' }}>
        <div style={{ maxWidth: '1160px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          <div>
            <button
              type="button"
              onClick={() => setActiveSection(isAgency ? 'AGENCY_SETTINGS' : 'BILLING')}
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
              : 'Billing & Payments',
          icon: CreditCard,
          section: 'BILLING',
        },
        ...(isAgency
          ? [
              { label: 'Agency settings', icon: Building2, section: 'AGENCY_SETTINGS' as SettingsSection },
              { label: 'Teams & Members', icon: Users, section: 'TEAMS' as SettingsSection },
              { label: 'Profile Settings', icon: SlidersHorizontal, section: 'PROFILE_SETTINGS' as SettingsSection },
              { label: 'Withdrawals', icon: DollarSign, section: 'WITHDRAWALS' as SettingsSection },
              { label: 'My Teams', icon: Users, section: 'MY_TEAMS' as SettingsSection },
              { label: 'Branding', icon: Palette, section: 'BRANDING' as SettingsSection },
              { label: 'Embedded components', icon: AppWindow, section: 'EMBEDDED_COMPONENTS' as SettingsSection },
            ]
          : isClient
            ? [
                { label: 'Teams & Members', icon: Users, section: 'TEAMS' as SettingsSection },
                { label: 'Branding', icon: Palette, section: 'BRANDING' as SettingsSection },
                { label: 'Embedded components', icon: AppWindow, section: 'EMBEDDED_COMPONENTS' as SettingsSection },
              ]
            : []),
        ...(isTalent ? [{ label: 'Profile Settings', icon: SlidersHorizontal, path: '/profile-settings' }] : []),
        { label: 'My Referrals', icon: Star, path: isClient ? '/client-referrals' : '/scout-links' },
        ...(isTalent || isAgency ? [{ label: 'Refeir Badge', icon: ShieldCheck, section: 'REFEIR_BADGE' as SettingsSection }] : []),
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

            {activeSection === 'PROFILE_SETTINGS' && isAgency ? (
              <AgencyProfileSettingsSection
                onNavigate={onNavigate}
                showToast={showToast}
                aiTrainingOptIn={aiTrainingOptIn}
                setAiTrainingOptIn={setAiTrainingOptIn}
              />
            ) : activeSection === 'AGENCY_SETTINGS' && isAgency ? (
              <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <h2 style={{ margin: 0, fontSize: 'clamp(1.35rem, 2.5vw, 1.7rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  Owner Settings
                </h2>

                <div
                  style={{
                    borderRadius: '14px',
                    border: '1px solid var(--rf-navy-border)',
                    background: 'var(--rf-bg-surface)',
                    padding: '1.35rem 1.5rem',
                  }}
                >
                  <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.45rem' }}>
                    Company owner
                  </div>
                  <div style={{ fontSize: '0.92rem', color: 'var(--rf-slate-400)' }}>
                    {fullName}
                  </div>
                </div>

                <div
                  style={{
                    borderRadius: '14px',
                    border: '1px solid var(--rf-navy-border)',
                    background: 'var(--rf-bg-surface)',
                    padding: '1.35rem 1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.45rem' }}>
                      Phone number
                    </div>
                    <div style={{ fontSize: '0.92rem', color: 'var(--rf-slate-400)' }}>
                      {personalForm.phone || '+234 09090733736'}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Edit phone number"
                    onClick={() => {
                      const raw = personalForm.phone || '+234 09090733736';
                      const match = raw.match(/^(\+\d+)\s*(.*)$/);
                      setAgencyPhoneCountryCode(match?.[1] || '+234');
                      setAgencyPhoneInput(match?.[2] || raw);
                      setShowAgencyPhoneModal(true);
                    }}
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      border: '1px solid var(--rf-navy-border)',
                      background: 'transparent',
                      color: '#108a00',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <Pencil size={15} />
                  </button>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      showToast(
                        'Agency closure request',
                        'Active contracts and pending payouts must be settled before closing your agency.',
                        'INFO'
                      )
                    }
                    style={{
                      border: '1.5px solid #108a00',
                      background: 'transparent',
                      color: '#108a00',
                      borderRadius: '8px',
                      padding: '0.58rem 1.25rem',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Close my Agency
                  </button>
                </div>

                {showAgencyPhoneModal &&
                  createPortal(
                    <div
                      onClick={() => setShowAgencyPhoneModal(false)}
                      style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 9999,
                        background: 'rgba(15, 23, 42, 0.52)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '1rem',
                      }}
                    >
                      <div
                        onClick={e => e.stopPropagation()}
                        style={{
                          width: 'min(520px, calc(100vw - 1.5rem))',
                          background: 'var(--rf-bg-surface)',
                          borderRadius: '16px',
                          border: '1px solid var(--rf-navy-border)',
                          padding: '1.75rem',
                          boxShadow: '0 24px 48px rgba(15, 23, 42, 0.24)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.35rem' }}>
                          <h3 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                            Edit phone number
                          </h3>
                          <button
                            type="button"
                            onClick={() => setShowAgencyPhoneModal(false)}
                            aria-label="Close"
                            style={{ border: 0, background: 'transparent', color: 'var(--rf-slate-400)', cursor: 'pointer', padding: '0.25rem' }}
                          >
                            <X size={20} />
                          </button>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            border: '1px solid var(--rf-navy-border)',
                            borderRadius: '10px',
                            background: 'var(--rf-bg-card)',
                            overflow: 'hidden',
                            marginBottom: '2rem',
                          }}
                        >
                          <select
                            value={agencyPhoneCountryCode}
                            onChange={e => setAgencyPhoneCountryCode(e.target.value)}
                            aria-label="Country dialing code"
                            style={{
                              border: 0,
                              borderRight: '1px solid var(--rf-navy-border)',
                              background: 'transparent',
                              color: 'var(--rf-cream)',
                              padding: '0.68rem 0.75rem',
                              fontSize: '0.9rem',
                              cursor: 'pointer',
                              outline: 'none',
                            }}
                          >
                            <option value="+234">NG +234</option>
                            <option value="+254">KE +254</option>
                            <option value="+233">GH +233</option>
                            <option value="+27">ZA +27</option>
                            <option value="+20">EG +20</option>
                            <option value="+1">US +1</option>
                            <option value="+44">UK +44</option>
                          </select>
                          <input
                            type="tel"
                            className="rf-bare-input"
                            value={agencyPhoneInput}
                            onChange={e => setAgencyPhoneInput(e.target.value)}
                            placeholder="9090733736"
                            style={{ flex: 1, minWidth: 0, padding: '0.68rem 0.85rem', fontSize: '16px', color: 'var(--rf-cream)' }}
                          />
                          {agencyPhoneInput && (
                            <button
                              type="button"
                              onClick={() => setAgencyPhoneInput('')}
                              aria-label="Clear phone number"
                              style={{ border: 0, background: 'transparent', color: 'var(--rf-slate-400)', padding: '0 0.75rem', cursor: 'pointer' }}
                            >
                              <X size={16} />
                            </button>
                          )}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                          <button
                            type="button"
                            onClick={() => setShowAgencyPhoneModal(false)}
                            style={{ border: 0, background: 'transparent', color: '#108a00', fontWeight: 600, fontSize: '0.9rem', padding: '0.6rem 1rem', cursor: 'pointer' }}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const formatted = `${agencyPhoneCountryCode} ${agencyPhoneInput.trim()}`.trim();
                              setPersonalForm(prev => ({ ...prev, phone: formatted }));
                              updateProfile({ phone: formatted });
                              setShowAgencyPhoneModal(false);
                              showToast('Phone number updated', `Saved ${formatted}`, 'SUCCESS');
                            }}
                            style={{ border: 0, borderRadius: '8px', background: '#108a00', color: '#ffffff', fontWeight: 600, fontSize: '0.9rem', padding: '0.6rem 1.35rem', cursor: 'pointer' }}
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </div>,
                    document.body
                  )}
              </div>
            ) : activeSection === 'MY_TEAMS' && isAgency ? (
              <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div
                  style={{
                    borderRadius: '14px',
                    border: '1px solid var(--rf-navy-border)',
                    background: 'var(--rf-bg-surface)',
                    padding: '1.4rem 1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem',
                  }}
                >
                  <h2 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    Default team
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rf-slate-400)' }}>
                    This team will be used for offers sent by clients directly
                  </p>
                  <div style={{ marginTop: '0.25rem' }}>
                    <ModernSelect
                      value={defaultTeam}
                      onChange={val => {
                        setDefaultTeam(val);
                        showToast('Default team updated', `Direct client offers will route to ${val}.`, 'SUCCESS');
                      }}
                      ariaLabel="Select default team"
                      options={[
                        { value: currentUser?.company_name || 'Skillerville Enterprise', label: currentUser?.company_name || 'Skillerville Enterprise' },
                        { value: fullName, label: fullName },
                      ]}
                    />
                  </div>
                </div>

                <div
                  style={{
                    borderRadius: '14px',
                    border: '1px solid var(--rf-navy-border)',
                    background: 'var(--rf-bg-surface)',
                    padding: '1.4rem 1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                  }}
                >
                  <h2 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    My teams
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rf-slate-400)' }}>
                    Teams are used to group contract by department or manager
                  </p>

                  <div style={{ overflowX: 'auto', marginTop: '0.35rem' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--rf-navy-border)', textAlign: 'left' }}>
                          <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600, color: 'var(--rf-cream)' }}>Team name</th>
                          <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600, color: 'var(--rf-cream)' }}>Role</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { name: fullName, role: 'Owner' },
                          { name: currentUser?.company_name || 'Skillerville Enterprise', role: 'Owner' },
                        ].map((row, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid var(--rf-navy-border)' }}>
                            <td style={{ padding: '0.85rem 0.5rem', color: 'var(--rf-cream)' }}>{row.name}</td>
                            <td style={{ padding: '0.85rem 0.5rem', color: 'var(--rf-cream)' }}>{row.role}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : activeSection === 'WITHDRAWALS' && isAgency ? (
              <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <h2 style={{ margin: 0, fontSize: 'clamp(1.35rem, 2.5vw, 1.7rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  Withdrawals
                </h2>

                {!spendCardBannerDismissed && (
                  <div
                    style={{
                      position: 'relative',
                      background:
                        'radial-gradient(circle at 88% 18%, rgba(16, 138, 0, 0.34) 0%, rgba(16, 138, 0, 0) 48%), linear-gradient(135deg, #0B1410 0%, #11241B 52%, #0F2E1E 100%)',
                      border: '1px solid rgba(16, 185, 129, 0.28)',
                      boxShadow: '0 14px 32px rgba(6, 24, 15, 0.18)',
                      borderRadius: '16px',
                      padding: 'clamp(1.1rem, 2.5vw, 1.5rem) clamp(1.1rem, 3vw, 1.75rem)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'clamp(1.15rem, 3vw, 2.25rem)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <button
                      type="button"
                      aria-label="Dismiss spend card banner"
                      onClick={() => {
                        setSpendCardBannerDismissed(true);
                        try {
                          localStorage.setItem('refeir_spend_card_banner_dismissed_v1', 'true');
                        } catch {}
                      }}
                      style={{
                        position: 'absolute',
                        top: '0.85rem',
                        right: '0.85rem',
                        width: '28px',
                        height: '28px',
                        borderRadius: '9999px',
                        border: 'none',
                        background: 'rgba(255, 255, 255, 0.08)',
                        color: 'rgba(226, 232, 240, 0.85)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <X size={16} />
                    </button>

                    <div
                      aria-hidden="true"
                      className="rf-spend-card-glint"
                      style={{
                        width: 'min(100%, 272px)',
                        aspectRatio: '1.586 / 1',
                        borderRadius: '12px',
                        padding: '1rem 1.15rem',
                        background:
                          'linear-gradient(135deg, #D1D5DB 0%, #F3F4F6 26%, #9CA3AF 52%, #E5E7EB 78%, #B8BEC7 100%)',
                        boxShadow:
                          '0 10px 24px rgba(15, 23, 42, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.7), inset 0 -1px 0 rgba(15, 23, 42, 0.15)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        position: 'relative',
                        overflow: 'hidden',
                        flexShrink: 0,
                        color: '#374151',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', opacity: 0.78 }}>
                        <RefeirLogo variant="full" size="sm" isLight={false} />
                      </div>
                      <div>
                        <svg width="34" height="26" viewBox="0 0 36 28" fill="none">
                          <rect x="1" y="1" width="34" height="26" rx="4" fill="#D4D4D8" stroke="#6B7280" strokeWidth="1" />
                          <path d="M12 1V27M24 1V27M1 10H12M1 18H12M24 10H35M24 18H35M12 14H24" stroke="#6B7280" strokeWidth="0.9" />
                        </svg>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            letterSpacing: '0.07em',
                            color: '#374151',
                            textShadow: '0 1px 0 rgba(255,255,255,0.65)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {`${currentUser?.first_name || ''} ${currentUser?.last_name || ''}`.trim().toUpperCase() || 'REFEIR MEMBER'}
                        </span>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <span style={{ width: '20px', height: '20px', borderRadius: '9999px', background: 'rgba(107, 114, 128, 0.35)', border: '1px solid rgba(255, 255, 255, 0.45)' }} />
                            <span style={{ width: '20px', height: '20px', borderRadius: '9999px', marginLeft: '-8px', background: 'rgba(75, 85, 99, 0.3)', border: '1px solid rgba(255, 255, 255, 0.45)' }} />
                          </div>
                          <span style={{ fontSize: '0.48rem', fontWeight: 600, color: '#4B5563', marginTop: '1px' }}>
                            mastercard
                          </span>
                        </div>
                      </div>
                    </div>

                    <div style={{ flex: '1 1 240px', minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.6rem', paddingRight: '1.5rem' }}>
                      <h3 style={{ margin: 0, fontSize: 'clamp(1.38rem, 2.5vw, 1.65rem)', fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.015em' }}>
                        Get the Refeir spend card.
                      </h3>
                      <p style={{ margin: 0, fontSize: '0.96rem', color: 'rgba(226, 232, 240, 0.88)', lineHeight: 1.55, maxWidth: '440px' }}>
                        Spend directly from your Refeir wallet, instantly, online or in person.
                      </p>
                      <div style={{ marginTop: '0.35rem' }}>
                        {spendCardWaitlistJoined ? (
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.92rem', fontWeight: 500, color: '#E2E8F0' }}>
                            <span>You&apos;re on the waitlist</span>
                            <Check size={16} strokeWidth={2.2} style={{ color: '#34D399' }} />
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setSpendCardWaitlistJoined(true);
                              try {
                                localStorage.setItem('refeir_spend_card_waitlist_v1', 'true');
                              } catch {}
                              showToast('Joined the waitlist', 'You’re on the waitlist for the Refeir spend card.', 'SUCCESS');
                            }}
                            style={{
                              padding: '0.62rem 1.35rem',
                              borderRadius: '9999px',
                              border: 'none',
                              background: '#FFFFFF',
                              color: '#0F172A',
                              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.22)',
                              fontSize: '0.88rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Join the waitlist
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div
                  style={{
                    borderRadius: '14px',
                    background: '#14171a',
                    color: '#ffffff',
                    padding: '1.75rem 2rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1.5rem',
                  }}
                >
                  <div style={{ flex: '1 1 280px', minWidth: 0 }}>
                    <h3 style={{ margin: '0 0 0.65rem', fontSize: 'clamp(1.25rem, 2vw, 1.55rem)', fontWeight: 600, lineHeight: 1.25, color: '#ffffff' }}>
                      Complete your tax profile to access funds in your account
                    </h3>
                    <p style={{ margin: '0 0 1.25rem', fontSize: '0.88rem', lineHeight: 1.5, color: 'rgba(255, 255, 255, 0.82)', maxWidth: '46ch' }}>
                      You need to validate your tax information to comply with local tax authorities before adding a withdrawal method.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveSection('TAX_INFO')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        border: 0,
                        borderRadius: '9999px',
                        background: '#108a00',
                        color: '#ffffff',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        padding: '0.62rem 1.25rem',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Tax information</span>
                      <ExternalLink size={15} />
                    </button>
                  </div>

                  <svg width="132" height="112" viewBox="0 0 132 112" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
                    <g transform="rotate(-9 58 58)">
                      <rect x="22" y="10" width="70" height="90" rx="4" fill="#eef2f6" />
                      <polygon points="78,10 92,24 78,24" fill="#cbd5e1" />
                      <text x="31" y="38" fill="#16a34a" fontSize="18" fontWeight="700">TAX</text>
                      <line x1="31" y1="50" x2="78" y2="50" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" />
                      <line x1="31" y1="59" x2="78" y2="59" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" />
                      <line x1="31" y1="68" x2="78" y2="68" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" />
                      <line x1="31" y1="77" x2="72" y2="77" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" />
                    </g>
                    <g transform="translate(82 14) rotate(36)">
                      <rect x="0" y="0" width="9" height="44" rx="3" fill="#a78bfa" />
                      <polygon points="0,44 9,44 4.5,54" fill="#e2e8f0" />
                    </g>
                    <circle cx="104" cy="46" r="14" fill="#9a3412" />
                  </svg>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                    gap: '1.25rem',
                  }}
                >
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
                      <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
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
                      <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        Payout schedule
                      </h3>
                      <div style={{ fontSize: '0.92rem', color: 'var(--rf-slate-400)' }}>
                        Weekly
                      </div>
                    </div>
                    <div style={{ fontSize: '0.92rem', color: 'var(--rf-cream)' }}>
                      Terms: <strong>Standard escrow</strong>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: '1.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.5rem',
                    minHeight: '240px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Withdrawal methods
                    </h3>

                    <button
                      type="button"
                      onClick={() => setShowAddPayoutModal(true)}
                      style={{
                        border: 'none',
                        borderRadius: '9999px',
                        background: '#1E293B',
                        color: '#FFFFFF',
                        padding: '0.55rem 1.2rem',
                        fontFamily: 'inherit',
                        fontSize: '0.86rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      Add a payout method
                    </button>
                  </div>

                  {wallet?.payout_methods && wallet.payout_methods.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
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
                                style={{ border: 0, background: 'transparent', color: '#108a00', padding: 0, fontFamily: 'inherit', fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}
                              >
                                Set default
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => deletePayoutMethod(userId, method.id)}
                              style={{ border: 0, background: 'transparent', color: 'var(--rf-slate-400)', padding: 0, fontFamily: 'inherit', fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div
                      style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        padding: '1.5rem 1rem 1rem',
                        gap: '0.75rem',
                      }}
                    >
                      <div
                        aria-hidden="true"
                        style={{
                          width: '56px',
                          height: '56px',
                          borderRadius: '14px',
                          background: 'var(--rf-bg-surface)',
                          border: '1px solid var(--rf-navy-border)',
                          boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--rf-slate-400)',
                          marginBottom: '0.25rem',
                        }}
                      >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 10L12 4L21 10" />
                          <path d="M5 10V19H19V10" />
                          <path d="M3 19H21" />
                          <path d="M12 11.5V17.5" />
                          <path d="M14 13C14 12.2 13.1 11.7 12 11.7C10.9 11.7 10 12.2 10 13C10 13.8 10.9 14.2 12 14.4C13.1 14.6 14 15 14 15.8C14 16.6 13.1 17.1 12 17.1C10.9 17.1 10 16.6 10 15.8" />
                        </svg>
                      </div>
                      <div style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        Add a payout method
                      </div>
                      <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--rf-slate-400)', lineHeight: 1.55, maxWidth: '460px' }}>
                        You haven&apos;t set up any withdrawal methods yet. Add a bank account or mobile money wallet to withdraw your earnings on Refeir.
                      </p>
                    </div>
                  )}
                </div>

                <div
                  style={{
                    borderRadius: '14px',
                    border: '1px solid var(--rf-navy-border)',
                    background: 'var(--rf-bg-surface)',
                    padding: '1.35rem 1.5rem',
                  }}
                >
                  <div style={{ fontSize: '1.12rem', fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.55rem' }}>
                    Recent withdrawals
                  </div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--rf-slate-400)' }}>
                    You haven&apos;t made any withdrawals yet.
                  </div>
                </div>
              </div>
            ) : activeSection === 'REFEIR_MCP' ? (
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
            ) : activeSection === 'BRANDING' ? (
              <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div
                  style={{
                    borderRadius: '16px',
                    border: '1px solid var(--rf-navy-border)',
                    background: 'var(--rf-bg-card)',
                    padding: 'clamp(1.25rem, 3vw, 1.75rem)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.15rem',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                      <h2 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2.2vw, 1.45rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        Custom brand
                      </h2>
                      <span
                        style={{
                          padding: '0.16rem 0.5rem',
                          borderRadius: '6px',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          letterSpacing: '0.04em',
                          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.16), rgba(99, 102, 241, 0.16))',
                          color: 'var(--rf-cream)',
                          border: '1px solid var(--rf-navy-border)',
                        }}
                      >
                        PRO
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--rf-slate-400)' }}>
                      Customize the logo for this workspace.
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <input
                      ref={brandLogoInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/svg+xml,image/webp"
                      style={{ display: 'none' }}
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
                          if (dataUrl) {
                            setWorkspaceBrandLogo(dataUrl);
                            try {
                              localStorage.setItem('refeir_workspace_brand_logo_v1', dataUrl);
                            } catch {}
                            showToast('Logo updated', 'Workspace custom brand logo saved.', 'SUCCESS');
                          }
                        };
                        reader.readAsDataURL(file);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => brandLogoInputRef.current?.click()}
                      style={{
                        padding: '0.58rem 1.2rem',
                        borderRadius: '9999px',
                        border: 'none',
                        background: '#1E293B',
                        color: '#FFFFFF',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {workspaceBrandLogo ? 'Change logo' : 'Add logo'}
                    </button>

                    {workspaceBrandLogo && (
                      <button
                        type="button"
                        onClick={() => {
                          setWorkspaceBrandLogo('');
                          try {
                            localStorage.removeItem('refeir_workspace_brand_logo_v1');
                          } catch {}
                          showToast('Logo removed', 'Reverted to default Refeir workspace branding.', 'INFO');
                        }}
                        style={{
                          padding: '0.56rem 1.05rem',
                          borderRadius: '9999px',
                          border: '1px solid var(--rf-navy-border)',
                          background: 'transparent',
                          color: 'var(--rf-slate-400)',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {/* Preview Canvas */}
                  <div
                    style={{
                      position: 'relative',
                      borderRadius: '14px',
                      border: '1px solid var(--rf-navy-border)',
                      background: 'var(--rf-bg-deep)',
                      minHeight: '240px',
                      padding: '2.5rem 1.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        top: '0.85rem',
                        left: '0.95rem',
                        padding: '0.18rem 0.5rem',
                        borderRadius: '6px',
                        border: '1px solid var(--rf-navy-border)',
                        background: 'var(--rf-bg-surface)',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        color: 'var(--rf-slate-400)',
                      }}
                    >
                      PREVIEW
                    </span>

                    <div
                      style={{
                        position: 'relative',
                        width: '108px',
                        height: '108px',
                        borderRadius: '14px',
                        background: 'var(--rf-bg-surface)',
                        border: '1px solid var(--rf-navy-border)',
                        boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        padding: '0.75rem',
                      }}
                    >
                      <span
                        style={{
                          position: 'absolute',
                          top: '0.4rem',
                          right: '0.4rem',
                          padding: '0.1rem 0.35rem',
                          borderRadius: '5px',
                          fontSize: '0.6rem',
                          fontWeight: 700,
                          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.18), rgba(99, 102, 241, 0.18))',
                          color: 'var(--rf-cream)',
                          border: '1px solid var(--rf-navy-border)',
                        }}
                      >
                        PRO
                      </span>

                      {workspaceBrandLogo ? (
                        <img
                          src={workspaceBrandLogo}
                          alt="Custom workspace logo"
                          style={{ width: '58px', height: '58px', objectFit: 'contain', borderRadius: '8px' }}
                        />
                      ) : (
                        <>
                          <div
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '9999px',
                              background: 'var(--rf-navy-border)',
                            }}
                          />
                          <span
                            style={{
                              fontSize: '0.66rem',
                              fontWeight: 700,
                              letterSpacing: '0.05em',
                              color: 'var(--rf-slate-400)',
                            }}
                          >
                            YOUR LOGO
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : activeSection === 'EMBEDDED_COMPONENTS' ? (
              (() => {
                const isEmbedActive = embedAllowedSites.length > 0;
                const isDirty =
                  embedColors.primaryText !== embedSavedColors.primaryText ||
                  embedColors.secondaryText !== embedSavedColors.secondaryText ||
                  embedColors.placeholderText !== embedSavedColors.placeholderText ||
                  embedColors.buttonBg !== embedSavedColors.buttonBg ||
                  embedColors.buttonLabel !== embedSavedColors.buttonLabel;

                const hexToLum = (hex: string): number => {
                  const clean = hex.replace('#', '');
                  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return 0.5;
                  const [r, g, b] = [0, 2, 4].map(i => {
                    const c = parseInt(clean.slice(i, i + 2), 16) / 255;
                    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
                  });
                  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
                };
                const l1 = hexToLum(embedColors.buttonBg);
                const l2 = hexToLum(embedColors.buttonLabel);
                const contrastRatio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
                const lowButtonContrast = contrastRatio < 3.0;

                const embedCodeSnippet = `<div class="refeir-embed-component" data-allowed-sites="${embedAllowedSites.join(',')}" data-primary="${embedColors.primaryText}" data-secondary="${embedColors.secondaryText}" data-placeholder="${embedColors.placeholderText}" data-button-bg="${embedColors.buttonBg}" data-button-label="${embedColors.buttonLabel}"></div>\n<script async src="https://refeir.com/static/embed/components.js" charset="utf-8"></script>`;

                const colorFields: {
                  key: keyof typeof DEFAULT_EMBED_COLORS;
                  label: string;
                  hint: string;
                }[] = [
                  { key: 'primaryText', label: 'Primary text', hint: 'Headings, labels and amounts' },
                  { key: 'secondaryText', label: 'Secondary text', hint: 'Hints and fine print' },
                  { key: 'placeholderText', label: 'Placeholder text', hint: 'Sample text in empty fields' },
                  { key: 'buttonBg', label: 'Button', hint: 'Pay and other actions' },
                  { key: 'buttonLabel', label: 'Button label', hint: 'Text on buttons' },
                ];

                const studioOverlay = (
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Embed on your site"
                    style={{
                      position: 'fixed',
                      inset: 0,
                      zIndex: 9999,
                      background: 'var(--rf-bg-deep)',
                      color: 'var(--rf-cream)',
                      display: 'flex',
                      flexDirection: 'column',
                      overflow: 'hidden',
                    }}
                  >
                    {/* Top Studio Header */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '1rem',
                        padding: '0.85rem clamp(1rem, 3vw, 1.75rem)',
                        borderBottom: '1px solid var(--rf-navy-border)',
                        background: 'var(--rf-bg-card)',
                        flexShrink: 0,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
                        <button
                          type="button"
                          aria-label="Close embed settings"
                          onClick={() => setActiveSection('BRANDING')}
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            border: 'none',
                            background: 'transparent',
                            color: 'var(--rf-cream)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            flexShrink: 0,
                          }}
                        >
                          <X size={18} />
                        </button>
                        <span style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          Embed on your site
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={!isEmbedActive}
                        onClick={() => {
                          if (!isEmbedActive) return;
                          navigator.clipboard?.writeText(embedCodeSnippet);
                          showToast('Copied', 'Refeir embed code copied to clipboard.', 'SUCCESS');
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          padding: '0.52rem 1.05rem',
                          borderRadius: '9999px',
                          border: '1px solid var(--rf-navy-border)',
                          background: isEmbedActive ? '#1E293B' : 'var(--rf-bg-surface)',
                          color: isEmbedActive ? '#FFFFFF' : 'var(--rf-slate-400)',
                          opacity: isEmbedActive ? 1 : 0.6,
                          fontSize: '0.84rem',
                          fontWeight: 600,
                          cursor: isEmbedActive ? 'pointer' : 'not-allowed',
                          flexShrink: 0,
                        }}
                      >
                        <Copy size={14} />
                        <span>Copy embed code</span>
                      </button>
                    </div>

                    {/* Two-Pane Body */}
                    <div
                      style={{
                        flex: 1,
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
                        overflowY: 'auto',
                      }}
                    >
                      {/* Left Column: Embed settings */}
                      <div
                        style={{
                          padding: 'clamp(1.25rem, 3vw, 2.25rem)',
                          borderRight: '1px solid var(--rf-navy-border)',
                          background: 'var(--rf-bg-card)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '1.5rem',
                        }}
                      >
                        <div>
                          <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.35rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                            Embed settings
                          </h2>
                          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rf-slate-400)' }}>
                            Configure where your embeds appear and how they look.
                          </p>
                        </div>

                        {/* Allowed sites */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                          <div>
                            <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                              Allowed sites
                            </div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)', marginTop: '0.15rem' }}>
                              Embeds only load on these sites. They&apos;re blocked everywhere else.
                            </div>
                          </div>

                          <div
                            style={{
                              borderRadius: '12px',
                              border: '1px solid var(--rf-navy-border)',
                              background: 'var(--rf-bg-surface)',
                              overflow: 'hidden',
                            }}
                          >
                            {embedAllowedSites.map(site => (
                              <div
                                key={site}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '0.75rem',
                                  padding: '0.75rem 1rem',
                                  borderBottom: '1px solid var(--rf-navy-border)',
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
                                  <span
                                    style={{
                                      width: '8px',
                                      height: '8px',
                                      borderRadius: '9999px',
                                      background: '#10B981',
                                      flexShrink: 0,
                                    }}
                                  />
                                  <span
                                    style={{
                                      fontSize: '0.88rem',
                                      fontWeight: 500,
                                      color: 'var(--rf-cream)',
                                      overflowWrap: 'anywhere',
                                    }}
                                  >
                                    {site}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEmbedAllowedSites(prev => prev.filter(s => s !== site));
                                    showToast('Site removed', `${site} removed from allowed embed domains.`, 'INFO');
                                  }}
                                  style={{
                                    border: 'none',
                                    background: 'transparent',
                                    color: 'var(--rf-slate-400)',
                                    fontSize: '0.82rem',
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    flexShrink: 0,
                                  }}
                                >
                                  Remove
                                </button>
                              </div>
                            ))}

                            <form
                              onSubmit={e => {
                                e.preventDefault();
                                const cleaned = embedSiteInput
                                  .trim()
                                  .replace(/^https?:\/\//i, '')
                                  .replace(/\/.*$/, '')
                                  .toLowerCase();
                                if (!cleaned) return;
                                if (!embedAllowedSites.includes(cleaned)) {
                                  setEmbedAllowedSites(prev => [...prev, cleaned]);
                                  showToast('Site added', `${cleaned} is now active for Refeir embeds.`, 'SUCCESS');
                                }
                                setEmbedSiteInput('');
                              }}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.6rem',
                                padding: '0.55rem 0.75rem 0.55rem 0.95rem',
                              }}
                            >
                              <Plus size={15} style={{ color: 'var(--rf-slate-400)', flexShrink: 0 }} />
                              <input
                                type="text"
                                className="rf-bare-input"
                                value={embedSiteInput}
                                onChange={e => setEmbedSiteInput(e.target.value)}
                                placeholder="Add a site, like portal.example.com"
                                aria-label="Add an allowed site"
                                style={{
                                  flex: 1,
                                  minWidth: 0,
                                  fontSize: '16px',
                                  color: 'var(--rf-cream)',
                                }}
                              />
                              <button
                                type="submit"
                                disabled={!embedSiteInput.trim()}
                                style={{
                                  padding: '0.4rem 0.9rem',
                                  borderRadius: '9999px',
                                  border: 'none',
                                  background: embedSiteInput.trim() ? '#1E293B' : 'var(--rf-bg-deep)',
                                  color: embedSiteInput.trim() ? '#FFFFFF' : 'var(--rf-slate-400)',
                                  fontSize: '0.8rem',
                                  fontWeight: 600,
                                  cursor: embedSiteInput.trim() ? 'pointer' : 'default',
                                  flexShrink: 0,
                                }}
                              >
                                Add
                              </button>
                            </form>
                          </div>
                        </div>

                        {/* Appearance */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                          <div>
                            <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                              Appearance
                            </div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)', marginTop: '0.15rem' }}>
                              Adjust the appearance of your embed. This is a global change and will apply to others.
                            </div>
                          </div>

                          {!isEmbedActive && (
                            <div
                              style={{
                                padding: '0.65rem 0.9rem',
                                borderRadius: '10px',
                                border: '1px solid var(--rf-navy-border)',
                                background: 'var(--rf-bg-deep)',
                                fontSize: '0.82rem',
                                color: 'var(--rf-slate-400)',
                              }}
                            >
                              Add at least one allowed site above to activate embed appearance and embed code.
                            </div>
                          )}

                          <div
                            style={{
                              borderRadius: '12px',
                              border: '1px solid var(--rf-navy-border)',
                              background: 'var(--rf-bg-surface)',
                              opacity: isEmbedActive ? 1 : 0.52,
                              pointerEvents: isEmbedActive ? 'auto' : 'none',
                              overflow: 'hidden',
                            }}
                          >
                            {colorFields.map(field => (
                              <div
                                key={field.key}
                                style={{
                                  padding: '0.9rem 1.1rem',
                                  borderBottom: '1px solid var(--rf-navy-border)',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '0.45rem',
                                }}
                              >
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '0.75rem',
                                    flexWrap: 'wrap',
                                  }}
                                >
                                  <div style={{ minWidth: 0 }}>
                                    <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                                      {field.label}
                                    </div>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)' }}>
                                      {field.hint}
                                    </div>
                                  </div>

                                  <div
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '0.5rem',
                                      padding: '0.32rem 0.6rem',
                                      borderRadius: '9px',
                                      border: '1px solid var(--rf-navy-border)',
                                      background: 'var(--rf-bg-card)',
                                    }}
                                  >
                                    <label
                                      style={{
                                        width: '20px',
                                        height: '20px',
                                        borderRadius: '5px',
                                        background: embedColors[field.key],
                                        border: '1px solid var(--rf-navy-border)',
                                        cursor: 'pointer',
                                        overflow: 'hidden',
                                        flexShrink: 0,
                                        position: 'relative',
                                      }}
                                    >
                                      <input
                                        type="color"
                                        className="rf-bare-input"
                                        value={embedColors[field.key]}
                                        onChange={e =>
                                          setEmbedColors(prev => ({ ...prev, [field.key]: e.target.value.toUpperCase() }))
                                        }
                                        aria-label={`${field.label} color picker`}
                                        style={{
                                          position: 'absolute',
                                          inset: 0,
                                          opacity: 0,
                                          width: '100%',
                                          height: '100%',
                                          cursor: 'pointer',
                                        }}
                                      />
                                    </label>
                                    <input
                                      type="text"
                                      className="rf-bare-input"
                                      value={embedColors[field.key]}
                                      onChange={e =>
                                        setEmbedColors(prev => ({ ...prev, [field.key]: e.target.value }))
                                      }
                                      aria-label={`${field.label} hex value`}
                                      style={{
                                        width: '78px',
                                        fontSize: '0.82rem',
                                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                                        color: 'var(--rf-cream)',
                                      }}
                                    />
                                  </div>
                                </div>

                                {field.key === 'buttonLabel' && lowButtonContrast && (
                                  <div style={{ fontSize: '0.78rem', fontWeight: 500, color: '#D97706' }}>
                                    Hard to read on the button color. Pick a darker or lighter label.
                                  </div>
                                )}
                              </div>
                            ))}

                            <div
                              style={{
                                padding: '0.9rem 1.1rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '0.75rem',
                                flexWrap: 'wrap',
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => setEmbedColors(DEFAULT_EMBED_COLORS)}
                                style={{
                                  border: 'none',
                                  background: 'transparent',
                                  color: 'var(--rf-slate-400)',
                                  fontSize: '0.84rem',
                                  fontWeight: 500,
                                  cursor: 'pointer',
                                  padding: 0,
                                }}
                              >
                                Reset to Refeir defaults
                              </button>

                              <button
                                type="button"
                                disabled={!isDirty}
                                onClick={() => {
                                  setEmbedSavedColors(embedColors);
                                  try {
                                    localStorage.setItem('refeir_embed_colors_v1', JSON.stringify(embedColors));
                                  } catch {}
                                  showToast('Embed saved', 'Your Refeir embed appearance settings are saved.', 'SUCCESS');
                                }}
                                style={{
                                  padding: '0.52rem 1.15rem',
                                  borderRadius: '9999px',
                                  border: 'none',
                                  background: isDirty ? '#1E293B' : 'var(--rf-bg-deep)',
                                  color: isDirty ? '#FFFFFF' : 'var(--rf-slate-400)',
                                  fontSize: '0.84rem',
                                  fontWeight: 600,
                                  cursor: isDirty ? 'pointer' : 'default',
                                }}
                              >
                                Save changes
                              </button>
                            </div>
                          </div>

                          <p style={{ margin: '0.25rem 0 0', fontSize: '0.82rem', color: 'var(--rf-slate-400)', lineHeight: 1.5 }}>
                            To get the code for a payment link, a digital product, a standalone invoice or a contract, choose Embed in its row menu.
                          </p>
                        </div>
                      </div>

                      {/* Right Column: Live preview */}
                      <div
                        style={{
                          padding: 'clamp(1.25rem, 3vw, 2.25rem)',
                          background: 'var(--rf-bg-deep)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '1rem',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.75rem',
                            flexWrap: 'wrap',
                          }}
                        >
                          <div style={{ fontSize: '0.86rem', color: 'var(--rf-slate-400)' }}>
                            <strong style={{ color: 'var(--rf-cream)' }}>Live preview</strong>
                            {isDirty ? ' · Showing unsaved colors' : ''}
                            {' · Payments are disabled here'}
                          </div>

                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              padding: '0.2rem',
                              borderRadius: '8px',
                              border: '1px solid var(--rf-navy-border)',
                              background: 'var(--rf-bg-surface)',
                            }}
                          >
                            {(['desktop', 'mobile'] as const).map(mode => (
                              <button
                                key={mode}
                                type="button"
                                onClick={() => setEmbedPreviewDevice(mode)}
                                style={{
                                  padding: '0.32rem 0.7rem',
                                  borderRadius: '6px',
                                  border: 'none',
                                  background: embedPreviewDevice === mode ? 'var(--rf-bg-card)' : 'transparent',
                                  color: embedPreviewDevice === mode ? 'var(--rf-cream)' : 'var(--rf-slate-400)',
                                  fontSize: '0.8rem',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  textTransform: 'capitalize',
                                }}
                              >
                                {mode}
                              </button>
                            ))}
                          </div>
                        </div>

                        {!isEmbedActive ? (
                          <div
                            style={{
                              borderRadius: '14px',
                              border: '1px solid var(--rf-navy-border)',
                              background: 'var(--rf-bg-card)',
                              padding: '3.25rem 1.5rem',
                              textAlign: 'center',
                              fontSize: '0.9rem',
                              color: 'var(--rf-slate-400)',
                            }}
                          >
                            Add an allowed site to activate and preview your Refeir embed.
                          </div>
                        ) : (
                          <div
                            style={{
                              width: embedPreviewDevice === 'mobile' ? 'min(100%, 360px)' : '100%',
                              margin: embedPreviewDevice === 'mobile' ? '0 auto' : 0,
                              borderRadius: '14px',
                              border: '1px solid var(--rf-navy-border)',
                              background: '#FFFFFF',
                              padding: '1.5rem',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '1rem',
                              boxShadow: '0 10px 28px rgba(15, 23, 42, 0.08)',
                              transition: 'width 0.2s ease',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                {workspaceBrandLogo ? (
                                  <img
                                    src={workspaceBrandLogo}
                                    alt="Workspace logo"
                                    style={{ width: '24px', height: '24px', objectFit: 'contain', borderRadius: '4px' }}
                                  />
                                ) : (
                                  <RefeirLogo variant="symbol" size="sm" isLight={false} />
                                )}
                                <span style={{ fontSize: '0.95rem', fontWeight: 700, color: embedColors.primaryText }}>
                                  Refeir Escrow Checkout
                                </span>
                              </div>
                              <span style={{ fontSize: '0.78rem', color: embedColors.secondaryText }}>
                                {embedAllowedSites[0]}
                              </span>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                              <span style={{ fontSize: '0.86rem', color: embedColors.secondaryText }}>
                                Retainer Milestone #1
                              </span>
                              <span style={{ fontSize: '1.25rem', fontWeight: 700, color: embedColors.primaryText }}>
                                $1,500.00
                              </span>
                            </div>

                            <div
                              style={{
                                borderRadius: '8px',
                                border: '1px solid #E5E7EB',
                                padding: '0.6rem 0.75rem',
                                fontSize: '0.86rem',
                                color: embedColors.placeholderText,
                              }}
                            >
                              billing@client-company.com
                            </div>

                            <button
                              type="button"
                              disabled
                              style={{
                                width: '100%',
                                padding: '0.7rem 1rem',
                                borderRadius: '9999px',
                                border: 'none',
                                background: embedColors.buttonBg,
                                color: embedColors.buttonLabel,
                                fontSize: '0.9rem',
                                fontWeight: 600,
                                cursor: 'not-allowed',
                              }}
                            >
                              Pay $1,500.00 via Refeir
                            </button>

                            <div style={{ textAlign: 'center', fontSize: '0.76rem', color: embedColors.secondaryText }}>
                              Open Embed from a payment link, an invoice or a contract to preview it live.
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );

                return typeof document !== 'undefined' ? createPortal(studioOverlay, document.body) : studioOverlay;
              })()
            ) : activeSection === 'CONNECTED_SERVICES' ? (
              (() => {
                const defaultEmail = currentUser?.email || 'member@refeir.com';
                const defaultSlug =
                  `${currentUser?.first_name || ''}${currentUser?.last_name ? `-${currentUser.last_name}` : ''}`
                    .toLowerCase()
                    .replace(/[^a-z0-9-]+/g, '') || 'refeir-member';

                const serviceGroups: {
                  title: string;
                  items: {
                    id: string;
                    name: string;
                    description: string;
                    placeholder: string;
                    defaultValue: string;
                    bg: string;
                    icon: React.ReactNode;
                  }[];
                }[] = [
                  {
                    title: 'Sign-in & Identity',
                    items: [
                      {
                        id: 'google',
                        name: 'Google',
                        description: 'Sign in with Google and link your primary Google account.',
                        placeholder: 'you@gmail.com',
                        defaultValue: defaultEmail,
                        bg: 'rgba(66, 133, 244, 0.1)',
                        icon: (
                          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z" />
                          </svg>
                        ),
                      },
                      ...(!isClient && !isScout
                        ? [
                            {
                              id: 'github',
                              name: 'GitHub',
                              description: 'Verify your developer profile and import public repositories.',
                              placeholder: '@github-username',
                              defaultValue: `@${defaultSlug}`,
                              bg: 'rgba(15, 23, 42, 0.08)',
                              icon: (
                                <svg width="20" height="20" viewBox="0 0 1024 1024" fill="none" aria-hidden="true">
                                  <path
                                    fillRule="evenodd"
                                    clipRule="evenodd"
                                    d="M8 0C3.58 0 0 3.58 0 8C0 11.54 2.29 14.53 5.47 15.59C5.87 15.66 6.02 15.42 6.02 15.21C6.02 15.02 6.01 14.39 6.01 13.72C4 14.09 3.48 13.23 3.32 12.78C3.23 12.55 2.84 11.84 2.5 11.65C2.22 11.5 1.82 11.13 2.49 11.12C3.12 11.11 3.57 11.7 3.72 11.94C4.44 13.15 5.59 12.81 6.05 12.6C6.12 12.08 6.33 11.73 6.56 11.53C4.78 11.33 2.92 10.64 2.92 7.58C2.92 6.71 3.23 5.99 3.74 5.43C3.66 5.23 3.38 4.41 3.82 3.31C3.82 3.31 4.49 3.1 6.02 4.13C6.66 3.95 7.34 3.86 8.02 3.86C8.7 3.86 9.38 3.95 10.02 4.13C11.55 3.09 12.22 3.31 12.22 3.31C12.66 4.41 12.38 5.23 12.3 5.43C12.81 5.99 13.12 6.7 13.12 7.58C13.12 10.65 11.25 11.33 9.47 11.53C9.76 11.78 10.01 12.26 10.01 13.01C10.01 14.08 10 14.94 10 15.21C10 15.42 10.15 15.67 10.55 15.59C13.71 14.53 16 11.53 16 8C16 3.58 12.42 0 8 0Z"
                                    transform="scale(64)"
                                    fill="currentColor"
                                  />
                                </svg>
                              ),
                            },
                          ]
                        : []),
                      {
                        id: 'linkedin',
                        name: 'LinkedIn',
                        description: isClient
                          ? 'Verify your company profile and sign in with LinkedIn.'
                          : isScout
                            ? 'Verify your network and source talent with LinkedIn.'
                            : 'Verify work history and import your professional experience.',
                        placeholder: 'linkedin.com/in/your-name',
                        defaultValue: `linkedin.com/in/${defaultSlug}`,
                        bg: 'rgba(10, 102, 194, 0.12)',
                        icon: (
                          <svg width="20" height="20" viewBox="0 0 256 256" aria-hidden="true">
                            <path
                              d="M218.123 218.127h-37.931v-59.403c0-14.165-.253-32.4-19.728-32.4-19.756 0-22.779 15.434-22.779 31.369v60.43h-37.93V95.967h36.413v16.694h.51a39.907 39.907 0 0 1 35.928-19.733c38.445 0 45.533 25.288 45.533 58.186l-.016 67.013ZM56.955 79.27c-12.157.002-22.014-9.852-22.016-22.009-.002-12.157 9.851-22.014 22.008-22.016 12.157-.003 22.014 9.851 22.016 22.008A22.013 22.013 0 0 1 56.955 79.27m18.966 138.858H37.95V95.967h37.97v122.16ZM237.033.018H18.89C8.58-.098.125 8.161-.001 18.471v219.053c.122 10.315 8.576 18.582 18.89 18.474h218.144c10.336.128 18.823-8.139 18.966-18.474V18.454c-.147-10.33-8.635-18.588-18.966-18.453"
                              fill="#0A66C2"
                            />
                          </svg>
                        ),
                      },
                    ],
                  },
                  ...(!isClient && !isScout
                    ? [
                        {
                          title: 'Portfolio Imports',
                          items: [
                            {
                              id: 'dribbble',
                              name: 'Dribbble',
                              description: 'Pull design shots directly into your Refeir portfolio.',
                              placeholder: 'dribbble.com/your-handle',
                              defaultValue: `dribbble.com/${defaultSlug}`,
                              bg: 'rgba(234, 76, 137, 0.12)',
                              icon: (
                                <svg width="20" height="20" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                                  <circle cx="16" cy="16" r="16" fill="#ffabe7" />
                                  <path fillRule="evenodd" clipRule="evenodd" d="M3 15.9976C3 8.8228 8.81861 3 16 3C23.1819 3 29 8.82805 29 16.0024C29 23.1772 23.1814 29 16 29H14.9455V28.9531C8.2617 28.416 3 22.8178 3 15.9976ZM16.3233 26.8867C22.1898 26.7156 26.891 21.9051 26.891 16.0024C26.891 9.99097 22.0156 5.1086 16 5.1086C9.98391 5.1086 5.10898 9.98681 5.10898 15.9976C5.10898 22.0082 9.98834 26.8867 16 26.8867H16.3233Z" fill="#b8509a" />
                                  <path fillRule="evenodd" clipRule="evenodd" d="M15.1774 11.4919C18.3601 10.9172 21.2971 9.13207 23.3058 6.59106L24.9603 7.89856C22.639 10.8351 19.2503 12.8992 15.5519 13.567C13.7102 13.899 11.8181 13.9102 9.97124 13.5716C8.12939 13.2433 6.35208 12.5821 4.74463 11.6168L5.83052 9.8092C7.21568 10.641 8.75086 11.2125 10.3439 11.4962C11.9374 11.7886 13.5744 11.7809 15.1772 11.4919" fill="#b8509a" />
                                  <path fillRule="evenodd" clipRule="evenodd" d="M9.54309 26.6889C11.3436 17.5014 20.7066 12.4275 28.364 14.5146L27.8093 16.5489C21.3092 14.7773 13.1728 19.1338 11.6127 27.0943L9.54309 26.6889Z" fill="#b8509a" />
                                </svg>
                              ),
                            },
                            {
                              id: 'behance',
                              name: 'Behance',
                              description: 'Import case studies and visual projects from Behance.',
                              placeholder: 'behance.net/your-handle',
                              defaultValue: `behance.net/${defaultSlug}`,
                              bg: 'rgba(23, 105, 255, 0.12)',
                              icon: (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="#1769FF" aria-hidden="true">
                                  <path d="M16.969 16.927a2.561 2.561 0 0 0 1.901.677 2.501 2.501 0 0 0 1.531-.475c.362-.235.636-.584.779-.99h2.585a5.091 5.091 0 0 1-1.9 2.896 5.292 5.292 0 0 1-3.091.88 5.839 5.839 0 0 1-2.284-.433 4.871 4.871 0 0 1-1.723-1.211 5.657 5.657 0 0 1-1.08-1.874 7.057 7.057 0 0 1-.383-2.393c-.005-.8.129-1.595.396-2.349a5.313 5.313 0 0 1 5.088-3.604 4.87 4.87 0 0 1 2.376.563c.661.362 1.231.87 1.668 1.485a6.2 6.2 0 0 1 .943 2.133c.194.821.263 1.666.205 2.508h-7.699c-.063.79.184 1.574.688 2.187ZM6.947 4.084a8.065 8.065 0 0 1 1.928.198 4.29 4.29 0 0 1 1.49.638c.418.303.748.711.958 1.182.241.579.357 1.203.341 1.83a3.506 3.506 0 0 1-.506 1.961 3.726 3.726 0 0 1-1.503 1.287 3.588 3.588 0 0 1 2.027 1.437c.464.747.697 1.615.67 2.494a4.593 4.593 0 0 1-.423 2.032 3.945 3.945 0 0 1-1.163 1.413 5.114 5.114 0 0 1-1.683.807 7.135 7.135 0 0 1-1.928.259H0V4.084h6.947Zm-.235 12.9c.308.004.616-.029.916-.099a2.18 2.18 0 0 0 .766-.332c.228-.158.411-.371.534-.619.142-.317.208-.663.191-1.009a2.08 2.08 0 0 0-.642-1.715 2.618 2.618 0 0 0-1.696-.505h-3.54v4.279h3.471Zm13.635-5.967a2.13 2.13 0 0 0-1.654-.619 2.336 2.336 0 0 0-1.163.259 2.474 2.474 0 0 0-.738.62 2.359 2.359 0 0 0-.396.792c-.074.239-.12.485-.137.734h4.769a3.239 3.239 0 0 0-.679-1.785l-.002-.001Zm-13.813-.648a2.254 2.254 0 0 0 1.423-.433c.399-.355.607-.88.56-1.413a1.916 1.916 0 0 0-.178-.891 1.298 1.298 0 0 0-.495-.533 1.851 1.851 0 0 0-.711-.274 3.966 3.966 0 0 0-.835-.073H3.241v3.631h3.293v-.014ZM21.62 5.122h-5.976v1.527h5.976V5.122Z" />
                                </svg>
                              ),
                            },
                          ],
                        },
                      ]
                    : []),
                  {
                    title: 'Workflow & Alerts',
                    items: [
                      {
                        id: 'google-calendar',
                        name: 'Google Calendar',
                        description: 'Sync discovery calls, interviews, and milestone deadlines.',
                        placeholder: 'you@gmail.com',
                        defaultValue: defaultEmail,
                        bg: 'rgba(25, 103, 210, 0.1)',
                        icon: (
                          <svg width="20" height="20" viewBox="0 0 512 512" fill="none" aria-hidden="true">
                            <rect x="121" y="121" width="270" height="270" fill="#FFFFFF" />
                            <path d="M390.736 512L512 390.736L451.368 380.392L390.736 390.736L379.67 446.196L390.736 512Z" fill="#EA4335" />
                            <path d="M0 390.736V471.578C0 493.912 18.088 512 40.42 512H121.264L133.714 451.368L121.264 390.736L55.198 380.392L0 390.736Z" fill="#188038" />
                            <path d="M512 121.264V40.42C512 18.088 493.912 0 471.58 0H390.736C383.36 30.072 379.671 52.2027 379.67 66.392C379.67 80.58 383.359 98.8707 390.736 121.264C417.556 128.944 437.767 132.784 451.368 132.784C464.969 132.784 485.18 128.945 512 121.264Z" fill="#1967D2" />
                            <path d="M512 121.264H390.736V390.736H512V121.264Z" fill="#FBBC04" />
                            <path d="M390.736 390.736H121.264V512H390.736V390.736Z" fill="#34A853" />
                            <path d="M390.736 0H40.422C18.088 0 0 18.088 0 40.42V390.736H121.264V121.264H390.736V0Z" fill="#4285F4" />
                            <path d="M176.54 330.308C166.468 323.504 159.494 313.568 155.688 300.428L179.066 290.796C181.186 298.88 184.891 305.145 190.182 309.592C195.436 314.038 201.836 316.228 209.314 316.228C216.959 316.228 223.527 313.903 229.018 309.254C234.51 304.606 237.272 298.678 237.272 291.504C237.272 284.16 234.375 278.164 228.582 273.516C222.788 268.868 215.512 266.544 206.822 266.544H193.314V243.404H205.44C212.917 243.404 219.216 241.382 224.336 237.338C229.456 233.298 232.016 227.772 232.016 220.732C232.016 214.468 229.726 209.482 225.146 205.744C220.566 202.004 214.77 200.118 207.73 200.118C200.858 200.118 195.402 201.938 191.36 205.608C187.319 209.289 184.282 213.937 182.534 219.116L159.394 209.482C162.458 200.792 168.084 193.112 176.336 186.476C184.588 179.84 195.132 176.506 207.932 176.506C217.398 176.506 225.92 178.326 233.466 181.996C241.01 185.668 246.938 190.754 251.216 197.222C255.496 203.722 257.616 210.998 257.616 219.082C257.616 227.334 255.63 234.308 251.656 240.034C247.682 245.76 242.796 250.138 237.002 253.204V254.584C244.483 257.669 250.982 262.735 255.798 269.238C260.682 275.806 263.142 283.654 263.142 292.818C263.142 301.978 260.816 310.164 256.168 317.338C251.52 324.514 245.088 330.172 236.934 334.282C228.75 338.392 219.554 340.482 209.348 340.482C197.524 340.514 186.612 337.112 176.54 330.308ZM320.132 214.298L294.466 232.858L281.632 213.39L327.678 180.176H345.328V336.842H320.132V214.298Z" fill="#4285F4" />
                          </svg>
                        ),
                      },
                      {
                        id: 'slack',
                        name: 'Slack',
                        description: isClient
                          ? 'Send candidate proposals and milestone alerts to your Slack workspace.'
                          : isScout
                            ? 'Send referral conversions and commission alerts to your Slack workspace.'
                            : 'Send job invites and milestone alerts to your Slack workspace.',
                        placeholder: '#refeir-alerts',
                        defaultValue: '#refeir-alerts',
                        bg: 'rgba(224, 30, 90, 0.08)',
                        icon: (
                          <svg width="20" height="20" viewBox="0 0 2447.6 2452.5" aria-hidden="true">
                            <g clipRule="evenodd" fillRule="evenodd">
                              <path d="m897.4 0c-135.3.1-244.8 109.9-244.7 245.2-.1 135.3 109.5 245.1 244.8 245.2h244.8v-245.1c.1-135.3-109.5-245.1-244.9-245.3zm0 654h-652.6c-135.3.1-244.9 109.9-244.8 245.2-.2 135.3 109.4 245.1 244.7 245.3h652.7c135.3-.1 244.9-109.9 244.8-245.2.1-135.4-109.5-245.2-244.8-245.3z" fill="#36c5f0" />
                              <path d="m2447.6 899.2c.1-135.3-109.5-245.1-244.8-245.2-135.3.1-244.9 109.9-244.8 245.2v245.3h244.8c135.3-.1 244.9-109.9 244.8-245.3zm-652.7 0v-654c.1-135.2-109.4-245-244.7-245.2-135.3.1-244.9 109.9-244.8 245.2v654c-.2 135.3 109.4 245.1 244.7 245.3 135.3-.1 244.9-109.9 244.8-245.3z" fill="#2eb67d" />
                              <path d="m1550.1 2452.5c135.3-.1 244.9-109.9 244.8-245.2.1-135.3-109.5-245.1-244.8-245.2h-244.8v245.2c-.1 135.2 109.5 245 244.8 245.2zm0-654.1h652.7c135.3-.1 244.9-109.9 244.8-245.2.2-135.3-109.4-245.1-244.7-245.3h-652.7c-135.3.1-244.9 109.9-244.8 245.2-.1 135.4 109.4 245.2 244.7 245.3z" fill="#ecb22e" />
                              <path d="m0 1553.2c-.1 135.3 109.5 245.1 244.8 245.2 135.3-.1 244.9-109.9 244.8-245.2v-245.2h-244.8c-135.3.1-244.9 109.9-244.8 245.2zm652.7 0v654c-.2 135.3 109.4 245.1 244.7 245.3 135.3-.1 244.9-109.9 244.8-245.2v-653.9c.2-135.3-109.4-245.1-244.7-245.3-135.4 0-244.9 109.8-244.8 245.1z" fill="#e01e5a" />
                            </g>
                          </svg>
                        ),
                      },
                    ],
                  },
                ];

                const visibleServiceIds = serviceGroups.flatMap(g => g.items.map(i => i.id));
                const connectedCount = visibleServiceIds.filter(id => connectedServices[id]?.connected).length;

                return (
                  <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <h2 style={{ margin: '0 0 0.35rem', fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          Connected services
                        </h2>
                        <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rf-slate-400)', lineHeight: 1.5 }}>
                          {isClient || isScout
                            ? 'Link your accounts and sync workspace alerts with Refeir.'
                            : 'Link your accounts, import portfolio work, and sync workspace alerts with Refeir.'}
                        </p>
                      </div>

                      <span
                        style={{
                          padding: '0.32rem 0.75rem',
                          borderRadius: '9999px',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          background: connectedCount > 0 ? 'rgba(16, 185, 129, 0.14)' : 'var(--rf-bg-surface)',
                          color: connectedCount > 0 ? '#10B981' : 'var(--rf-slate-400)',
                          border: connectedCount > 0 ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid var(--rf-navy-border)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {connectedCount} connected
                      </span>
                    </div>

                    {serviceGroups.map(group => (
                      <div key={group.title} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            color: 'var(--rf-slate-400)',
                          }}
                        >
                          {group.title}
                        </div>

                        <div
                          style={{
                            borderRadius: '14px',
                            border: '1px solid var(--rf-navy-border)',
                            background: 'var(--rf-bg-surface)',
                            overflow: 'hidden',
                          }}
                        >
                          {group.items.map((service, idx) => {
                            const state = connectedServices[service.id];
                            const isConnected = !!state?.connected;
                            const isEditing = connectingServiceId === service.id;

                            return (
                              <div
                                key={service.id}
                                style={{
                                  padding: '1rem 1.25rem',
                                  borderBottom: idx < group.items.length - 1 ? '1px solid var(--rf-navy-border)' : 'none',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '0.85rem',
                                }}
                              >
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '1rem',
                                    flexWrap: 'wrap',
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0, flex: '1 1 240px' }}>
                                    <div
                                      style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '10px',
                                        background: service.bg,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                        color: 'var(--rf-cream)',
                                      }}
                                    >
                                      {service.icon}
                                    </div>

                                    <div style={{ minWidth: 0 }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                                          {service.name}
                                        </span>
                                        {isConnected && (
                                          <span
                                            style={{
                                              fontSize: '0.72rem',
                                              fontWeight: 600,
                                              padding: '0.12rem 0.5rem',
                                              borderRadius: '9999px',
                                              background: 'rgba(16, 185, 129, 0.14)',
                                              color: '#10B981',
                                            }}
                                          >
                                            Connected
                                          </span>
                                        )}
                                      </div>
                                      <div style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)', marginTop: '0.15rem', lineHeight: 1.4 }}>
                                        {isConnected ? `Linked as ${state.accountLabel}` : service.description}
                                      </div>
                                    </div>
                                  </div>

                                  {isConnected ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setConnectedServices(prev => {
                                          const next = { ...prev };
                                          delete next[service.id];
                                          return next;
                                        });
                                        showToast('Disconnected', `${service.name} has been unlinked from your account.`, 'INFO');
                                      }}
                                      style={{
                                        padding: '0.48rem 0.95rem',
                                        borderRadius: '9999px',
                                        border: '1px solid var(--rf-navy-border)',
                                        background: 'var(--rf-bg-deep)',
                                        color: 'var(--rf-cream)',
                                        fontSize: '0.82rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        flexShrink: 0,
                                      }}
                                    >
                                      Disconnect
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (isEditing) {
                                          setConnectingServiceId(null);
                                        } else {
                                          setConnectingServiceId(service.id);
                                          setServiceHandleInput(service.defaultValue);
                                        }
                                      }}
                                      style={{
                                        padding: '0.48rem 1rem',
                                        borderRadius: '9999px',
                                        border: 'none',
                                        background: 'var(--rf-cream)',
                                        color: 'var(--rf-bg-deep)',
                                        fontSize: '0.82rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        flexShrink: 0,
                                      }}
                                    >
                                      {isEditing ? 'Cancel' : 'Connect'}
                                    </button>
                                  )}
                                </div>

                                {isEditing && !isConnected && (
                                  <form
                                    onSubmit={e => {
                                      e.preventDefault();
                                      const trimmed = serviceHandleInput.trim() || service.defaultValue;
                                      setConnectedServices(prev => ({
                                        ...prev,
                                        [service.id]: {
                                          connected: true,
                                          accountLabel: trimmed,
                                          connectedAt: new Date().toISOString(),
                                        },
                                      }));
                                      setConnectingServiceId(null);
                                      showToast('Connected', `${service.name} (${trimmed}) linked to your Refeir account.`, 'SUCCESS');
                                    }}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '0.6rem',
                                      flexWrap: 'wrap',
                                      paddingTop: '0.25rem',
                                    }}
                                  >
                                    <div
                                      style={{
                                        flex: '1 1 220px',
                                        minWidth: 0,
                                        borderRadius: '10px',
                                        border: '1px solid var(--rf-navy-border)',
                                        background: 'var(--rf-bg-deep)',
                                        padding: '0.48rem 0.75rem',
                                      }}
                                    >
                                      <input
                                        type="text"
                                        className="rf-bare-input"
                                        value={serviceHandleInput}
                                        onChange={e => setServiceHandleInput(e.target.value)}
                                        placeholder={service.placeholder}
                                        aria-label={`${service.name} account or handle`}
                                        style={{
                                          width: '100%',
                                          fontSize: '16px',
                                          color: 'var(--rf-cream)',
                                        }}
                                      />
                                    </div>
                                    <button
                                      type="submit"
                                      style={{
                                        padding: '0.52rem 1.05rem',
                                        borderRadius: '9999px',
                                        border: 'none',
                                        background: '#10B981',
                                        color: '#FFFFFF',
                                        fontSize: '0.84rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        flexShrink: 0,
                                      }}
                                    >
                                      Authorize &amp; Link
                                    </button>
                                  </form>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()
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
                      <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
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
                      <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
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
                        <h3 style={{ margin: '0 0 0.25rem', fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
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
                      ...(isTalent || isAgency
                        ? [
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
                          ]
                        : []),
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
                          { id: 'con_hire', label: isScout ? 'A referred hire is made or contract begins' : 'A hire is made or a contract begins' },
                          ...(!isScout ? [{ id: 'con_time_start', label: 'Time logging begins' }] : []),
                          { id: 'con_terms', label: 'Contract terms are modified' },
                          { id: 'con_ends', label: 'A contract ends' },
                          ...(!isScout ? [{ id: 'con_timelog', label: 'A timelog is ready for review' }] : []),
                          { id: 'con_feedback', label: 'Feedback changes are made' },
                          ...(isClient || isAgency
                            ? [
                                { id: 'con_snapshot', label: 'Daily snapshot of time recorded by your talents' },
                                { id: 'con_digest', label: 'Weekly billing digest' },
                              ]
                            : []),
                          { id: 'con_other', label: 'Other contract related messages' },
                          { id: 'con_receipts', label: 'Payment receipts and other financial related emails', disabled: true },
                        ],
                      },
                      ...(isClient || isAgency
                        ? [
                            {
                              title: 'Groups and invitations',
                              items: [
                                { id: 'grp_events', label: 'Group membership events occur' },
                                { id: 'grp_forward', label: "Someone forwards me a talent's profile" },
                                { id: 'grp_invite', label: 'Someone sends me an invitation' },
                                { id: 'grp_revoked', label: 'Team access is revoked' },
                              ],
                            },
                          ]
                        : []),
                      {
                        title: 'Membership',
                        items: [
                          { id: 'mem_sub', label: 'Subscription-related events occur' },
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
                        items: isClient
                          ? [
                              { id: 'comm_useful', label: 'Send me genuinely useful emails every now and then to help me get the most out of Refeir' },
                              { id: 'comm_marketing', label: 'Product news, offers and Refeir updates' },
                              { id: 'comm_talent_recs', label: 'Curated vetted talent recommendations and hiring digests' },
                              { id: 'comm_newsletter', label: 'The latest Refeir stories, features and events' },
                              { id: 'comm_support', label: 'Direct replies from the Refeir support team' },
                            ]
                          : isScout
                            ? [
                                { id: 'comm_useful', label: 'Send me genuinely useful emails every now and then to help me get the most out of Refeir' },
                                { id: 'comm_marketing', label: 'Product news, offers and Refeir updates' },
                                { id: 'comm_scout_briefs', label: 'High-demand roles & talent sourcing briefs' },
                                { id: 'comm_scout_tips', label: 'Tips to grow your referrals and lifetime commissions' },
                                { id: 'comm_newsletter', label: 'The latest Refeir stories, features and events' },
                                { id: 'comm_support', label: 'Direct replies from the Refeir support team' },
                              ]
                            : [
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
                    padding: 'clamp(1.5rem, 3vw, 2.25rem)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.65rem',
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    You&apos;re all set
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>Your status:</span>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.94rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                      <BadgeCheck size={19} color="#ffffff" fill="#2563eb" style={{ flexShrink: 0 }} />
                      <span>Verified</span>
                    </div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.92rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      <Eye size={17} style={{ color: 'var(--rf-slate-400)', flexShrink: 0 }} />
                      <span>Visible to clients</span>
                    </div>
                  </div>

                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rf-slate-400)', lineHeight: 1.55 }}>
                    We&apos;ll remind you when it&apos;s time to renew. Have questions?{' '}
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
                      Learn about identity verification
                    </button>
                    .
                  </p>

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.88rem', color: 'var(--rf-slate-400)', lineHeight: 1.55, paddingBottom: '0.35rem' }}>
                    <Shield size={17} style={{ flexShrink: 0, marginTop: '0.15rem' }} />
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
                      padding: '1.5rem 1.75rem 1.35rem',
                      borderBottom: '1px solid var(--rf-navy-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem',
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
                      <h3 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        Two-step verification
                      </h3>
                      <button
                        type="button"
                        aria-label="Two-step verification settings"
                        onClick={() => {
                          setDraftTwoStepMethod(twoStepPreferredMethod);
                          setDraftTwoStepFrequency(twoStepVerifyFrequency);
                          setShowTwoStepPrefsModal(true);
                        }}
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

                      {showTwoStepPrefsModal &&
                        typeof document !== 'undefined' &&
                        createPortal(
                          <div
                            role="dialog"
                            aria-modal="true"
                            aria-label="Set your verification preferences"
                            onClick={() => setShowTwoStepPrefsModal(false)}
                            style={{
                              position: 'fixed',
                              inset: 0,
                              zIndex: 10000,
                              background: 'rgba(15, 23, 42, 0.55)',
                              backdropFilter: 'blur(2px)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '1rem',
                            }}
                          >
                            <div
                              onClick={e => e.stopPropagation()}
                              style={{
                                width: 'min(100%, 540px)',
                                maxHeight: 'calc(100vh - 2rem)',
                                overflowY: 'auto',
                                borderRadius: '18px',
                                background: 'var(--rf-bg-card)',
                                border: '1px solid var(--rf-navy-border)',
                                boxShadow: '0 24px 60px rgba(15, 23, 42, 0.28)',
                                padding: 'clamp(1.35rem, 3vw, 2rem)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '1.5rem',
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
                                <h3
                                  style={{
                                    margin: 0,
                                    fontSize: 'clamp(1.2rem, 2.5vw, 1.45rem)',
                                    fontWeight: 600,
                                    color: 'var(--rf-cream)',
                                  }}
                                >
                                  Set your verification preferences
                                </h3>
                                <button
                                  type="button"
                                  aria-label="Close verification preferences"
                                  onClick={() => setShowTwoStepPrefsModal(false)}
                                  style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '9999px',
                                    border: 'none',
                                    background: 'transparent',
                                    color: 'var(--rf-slate-400)',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    flexShrink: 0,
                                  }}
                                >
                                  <X size={18} />
                                </button>
                              </div>

                              {/* Question 1 */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                                <div style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                                  If we need to verify it&apos;s you, which should we try first?
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                  {(
                                    [
                                      { id: 'authenticator', label: 'Authenticator app code' },
                                      { id: 'mobileApp', label: 'Mobile app notifications' },
                                      { id: 'sms', label: 'SMS text messages' },
                                    ] as const
                                  ).map(option => (
                                    <label
                                      key={option.id}
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '0.65rem',
                                        fontSize: '0.92rem',
                                        fontWeight: 500,
                                        color: 'var(--rf-cream)',
                                        cursor: 'pointer',
                                      }}
                                    >
                                      <input
                                        type="radio"
                                        name="twoStepPreferredMethod"
                                        checked={draftTwoStepMethod === option.id}
                                        onChange={() => setDraftTwoStepMethod(option.id)}
                                        style={{ width: '18px', height: '18px', accentColor: '#1E293B', cursor: 'pointer' }}
                                      />
                                      <span>{option.label}</span>
                                    </label>
                                  ))}
                                </div>
                              </div>

                              {/* Question 2 */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                                <div style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                                  When should we verify?
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                  {(
                                    [
                                      { id: 'risky', label: 'When my login or activity seems risky' },
                                      { id: 'every_login', label: 'At every login and when my login or activity seems risky' },
                                    ] as const
                                  ).map(option => (
                                    <label
                                      key={option.id}
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '0.65rem',
                                        fontSize: '0.92rem',
                                        fontWeight: 500,
                                        color: 'var(--rf-cream)',
                                        cursor: 'pointer',
                                      }}
                                    >
                                      <input
                                        type="radio"
                                        name="twoStepVerifyFrequency"
                                        checked={draftTwoStepFrequency === option.id}
                                        onChange={() => setDraftTwoStepFrequency(option.id)}
                                        style={{ width: '18px', height: '18px', accentColor: '#1E293B', cursor: 'pointer' }}
                                      />
                                      <span>{option.label}</span>
                                    </label>
                                  ))}
                                </div>
                              </div>

                              {/* Footer */}
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'flex-end',
                                  gap: '1rem',
                                  paddingTop: '0.5rem',
                                }}
                              >
                                <button
                                  type="button"
                                  onClick={() => setShowTwoStepPrefsModal(false)}
                                  style={{
                                    border: 'none',
                                    background: 'transparent',
                                    color: 'var(--rf-cream)',
                                    fontFamily: 'inherit',
                                    fontSize: '0.9rem',
                                    fontWeight: 600,
                                    padding: '0.5rem 0.75rem',
                                    cursor: 'pointer',
                                  }}
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setTwoStepPreferredMethod(draftTwoStepMethod);
                                    setTwoStepVerifyFrequency(draftTwoStepFrequency);
                                    try {
                                      localStorage.setItem('refeir_2fa_preferred_method_v1', draftTwoStepMethod);
                                      localStorage.setItem('refeir_2fa_verify_frequency_v1', draftTwoStepFrequency);
                                    } catch {}
                                    setShowTwoStepPrefsModal(false);
                                    showToast('Preferences Saved', 'Your two-step verification preferences have been updated.', 'SUCCESS');
                                  }}
                                  style={{
                                    border: 'none',
                                    borderRadius: '9999px',
                                    background: '#108a00',
                                    color: '#FFFFFF',
                                    fontFamily: 'inherit',
                                    fontSize: '0.9rem',
                                    fontWeight: 600,
                                    padding: '0.58rem 1.45rem',
                                    cursor: 'pointer',
                                  }}
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          </div>,
                          document.body
                        )}
                    </div>

                    {(() => {
                      const isTwoStepEnabled =
                        twoStepPrefs.mobileApp ||
                        twoStepPrefs.sms ||
                        twoStepPrefs.authenticator ||
                        twoStepPrefs.emailPasscode;
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.65rem' }}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              padding: '0.24rem 0.65rem',
                              borderRadius: '6px',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              background: isTwoStepEnabled ? 'rgba(16, 185, 129, 0.14)' : 'var(--rf-bg-surface)',
                              color: isTwoStepEnabled ? '#10B981' : 'var(--rf-slate-400)',
                              border: isTwoStepEnabled
                                ? '1px solid rgba(16, 185, 129, 0.3)'
                                : '1px solid var(--rf-navy-border)',
                            }}
                          >
                            {isTwoStepEnabled ? 'Enabled' : 'Not enabled'}
                          </span>
                          <p
                            style={{
                              margin: 0,
                              fontSize: '0.88rem',
                              color: 'var(--rf-slate-400)',
                              lineHeight: 1.55,
                            }}
                          >
                            Two-factor authentication adds an extra layer of security to your account by requiring a code from an authenticator app when performing a sensitive action (e.g. withdrawing funds).
                          </p>
                        </div>
                      );
                    })()}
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
                    <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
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
                    <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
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
                    <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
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
                    <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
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
            ) : (!isClient && !isAgency) ? (
            <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h2 style={{ margin: 0, fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                {isTalent ? 'Get paid & payouts' : isScout ? 'Payouts & commissions' : 'Billing & payouts'}
              </h2>

              {!spendCardBannerDismissed && (
                <div
                  style={{
                    position: 'relative',
                    background:
                      'radial-gradient(circle at 88% 18%, rgba(16, 138, 0, 0.34) 0%, rgba(16, 138, 0, 0) 48%), linear-gradient(135deg, #0B1410 0%, #11241B 52%, #0F2E1E 100%)',
                    border: '1px solid rgba(16, 185, 129, 0.28)',
                    boxShadow: '0 14px 32px rgba(6, 24, 15, 0.18)',
                    borderRadius: '16px',
                    padding: 'clamp(1.1rem, 2.5vw, 1.5rem) clamp(1.1rem, 3vw, 1.75rem)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'clamp(1.15rem, 3vw, 2.25rem)',
                    flexWrap: 'wrap',
                  }}
                >
                  <button
                    type="button"
                    aria-label="Dismiss spend card banner"
                    onClick={() => {
                      setSpendCardBannerDismissed(true);
                      try {
                        localStorage.setItem('refeir_spend_card_banner_dismissed_v1', 'true');
                      } catch {}
                    }}
                    style={{
                      position: 'absolute',
                      top: '0.85rem',
                      right: '0.85rem',
                      width: '28px',
                      height: '28px',
                      borderRadius: '9999px',
                      border: 'none',
                      background: 'rgba(255, 255, 255, 0.08)',
                      color: 'rgba(226, 232, 240, 0.85)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <X size={16} />
                  </button>

                  {/* Metallic Refeir Spend Card Mockup */}
                  <div
                    aria-hidden="true"
                    className="rf-spend-card-glint"
                    style={{
                      width: 'min(100%, 272px)',
                      aspectRatio: '1.586 / 1',
                      borderRadius: '12px',
                      padding: '1rem 1.15rem',
                      background:
                        'linear-gradient(135deg, #D1D5DB 0%, #F3F4F6 26%, #9CA3AF 52%, #E5E7EB 78%, #B8BEC7 100%)',
                      boxShadow:
                        '0 10px 24px rgba(15, 23, 42, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.7), inset 0 -1px 0 rgba(15, 23, 42, 0.15)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      position: 'relative',
                      overflow: 'hidden',
                      flexShrink: 0,
                      color: '#374151',
                    }}
                  >
                    {/* Top: Refeir Logo */}
                    <div style={{ display: 'flex', alignItems: 'center', opacity: 0.78 }}>
                      <RefeirLogo variant="full" size="sm" isLight={false} />
                    </div>

                    {/* Middle: EMV Chip */}
                    <div>
                      <svg width="34" height="26" viewBox="0 0 36 28" fill="none">
                        <rect x="1" y="1" width="34" height="26" rx="4" fill="#D4D4D8" stroke="#6B7280" strokeWidth="1" />
                        <path d="M12 1V27M24 1V27M1 10H12M1 18H12M24 10H35M24 18H35M12 14H24" stroke="#6B7280" strokeWidth="0.9" />
                      </svg>
                    </div>

                    {/* Bottom: Cardholder Name + Mastercard Circles */}
                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          letterSpacing: '0.07em',
                          color: '#374151',
                          textShadow: '0 1px 0 rgba(255,255,255,0.65)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {`${currentUser?.first_name || ''} ${currentUser?.last_name || ''}`.trim().toUpperCase() || 'REFEIR MEMBER'}
                      </span>

                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <span
                            style={{
                              width: '20px',
                              height: '20px',
                              borderRadius: '9999px',
                              background: 'rgba(107, 114, 128, 0.35)',
                              border: '1px solid rgba(255, 255, 255, 0.45)',
                            }}
                          />
                          <span
                            style={{
                              width: '20px',
                              height: '20px',
                              borderRadius: '9999px',
                              marginLeft: '-8px',
                              background: 'rgba(75, 85, 99, 0.3)',
                              border: '1px solid rgba(255, 255, 255, 0.45)',
                            }}
                          />
                        </div>
                        <span style={{ fontSize: '0.48rem', fontWeight: 600, color: '#4B5563', marginTop: '1px' }}>
                          mastercard
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Copy & Waitlist CTA */}
                  <div style={{ flex: '1 1 240px', minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.6rem', paddingRight: '1.5rem' }}>
                    <h3 style={{ margin: 0, fontSize: 'clamp(1.38rem, 2.5vw, 1.65rem)', fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.015em' }}>
                      Get the Refeir spend card.
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.96rem', color: 'rgba(226, 232, 240, 0.88)', lineHeight: 1.55, maxWidth: '440px' }}>
                      Spend directly from your Refeir wallet, instantly, online or in person.
                    </p>

                    <div style={{ marginTop: '0.35rem' }}>
                      {spendCardWaitlistJoined ? (
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            fontSize: '0.92rem',
                            fontWeight: 500,
                            color: '#E2E8F0',
                          }}
                        >
                          <span>You&apos;re on the waitlist</span>
                          <Check size={16} strokeWidth={2.2} style={{ color: '#34D399' }} />
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setSpendCardWaitlistJoined(true);
                            try {
                              localStorage.setItem('refeir_spend_card_waitlist_v1', 'true');
                            } catch {}
                            showToast(
                              'Joined the waitlist',
                              'You’re on the waitlist for the Refeir spend card.',
                              'SUCCESS'
                            );
                          }}
                          style={{
                            padding: '0.62rem 1.35rem',
                            borderRadius: '9999px',
                            border: 'none',
                            background: '#FFFFFF',
                            color: '#0F172A',
                            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.22)',
                            fontSize: '0.88rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Join the waitlist
                        </button>
                      )}
                    </div>
                  </div>
                  <style>{`
                    @keyframes rfSpendCardGlint {
                      0% { transform: translateX(-140%) skewX(-22deg); opacity: 0; }
                      15% { opacity: 0.75; }
                      45% { transform: translateX(220%) skewX(-22deg); opacity: 0; }
                      100% { transform: translateX(220%) skewX(-22deg); opacity: 0; }
                    }
                    .rf-spend-card-glint::after {
                      content: '';
                      position: absolute;
                      inset: 0;
                      width: 55%;
                      background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.52) 50%, transparent 100%);
                      pointer-events: none;
                      animation: rfSpendCardGlint 4.2s ease-in-out infinite;
                    }
                    @media (prefers-reduced-motion: reduce) {
                      .rf-spend-card-glint::after {
                        animation: none;
                        opacity: 0;
                      }
                    }
                  `}</style>
                </div>
              )}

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
                    <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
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
                    <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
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
                  gap: '1.5rem',
                  minHeight: '260px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    Withdrawal methods
                  </h3>

                  <button
                    type="button"
                    onClick={() => setShowAddPayoutModal(true)}
                    style={{
                      border: 'none',
                      borderRadius: '9999px',
                      background: '#1E293B',
                      color: '#FFFFFF',
                      padding: '0.55rem 1.2rem',
                      fontFamily: 'inherit',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    Add a payout method
                  </button>
                </div>

                {wallet?.payout_methods && wallet.payout_methods.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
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
                  <div
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textAlign: 'center',
                      padding: '1.75rem 1rem 1.25rem',
                      gap: '0.75rem',
                    }}
                  >
                    <div
                      aria-hidden="true"
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '14px',
                        background: 'var(--rf-bg-surface)',
                        border: '1px solid var(--rf-navy-border)',
                        boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--rf-slate-400)',
                        marginBottom: '0.25rem',
                      }}
                    >
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 10L12 4L21 10" />
                        <path d="M5 10V19H19V10" />
                        <path d="M3 19H21" />
                        <path d="M12 11.5V17.5" />
                        <path d="M14 13C14 12.2 13.1 11.7 12 11.7C10.9 11.7 10 12.2 10 13C10 13.8 10.9 14.2 12 14.4C13.1 14.6 14 15 14 15.8C14 16.6 13.1 17.1 12 17.1C10.9 17.1 10 16.6 10 15.8" />
                      </svg>
                    </div>

                    <div style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Add a payout method
                    </div>

                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--rf-slate-400)', lineHeight: 1.55, maxWidth: '460px' }}>
                      You haven&apos;t set up any withdrawal methods yet. Add a bank account or mobile money wallet to withdraw your earnings on Refeir.
                    </p>
                  </div>
                )}
              </div>
            </div>
            ) : isAgency ? (
            <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h2 style={{ margin: 0, fontSize: 'clamp(1.35rem, 2.5vw, 1.7rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                Billing &amp; payments
              </h2>

              <div
                style={{
                  background: 'var(--rf-bg-card)',
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: '16px',
                  padding: 'clamp(1.35rem, 3vw, 2rem)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.5rem',
                }}
              >
                {isAddingBillingMethod ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                      <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.4rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        Add a billing method
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingBillingMethod(false);
                          setSelectedBillingMethodType(null);
                          setAgencyCountryDropdownOpen(false);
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
                        name="agencyBillingMethodType"
                        checked={selectedBillingMethodType === 'card'}
                        onChange={() => setSelectedBillingMethodType('card')}
                        style={{ width: '18px', height: '18px', accentColor: '#108a00', cursor: 'pointer' }}
                      />
                      <span>Debit or credit card</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: '22px', padding: '0 6px', borderRadius: '4px', border: '1px solid var(--rf-navy-border)', background: '#ffffff', color: '#1a1f71', fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.03em' }}>
                          VISA
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '22px', borderRadius: '4px', border: '1px solid var(--rf-navy-border)', background: '#ffffff' }}>
                          <svg width="20" height="12" viewBox="0 0 20 12" aria-hidden="true">
                            <circle cx="7" cy="6" r="5" fill="#eb001b" />
                            <circle cx="13" cy="6" r="5" fill="#f79e1b" fillOpacity="0.88" />
                          </svg>
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: '22px', padding: '0 5px', borderRadius: '4px', background: '#006fcf', color: '#ffffff', fontSize: '0.62rem', fontWeight: 800, lineHeight: 1 }}>
                          AMEX
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: '22px', padding: '0 5px', borderRadius: '4px', border: '1px solid var(--rf-navy-border)', background: '#ffffff', color: '#f97316', fontSize: '0.58rem', fontWeight: 800 }}>
                          DISCOVER
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '22px', borderRadius: '4px', background: '#004b93', color: '#ffffff', fontSize: '0.66rem', fontWeight: 800 }}>
                          DC
                        </span>
                      </span>
                    </label>

                    {selectedBillingMethodType === 'card' && (
                      <form
                        onSubmit={e => {
                          e.preventDefault();
                          const digits = agencyCardNumber.replace(/\D/g, '');
                          const last4 = digits.slice(-4) || '4242';
                          const brand = digits.startsWith('4')
                            ? 'VISA'
                            : digits.startsWith('5')
                              ? 'Mastercard'
                              : digits.startsWith('3')
                                ? 'AMEX'
                                : 'Card';
                          const newMethod = {
                            id: `bm_${Date.now()}`,
                            brand,
                            last4,
                            expMonth: agencyCardExpMonth.padStart(2, '0'),
                            expYear: agencyCardExpYear,
                            holderName: `${agencyCardFirstName} ${agencyCardLastName}`.trim(),
                            country: agencyBillingCountry,
                            address1: agencyBillingAddress1.trim(),
                            city: agencyBillingCity.trim(),
                          };
                          const updated = [...agencyBillingMethods, newMethod];
                          setAgencyBillingMethods(updated);
                          try {
                            localStorage.setItem('refeir_agency_billing_methods_v1', JSON.stringify(updated));
                          } catch {}
                          showToast('Billing Method Added', `${brand} ending in ${last4} has been saved.`, 'SUCCESS');
                          setAgencyCardNumber('');
                          setAgencyCardExpMonth('');
                          setAgencyCardExpYear('');
                          setAgencyCardCvv('');
                          setAgencyBillingAddress1('');
                          setAgencyBillingAddress2('');
                          setAgencyBillingCity('');
                          setAgencyBillingPostalCode('');
                          setIsAddingBillingMethod(false);
                          setSelectedBillingMethodType(null);
                          setAgencyCountryDropdownOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '1.15rem',
                          paddingTop: '0.5rem',
                        }}
                      >
                        {/* Card number */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                          <label htmlFor="agency-card-number" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                            Card number
                          </label>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.65rem',
                              padding: '0.58rem 0.9rem',
                              borderRadius: '10px',
                              border: '1px solid var(--rf-navy-border)',
                              background: 'var(--rf-bg-deep)',
                            }}
                          >
                            <CreditCard size={18} style={{ color: 'var(--rf-slate-400)', flexShrink: 0 }} />
                            <input
                              className="rf-bare-input"
                              id="agency-card-number"
                              type="text"
                              inputMode="numeric"
                              required
                              value={agencyCardNumber}
                              onChange={e => setAgencyCardNumber(e.target.value)}
                              placeholder="1234 5678 9012 3456"
                              style={{
                                flex: '1 1 auto',
                                minWidth: 0,
                                fontSize: '16px',
                                color: 'var(--rf-cream)',
                              }}
                            />
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.35rem',
                                fontSize: '0.84rem',
                                color: 'var(--rf-slate-400)',
                                whiteSpace: 'nowrap',
                                flexShrink: 0,
                              }}
                            >
                              <Lock size={14} />
                              <span>Securely stored</span>
                            </span>
                          </div>
                        </div>

                        {/* First name / Last name */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', minWidth: 0 }}>
                            <label htmlFor="agency-card-first-name" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                              First name
                            </label>
                            <input
                              className="rf-input"
                              id="agency-card-first-name"
                              type="text"
                              required
                              value={agencyCardFirstName}
                              onChange={e => setAgencyCardFirstName(e.target.value)}
                              style={{ padding: '0.62rem 0.9rem', borderRadius: '10px', fontSize: '16px' }}
                            />
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', minWidth: 0 }}>
                            <label htmlFor="agency-card-last-name" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                              Last name
                            </label>
                            <input
                              className="rf-input"
                              id="agency-card-last-name"
                              type="text"
                              required
                              value={agencyCardLastName}
                              onChange={e => setAgencyCardLastName(e.target.value)}
                              style={{ padding: '0.62rem 0.9rem', borderRadius: '10px', fontSize: '16px' }}
                            />
                          </div>
                        </div>

                        {/* Expiration month / Expiration year */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', minWidth: 0 }}>
                            <label htmlFor="agency-card-exp-month" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                              Expiration month
                            </label>
                            <input
                              className="rf-input"
                              id="agency-card-exp-month"
                              type="text"
                              inputMode="numeric"
                              maxLength={2}
                              required
                              placeholder="MM"
                              value={agencyCardExpMonth}
                              onChange={e => setAgencyCardExpMonth(e.target.value.replace(/\D/g, '').slice(0, 2))}
                              style={{ padding: '0.62rem 0.9rem', borderRadius: '10px', fontSize: '16px' }}
                            />
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', minWidth: 0 }}>
                            <label htmlFor="agency-card-exp-year" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                              Expiration year
                            </label>
                            <input
                              className="rf-input"
                              id="agency-card-exp-year"
                              type="text"
                              inputMode="numeric"
                              maxLength={2}
                              required
                              placeholder="YY"
                              value={agencyCardExpYear}
                              onChange={e => setAgencyCardExpYear(e.target.value.replace(/\D/g, '').slice(0, 2))}
                              style={{ padding: '0.62rem 0.9rem', borderRadius: '10px', fontSize: '16px' }}
                            />
                          </div>
                        </div>

                        {/* Security code */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', minWidth: 0 }}>
                            <label
                              htmlFor="agency-card-cvv"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.38rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--rf-cream)' }}
                            >
                              <span>Security code</span>
                              <span
                                title="3-digit security code on the back of your card (or 4 digits on the front for American Express)."
                                style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--rf-slate-400)', cursor: 'help' }}
                              >
                                <HelpCircle size={15} />
                              </span>
                            </label>
                            <input
                              className="rf-input"
                              id="agency-card-cvv"
                              type="text"
                              inputMode="numeric"
                              maxLength={4}
                              required
                              placeholder="3 digits"
                              value={agencyCardCvv}
                              onChange={e => setAgencyCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                              style={{ padding: '0.62rem 0.9rem', borderRadius: '10px', fontSize: '16px' }}
                            />
                          </div>
                          <div aria-hidden="true" />
                        </div>

                        {/* Billing address */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingTop: '0.4rem' }}>
                          <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                            Billing address
                          </h4>

                          {/* Country searchable dropdown */}
                          <div ref={agencyCountryDropdownRef} style={{ position: 'relative', maxWidth: '340px', width: '100%' }}>
                            <label style={{ display: 'block', marginBottom: '0.45rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                              Country
                            </label>
                            <button
                              type="button"
                              onClick={() => setAgencyCountryDropdownOpen(prev => !prev)}
                              aria-expanded={agencyCountryDropdownOpen}
                              style={{
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '0.75rem',
                                padding: '0.62rem 0.9rem',
                                borderRadius: '10px',
                                border: agencyCountryDropdownOpen ? '1.5px solid var(--rf-cream)' : '1px solid var(--rf-navy-border)',
                                background: 'var(--rf-bg-deep)',
                                color: 'var(--rf-cream)',
                                fontFamily: 'inherit',
                                fontSize: '0.94rem',
                                textAlign: 'left',
                                cursor: 'pointer',
                              }}
                            >
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {agencyBillingCountry}
                              </span>
                              {agencyCountryDropdownOpen ? (
                                <ChevronUp size={16} style={{ color: 'var(--rf-slate-400)', flexShrink: 0 }} />
                              ) : (
                                <ChevronDown size={16} style={{ color: 'var(--rf-slate-400)', flexShrink: 0 }} />
                              )}
                            </button>

                            {agencyCountryDropdownOpen && (
                              <div
                                style={{
                                  position: 'absolute',
                                  top: 'calc(100% + 6px)',
                                  left: 0,
                                  width: '100%',
                                  background: 'var(--rf-bg-card)',
                                  border: '1px solid var(--rf-navy-border)',
                                  borderRadius: '14px',
                                  boxShadow: '0 14px 32px rgba(15, 23, 42, 0.16)',
                                  padding: '0.75rem 0',
                                  zIndex: 40,
                                }}
                              >
                                <div style={{ padding: '0 0.85rem 0.65rem' }}>
                                  <div
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '0.5rem',
                                      padding: '0.45rem 0.75rem',
                                      borderRadius: '10px',
                                      border: '1px solid var(--rf-navy-border)',
                                      background: 'var(--rf-bg-deep)',
                                    }}
                                  >
                                    <Search size={15} style={{ color: 'var(--rf-slate-400)', flexShrink: 0 }} />
                                    <input
                                      className="rf-bare-input"
                                      type="text"
                                      value={agencyCountrySearch}
                                      onChange={e => setAgencyCountrySearch(e.target.value)}
                                      placeholder="Search"
                                      style={{ width: '100%', fontSize: '16px', color: 'var(--rf-cream)' }}
                                    />
                                  </div>
                                </div>
                                <div style={{ maxHeight: '240px', overflowY: 'auto' }}>
                                  {[...GLOBAL_COUNTRIES]
                                    .sort((a, b) => a.name.localeCompare(b.name))
                                    .filter(c => c.name.toLowerCase().includes(agencyCountrySearch.trim().toLowerCase()))
                                    .map(c => {
                                      const isSelected = c.name === agencyBillingCountry;
                                      return (
                                        <button
                                          key={c.name}
                                          type="button"
                                          onClick={() => {
                                            setAgencyBillingCountry(c.name);
                                            setAgencyCountryDropdownOpen(false);
                                            setAgencyCountrySearch('');
                                          }}
                                          style={{
                                            width: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.55rem',
                                            padding: '0.55rem 0.95rem',
                                            border: 'none',
                                            background: isSelected ? 'rgba(16, 138, 0, 0.08)' : 'transparent',
                                            color: 'var(--rf-cream)',
                                            fontFamily: 'inherit',
                                            fontSize: '0.92rem',
                                            fontWeight: isSelected ? 600 : 400,
                                            textAlign: 'left',
                                            cursor: 'pointer',
                                          }}
                                        >
                                          <span style={{ width: '16px', display: 'inline-flex', justifyContent: 'center', flexShrink: 0 }}>
                                            {isSelected && <Check size={14} strokeWidth={2.5} />}
                                          </span>
                                          <span>{c.name}</span>
                                        </button>
                                      );
                                    })}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Address line 1 */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                            <label htmlFor="agency-billing-address1" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                              Address line 1
                            </label>
                            <input
                              className="rf-input"
                              id="agency-billing-address1"
                              type="text"
                              required
                              value={agencyBillingAddress1}
                              onChange={e => setAgencyBillingAddress1(e.target.value)}
                              style={{ padding: '0.62rem 0.9rem', borderRadius: '10px', fontSize: '16px' }}
                            />
                          </div>

                          {/* Address line 2 (optional) */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                            <label htmlFor="agency-billing-address2" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                              Address line 2<span style={{ fontWeight: 400, color: 'var(--rf-slate-400)' }}> (optional)</span>
                            </label>
                            <input
                              className="rf-input"
                              id="agency-billing-address2"
                              type="text"
                              value={agencyBillingAddress2}
                              onChange={e => setAgencyBillingAddress2(e.target.value)}
                              style={{ padding: '0.62rem 0.9rem', borderRadius: '10px', fontSize: '16px' }}
                            />
                          </div>

                          {/* City / Postal code (optional) */}
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', minWidth: 0 }}>
                              <label htmlFor="agency-billing-city" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                                City
                              </label>
                              <input
                                className="rf-input"
                                id="agency-billing-city"
                                type="text"
                                required
                                value={agencyBillingCity}
                                onChange={e => setAgencyBillingCity(e.target.value)}
                                style={{ padding: '0.62rem 0.9rem', borderRadius: '10px', fontSize: '16px' }}
                              />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', minWidth: 0 }}>
                              <label htmlFor="agency-billing-postal" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                                Postal code<span style={{ fontWeight: 400, color: 'var(--rf-slate-400)' }}> (optional)</span>
                              </label>
                              <input
                                className="rf-input"
                                id="agency-billing-postal"
                                type="text"
                                value={agencyBillingPostalCode}
                                onChange={e => setAgencyBillingPostalCode(e.target.value)}
                                style={{ padding: '0.62rem 0.9rem', borderRadius: '10px', fontSize: '16px' }}
                              />
                            </div>
                          </div>
                        </div>

                        <div style={{ paddingTop: '0.35rem' }}>
                          <button
                            type="submit"
                            style={{
                              border: 0,
                              borderRadius: '999px',
                              background: '#108a00',
                              color: '#ffffff',
                              padding: '0.58rem 1.45rem',
                              fontFamily: 'inherit',
                              fontSize: '0.92rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Save
                          </button>
                        </div>
                      </form>
                    )}
                  </>
                ) : (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                      <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.4rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        Billing methods
                      </h3>
                      {agencyBillingMethods.length === 0 ? (
                        <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--rf-slate-400)', lineHeight: 1.55 }}>
                          You haven&apos;t set up any billing methods yet. Your billing method will be charged only when you make a purchase.
                        </p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.25rem' }}>
                          {agencyBillingMethods.map(method => (
                            <div
                              key={method.id}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                flexWrap: 'wrap',
                                gap: '0.75rem',
                                padding: '0.9rem 1.1rem',
                                borderRadius: '12px',
                                border: '1px solid var(--rf-navy-border)',
                                background: 'var(--rf-bg-deep)',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                                <CreditCard size={18} style={{ color: '#108a00', flexShrink: 0 }} />
                                <div style={{ minWidth: 0 }}>
                                  <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                                    {method.brand} •••• {method.last4}
                                    {method.expMonth && method.expYear ? ` · Exp ${method.expMonth}/${method.expYear}` : ''}
                                  </div>
                                  <div style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)' }}>
                                    {method.holderName} · {[method.address1, method.city, method.country].filter(Boolean).join(', ')}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = agencyBillingMethods.filter(m => m.id !== method.id);
                                  setAgencyBillingMethods(updated);
                                  try {
                                    localStorage.setItem('refeir_agency_billing_methods_v1', JSON.stringify(updated));
                                  } catch {}
                                  showToast('Billing Method Removed', `${method.brand} ending in ${method.last4} was removed.`, 'INFO');
                                }}
                                style={{
                                  border: '1px solid var(--rf-navy-border)',
                                  borderRadius: '999px',
                                  background: 'transparent',
                                  color: 'var(--rf-slate-400)',
                                  padding: '0.35rem 0.9rem',
                                  fontFamily: 'inherit',
                                  fontSize: '0.82rem',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div style={{ paddingTop: '0.25rem' }}>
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
            ) : (
            <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h2 style={{ margin: 0, fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                Billing &amp; payments
              </h2>

              {!walletHireBannerDismissed && (
                <div
                  style={{
                    position: 'relative',
                    background: 'var(--rf-bg-surface)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: 'clamp(1.25rem, 2.8vw, 1.65rem) clamp(1.25rem, 3vw, 1.85rem)',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'space-between',
                    gap: 'clamp(1.25rem, 3vw, 2rem)',
                    flexWrap: 'wrap',
                    overflow: 'hidden',
                  }}
                >
                  <button
                    type="button"
                    aria-label="Dismiss wallet hire banner"
                    onClick={() => {
                      setWalletHireBannerDismissed(true);
                      try {
                        localStorage.setItem('refeir_wallet_hire_banner_dismissed_v1', 'true');
                      } catch {}
                    }}
                    style={{
                      position: 'absolute',
                      top: '0.85rem',
                      right: '0.85rem',
                      width: '28px',
                      height: '28px',
                      borderRadius: '9999px',
                      border: 'none',
                      background: 'transparent',
                      color: 'var(--rf-slate-400)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      zIndex: 2,
                    }}
                  >
                    <X size={16} />
                  </button>

                  {/* Left Copy & CTA */}
                  <div style={{ flex: '1 1 260px', minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.45rem' }}>
                    <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Hire with your Refeir wallet balance
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--rf-slate-400)', lineHeight: 1.5 }}>
                      Pay other contractors with your available balance.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('/wallet')}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        padding: 0,
                        fontFamily: 'inherit',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        color: 'var(--rf-cream)',
                        cursor: 'pointer',
                      }}
                    >
                      Learn more
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate('/post-job')}
                      style={{
                        marginTop: '0.55rem',
                        padding: '0.62rem 1.35rem',
                        borderRadius: '9999px',
                        border: 'none',
                        background: '#1E293B',
                        color: '#FFFFFF',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Start hiring
                    </button>
                  </div>

                  {/* Right Mini Payment Methods Preview Card */}
                  <div
                    aria-hidden="true"
                    style={{
                      width: 'min(100%, 310px)',
                      borderRadius: '14px',
                      border: '1px solid var(--rf-navy-border)',
                      background: 'var(--rf-bg-card)',
                      padding: '0.95rem 1.1rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem',
                      boxShadow: '0 8px 20px rgba(15, 23, 42, 0.06)',
                      flexShrink: 0,
                    }}
                  >
                    <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--rf-slate-400)' }}>
                      Payment methods
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', minWidth: 0 }}>
                        <CreditCard size={16} style={{ color: 'var(--rf-slate-400)', flexShrink: 0 }} />
                        <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)', whiteSpace: 'nowrap' }}>
                          Refeir Wallet
                        </span>
                        <span style={{ fontSize: '0.84rem', color: 'var(--rf-slate-400)', whiteSpace: 'nowrap' }}>
                          ${((wallet?.balances?.USD?.available_minor ?? 204918) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        <span
                          style={{
                            fontSize: '0.66rem',
                            fontWeight: 700,
                            padding: '0.12rem 0.38rem',
                            borderRadius: '5px',
                            background: 'var(--rf-bg-surface)',
                            border: '1px solid var(--rf-navy-border)',
                            color: 'var(--rf-slate-400)',
                          }}
                        >
                          USD
                        </span>
                      </div>

                      <span
                        style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '9999px',
                          background: 'rgba(16, 185, 129, 0.16)',
                          color: '#10B981',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Check size={11} strokeWidth={2.6} />
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem', opacity: 0.38 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', minWidth: 0 }}>
                        <CreditCard size={16} style={{ color: 'var(--rf-slate-400)', flexShrink: 0 }} />
                        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--rf-slate-400)', whiteSpace: 'nowrap' }}>
                          VISA •••• 6789
                        </span>
                        <span
                          style={{
                            fontSize: '0.66rem',
                            fontWeight: 700,
                            padding: '0.12rem 0.38rem',
                            borderRadius: '5px',
                            background: 'var(--rf-bg-surface)',
                            border: '1px solid var(--rf-navy-border)',
                            color: 'var(--rf-slate-400)',
                          }}
                        >
                          USD
                        </span>
                      </div>

                      <span
                        style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '9999px',
                          background: 'rgba(16, 185, 129, 0.16)',
                          color: '#10B981',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Check size={11} strokeWidth={2.6} />
                      </span>
                    </div>
                  </div>
                </div>
              )}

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
                    <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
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
                    <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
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
                      <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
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
                      <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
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

        {showLocalWalletPromoModal && (
          <div
            className="rf-modal-backdrop"
            style={{ zIndex: 1050 }}
            onClick={() => {
              try {
                sessionStorage.setItem(`refeir_local_wallet_promo_seen_${userId}`, '1');
              } catch {}
              setShowLocalWalletPromoModal(false);
              setShowLocalWalletHowItWorks(false);
            }}
          >
            <div
              className="rf-modal-content"
              role="dialog"
              aria-modal="true"
              aria-labelledby="rf-local-wallet-promo-title"
              onClick={e => e.stopPropagation()}
              style={{
                maxWidth: '540px',
                width: 'min(calc(100vw - 1.5rem), 540px)',
                padding: 'clamp(1.75rem, 4vw, 2.5rem) clamp(1.35rem, 4vw, 2.25rem)',
                borderRadius: '20px',
                textAlign: 'center',
                position: 'relative',
              }}
            >
              <button
                type="button"
                aria-label="Close"
                onClick={() => {
                  try {
                    sessionStorage.setItem(`refeir_local_wallet_promo_seen_${userId}`, '1');
                  } catch {}
                  setShowLocalWalletPromoModal(false);
                  setShowLocalWalletHowItWorks(false);
                }}
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  appearance: 'none',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--rf-slate-300)',
                  cursor: 'pointer',
                  padding: '0.35rem',
                  borderRadius: '8px',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <X size={20} />
              </button>

              <h2
                id="rf-local-wallet-promo-title"
                style={{
                  margin: '0.5rem 0 0.75rem',
                  fontFamily: 'var(--rf-font-display)',
                  fontSize: 'clamp(1.35rem, 3vw, 1.75rem)',
                  fontWeight: 700,
                  color: 'var(--rf-cream)',
                  lineHeight: 1.25,
                }}
              >
                New! Withdraw your earnings in NGN, instantly
              </h2>

              <p
                style={{
                  margin: '0 auto 1.5rem',
                  fontSize: '0.9375rem',
                  color: 'var(--rf-slate-200)',
                  lineHeight: 1.5,
                  maxWidth: '420px',
                }}
              >
                Withdraw your Refeir earnings with SmartCash and MTN Mobile Money.
              </p>

              {/* SmartCash & MTN Logos */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '1.25rem',
                  marginBottom: '1.35rem',
                }}
              >
                <div
                  title="SmartCash (Airtel)"
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    background: 'rgba(220, 38, 38, 0.08)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-label="SmartCash">
                    <path
                      d="M17.5 4C11.2 4 6 8.9 6 15.2c0 3.7 1.8 6.9 4.7 8.9 1.7 1.2 4.3 1.9 6.6 1.9 4.9 0 8.7-3.4 8.7-7.7 0-3.5-2.6-6.2-6-6.2-2.2 0-4.1 1.2-4.8 3-.5 1.3-.1 2.8 1 3.5.9.6 2.1.4 2.7-.4.4-.5.4-1.2 0-1.7-.3-.4-.9-.4-1.3-.1"
                      stroke="#E11D48"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div
                  title="MTN Mobile Money"
                  style={{
                    padding: '0.3rem 0.75rem',
                    borderRadius: '9999px',
                    border: '1.5px solid var(--rf-cream)',
                    fontFamily: 'var(--rf-font-display)',
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    letterSpacing: '0.04em',
                    color: 'var(--rf-cream)',
                  }}
                >
                  MTN
                </div>
              </div>

              <p
                style={{
                  margin: '0 0 1.35rem',
                  fontSize: '0.84375rem',
                  color: 'var(--rf-slate-300)',
                }}
              >
                Activation takes up to 3 days. Each withdrawal costs $1.99.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      sessionStorage.setItem(`refeir_local_wallet_promo_seen_${userId}`, '1');
                    } catch {}
                    setShowLocalWalletPromoModal(false);
                    setShowLocalWalletHowItWorks(false);
                    setShowAddPayoutModal(true);
                  }}
                  style={{
                    appearance: 'none',
                    border: 'none',
                    borderRadius: '9999px',
                    background: '#108a00',
                    color: '#FFFFFF',
                    padding: '0.75rem 2.25rem',
                    fontSize: '0.9375rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    minWidth: 'min(100%, 240px)',
                  }}
                >
                  Set up Local Wallet
                </button>

                <button
                  type="button"
                  onClick={() => setShowLocalWalletHowItWorks(v => !v)}
                  style={{
                    appearance: 'none',
                    background: 'none',
                    border: 'none',
                    padding: '0.2rem 0.5rem',
                    color: '#108a00',
                    textDecoration: 'underline',
                    fontSize: '0.90625rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  How it works
                </button>
              </div>

              {showLocalWalletHowItWorks && (
                <div
                  style={{
                    marginTop: '1.15rem',
                    padding: '0.95rem 1.1rem',
                    borderRadius: '12px',
                    background: 'var(--rf-bg-deep)',
                    border: '1px solid var(--rf-bg-card-border)',
                    textAlign: 'left',
                    fontSize: '0.8125rem',
                    color: 'var(--rf-slate-200)',
                    lineHeight: 1.55,
                  }}
                >
                  1. Link your verified SmartCash or MTN Mobile Money wallet.<br />
                  2. Wallet verification activates within 1–3 business days.<br />
                  3. Withdraw your Refeir earnings in NGN anytime for a flat $1.99 fee.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
};
