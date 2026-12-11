import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import '../styles/client-referrals.css';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  CreditCard,
  ExternalLink,
  Info,
  Link2,
  Mail,
  MoreHorizontal,
  Percent,
  Plus,
  RefreshCw,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Store,
  Unplug,
  Wallet,
  X
} from 'lucide-react';

interface ClientReferralsPageProps {
  onNavigate: (path: string) => void;
}

type ReferralStatus = 'INVITED' | 'SIGNED_UP' | 'DECLINED' | 'PAYING' | 'REWARDED';
type ReferralBucketFilter = 'ALL' | 'LEADS' | 'ONBOARDED';
type ChartMetric = 'EARNED' | 'AVAILABLE' | 'PENDING';
type ChartMode = 'PER_PERIOD' | 'CUMULATIVE';
type ChartInterval = 'DAILY' | 'WEEKLY' | 'MONTHLY';
type ChartDropdownKey = 'METRIC' | 'MODE' | 'INTERVAL';
type ResourceTopicId = 'overview' | 'payments' | 'subscriptions' | 'payouts' | 'fees' | 'supported_businesses';

interface ClientReferralRecord {
  id: string;
  businessName: string;
  contactEmail: string;
  website?: string;
  estimatedRevenue?: string;
  status: ReferralStatus;
  invitedAt: string;
  earnedUsd: number;
  pendingUsd: number;
  commissionEvents: number;
  note?: string;
}

const ESTIMATED_REVENUE_OPTIONS = [
  'Just getting started',
  '$0 - $10,000 / year',
  '$10,000 - $100,000 / year',
  '$100,000 - $1,000,000 / year',
  '$1,000,000 - $10,000,000 / year',
  '$10,000,000+ / year',
] as const;

interface ClientReferralLink {
  id: string;
  label: string;
  code: string;
  createdAt: string;
}

interface IncomingPartnerInvite {
  id: string;
  businessName: string;
  invitedEmail: string;
  status: 'PENDING' | 'DECLINED' | 'ACTIVE';
  createdAt: string;
}

const SHARED_ORG_INVITES_KEY = 'refeir_partner_org_invitations';

const STATUS_LABELS: Record<ReferralStatus, string> = {
  INVITED: 'Pending',
  SIGNED_UP: 'Active',
  DECLINED: 'Declined',
  PAYING: 'Paying client',
  REWARDED: 'Rewarded',
};

const STATUS_TOOLTIPS: Record<ReferralStatus, string> = {
  INVITED: 'The referral was created and the invited owner has not accepted or declined it yet.',
  SIGNED_UP: "The owner's Refeir organization is active. Eligible activity may generate commission.",
  DECLINED: 'The invited owner declined the referral. No Refeir organization was created.',
  PAYING: "The owner's Refeir organization is active. Eligible activity may generate commission.",
  REWARDED: "The owner's Refeir organization is active and has generated settled commission.",
};

function formatJoinedDate(dateStr: string): string {
  const dt = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return dateStr;
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

const RESOURCE_TOPICS: Record<
  ResourceTopicId,
  {
    title: string;
    subtitle: string;
    bullets: string[];
    actionLabel?: string;
    actionPath?: string;
  }
> = {
  overview: {
    title: 'General overview',
    subtitle: 'Earn rewards whenever a business you refer hires and pays talent on Refeir.',
    bullets: [
      'Invite founders, hiring managers, or companies directly by email or share your personal client referral link.',
      'Unlike Scout talent referrals, Client Referrals are built specifically for referring paying businesses and hiring teams.',
      'Attribution stays active for 90 days from the date your invite is opened or sent.',
    ],
  },
  payments: {
    title: 'Payments',
    subtitle: 'How referred business spend qualifies for commission.',
    bullets: [
      'A referral qualifies as soon as the invited business funds and releases their first escrow milestone on Refeir.',
      'Milestone releases made via USD card, bank transfer, or Refeir Wallet all count automatically.',
      'Refunded or disputed escrow amounts are excluded until resolved.',
    ],
    actionLabel: 'Billing & Payments',
    actionPath: '/settings?tab=billing',
  },
  subscriptions: {
    title: 'Subscriptions',
    subtitle: 'Extra credits when referred companies upgrade their hiring plan.',
    bullets: [
      'When a referred business upgrades to Business Plus or Enterprise, your account earns a matching hiring credit.',
      'Subscription referral credits apply automatically to your next invoice or escrow deposit.',
    ],
    actionLabel: 'View plans',
    actionPath: '/pricing',
  },
  payouts: {
    title: 'Payouts',
    subtitle: 'Where your client referral rewards settle.',
    bullets: [
      'Approved referral rewards settle directly into your Refeir Wallet balance within 48 hours of milestone release.',
      'Use your earned balance to fund future talent milestones with zero processing fee, or withdraw to your verified payout account.',
    ],
    actionLabel: 'Open Wallet',
    actionPath: '/wallet',
  },
  fees: {
    title: 'Fees & reward rates',
    subtitle: 'Transparent economics with zero hidden deductions.',
    bullets: [
      'Earn 5% of a referred business’s first $5,000 in released milestones (up to $250 per referred company).',
      'Zero platform fee when applying referral rewards toward your own Refeir hiring balance.',
      'No cap on the number of paying businesses you can refer.',
    ],
  },
  supported_businesses: {
    title: 'Supported businesses',
    subtitle: 'Who qualifies to be referred and onboarded on Refeir.',
    bullets: [
      'Startups, SMEs, fintechs, agencies, and enterprise hiring teams across Africa and globally.',
      'Businesses hiring vetted African software engineers, product designers, AI specialists, and operations talent.',
      'Registered companies or sole proprietors able to fund milestone escrows via USD card, bank transfer, or corporate wallet.',
    ],
    actionLabel: 'Invite a business',
    actionPath: '/client-referrals',
  },
};

function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function buildInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function buildClientCode(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  const suffix = Math.abs(hash).toString(36).toUpperCase().slice(0, 6).padEnd(6, 'X');
  return `CL-${suffix}`;
}

export const ClientReferralsPage: React.FC<ClientReferralsPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { showToast } = useNotification();

  const userId = currentUser?.id || 'client-default';
  const partnerDisplayName = useMemo(() => {
    const full = `${currentUser?.first_name || ''} ${currentUser?.last_name || ''}`.trim();
    return full || 'Refeir Client';
  }, [currentUser?.first_name, currentUser?.last_name]);

  const partnerInitials = useMemo(() => buildInitials(partnerDisplayName), [partnerDisplayName]);
  const defaultCode = useMemo(
    () => buildClientCode(currentUser?.email || partnerDisplayName),
    [currentUser?.email, partnerDisplayName]
  );

  const storageKeyReferrals = `refeir_client_referrals_${userId}`;
  const storageKeyLinks = `refeir_client_referral_links_${userId}`;

  const [referrals, setReferrals] = useState<ClientReferralRecord[]>(() => {
    try {
      const saved = localStorage.getItem(storageKeyReferrals);
      return saved ? (JSON.parse(saved) as ClientReferralRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [links, setLinks] = useState<ClientReferralLink[]>(() => {
    try {
      const saved = localStorage.getItem(storageKeyLinks);
      if (saved) {
        const parsed = JSON.parse(saved) as ClientReferralLink[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  const [incomingInvites, setIncomingInvites] = useState<IncomingPartnerInvite[]>(() => {
    try {
      const saved = localStorage.getItem(SHARED_ORG_INVITES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as IncomingPartnerInvite[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });
  const [reviewingInvite, setReviewingInvite] = useState<IncomingPartnerInvite | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKeyReferrals, JSON.stringify(referrals));
    } catch {}
  }, [referrals, storageKeyReferrals]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKeyLinks, JSON.stringify(links));
    } catch {}
  }, [links, storageKeyLinks]);

  useEffect(() => {
    try {
      localStorage.setItem(SHARED_ORG_INVITES_KEY, JSON.stringify(incomingInvites));
    } catch {}
  }, [incomingInvites]);

  // Chart filter controls
  const [chartMetric, setChartMetric] = useState<ChartMetric>('EARNED');
  const [chartMode, setChartMode] = useState<ChartMode>('PER_PERIOD');
  const [chartInterval, setChartInterval] = useState<ChartInterval>('WEEKLY');
  const [openChartDropdown, setOpenChartDropdown] = useState<ChartDropdownKey | null>(null);
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const chartControlsRef = useRef<HTMLDivElement | null>(null);
  const [statusTooltip, setStatusTooltip] = useState<{
    text: string;
    x: number;
    y: number;
  } | null>(null);

  // Referrals table filters & pagination
  const [statusFilter, setStatusFilter] = useState<ReferralBucketFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Modals & Popovers
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showLinksModal, setShowLinksModal] = useState(false);
  const [showHowItWorksModal, setShowHowItWorksModal] = useState(false);
  const [activeResource, setActiveResource] = useState<ResourceTopicId | null>(null);
  const [showResourcesInfo, setShowResourcesInfo] = useState(false);
  const resourcesInfoRef = useRef<HTMLDivElement | null>(null);

  // 3-step Email Invite wizard state
  const [inviteStep, setInviteStep] = useState<1 | 2 | 3>(1);
  const [inviteWebsite, setInviteWebsite] = useState('');
  const [inviteBusinessName, setInviteBusinessName] = useState('');
  const [inviteEstimatedRevenue, setInviteEstimatedRevenue] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [openRevenueDropdown, setOpenRevenueDropdown] = useState(false);
  const [lastInvitedBusiness, setLastInvitedBusiness] = useState('');
  const revenueDropdownRef = useRef<HTMLDivElement | null>(null);
  const referralsSectionRef = useRef<HTMLElement | null>(null);

  // 3-step Links modal state
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [linksStep, setLinksStep] = useState<'LIST' | 'CREATE' | 'READY'>('LIST');
  const [linkCodeInput, setLinkCodeInput] = useState('');
  const [createdReadyLink, setCreatedReadyLink] = useState<ClientReferralLink | null>(null);
  const [openLinkMenuId, setOpenLinkMenuId] = useState<string | null>(null);

  const openEmailInviteWizard = () => {
    setInviteStep(1);
    setInviteWebsite('');
    setInviteBusinessName('');
    setInviteEstimatedRevenue('');
    setInviteEmail('');
    setOpenRevenueDropdown(false);
    setShowInviteModal(true);
  };

  const openLinksModal = () => {
    setLinksStep('LIST');
    setLinkCodeInput('');
    setCreatedReadyLink(null);
    setOpenLinkMenuId(null);
    setShowLinksModal(true);
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpenChartDropdown(null);
      setOpenRevenueDropdown(false);
      setOpenLinkMenuId(null);
      setShowResourcesInfo(false);
      setReviewingInvite(null);
      setShowInviteModal(false);
      setShowLinksModal(false);
      setShowHowItWorksModal(false);
      setActiveResource(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  useEffect(() => {
    if (!showResourcesInfo) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (target && resourcesInfoRef.current?.contains(target)) return;
      setShowResourcesInfo(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [showResourcesInfo]);

  useEffect(() => {
    if (!openRevenueDropdown) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (target && revenueDropdownRef.current?.contains(target)) return;
      setOpenRevenueDropdown(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [openRevenueDropdown]);

  useEffect(() => {
    if (!openChartDropdown) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (target && chartControlsRef.current?.contains(target)) return;
      setOpenChartDropdown(null);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [openChartDropdown]);

  const primaryLinkUrl = useMemo(() => {
    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://refeir-marketplace.vercel.app';
    const primaryCode = links[0]?.code || defaultCode;
    return `${origin}/signup?ref=${encodeURIComponent(primaryCode)}`;
  }, [links, defaultCode]);

  // Totals
  const totalEarned = useMemo(
    () => referrals.reduce((sum, r) => sum + (r.earnedUsd || 0), 0),
    [referrals]
  );

  const totalAvailable = useMemo(
    () =>
      referrals.reduce(
        (sum, r) => (r.status === 'REWARDED' ? sum + (r.earnedUsd || 0) : sum),
        0
      ),
    [referrals]
  );

  const totalPending = useMemo(
    () => referrals.reduce((sum, r) => sum + (r.pendingUsd || 0), 0),
    [referrals]
  );

  const last30DaysEarned = useMemo(() => {
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    return referrals.reduce((sum, r) => {
      const ts = new Date(r.invitedAt).getTime();
      return !Number.isNaN(ts) && ts >= cutoff ? sum + (r.earnedUsd || 0) : sum;
    }, 0);
  }, [referrals]);

  // Build deterministic period series for the SVG chart
  const chartSeries = useMemo(() => {
    const count = chartInterval === 'MONTHLY' ? 6 : chartInterval === 'DAILY' ? 14 : 12;
    const stepDays = chartInterval === 'MONTHLY' ? 30 : chartInterval === 'DAILY' ? 1 : 15;
    const end = new Date();
    end.setHours(0, 0, 0, 0);

    const points = Array.from({ length: count }, (_, idx) => {
      const daysBack = (count - 1 - idx) * stepDays;
      const dt = new Date(end.getTime() - daysBack * 24 * 60 * 60 * 1000);
      return {
        date: dt,
        label: formatShortDate(dt),
        amount: 0,
        events: 0,
      };
    });

    referrals.forEach(ref => {
      const refVal =
        chartMetric === 'EARNED'
          ? ref.earnedUsd
          : chartMetric === 'AVAILABLE'
            ? ref.status === 'REWARDED'
              ? ref.earnedUsd
              : 0
            : ref.pendingUsd;
      if (refVal <= 0) return;
      const refTs = new Date(ref.invitedAt).getTime();
      if (Number.isNaN(refTs)) return;

      let closestIdx = points.length - 1;
      let minDiff = Infinity;
      points.forEach((pt, idx) => {
        const diff = Math.abs(pt.date.getTime() - refTs);
        if (diff < minDiff) {
          minDiff = diff;
          closestIdx = idx;
        }
      });
      points[closestIdx].amount += refVal;
      points[closestIdx].events += Math.max(1, ref.commissionEvents);
    });

    if (chartMode === 'CUMULATIVE') {
      let runningAmount = 0;
      let runningEvents = 0;
      return points.map(pt => {
        runningAmount += pt.amount;
        runningEvents += pt.events;
        return { ...pt, amount: runningAmount, events: runningEvents };
      });
    }

    return points;
  }, [chartInterval, chartMetric, chartMode, referrals]);

  const chartHeadlineValue =
    chartMetric === 'EARNED'
      ? totalEarned
      : chartMetric === 'AVAILABLE'
        ? totalAvailable
        : totalPending;
  const chartMaxVal = useMemo(
    () => Math.max(...chartSeries.map(p => p.amount), 0),
    [chartSeries]
  );

  // SVG coordinates (viewBox 0 0 640 200)
  const svgW = 640;
  const svgH = 200;
  const padX = 8;
  const padTop = 18;
  const padBottom = 10;
  const baselineY = svgH - padBottom;
  const usableH = baselineY - padTop;

  const plottedPoints = useMemo(() => {
    const denom = Math.max(1, chartSeries.length - 1);
    return chartSeries.map((pt, idx) => {
      const x = padX + (idx / denom) * (svgW - padX * 2);
      const y = chartMaxVal > 0 ? baselineY - (pt.amount / chartMaxVal) * usableH : baselineY;
      return { ...pt, x, y, pctX: (x / svgW) * 100 };
    });
  }, [chartSeries, chartMaxVal, baselineY, usableH]);

  const linePath = useMemo(() => {
    if (plottedPoints.length === 0) return '';
    return plottedPoints
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
  }, [plottedPoints]);

  const gridLineXs = useMemo(() => {
    const cols = 9;
    return Array.from({ length: cols }, (_, i) => padX + (i / (cols - 1)) * (svgW - padX * 2));
  }, []);

  const leadsCount = useMemo(
    () => referrals.filter(r => r.status === 'INVITED' || r.status === 'SIGNED_UP').length,
    [referrals]
  );

  const onboardedCount = useMemo(
    () => referrals.filter(r => r.status === 'PAYING' || r.status === 'REWARDED').length,
    [referrals]
  );

  const filteredReferrals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return referrals.filter(item => {
      if (statusFilter === 'LEADS' && item.status !== 'INVITED' && item.status !== 'SIGNED_UP') {
        return false;
      }
      if (statusFilter === 'ONBOARDED' && item.status !== 'PAYING' && item.status !== 'REWARDED') {
        return false;
      }
      if (
        q &&
        !item.businessName.toLowerCase().includes(q) &&
        !item.contactEmail.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [referrals, statusFilter, searchQuery]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredReferrals.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pageStartIdx = (safePage - 1) * pageSize;
  const paginatedReferrals = filteredReferrals.slice(pageStartIdx, pageStartIdx + pageSize);
  const pageEndIdx = pageStartIdx + paginatedReferrals.length;

  const handleCopyText = async (text: string, id: string, label = 'Referral link') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for restricted clipboard contexts
      const el = document.createElement('textarea');
      el.value = text;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedId(id);
    showToast('Copied', `${label} copied to clipboard.`, 'SUCCESS');
    setTimeout(() => setCopiedId(prev => (prev === id ? null : prev)), 2000);
  };

  const handleSendEmailInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const email = inviteEmail.trim().toLowerCase();
    if (!email) return;

    const existing = referrals.find(r => r.contactEmail.toLowerCase() === email);
    if (existing) {
      showToast('Already Invited', `${email} is already in your referrals list.`, 'INFO');
      return;
    }

    const derivedName =
      inviteBusinessName.trim() ||
      email
        .split('@')[1]
        ?.split('.')[0]
        ?.replace(/[-_]/g, ' ')
        ?.replace(/\b\w/g, c => c.toUpperCase()) ||
      email.split('@')[0];

    const created: ClientReferralRecord = {
      id: `cref-${Date.now()}`,
      businessName: derivedName,
      contactEmail: email,
      website: inviteWebsite.trim() || undefined,
      estimatedRevenue: inviteEstimatedRevenue || undefined,
      status: 'INVITED',
      invitedAt: new Date().toISOString().split('T')[0],
      earnedUsd: 0,
      pendingUsd: 0,
      commissionEvents: 0,
    };

    setReferrals(prev => [created, ...prev]);
    setIncomingInvites(prev => {
      const exists = prev.some(
        inv => inv.invitedEmail.toLowerCase() === email && inv.businessName.toLowerCase() === derivedName.toLowerCase()
      );
      if (exists) return prev;
      return [
        {
          id: `org-inv-${Date.now()}`,
          businessName: derivedName,
          invitedEmail: email,
          status: 'PENDING',
          createdAt: created.invitedAt,
        },
        ...prev,
      ];
    });
    setLastInvitedBusiness(derivedName);
    setInviteStep(3);
    showToast(
      'Invitation Sent',
      `${derivedName} is now Pending (${email}).`,
      'SUCCESS'
    );
  };

  const pendingIncomingInvites = useMemo(() => {
    const userEmail = (currentUser?.email || '').trim().toLowerCase();
    if (!userEmail) return [];
    return incomingInvites.filter(
      inv => inv.status === 'PENDING' && inv.invitedEmail.toLowerCase() === userEmail
    );
  }, [incomingInvites, currentUser?.email]);

  const handleDeclineIncomingInvite = (inv: IncomingPartnerInvite) => {
    const updated: IncomingPartnerInvite = { ...inv, status: 'DECLINED' };
    setIncomingInvites(prev => prev.map(item => (item.id === inv.id ? updated : item)));
    setReferrals(prev =>
      prev.map(r =>
        r.contactEmail.toLowerCase() === inv.invitedEmail.toLowerCase()
          ? { ...r, status: 'DECLINED' }
          : r
      )
    );
    setReviewingInvite(updated);
    showToast('Invitation Declined', `You declined the referral for ${inv.businessName}.`, 'INFO');
  };

  const handleAcceptIncomingInvite = (inv: IncomingPartnerInvite) => {
    const updated: IncomingPartnerInvite = { ...inv, status: 'ACTIVE' };
    setIncomingInvites(prev => prev.map(item => (item.id === inv.id ? updated : item)));
    setReferrals(prev =>
      prev.map(r =>
        r.contactEmail.toLowerCase() === inv.invitedEmail.toLowerCase()
          ? { ...r, status: 'SIGNED_UP' }
          : r
      )
    );
    setReviewingInvite(updated);
    showToast('Organization Ready', `${inv.businessName} is now Active on Refeir.`, 'SUCCESS');
    setTimeout(() => {
      setReviewingInvite(null);
      onNavigate('/dashboards');
    }, 1800);
  };

  const displayLinkHost = useMemo(() => {
    if (typeof window !== 'undefined' && window.location.host) {
      return window.location.host;
    }
    return 'refeir.africa';
  }, []);

  const buildUrlForCode = (code: string) => {
    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://refeir-marketplace.vercel.app';
    return `${origin}/signup?ref=${encodeURIComponent(code)}`;
  };

  const handleGenerateSuggestedCode = () => {
    const baseRaw = (currentUser?.first_name || partnerDisplayName || 'REFEIR')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 10);
    const base = baseRaw.length >= 4 ? baseRaw : `${baseRaw}REF`.slice(0, 6);
    const suffix = String(Math.floor(10 + Math.random() * 89));
    const candidate = `${base}${suffix}`.slice(0, 20);
    setLinkCodeInput(candidate);
  };

  const handleCreateLinkCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = linkCodeInput.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    if (cleaned.length < 4 || cleaned.length > 20) return;

    const existing = links.find(l => l.code.toUpperCase() === cleaned);
    if (existing) {
      setCreatedReadyLink(existing);
      setLinksStep('READY');
      return;
    }

    const next: ClientReferralLink = {
      id: `link-${Date.now()}`,
      label: cleaned,
      code: cleaned,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setLinks(prev => [next, ...prev]);
    setCreatedReadyLink(next);
    setLinkCodeInput('');
    setLinksStep('READY');
    showToast('Link Created', `Your referral code ${cleaned} is ready to share.`, 'SUCCESS');
  };

  const handleDisableLink = (linkId: string, code: string) => {
    setLinks(prev => prev.filter(l => l.id !== linkId));
    setOpenLinkMenuId(null);
    showToast('Link Disabled', `Referral link ${code} has been disabled.`, 'INFO');
  };

  const formatLinkCreatedLabel = (createdAt: string) => {
    const today = new Date().toISOString().split('T')[0];
    if (createdAt === today) return 'Created today';
    const dt = new Date(createdAt);
    if (Number.isNaN(dt.getTime())) return `Created ${createdAt}`;
    return `Created ${formatShortDate(dt)}`;
  };

  const hoveredPoint = hoveredPointIdx !== null ? plottedPoints[hoveredPointIdx] : null;
  const activeResourceData = activeResource ? RESOURCE_TOPICS[activeResource] : null;

  return (
    <div className="rf-cr">
      {/* Back to Account Settings */}
      <button
        type="button"
        className="rf-cr-back"
        onClick={() => onNavigate('/settings')}
      >
        <ArrowLeft size={15} />
        <span>Back to settings</span>
      </button>

      {/* Page Header */}
      <header className="rf-cr-header">
        <div>
          <h1 className="rf-cr-title">Partners</h1>
          <p className="rf-cr-sub">
            Refer a business by email or share your referral link. We&apos;ll show its progress here.
          </p>
        </div>

        <button
          type="button"
          className="rf-cr-how-btn"
          onClick={() => setShowHowItWorksModal(true)}
        >
          How it works
        </button>
      </header>

      {/* Invitations for you (incoming partner/org invites for registered users) */}
      {pendingIncomingInvites.length > 0 && (
        <section className="rf-cr-inv-card" aria-label="Invitations for you">
          <div className="rf-cr-inv-head">
            <div>
              <h2 className="rf-cr-inv-title">Invitations for you</h2>
              <p className="rf-cr-inv-sub">
                A business owner invited you to finish setting up an organization.
              </p>
            </div>
            <span className="rf-cr-inv-badge">
              {pendingIncomingInvites.length} PENDING
            </span>
          </div>

          <div className="rf-cr-inv-list">
            {pendingIncomingInvites.map(inv => (
              <div key={inv.id} className="rf-cr-inv-item">
                <div>
                  <div className="rf-cr-inv-biz">{inv.businessName}</div>
                  <div className="rf-cr-inv-email">{inv.invitedEmail}</div>
                </div>
                <div className="rf-cr-inv-actions">
                  <span className="rf-cr-pending-wrap" tabIndex={0}>
                    <span className="rf-cr-status-pill is-invited">Pending</span>
                    <span className="rf-cr-pending-tooltip" role="tooltip">
                      The referral was created and the invited owner has not accepted or declined it yet.
                    </span>
                  </span>
                  <button
                    type="button"
                    className="rf-cr-inv-review-btn"
                    onClick={() => setReviewingInvite(inv)}
                  >
                    Review
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Main 2-Column Layout */}
      <div className="rf-cr-grid">
        {/* Left Main Column */}
        <div className="rf-cr-main">
          {/* Earnings Over Time Card */}
          <section className="rf-cr-card" aria-label="Earnings over time">
            <div className="rf-cr-chart-head">
              <div>
                <div className="rf-cr-chart-label">
                  {chartMetric === 'EARNED'
                    ? 'Earnings over time'
                    : chartMetric === 'AVAILABLE'
                      ? 'Available rewards over time'
                      : 'Pending rewards over time'}
                </div>
                <div className="rf-cr-chart-amount">{formatUsd(chartHeadlineValue)}</div>
              </div>

              <div className="rf-cr-controls" ref={chartControlsRef}>
                {/* Metric Dropdown */}
                <div className="rf-cr-dd">
                  <button
                    type="button"
                    aria-label="Metric"
                    aria-haspopup="listbox"
                    aria-expanded={openChartDropdown === 'METRIC'}
                    className={`rf-cr-dd-trigger ${openChartDropdown === 'METRIC' ? 'is-open' : ''}`}
                    onClick={() => setOpenChartDropdown(prev => (prev === 'METRIC' ? null : 'METRIC'))}
                  >
                    <span>
                      {chartMetric === 'EARNED'
                        ? 'Earned'
                        : chartMetric === 'AVAILABLE'
                          ? 'Available'
                          : 'Pending'}
                    </span>
                    {openChartDropdown === 'METRIC' ? (
                      <ChevronUp size={14} aria-hidden="true" />
                    ) : (
                      <ChevronDown size={14} aria-hidden="true" />
                    )}
                  </button>

                  {openChartDropdown === 'METRIC' && (
                    <div className="rf-cr-dd-menu" role="listbox" aria-label="Metric options">
                      {(
                        [
                          { id: 'EARNED', label: 'Earned' },
                          { id: 'AVAILABLE', label: 'Available' },
                          { id: 'PENDING', label: 'Pending' },
                        ] as const
                      ).map(opt => {
                        const selected = chartMetric === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            className={`rf-cr-dd-item ${selected ? 'is-selected' : ''}`}
                            onClick={() => {
                              setChartMetric(opt.id);
                              setOpenChartDropdown(null);
                            }}
                          >
                            <span>{opt.label}</span>
                            {selected && <Check size={14} aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Aggregation Mode Dropdown */}
                <div className="rf-cr-dd">
                  <button
                    type="button"
                    aria-label="Aggregation mode"
                    aria-haspopup="listbox"
                    aria-expanded={openChartDropdown === 'MODE'}
                    className={`rf-cr-dd-trigger ${openChartDropdown === 'MODE' ? 'is-open' : ''}`}
                    onClick={() => setOpenChartDropdown(prev => (prev === 'MODE' ? null : 'MODE'))}
                  >
                    <span>{chartMode === 'PER_PERIOD' ? 'Per period' : 'Cumulative'}</span>
                    {openChartDropdown === 'MODE' ? (
                      <ChevronUp size={14} aria-hidden="true" />
                    ) : (
                      <ChevronDown size={14} aria-hidden="true" />
                    )}
                  </button>

                  {openChartDropdown === 'MODE' && (
                    <div className="rf-cr-dd-menu" role="listbox" aria-label="Aggregation mode options">
                      {(
                        [
                          { id: 'PER_PERIOD', label: 'Per period' },
                          { id: 'CUMULATIVE', label: 'Cumulative' },
                        ] as const
                      ).map(opt => {
                        const selected = chartMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            className={`rf-cr-dd-item ${selected ? 'is-selected' : ''}`}
                            onClick={() => {
                              setChartMode(opt.id);
                              setOpenChartDropdown(null);
                            }}
                          >
                            <span>{opt.label}</span>
                            {selected && <Check size={14} aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Time Interval Dropdown */}
                <div className="rf-cr-dd">
                  <button
                    type="button"
                    aria-label="Time interval"
                    aria-haspopup="listbox"
                    aria-expanded={openChartDropdown === 'INTERVAL'}
                    className={`rf-cr-dd-trigger ${openChartDropdown === 'INTERVAL' ? 'is-open' : ''}`}
                    onClick={() => setOpenChartDropdown(prev => (prev === 'INTERVAL' ? null : 'INTERVAL'))}
                  >
                    <span>
                      {chartInterval === 'DAILY'
                        ? 'Daily'
                        : chartInterval === 'WEEKLY'
                          ? 'Weekly'
                          : 'Monthly'}
                    </span>
                    {openChartDropdown === 'INTERVAL' ? (
                      <ChevronUp size={14} aria-hidden="true" />
                    ) : (
                      <ChevronDown size={14} aria-hidden="true" />
                    )}
                  </button>

                  {openChartDropdown === 'INTERVAL' && (
                    <div className="rf-cr-dd-menu" role="listbox" aria-label="Time interval options">
                      {(
                        [
                          { id: 'DAILY', label: 'Daily' },
                          { id: 'WEEKLY', label: 'Weekly' },
                          { id: 'MONTHLY', label: 'Monthly' },
                        ] as const
                      ).map(opt => {
                        const selected = chartInterval === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            className={`rf-cr-dd-item ${selected ? 'is-selected' : ''}`}
                            onClick={() => {
                              setChartInterval(opt.id);
                              setHoveredPointIdx(null);
                              setOpenChartDropdown(null);
                            }}
                          >
                            <span>{opt.label}</span>
                            {selected && <Check size={14} aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Interactive SVG Chart */}
            <div className="rf-cr-chart-stage">
              <div
                className="rf-cr-chart-plot"
                onMouseMove={e => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  if (!rect.width || plottedPoints.length === 0) return;
                  const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  setHoveredPointIdx(Math.round(relX * (plottedPoints.length - 1)));
                }}
                onPointerMove={e => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  if (!rect.width || plottedPoints.length === 0) return;
                  const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  setHoveredPointIdx(Math.round(relX * (plottedPoints.length - 1)));
                }}
                onClick={e => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  if (!rect.width || plottedPoints.length === 0) return;
                  const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  setHoveredPointIdx(Math.round(relX * (plottedPoints.length - 1)));
                }}
                onMouseLeave={() => setHoveredPointIdx(null)}
              >
                {hoveredPoint && (
                  <>
                    <div
                      className="rf-cr-chart-tooltip"
                      style={
                        hoveredPoint.pctX <= 62
                          ? { left: `min(calc(100% - 166px), calc(${hoveredPoint.pctX}% + 10px))` }
                          : { right: `min(calc(100% - 166px), calc(${100 - hoveredPoint.pctX}% + 10px))` }
                      }
                    >
                      <div className="rf-cr-chart-tooltip-date">{hoveredPoint.label}</div>
                      <div className="rf-cr-chart-tooltip-val">
                        {chartMetric === 'EARNED'
                          ? 'Earned'
                          : chartMetric === 'AVAILABLE'
                            ? 'Available'
                            : 'Pending'}
                        : {formatUsd(hoveredPoint.amount)}
                      </div>
                      <div className="rf-cr-chart-tooltip-sub">
                        {hoveredPoint.events} {hoveredPoint.events === 1 ? 'commission event' : 'commission events'}
                      </div>
                    </div>

                    <span
                      className="rf-cr-chart-dot"
                      aria-hidden="true"
                      style={{
                        left: `${hoveredPoint.pctX}%`,
                        top: `${(hoveredPoint.y / svgH) * 100}%`,
                      }}
                    />
                  </>
                )}

                {chartMaxVal === 0 && (
                  <div className="rf-cr-chart-empty-label">
                    No commission earnings for this period.
                  </div>
                )}

                <svg
                  className="rf-cr-chart-svg"
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  preserveAspectRatio="none"
                  role="img"
                  aria-label="Client referral earnings chart"
                >
                  {/* Vertical dashed gridlines */}
                  {gridLineXs.map((gx, i) => (
                    <line
                      key={i}
                      x1={gx}
                      y1={padTop}
                      x2={gx}
                      y2={baselineY}
                      stroke="var(--rf-navy-border)"
                      strokeWidth="1"
                      strokeDasharray="3 4"
                    />
                  ))}

                  {/* Active hover vertical guide */}
                  {hoveredPoint && (
                    <line
                      x1={hoveredPoint.x}
                      y1={padTop}
                      x2={hoveredPoint.x}
                      y2={baselineY}
                      stroke="rgba(148, 163, 184, 0.7)"
                      strokeWidth="1"
                      strokeDasharray="3 4"
                      vectorEffect="non-scaling-stroke"
                    />
                  )}

                  {/* Trend line */}
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#108a00"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>

              <div className="rf-cr-chart-axis">
                <span>{chartSeries[0]?.label}</span>
                <span>{chartSeries[chartSeries.length - 1]?.label}</span>
              </div>
            </div>
          </section>

          {/* Your Referrals List Section */}
          <section ref={referralsSectionRef} aria-label="Your referrals">
            <div className="rf-cr-section-head">
              <div className="rf-cr-section-title-wrap">
                <h2 className="rf-cr-section-title">Your referrals</h2>
              </div>
            </div>

            <div className="rf-cr-card">
              {/* 3 Summary Filter Cards */}
              <div className="rf-cr-stat-tabs" role="tablist" aria-label="Filter referrals by stage">
                {(
                  [
                    { id: 'ALL', label: 'All', count: referrals.length },
                    { id: 'LEADS', label: 'Leads', count: leadsCount },
                    { id: 'ONBOARDED', label: 'Onboarded', count: onboardedCount },
                  ] as const
                ).map(tab => {
                  const active = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`rf-cr-stat-tab ${active ? 'is-active' : ''}`}
                      onClick={() => {
                        setStatusFilter(tab.id);
                        setCurrentPage(1);
                      }}
                    >
                      <span className="rf-cr-stat-tab-label">{tab.label}</span>
                      <span className="rf-cr-stat-tab-count">{tab.count}</span>
                    </button>
                  );
                })}
              </div>

              {/* Search Businesses */}
              <div className="rf-cr-search-row">
                <div className="rf-cr-search-box">
                  <Search size={15} color="var(--rf-slate-400)" style={{ flexShrink: 0 }} />
                  <input
                    type="text"
                    className="rf-cr-search-input"
                    value={searchQuery}
                    onChange={e => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search businesses"
                    aria-label="Search businesses"
                  />
                </div>
              </div>

              {/* Table (headers always visible) */}
              <div className="rf-cr-table-wrap">
                <table className="rf-cr-table">
                  <thead>
                    <tr>
                      <th>Business</th>
                      <th>Referred user</th>
                      <th>Status</th>
                      <th>Joined on</th>
                    </tr>
                  </thead>
                  {paginatedReferrals.length > 0 && (
                    <tbody>
                      {paginatedReferrals.map(item => (
                        <tr key={item.id}>
                          <td>
                            <div className="rf-cr-client-cell">
                              <span className="rf-cr-client-badge" aria-hidden="true">
                                {item.businessName.trim().charAt(0).toUpperCase() || 'B'}
                              </span>
                              <span className="rf-cr-client-name">{item.businessName}</span>
                            </div>
                          </td>
                          <td>
                            <span className="rf-cr-client-email">
                              {item.status === 'INVITED' ? 'Invite pending' : item.contactEmail}
                            </span>
                          </td>
                          <td>
                            <span
                              className="rf-cr-pending-wrap"
                              tabIndex={0}
                              onMouseEnter={e => {
                                const rect = e.currentTarget.getBoundingClientRect();
                                const clampedX = typeof window !== 'undefined'
                                  ? Math.max(124, Math.min(window.innerWidth - 124, rect.left + rect.width / 2))
                                  : rect.left + rect.width / 2;
                                setStatusTooltip({
                                  text: STATUS_TOOLTIPS[item.status],
                                  x: clampedX,
                                  y: rect.top - 8,
                                });
                              }}
                              onMouseLeave={() => setStatusTooltip(null)}
                              onFocus={e => {
                                const rect = e.currentTarget.getBoundingClientRect();
                                const clampedX = typeof window !== 'undefined'
                                  ? Math.max(124, Math.min(window.innerWidth - 124, rect.left + rect.width / 2))
                                  : rect.left + rect.width / 2;
                                setStatusTooltip({
                                  text: STATUS_TOOLTIPS[item.status],
                                  x: clampedX,
                                  y: rect.top - 8,
                                });
                              }}
                              onBlur={() => setStatusTooltip(null)}
                            >
                              <span className={`rf-cr-status-pill is-${item.status.toLowerCase()}`}>
                                {STATUS_LABELS[item.status]}
                              </span>
                            </span>
                          </td>
                          <td style={{ whiteSpace: 'nowrap', color: 'var(--rf-slate-400)', fontSize: '0.84rem' }}>
                            {formatJoinedDate(item.invitedAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  )}
                </table>
              </div>

              {paginatedReferrals.length === 0 && (
                <div className="rf-cr-empty">
                  <div className="rf-cr-empty-icon" aria-hidden="true">
                    <Unplug size={24} strokeWidth={1.6} />
                  </div>
                  <h3 className="rf-cr-empty-title">
                    {statusFilter !== 'ALL' || searchQuery.trim()
                      ? 'No referrals match this filter'
                      : 'No business referrals yet'}
                  </h3>
                  <p className="rf-cr-empty-desc">
                    {statusFilter !== 'ALL' || searchQuery.trim()
                      ? 'Clear the search or filter to see every referral.'
                      : 'Invite founders or companies that hire talent. When they fund their first milestone on Refeir, you earn a referral reward.'}
                  </p>
                  {statusFilter === 'ALL' && !searchQuery.trim() && referrals.length === 0 && (
                    <div className="rf-cr-empty-actions">
                      <button
                        type="button"
                        className="rf-cr-btn-primary"
                        onClick={() => openEmailInviteWizard()}
                      >
                        <Mail size={15} />
                        <span>Email invite</span>
                      </button>
                      <button
                        type="button"
                        className="rf-cr-btn-secondary"
                        onClick={() => handleCopyText(primaryLinkUrl, 'empty-copy', 'Client referral link')}
                      >
                        {copiedId === 'empty-copy' ? <Check size={15} /> : <Copy size={15} />}
                        <span>{copiedId === 'empty-copy' ? 'Copied link' : 'Copy referral link'}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Pagination Footer */}
              <div className="rf-cr-pagination">
                <span>
                  {filteredReferrals.length === 0
                    ? '0 of 0 Referrals'
                    : `${pageStartIdx + 1}–${pageEndIdx} of ${filteredReferrals.length} Referrals`}
                </span>
                <div className="rf-cr-page-btns">
                  <button
                    type="button"
                    className="rf-cr-page-btn"
                    aria-label="Previous referrals page"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="rf-cr-page-btn"
                    aria-label="Next referrals page"
                    disabled={safePage >= totalPages || filteredReferrals.length === 0}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Sidebar Column */}
        <aside className="rf-cr-sidebar" aria-label="Partner summary and resources">
          {/* Client Partner Profile Card */}
          <div className="rf-cr-card">
            <div className="rf-cr-partner-head">
              <div className="rf-cr-avatar" aria-hidden="true">
                {partnerInitials}
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="rf-cr-partner-name">{partnerDisplayName.toUpperCase()}</div>
                <div className="rf-cr-partner-role">Refeir Partner</div>
              </div>
            </div>

            <div className="rf-cr-kpis">
              <div className="rf-cr-kpi">
                <div className="rf-cr-kpi-val">{formatUsd(totalEarned)}</div>
                <div className="rf-cr-kpi-label">Total earned</div>
              </div>
              <div className="rf-cr-kpi">
                <div className="rf-cr-kpi-val">{formatUsd(last30DaysEarned)}</div>
                <div className="rf-cr-kpi-label">Last 30 days</div>
              </div>
            </div>

            <div className="rf-cr-btn-row">
              <button
                type="button"
                className="rf-cr-btn-primary"
                onClick={() => openEmailInviteWizard()}
              >
                Email invite
              </button>
              <button
                type="button"
                className="rf-cr-btn-secondary"
                onClick={openLinksModal}
              >
                <span>Links</span>
                {links.length > 0 && (
                  <span className="rf-cr-links-count-pill">{links.length}</span>
                )}
              </button>
            </div>
          </div>

          {/* Partner Resources Card */}
          <div className="rf-cr-card">
            <div className="rf-cr-res-head" ref={resourcesInfoRef}>
              <h2 className="rf-cr-res-title">Partner resources</h2>
              <button
                type="button"
                aria-label="About partner resources"
                aria-expanded={showResourcesInfo}
                className={`rf-cr-res-info-btn ${showResourcesInfo ? 'is-active' : ''}`}
                onClick={() => setShowResourcesInfo(prev => !prev)}
              >
                <Info size={14} />
              </button>

              {showResourcesInfo && (
                <div className="rf-cr-res-popover" role="status">
                  Guides from our docs on what the businesses you refer will ask about: payments,
                  subscriptions, payouts, fees and more. Share them to help a business get set up.
                  Each one opens in a new tab.
                </div>
              )}
            </div>

            <div className="rf-cr-res-list">
              <button
                type="button"
                className="rf-cr-res-item"
                onClick={() => setActiveResource('overview')}
              >
                <BookOpen size={16} className="rf-cr-res-icon" />
                <span>General overview</span>
              </button>
              <button
                type="button"
                className="rf-cr-res-item"
                onClick={() => setActiveResource('payments')}
              >
                <CreditCard size={16} className="rf-cr-res-icon" />
                <span>Payments</span>
              </button>
              <button
                type="button"
                className="rf-cr-res-item"
                onClick={() => setActiveResource('subscriptions')}
              >
                <RefreshCw size={16} className="rf-cr-res-icon" />
                <span>Subscriptions</span>
              </button>
              <button
                type="button"
                className="rf-cr-res-item"
                onClick={() => setActiveResource('payouts')}
              >
                <Wallet size={16} className="rf-cr-res-icon" />
                <span>Payouts</span>
              </button>
              <button
                type="button"
                className="rf-cr-res-item"
                onClick={() => setActiveResource('fees')}
              >
                <Percent size={16} className="rf-cr-res-icon" />
                <span>Fees</span>
              </button>
              <button
                type="button"
                className="rf-cr-res-item"
                onClick={() => setActiveResource('supported_businesses')}
              >
                <Building2 size={16} className="rf-cr-res-icon" />
                <span>Supported businesses</span>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Full-Screen 3-Step Email Invite Wizard */}
      {showInviteModal && typeof document !== 'undefined' && (() => {
        const trimmedName = inviteBusinessName.trim();
        const bizInitial = trimmedName ? trimmedName.charAt(0).toUpperCase() : '';
        const canContinueStep1 = Boolean(trimmedName && inviteEstimatedRevenue);
        const canSubmitStep2 = Boolean(inviteEmail.trim());

        return createPortal(
          <div
            className="rf-cr-wizard-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Refer a business"
            onClick={e => {
              if (e.target === e.currentTarget) setShowInviteModal(false);
            }}
          >
            <div className="rf-cr-wizard-sheet">
            {/* Top Bar */}
            <div className="rf-cr-wizard-topbar">
              <div>
                {inviteStep === 2 && (
                  <button
                    type="button"
                    className="rf-cr-wizard-icon-btn"
                    aria-label="Back to business details"
                    onClick={() => setInviteStep(1)}
                  >
                    <ChevronLeft size={20} />
                  </button>
                )}
              </div>
              <button
                type="button"
                className="rf-cr-wizard-icon-btn"
                aria-label="Close referral wizard"
                onClick={() => setShowInviteModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            {/* Centered Content */}
            <div className="rf-cr-wizard-body">
              {inviteStep === 1 && (
                <div className="rf-cr-wizard-card">
                  <h2 className="rf-cr-wizard-title">Refer a business</h2>
                  <p className="rf-cr-wizard-sub">
                    Earn a share of Refeir&apos;s fees from any business you refer.
                  </p>

                  <div className={`rf-cr-wizard-tile ${bizInitial ? 'has-initial' : ''}`} aria-hidden="true">
                    {bizInitial || <Store size={22} strokeWidth={1.75} />}
                  </div>

                  <form
                    className="rf-cr-wizard-form"
                    onSubmit={e => {
                      e.preventDefault();
                      if (!canContinueStep1) return;
                      setOpenRevenueDropdown(false);
                      setInviteStep(2);
                    }}
                  >
                    <div className="rf-cr-field">
                      <label htmlFor="rf-cr-biz-website">Business website</label>
                      <input
                        id="rf-cr-biz-website"
                        type="text"
                        className="rf-cr-input"
                        value={inviteWebsite}
                        onChange={e => setInviteWebsite(e.target.value)}
                        placeholder="https://www.example.com"
                      />
                    </div>

                    <div className="rf-cr-field">
                      <label htmlFor="rf-cr-biz-name">Business name</label>
                      <input
                        id="rf-cr-biz-name"
                        type="text"
                        required
                        className="rf-cr-input"
                        value={inviteBusinessName}
                        onChange={e => setInviteBusinessName(e.target.value)}
                        placeholder="Random Corp"
                      />
                    </div>

                    <div className="rf-cr-field">
                      <label id="rf-cr-rev-label">Estimated revenue</label>
                      <div className="rf-cr-rev-wrap" ref={revenueDropdownRef}>
                        <button
                          type="button"
                          aria-labelledby="rf-cr-rev-label"
                          aria-haspopup="listbox"
                          aria-expanded={openRevenueDropdown}
                          className={`rf-cr-rev-trigger ${!inviteEstimatedRevenue ? 'is-placeholder' : ''} ${
                            openRevenueDropdown ? 'is-open' : ''
                          }`}
                          onClick={() => setOpenRevenueDropdown(prev => !prev)}
                        >
                          <span>{inviteEstimatedRevenue || 'Select estimated revenue'}</span>
                          {openRevenueDropdown ? (
                            <ChevronUp size={15} aria-hidden="true" />
                          ) : (
                            <ChevronDown size={15} aria-hidden="true" />
                          )}
                        </button>

                        {openRevenueDropdown && (
                          <div className="rf-cr-rev-menu" role="listbox" aria-label="Estimated revenue options">
                            {ESTIMATED_REVENUE_OPTIONS.map(opt => {
                              const selected = inviteEstimatedRevenue === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  role="option"
                                  aria-selected={selected}
                                  className={`rf-cr-dd-item ${selected ? 'is-selected' : ''}`}
                                  onClick={() => {
                                    setInviteEstimatedRevenue(opt);
                                    setOpenRevenueDropdown(false);
                                  }}
                                >
                                  <span>{opt}</span>
                                  {selected && <Check size={14} aria-hidden="true" />}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="rf-cr-wizard-submit"
                      disabled={!canContinueStep1}
                    >
                      Continue
                    </button>
                  </form>
                </div>
              )}

              {inviteStep === 2 && (
                <div className="rf-cr-wizard-card">
                  <div className="rf-cr-wizard-tile has-initial" aria-hidden="true" style={{ marginTop: 0 }}>
                    {bizInitial || 'R'}
                  </div>

                  <h2 className="rf-cr-wizard-title">Invite {trimmedName} to Refeir</h2>
                  <p className="rf-cr-wizard-sub">
                    We&apos;ll create their referral and email the owner an invite to join Refeir.
                  </p>

                  <form
                    className="rf-cr-wizard-form"
                    style={{ marginTop: '1.5rem' }}
                    onSubmit={handleSendEmailInvite}
                  >
                    <div className="rf-cr-field">
                      <label htmlFor="rf-cr-biz-email">Owner&apos;s email</label>
                      <input
                        id="rf-cr-biz-email"
                        type="email"
                        required
                        autoFocus
                        className="rf-cr-input"
                        value={inviteEmail}
                        onChange={e => setInviteEmail(e.target.value)}
                        placeholder="email@example.com"
                      />
                      <span className="rf-cr-wizard-helper">
                        The owner must use this email address to accept the invite.
                      </span>
                    </div>

                    <button
                      type="submit"
                      className="rf-cr-wizard-submit"
                      disabled={!canSubmitStep2}
                    >
                      Create &amp; invite
                    </button>
                  </form>
                </div>
              )}

              {inviteStep === 3 && (
                <div className="rf-cr-wizard-card">
                  <div className="rf-cr-wizard-tile has-initial" aria-hidden="true" style={{ marginTop: 0 }}>
                    {lastInvitedBusiness ? lastInvitedBusiness.charAt(0).toUpperCase() : 'R'}
                  </div>

                  <h2 className="rf-cr-wizard-title">Invitation sent</h2>
                  <p className="rf-cr-wizard-sub">
                    {lastInvitedBusiness || 'This business'} is now Pending. The owner can accept from the invitation sent to their email address.
                  </p>

                  <div className="rf-cr-wizard-done-actions">
                    <button
                      type="button"
                      className="rf-cr-btn-secondary"
                      onClick={openEmailInviteWizard}
                    >
                      Refer another business
                    </button>
                    <button
                      type="button"
                      className="rf-cr-btn-primary"
                      onClick={() => {
                        setShowInviteModal(false);
                        setStatusFilter('ALL');
                        setCurrentPage(1);
                        setTimeout(() => {
                          referralsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }, 60);
                      }}
                    >
                      View referral activity
                    </button>
                  </div>
                </div>
              )}
            </div>
            </div>
          </div>,
          document.body
        );
      })()}

      {/* Modal 2: Referral links (3-Step Flow) */}
      {showLinksModal && (() => {
        const sanitizedCode = linkCodeInput.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 20);
        const isCodeValid = sanitizedCode.length >= 4 && sanitizedCode.length <= 20;
        const previewCode = sanitizedCode || 'YOURNAME';
        const readyTarget = createdReadyLink || links[0] || null;
        const readyUrl = readyTarget ? buildUrlForCode(readyTarget.code) : '';
        const readyDisplayUrl = readyTarget ? `${displayLinkHost}/signup?ref=${readyTarget.code}` : '';

        return (
          <div
            className="rf-cr-modal-backdrop is-blurred"
            role="dialog"
            aria-modal="true"
            aria-label="Referral links"
            onClick={e => {
              if (e.target === e.currentTarget) setShowLinksModal(false);
            }}
          >
            <div className="rf-cr-modal">
              <div className="rf-cr-modal-head">
                <h3 className="rf-cr-modal-title">Referral links</h3>
                <button
                  type="button"
                  className="rf-cr-modal-close"
                  aria-label="Close links modal"
                  onClick={() => setShowLinksModal(false)}
                >
                  <X size={18} />
                </button>
              </div>

              {linksStep === 'LIST' && (
                <>
                  {links.length === 0 ? (
                    <>
                      <div className="rf-cr-links-empty-box">
                        <h4 className="rf-cr-links-empty-title">You do not have a link yet</h4>
                        <p className="rf-cr-links-empty-sub">
                          Create one and share it with businesses you know. When they sign up through it, they count as your referral.
                        </p>
                      </div>

                      <div className="rf-cr-modal-foot">
                        <button
                          type="button"
                          className="rf-cr-btn-primary"
                          onClick={() => {
                            setLinkCodeInput('');
                            setLinksStep('CREATE');
                          }}
                        >
                          Create my link
                        </button>
                      </div>
                    </>
                  ) : (
                    <div
                      style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
                      onClick={() => {
                        if (openLinkMenuId) setOpenLinkMenuId(null);
                      }}
                    >
                      <div>
                        <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          Share your links
                        </h4>
                        <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--rf-slate-400)' }}>
                          Every signup through an active link counts as your referral.
                        </p>
                      </div>

                      <div style={{ fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>
                        {links.length} of 10 links
                      </div>

                      <div className="rf-cr-links-group">
                        {links.map(link => {
                          const url = buildUrlForCode(link.code);
                          const isMenuOpen = openLinkMenuId === link.id;
                          return (
                            <div key={link.id} className="rf-cr-links-row">
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--rf-cream)', letterSpacing: '0.01em' }}>
                                  {link.code}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--rf-slate-400)', marginTop: '0.1rem' }}>
                                  {formatLinkCreatedLabel(link.createdAt)}
                                </div>
                              </div>

                              <div
                                className="rf-cr-links-row-actions"
                                onClick={e => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  className="rf-cr-links-icon-btn"
                                  aria-label={`Copy link for ${link.code}`}
                                  title="Copy link"
                                  onClick={() => handleCopyText(url, link.id, `Referral link (${link.code})`)}
                                >
                                  {copiedId === link.id ? (
                                    <Check size={16} color="#108a00" />
                                  ) : (
                                    <Copy size={16} />
                                  )}
                                </button>

                                <button
                                  type="button"
                                  className="rf-cr-links-icon-btn"
                                  aria-label={`More actions for ${link.code}`}
                                  aria-haspopup="menu"
                                  aria-expanded={isMenuOpen}
                                  onClick={() => setOpenLinkMenuId(prev => (prev === link.id ? null : link.id))}
                                >
                                  <MoreHorizontal size={16} />
                                </button>

                                {isMenuOpen && (
                                  <div className="rf-cr-links-menu" role="menu" aria-label={`Actions for ${link.code}`}>
                                    <button
                                      type="button"
                                      role="menuitem"
                                      className="rf-cr-links-menu-danger"
                                      onClick={() => handleDisableLink(link.id, link.code)}
                                    >
                                      Disable link...
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        className="rf-cr-links-create-dashed"
                        disabled={links.length >= 10}
                        onClick={() => {
                          setOpenLinkMenuId(null);
                          setLinkCodeInput('');
                          setLinksStep('CREATE');
                        }}
                      >
                        Create another link
                      </button>
                    </div>
                  )}
                </>
              )}

              {linksStep === 'CREATE' && (
                <form
                  onSubmit={handleCreateLinkCode}
                  style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
                >
                  <div>
                    <button
                      type="button"
                      className="rf-cr-btn-secondary"
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}
                      onClick={() => setLinksStep('LIST')}
                    >
                      Back
                    </button>
                  </div>

                  <div>
                    <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                      Create a new link
                    </h4>
                    <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--rf-slate-400)' }}>
                      Pick a code people will remember, like your name or your brand.
                    </p>
                  </div>

                  <div className="rf-cr-field">
                    <label htmlFor="rf-cr-link-code">Code</label>
                    <input
                      id="rf-cr-link-code"
                      type="text"
                      autoFocus
                      maxLength={20}
                      className="rf-cr-input"
                      value={linkCodeInput}
                      onChange={e =>
                        setLinkCodeInput(e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 20))
                      }
                      placeholder="YOURNAME"
                    />
                    <span className="rf-cr-wizard-helper">
                      Letters and numbers only, 4 to 20 characters.
                    </span>
                  </div>

                  <div className="rf-cr-links-preview-box">
                    <span className="rf-cr-links-preview-label">Your link will be</span>
                    <span className="rf-cr-links-preview-url">
                      {displayLinkHost}/signup?ref=<strong>{previewCode}</strong>
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
                      marginTop: '0.25rem',
                    }}
                  >
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.83rem', color: 'var(--rf-slate-400)' }}>
                      <span>No code in mind?</span>
                      <button
                        type="button"
                        className="rf-cr-links-make-btn"
                        onClick={handleGenerateSuggestedCode}
                      >
                        Make one for me
                      </button>
                    </div>

                    <button
                      type="submit"
                      className="rf-cr-btn-primary"
                      disabled={!isCodeValid}
                      style={!isCodeValid ? { background: 'rgba(148, 163, 184, 0.22)', borderColor: 'transparent', color: 'var(--rf-slate-400)', cursor: 'not-allowed' } : undefined}
                    >
                      Create link
                    </button>
                  </div>
                </form>
              )}

              {linksStep === 'READY' && readyTarget && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', textAlign: 'center' }}>
                  <CheckCircle2 size={38} color="#108a00" strokeWidth={1.75} aria-hidden="true" />

                  <div>
                    <h4 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                      Your link is ready
                    </h4>
                    <p style={{ margin: '0.3rem 0 0', fontSize: '0.84rem', color: 'var(--rf-slate-400)' }}>
                      Share it anywhere. Signups through it count as your referrals.
                    </p>
                  </div>

                  <div className="rf-cr-links-ready-card">
                    <div className="rf-cr-links-ready-code">{readyTarget.code}</div>
                    <div className="rf-cr-links-ready-url">{readyDisplayUrl}</div>
                  </div>

                  <div className="rf-cr-modal-foot" style={{ width: '100%' }}>
                    <button
                      type="button"
                      className="rf-cr-btn-secondary"
                      onClick={() => setLinksStep('LIST')}
                    >
                      Back to links
                    </button>
                    <button
                      type="button"
                      className="rf-cr-btn-primary"
                      onClick={() => handleCopyText(readyUrl, `ready-${readyTarget.id}`, `Referral link (${readyTarget.code})`)}
                    >
                      {copiedId === `ready-${readyTarget.id}` ? <Check size={15} /> : <Copy size={15} />}
                      <span>{copiedId === `ready-${readyTarget.id}` ? 'Copied' : 'Copy link'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Modal 3: How It Works (2-Column Split) */}
      {showHowItWorksModal && (
        <div
          className="rf-cr-modal-backdrop is-blurred"
          role="dialog"
          aria-modal="true"
          aria-label="How partner earnings work"
          onClick={e => {
            if (e.target === e.currentTarget) setShowHowItWorksModal(false);
          }}
        >
          <div className="rf-cr-hiw-modal">
            {/* Left Column */}
            <div className="rf-cr-hiw-left">
              <h3 className="rf-cr-hiw-title">
                Earn from every business you bring to Refeir
              </h3>
              <p className="rf-cr-hiw-desc">
                Know a business that hires talent? Refer it to Refeir and earn 15% of the fees we make on every milestone.
              </p>

              <div className="rf-cr-field">
                <label>Your referral link</label>
                <div className="rf-cr-hiw-link-box">
                  <span className="rf-cr-hiw-link-val">{primaryLinkUrl}</span>
                  <button
                    type="button"
                    className="rf-cr-links-icon-btn"
                    aria-label="Copy your referral link"
                    title="Copy link"
                    onClick={() => handleCopyText(primaryLinkUrl, 'hiw-copy', 'Referral link')}
                  >
                    {copiedId === 'hiw-copy' ? (
                      <Check size={15} color="#108a00" />
                    ) : (
                      <Copy size={15} />
                    )}
                  </button>
                </div>
                <span className="rf-cr-wizard-helper">
                  Signups through it count as your referrals.
                </span>
              </div>

              <p className="rf-cr-hiw-desc">
                Follow every referral and what you earn from it on your Partners dashboard.
              </p>

              <div className="rf-cr-hiw-actions">
                <button
                  type="button"
                  className="rf-cr-btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => {
                    setShowHowItWorksModal(false);
                    openEmailInviteWizard();
                  }}
                >
                  Refer a business
                </button>
                <button
                  type="button"
                  className="rf-cr-btn-secondary"
                  style={{ width: '100%' }}
                  onClick={() => setShowHowItWorksModal(false)}
                >
                  Close
                </button>
              </div>
            </div>

            {/* Right Column */}
            <div className="rf-cr-hiw-right">
              <div className="rf-cr-hiw-right-top">
                <button
                  type="button"
                  className="rf-cr-modal-close"
                  aria-label="Close how it works modal"
                  onClick={() => setShowHowItWorksModal(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="rf-cr-hiw-eyebrow">How partner earnings work</div>

              <div className="rf-cr-hiw-steps-card">
                <div className="rf-cr-hiw-step is-step-1">
                  <span className="rf-cr-hiw-line-fill" aria-hidden="true" />
                  <span className="rf-cr-hiw-badge">
                    <span className="rf-cr-hiw-num">1</span>
                    <svg className="rf-cr-hiw-glint" viewBox="0 0 30 30" aria-hidden="true">
                      <defs>
                        <linearGradient id="rfCrGlintGrad1" gradientUnits="userSpaceOnUse" x1="27.25" y1="15" x2="12.5" y2="27">
                          <stop offset="0%" stopColor="#108a00" stopOpacity="0" />
                          <stop offset="55%" stopColor="#22c55e" stopOpacity="0.95" />
                          <stop offset="100%" stopColor="#dcfce7" stopOpacity="1" />
                        </linearGradient>
                      </defs>
                      <circle cx="15" cy="15" r="12.25" fill="none" stroke="url(#rfCrGlintGrad1)" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="22 60" />
                    </svg>
                  </span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--rf-cream)' }}>
                      Refer a business
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)', marginTop: '0.2rem', lineHeight: 1.45 }}>
                      Invite a business by email, or share your referral link wherever you like.
                    </div>
                  </div>
                </div>

                <div className="rf-cr-hiw-step is-step-2">
                  <span className="rf-cr-hiw-line-fill" aria-hidden="true" />
                  <span className="rf-cr-hiw-badge">
                    <span className="rf-cr-hiw-num">2</span>
                    <svg className="rf-cr-hiw-glint" viewBox="0 0 30 30" aria-hidden="true">
                      <defs>
                        <linearGradient id="rfCrGlintGrad2" gradientUnits="userSpaceOnUse" x1="27.25" y1="15" x2="12.5" y2="27">
                          <stop offset="0%" stopColor="#108a00" stopOpacity="0" />
                          <stop offset="55%" stopColor="#22c55e" stopOpacity="0.95" />
                          <stop offset="100%" stopColor="#dcfce7" stopOpacity="1" />
                        </linearGradient>
                      </defs>
                      <circle cx="15" cy="15" r="12.25" fill="none" stroke="url(#rfCrGlintGrad2)" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="22 60" />
                    </svg>
                  </span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--rf-cream)' }}>
                      They join Refeir
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)', marginTop: '0.2rem', lineHeight: 1.45 }}>
                      The business accepts your invite, or signs up through your link.
                    </div>
                  </div>
                </div>

                <div className="rf-cr-hiw-step is-step-3">
                  <span className="rf-cr-hiw-badge">
                    <span className="rf-cr-hiw-num">3</span>
                    <svg className="rf-cr-hiw-glint" viewBox="0 0 30 30" aria-hidden="true">
                      <defs>
                        <linearGradient id="rfCrGlintGrad3" gradientUnits="userSpaceOnUse" x1="27.25" y1="15" x2="12.5" y2="27">
                          <stop offset="0%" stopColor="#108a00" stopOpacity="0" />
                          <stop offset="55%" stopColor="#22c55e" stopOpacity="0.95" />
                          <stop offset="100%" stopColor="#dcfce7" stopOpacity="1" />
                        </linearGradient>
                      </defs>
                      <circle cx="15" cy="15" r="12.25" fill="none" stroke="url(#rfCrGlintGrad3)" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="22 60" />
                    </svg>
                  </span>
                  <div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600, fontSize: '0.9rem', color: 'var(--rf-cream)' }}>
                      <span>You earn 15% of what we make</span>
                      <span
                        className="rf-cr-pending-wrap"
                        tabIndex={0}
                        aria-label="How 15% referral earnings are calculated"
                        style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                        onMouseEnter={e => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const clampedX = typeof window !== 'undefined'
                            ? Math.max(124, Math.min(window.innerWidth - 124, rect.left + rect.width / 2))
                            : rect.left + rect.width / 2;
                          setStatusTooltip({
                            text: "You earn 15% of the fees Refeir earns on that business's payments, not 15% of the payments themselves.",
                            x: clampedX,
                            y: rect.top - 8,
                          });
                        }}
                        onMouseLeave={() => setStatusTooltip(null)}
                        onFocus={e => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const clampedX = typeof window !== 'undefined'
                            ? Math.max(124, Math.min(window.innerWidth - 124, rect.left + rect.width / 2))
                            : rect.left + rect.width / 2;
                          setStatusTooltip({
                            text: "You earn 15% of the fees Refeir earns on that business's payments, not 15% of the payments themselves.",
                            x: clampedX,
                            y: rect.top - 8,
                          });
                        }}
                        onBlur={() => setStatusTooltip(null)}
                      >
                        <Info size={13} color="var(--rf-slate-400)" aria-hidden="true" />
                      </span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)', marginTop: '0.2rem', lineHeight: 1.45 }}>
                      On every milestone that business funds, in each currency you earn in.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal 4: Partner Resource Details */}
      {activeResourceData && (
        <div
          className="rf-cr-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeResourceData.title}
          onClick={e => {
            if (e.target === e.currentTarget) setActiveResource(null);
          }}
        >
          <div className="rf-cr-modal">
            <div className="rf-cr-modal-head">
              <div>
                <h3 className="rf-cr-modal-title">{activeResourceData.title}</h3>
                <p className="rf-cr-modal-sub">{activeResourceData.subtitle}</p>
              </div>
              <button
                type="button"
                className="rf-cr-modal-close"
                aria-label="Close resource details"
                onClick={() => setActiveResource(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {activeResourceData.bullets.map((bullet, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.6rem',
                    fontSize: '0.87rem',
                    lineHeight: 1.5,
                    color: 'var(--rf-cream)',
                  }}
                >
                  <CheckCircle2 size={16} color="#108a00" style={{ flexShrink: 0, marginTop: '0.18rem' }} />
                  <span>{bullet}</span>
                </div>
              ))}
            </div>

            <div className="rf-cr-modal-foot">
              <button
                type="button"
                className="rf-cr-btn-secondary"
                onClick={() => setActiveResource(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="rf-cr-btn-secondary"
                onClick={() => {
                  const topic = activeResource;
                  setActiveResource(null);
                  onNavigate(`/help?partner=${topic || 'overview'}`);
                }}
              >
                <span>Read in Help Center</span>
                <ExternalLink size={14} />
              </button>
              {activeResourceData.actionLabel && activeResourceData.actionPath && (
                <button
                  type="button"
                  className="rf-cr-btn-primary"
                  onClick={() => {
                    const dest = activeResourceData.actionPath!;
                    setActiveResource(null);
                    onNavigate(dest);
                  }}
                >
                  <span>{activeResourceData.actionLabel}</span>
                  <ExternalLink size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal 5: Review Incoming Partner Invitation */}
      {reviewingInvite && (
        <div
          className="rf-cr-modal-backdrop is-blurred"
          role="dialog"
          aria-modal="true"
          aria-label={`Review invitation for ${reviewingInvite.businessName}`}
          onClick={e => {
            if (e.target === e.currentTarget) setReviewingInvite(null);
          }}
        >
          <div className="rf-cr-modal rf-cr-review-modal">
            <div className="rf-cr-review-top">
              <div className="rf-cr-review-brand">
                <span className="rf-cr-review-mark" aria-hidden="true">Re</span>
                <span className="rf-cr-review-wordmark">REFEIR</span>
              </div>
              <button
                type="button"
                className="rf-cr-modal-close"
                aria-label="Close invitation review"
                onClick={() => setReviewingInvite(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="rf-cr-review-eyebrow">REFEIR PARTNERS</div>

            <div className="rf-cr-review-biz-row">
              <h3 className="rf-cr-review-biz-name">{reviewingInvite.businessName}</h3>
              <span
                className={`rf-cr-status-pill ${
                  reviewingInvite.status === 'PENDING'
                    ? 'is-invited'
                    : reviewingInvite.status === 'DECLINED'
                      ? 'is-declined'
                      : 'is-active'
                }`}
              >
                {reviewingInvite.status === 'PENDING'
                  ? 'Pending'
                  : reviewingInvite.status === 'DECLINED'
                    ? 'Declined'
                    : 'Active'}
              </span>
            </div>

            <div className="rf-cr-review-email-block">
              <span className="rf-cr-review-email-label">INVITED EMAIL</span>
              <span className="rf-cr-review-email-val">{reviewingInvite.invitedEmail}</span>
            </div>

            <div className="rf-cr-review-divider" />

            {reviewingInvite.status === 'PENDING' && (
              <div className="rf-cr-review-actions">
                <button
                  type="button"
                  className="rf-cr-btn-secondary"
                  onClick={() => handleDeclineIncomingInvite(reviewingInvite)}
                >
                  Decline
                </button>
                <button
                  type="button"
                  className="rf-cr-btn-primary"
                  onClick={() => handleAcceptIncomingInvite(reviewingInvite)}
                >
                  Accept invitation
                </button>
              </div>
            )}

            {reviewingInvite.status === 'DECLINED' && (
              <div className="rf-cr-review-notice-neutral">
                You declined this referral. No Refeir organization was created.
              </div>
            )}

            {reviewingInvite.status === 'ACTIVE' && (
              <div className="rf-cr-review-notice-success">
                Your Refeir organization is ready. Redirecting you to the organization dashboard.
              </div>
            )}
          </div>
        </div>
      )}

      {statusTooltip && (
        <div
          className="rf-cr-status-tooltip-fixed"
          role="tooltip"
          style={{ left: `${statusTooltip.x}px`, top: `${statusTooltip.y}px` }}
        >
          {statusTooltip.text}
        </div>
      )}
    </div>
  );
};
