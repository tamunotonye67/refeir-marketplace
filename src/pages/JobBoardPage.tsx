import React, { useEffect, useMemo, useState } from 'react';
import { Job, Proposal } from '../types';
import { useMarketplace } from '../context/MarketplaceContext';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { JobCard, JobReaction } from '../components/marketplace/JobCard';
import { TalentCard } from '../components/marketplace/TalentCard';
import { ClientReputationScorecard } from '../components/marketplace/ClientReputationScorecard';
import { SpotlightTour, SpotlightStep } from '../components/common/SpotlightTour';
import { CountryFlag } from '../components/common/CountryFlag';
import { ClientHomeView } from '../components/client/ClientHomeView';
import { JobSearchView } from '../components/jobs/JobSearchView';
import {
  formatMoney,
  createMoney,
  formatLocalizedMoney,
  getCurrencyForCountry,
  getUsdSettlementMoney
} from '../data/currencies';
import { calculateProposalJobBreakdown } from '../services/commissionEngine';
import { AFRICAN_COUNTRIES } from '../data/countries';
import '../styles/jobs.css';
import {
  Briefcase,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Compass,
  Copy,
  Plus,
  Search,
  Filter,
  SlidersHorizontal,
  ArrowRight,
  CheckCircle2,
  Clock,
  Send,
  MessageSquare,
  Lock,
  ShieldCheck,
  Star,
  Info,
  DollarSign,
  Users,
  X,
  Zap,
  Pause,
  Play,
  Pencil,
  TrendingUp
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface JobBoardPageProps {
  onNavigate: (path: string) => void;
  currentPath?: string;
}

interface JobFilters {
  currencies: string[];
  paymentVerified: boolean;
  previousClients: boolean;
  experience: string[];
  proposals: string[];
  jobTypes: string[];
  clientHistory: string[];
  hoursPerWeek: string[];
  projectLength: string[];
  jobDuration: string[];
  clientLocations: string[];
  categories: string[];
}

const EMPTY_JOB_FILTERS: JobFilters = {
  currencies: [],
  paymentVerified: false,
  previousClients: false,
  experience: [],
  proposals: [],
  jobTypes: [],
  clientHistory: [],
  hoursPerWeek: [],
  projectLength: [],
  jobDuration: [],
  clientLocations: [],
  categories: []
};

function countActiveFilters(f: JobFilters): number {
  return (
    f.currencies.length +
    (f.paymentVerified ? 1 : 0) +
    (f.previousClients ? 1 : 0) +
    f.experience.length +
    f.proposals.length +
    f.jobTypes.length +
    f.clientHistory.length +
    f.hoursPerWeek.length +
    f.projectLength.length +
    f.jobDuration.length +
    f.clientLocations.length +
    f.categories.length
  );
}

export const JobBoardPage: React.FC<JobBoardPageProps> = ({ onNavigate, currentPath }) => {
  const { currentUser, login } = useAuth();
  const {
    jobsList,
    talentList,
    projectsList,
    referralsList,
    postJob,
    createProject,
    getClientScorecard,
    generateClientIntroLink
  } = useMarketplace();
  const { showToast } = useNotification();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  type FeedTab = 'BEST_MATCHES' | 'MOST_RECENT' | 'PINNED' | 'INVITES';

  const userKey = currentUser?.id || 'guest';
  const pinnedStorageKey = `refeir_pinned_jobs_${userKey}`;
  const invitesStorageKey = `refeir_job_invites_${userKey}`;
  const archivedInvitesStorageKey = `refeir_archived_job_invites_${userKey}`;
  const reactionsStorageKey = `refeir_job_reactions_${userKey}`;

  const [searchQuery, setSearchQuery] = useState('');
  const [feedTab, setFeedTab] = useState<FeedTab>(() => {
    try {
      const query =
        currentPath && currentPath.includes('?')
          ? currentPath.slice(currentPath.indexOf('?'))
          : window.location.search;
      const tab = new URLSearchParams(query).get('tab');
      return tab === 'saved' || tab === 'pinned' ? 'PINNED' : 'BEST_MATCHES';
    } catch {
      return 'BEST_MATCHES';
    }
  });
  const [showArchivedInvites, setShowArchivedInvites] = useState(false);
  const [pinnedJobIds, setPinnedJobIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(pinnedStorageKey);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [invitedJobIds, setInvitedJobIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(invitesStorageKey);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [archivedInviteIds, setArchivedInviteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(archivedInvitesStorageKey);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [jobReactions, setJobReactions] = useState<Record<string, JobReaction>>(() => {
    try {
      const saved = localStorage.getItem(reactionsStorageKey);
      return saved ? (JSON.parse(saved) as Record<string, JobReaction>) : {};
    } catch {
      return {};
    }
  });
  const [showPostJobModal, setShowPostJobModal] = useState(false);
  const [selectedJobForProposal, setSelectedJobForProposal] = useState<Job | null>(null);
  const [selectedJobForRefer, setSelectedJobForRefer] = useState<Job | null>(null);
  const [referTalentSearch, setReferTalentSearch] = useState('');
  const [showFiltersModal, setShowFiltersModal] = useState(false);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [showCompleteProfileModal, setShowCompleteProfileModal] = useState(false);
  const [showCompletedItems, setShowCompletedItems] = useState(false);
  const [visibleCount, setVisibleCount] = useState(4);
  const [availabilityToggles, setAvailabilityToggles] = useState<{
    workNow: boolean;
    openForWork: boolean;
    boostProfile: boolean;
  }>(() => {
    try {
      const saved = localStorage.getItem(`refeir_availability_${userKey}`);
      return saved ? JSON.parse(saved) : { workNow: false, openForWork: true, boostProfile: false };
    } catch {
      return { workNow: false, openForWork: true, boostProfile: false };
    }
  });

  const toggleAvailability = (key: 'workNow' | 'openForWork' | 'boostProfile', label: string) => {
    setAvailabilityToggles(prev => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(`refeir_availability_${userKey}`, JSON.stringify(next));
        if (key === 'openForWork') localStorage.setItem('refeir_avail_badge', next.openForWork ? '1' : '0');
        if (key === 'boostProfile') localStorage.setItem('refeir_boost_profile', next.boostProfile ? '1' : '0');
      } catch {}
      showToast(label, `${label} is now ${next[key] ? 'On' : 'Off'}.`, 'INFO');
      return next;
    });
  };

  useEffect(() => {
    try {
      const query =
        currentPath && currentPath.includes('?')
          ? currentPath.slice(currentPath.indexOf('?'))
          : window.location.search;
      const tab = new URLSearchParams(query).get('tab');
      if (tab === 'saved' || tab === 'pinned') {
        setFeedTab('PINNED');
      } else if (currentPath !== undefined) {
        setFeedTab(prev => (prev === 'PINNED' ? 'BEST_MATCHES' : prev));
      }
    } catch {}
  }, [currentPath]);

  useEffect(() => {
    const syncPrefs = () => {
      try {
        const openForWork = localStorage.getItem('refeir_avail_badge') !== '0';
        const boostProfile = localStorage.getItem('refeir_boost_profile') === '1';
        setAvailabilityToggles(prev => {
          const next = { ...prev, openForWork, boostProfile };
          localStorage.setItem(`refeir_availability_${userKey}`, JSON.stringify(next));
          return next;
        });
      } catch {}
    };
    const syncTab = () => {
      try {
        const tab = new URLSearchParams(window.location.search).get('tab');
        if (tab === 'saved' || tab === 'pinned') setFeedTab('PINNED');
      } catch {}
    };
    window.addEventListener('refeir-pref-sync', syncPrefs);
    window.addEventListener('popstate', syncTab);
    return () => {
      window.removeEventListener('refeir-pref-sync', syncPrefs);
      window.removeEventListener('popstate', syncTab);
    };
  }, [userKey]);
  const [showProBanner, setShowProBanner] = useState<boolean>(() => {
    try {
      return localStorage.getItem('refeir_jobs_pro_banner_dismissed') !== '1';
    } catch {
      return true;
    }
  });
  const filterHintKey = `refeir_filter_hint_seen_at_${userKey}`;
  const [showFilterHint, setShowFilterHint] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(filterHintKey);
      if (!saved) return true;
      const elapsed = Date.now() - Number(saved);
      return Number.isNaN(elapsed) || elapsed > 7 * 24 * 60 * 60 * 1000;
    } catch {
      return true;
    }
  });
  const [filterHintReady, setFilterHintReady] = useState(false);
  const dismissFilterHint = () => {
    setShowFilterHint(false);
    setFilterHintReady(false);
    try {
      localStorage.setItem(filterHintKey, String(Date.now()));
    } catch {}
  };
  const [heroSlide, setHeroSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [dismissedSlideIds, setDismissedSlideIds] = useState<string[]>([]);
  const visibleHeroCount = Math.max(1, 3 - dismissedSlideIds.length);

  useEffect(() => {
    if (heroPaused || visibleHeroCount <= 1) return;
    const timer = window.setInterval(() => {
      setHeroSlide(prev => (prev + 1) % visibleHeroCount);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [heroPaused, visibleHeroCount]);

  const [appliedFilters, setAppliedFilters] = useState<JobFilters>(EMPTY_JOB_FILTERS);
  const [draftFilters, setDraftFilters] = useState<JobFilters>(EMPTY_JOB_FILTERS);

  useEffect(() => {
    setVisibleCount(4);
  }, [feedTab, searchQuery, appliedFilters]);

  const toggleDraftArray = (key: keyof JobFilters, value: string) => {
    setDraftFilters(prev => {
      const current = prev[key] as string[];
      const exists = current.includes(value);
      return {
        ...prev,
        [key]: exists ? current.filter(v => v !== value) : [...current, value]
      };
    });
  };

  useEffect(() => {
    if (!showFiltersModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowFiltersModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showFiltersModal]);

  useEffect(() => {
    try {
      const savedPins = localStorage.getItem(pinnedStorageKey);
      setPinnedJobIds(savedPins ? (JSON.parse(savedPins) as string[]) : []);
    } catch {
      setPinnedJobIds([]);
    }
    try {
      const savedInvites = localStorage.getItem(invitesStorageKey);
      setInvitedJobIds(savedInvites ? (JSON.parse(savedInvites) as string[]) : []);
    } catch {
      setInvitedJobIds([]);
    }
    try {
      const savedArchived = localStorage.getItem(archivedInvitesStorageKey);
      setArchivedInviteIds(savedArchived ? (JSON.parse(savedArchived) as string[]) : []);
    } catch {
      setArchivedInviteIds([]);
    }
    try {
      const savedReactions = localStorage.getItem(reactionsStorageKey);
      setJobReactions(savedReactions ? (JSON.parse(savedReactions) as Record<string, JobReaction>) : {});
    } catch {
      setJobReactions({});
    }
    setShowArchivedInvites(false);
  }, [pinnedStorageKey, invitesStorageKey, archivedInvitesStorageKey, reactionsStorageKey]);

  const handleTogglePin = (jobId: string) => {
    setPinnedJobIds(prev => {
      const exists = prev.includes(jobId);
      const next = exists ? prev.filter(id => id !== jobId) : [...prev, jobId];
      try {
        localStorage.setItem(pinnedStorageKey, JSON.stringify(next));
      } catch {}
      showToast(
        exists ? 'Removed from pinned' : 'Job pinned',
        exists ? 'Job removed from your pinned list.' : 'Saved to your Pinned jobs tab.',
        'INFO'
      );
      return next;
    });
  };

  const handleDeclineInvite = (jobId: string) => {
    setInvitedJobIds(prev => {
      const next = prev.filter(id => id !== jobId);
      try {
        localStorage.setItem(invitesStorageKey, JSON.stringify(next));
      } catch {}
      return next;
    });
    setArchivedInviteIds(prev => {
      const next = prev.includes(jobId) ? prev : [jobId, ...prev];
      try {
        localStorage.setItem(archivedInvitesStorageKey, JSON.stringify(next));
      } catch {}
      return next;
    });
    showToast('Invite archived', 'Moved to your archived invites.', 'INFO');
  };

  const handleReact = (jobId: string, reaction: JobReaction, reason?: string) => {
    setJobReactions(prev => {
      const next = { ...prev };
      if (next[jobId] === reaction) {
        delete next[jobId];
      } else {
        next[jobId] = reaction;
      }
      try {
        localStorage.setItem(reactionsStorageKey, JSON.stringify(next));
      } catch {}
      return next;
    });
    if (reaction === 'dislike' && reason) {
      showToast('Feedback saved', `Got it — "${reason}" will help improve your job feed.`, 'INFO');
    }
  };

  // New Job Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Development & Tech');
  const [newDesc, setNewDesc] = useState('');
  const [newSkills, setNewSkills] = useState('React, TypeScript, Node.js');
  const [newBudget, setNewBudget] = useState('500000');
  const [newCurrency, setNewCurrency] = useState('NGN');
  const [newCountryPref, setNewCountryPref] = useState('Africa-wide');
  const [newExperienceLevel, setNewExperienceLevel] = useState<'Beginner' | 'Intermediate' | 'Expert'>('Intermediate');
  const [newEstimatedTime, setNewEstimatedTime] = useState('Less than 1 week');
  const [newHoursPerWeek, setNewHoursPerWeek] = useState('');

  // Proposal State
  const [proposalPrice, setProposalPrice] = useState('450000');
  const [proposalTimeline, setProposalTimeline] = useState('14');
  const [proposalMsg, setProposalMsg] = useState('');

  const userSkills = useMemo(() => {
    const profile = talentList.find(t => t.id === currentUser?.id || t.user_id === currentUser?.id);
    return (profile?.skills || currentUser?.skills || ['React', 'Node.js', 'TypeScript', 'Figma']).map(s =>
      s.toLowerCase()
    );
  }, [talentList, currentUser]);

  const activeFilterCount = countActiveFilters(appliedFilters);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const canApplyFilters = feedTab === 'BEST_MATCHES' || feedTab === 'MOST_RECENT';

    const base = jobsList.filter(job => {
      if (feedTab === 'PINNED' && !pinnedJobIds.includes(job.id)) return false;
      if (feedTab === 'INVITES') {
        const targetIds = showArchivedInvites ? archivedInviteIds : invitedJobIds;
        if (!targetIds.includes(job.id)) return false;
      }
      if (q) {
        const matchTitle = job.title.toLowerCase().includes(q);
        const matchDesc = job.description.toLowerCase().includes(q);
        const matchSkill = job.skills.some(s => s.toLowerCase().includes(q));
        if (!matchTitle && !matchDesc && !matchSkill) return false;
      }

      if (canApplyFilters && activeFilterCount > 0) {
        if (
          appliedFilters.currencies.length > 0 &&
          !appliedFilters.currencies.includes(job.budget.currency)
        ) {
          return false;
        }

        const scorecard = getClientScorecard(job.client_id, job.client_name);
        const isVerified =
          job.payment_verified !== undefined
            ? job.payment_verified
            : scorecard.pays_on_time_percentage >= 80;

        if (appliedFilters.paymentVerified && !isVerified) {
          return false;
        }

        if (appliedFilters.previousClients) {
          const workedTogether = projectsList.some(
            p =>
              p.client_id === job.client_id &&
              (p.talent_id === currentUser?.id || p.scout_id === currentUser?.id)
          );
          if (!workedTogether) return false;
        }

        if (appliedFilters.experience.length > 0) {
          const level =
            job.experience_level ||
            (/senior|lead|architect|principal|staff|enterprise/i.test(job.title)
              ? 'Expert'
              : /junior|entry|beginner|intern/i.test(job.title)
                ? 'Beginner'
                : 'Intermediate');
          const normalized = level === 'Beginner' ? 'Entry level' : level;
          if (!appliedFilters.experience.includes(normalized)) return false;
        }

        if (appliedFilters.proposals.length > 0) {
          const n = job.proposals_count;
          const matchesProposal = appliedFilters.proposals.some(range => {
            if (range === 'Fewer than 5') return n < 5;
            if (range === '5 to 10') return n >= 5 && n <= 10;
            if (range === '10 to 15') return n >= 10 && n <= 15;
            if (range === '15 to 20') return n >= 15 && n <= 20;
            if (range === '20 to 50') return n >= 20 && n <= 50;
            return false;
          });
          if (!matchesProposal) return false;
        }

        if (appliedFilters.jobTypes.length > 0) {
          const isHourly =
            job.job_type === 'HOURLY' ||
            (!job.job_type && /hour|hr|retainer/i.test(`${job.title} ${job.description}`));
          const jobType = isHourly ? 'Hourly' : 'Fixed-price';
          if (!appliedFilters.jobTypes.includes(jobType)) return false;
        }

        if (appliedFilters.hoursPerWeek.length > 0) {
          if (!job.hours_per_week || !appliedFilters.hoursPerWeek.includes(job.hours_per_week)) {
            return false;
          }
        }

        if (appliedFilters.clientHistory.length > 0) {
          const hires = scorecard.total_funded_projects;
          const matchesHires = appliedFilters.clientHistory.some(bucket => {
            if (bucket === 'No hires') return hires === 0;
            if (bucket === '1 to 9 hires') return hires >= 1 && hires <= 9;
            if (bucket === '10+ hires') return hires >= 10;
            return false;
          });
          if (!matchesHires) return false;
        }

        if (appliedFilters.jobDuration.length > 0) {
          const est =
            job.estimated_time ||
            (/3 day|5 day|week/i.test(job.deadline)
              ? 'Less than 1 week'
              : /14|2 week|21/i.test(job.deadline)
                ? '1 to 4 weeks'
                : /30|month/i.test(job.deadline)
                  ? '1 to 3 months'
                  : '1 to 4 weeks');
          if (!appliedFilters.jobDuration.includes(est)) return false;
        }

        if (appliedFilters.clientLocations.length > 0) {
          const matchesLoc = appliedFilters.clientLocations.some(
            loc =>
              job.client_country.toLowerCase() === loc.toLowerCase() ||
              job.country_preference.toLowerCase() === loc.toLowerCase()
          );
          if (!matchesLoc) return false;
        }

        if (
          appliedFilters.categories.length > 0 &&
          !appliedFilters.categories.includes(job.category)
        ) {
          return false;
        }
      }

      return true;
    });

    if (feedTab === 'MOST_RECENT') {
      return [...base].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }

    if (feedTab === 'BEST_MATCHES') {
      const scoreJob = (job: Job) => {
        const skillMatches = job.skills.filter(s =>
          userSkills.some(us => s.toLowerCase().includes(us) || us.includes(s.toLowerCase()))
        ).length;
        const countryMatch =
          currentUser?.country &&
          (job.country_preference === 'Africa-wide' ||
            job.country_preference.toLowerCase().includes(currentUser.country.toLowerCase()))
            ? 2
            : 0;
        const inviteBonus = invitedJobIds.includes(job.id) ? 2 : 0;
        const lowCompetition = Math.max(0, 10 - job.proposals_count) * 0.2;
        return skillMatches * 3 + countryMatch + inviteBonus + lowCompetition;
      };
      return [...base].sort((a, b) => scoreJob(b) - scoreJob(a));
    }

    return base;
  }, [
    jobsList,
    feedTab,
    pinnedJobIds,
    invitedJobIds,
    archivedInviteIds,
    showArchivedInvites,
    searchQuery,
    userSkills,
    currentUser,
    appliedFilters,
    activeFilterCount,
    getClientScorecard,
    projectsList
  ]);

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    postJob({
      client_id: currentUser ? currentUser.id : 'user-client-kenya',
      client_name: currentUser ? `${currentUser.first_name} ${currentUser.last_name}` : 'David Kamau',
      client_country: currentUser ? currentUser.country : 'Kenya',
      title: newTitle,
      category: newCategory,
      description: newDesc,
      skills: newSkills.split(',').map(s => s.trim()).filter(Boolean),
      budget: createMoney(parseFloat(newBudget) || 300000, newCurrency),
      country_preference: newCountryPref,
      experience_level: newExperienceLevel,
      estimated_time: newEstimatedTime,
      hours_per_week: newHoursPerWeek || undefined,
      payment_verified: true,
      remote: true
    });

    setShowPostJobModal(false);
    showToast('Job Published!', 'Your job is now open for proposals from talent across Africa.');
  };

  const currentPriceMoney = createMoney(
    parseFloat(proposalPrice) || 450000,
    selectedJobForProposal ? selectedJobForProposal.budget.currency : 'NGN'
  );
  const proposalBreakdown = calculateProposalJobBreakdown(currentPriceMoney);

  const handleSubmitProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJobForProposal) return;

    if (!currentUser) {
      login('amaka@refeir.africa');
    }

    const baseTalent = talentList.find(t => t.id === currentUser?.id || t.user_id === currentUser?.id) || talentList[0];
    const talentUser = {
      ...baseTalent,
      starting_price: currentPriceMoney
    };

    createProject({
      title: `${selectedJobForProposal.title} (Proposal Hire)`,
      talent: talentUser,
      client: {
        id: selectedJobForProposal.client_id,
        name: selectedJobForProposal.client_name,
        country: selectedJobForProposal.client_country
      },
      amount: currentPriceMoney,
      origin: 'PROPOSAL_HIRE',
      is_proposal_hire: true
    });

    try {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    } catch (err) {}

    setSelectedJobForProposal(null);
    showToast(
      'Proposal Dispatched to Client!',
      `Fee rule applied: 5% client + 5% talent fee deducted upon final milestone release. All chatting must remain on Refeir.`,
      'SUCCESS'
    );
  };

  const activeRole = currentUser?.active_role;
  const isClient = activeRole === 'CLIENT';
  const isScout = activeRole === 'SCOUT';
  const isAgency = activeRole === 'AGENCY';
  const canPostJob = isClient || activeRole === 'ADMIN';

  const scoutId = currentUser?.id || 'user-sarah';
  const scoutFullName = currentUser ? `${currentUser.first_name} ${currentUser.last_name}` : 'Sarah Adeyemi';
  const myScoutReferrals = referralsList.filter(r => r.scout_id === scoutId);
  const activeScoutReferralsCount = myScoutReferrals.filter(
    r => r.status === 'ACTIVE' || r.status === 'HIRED' || r.status === 'FUNDED'
  ).length;
  const myClientProjectsCount = projectsList.filter(
    p => p.client_id === userKey || p.client_id === 'user-client-kenya'
  ).length;

  const handleCopyScoutIntroLink = () => {
    const intro = generateClientIntroLink(scoutId, scoutFullName);
    try {
      navigator.clipboard.writeText(intro.link);
    } catch {}
    showToast(
      'Client Intro Link Copied!',
      'Share with hiring managers to earn monthly Airfee Tokens & 10% referral commissions.',
      'SUCCESS'
    );
  };

  const feedTabs: { id: FeedTab; label: string; count?: number }[] = isClient
    ? [
        { id: 'BEST_MATCHES', label: 'For You' },
        { id: 'MOST_RECENT', label: 'Top rated' },
        { id: 'PINNED', label: 'Saved talent', count: pinnedJobIds.length },
        { id: 'INVITES', label: 'Agencies' }
      ]
    : isScout
      ? [
          { id: 'BEST_MATCHES', label: 'For You' },
          { id: 'MOST_RECENT', label: 'Latest' },
          { id: 'PINNED', label: 'Pinned briefs', count: pinnedJobIds.length },
          { id: 'INVITES', label: 'Client requests', count: invitedJobIds.length }
        ]
      : isAgency
        ? [
            { id: 'BEST_MATCHES', label: 'For You' },
            { id: 'MOST_RECENT', label: 'Latest' },
            { id: 'PINNED', label: 'Pinned briefs', count: pinnedJobIds.length },
            { id: 'INVITES', label: 'Agency invites', count: invitedJobIds.length }
          ]
        : [
            { id: 'BEST_MATCHES', label: 'For You' },
            { id: 'MOST_RECENT', label: 'Latest' },
            { id: 'PINNED', label: 'Pinned jobs', count: pinnedJobIds.length },
            { id: 'INVITES', label: 'Invites', count: invitedJobIds.length }
          ];

  const filteredTalent = useMemo(() => {
    if (!isClient) return [];
    const q = searchQuery.trim().toLowerCase();
    let list = talentList.filter(t => {
      if (!q) return true;
      return (
        t.full_name.toLowerCase().includes(q) ||
        t.headline.toLowerCase().includes(q) ||
        t.bio.toLowerCase().includes(q) ||
        t.country_name.toLowerCase().includes(q) ||
        t.skills.some(s => s.toLowerCase().includes(q))
      );
    });
    if (feedTab === 'PINNED') {
      list = list.filter(t => pinnedJobIds.includes(t.id));
    } else if (feedTab === 'INVITES') {
      list = list.filter(
        t =>
          t.headline.toLowerCase().includes('agency') ||
          t.headline.toLowerCase().includes('studio') ||
          t.bio.toLowerCase().includes('agency') ||
          t.is_pro
      );
    } else if (feedTab === 'MOST_RECENT') {
      list = [...list].sort((a, b) => b.rating - a.rating || b.reviews_count - a.reviews_count);
    }
    return list;
  }, [isClient, talentList, searchQuery, feedTab, pinnedJobIds]);

  const displayName = currentUser
    ? `${currentUser.first_name} ${currentUser.last_name ? `${currentUser.last_name.charAt(0)}.` : ''}`.trim()
    : 'Refeir Member';

  const profileInitials = currentUser
    ? `${currentUser.first_name?.charAt(0) || ''}${currentUser.last_name?.charAt(0) || ''}`.toUpperCase() || 'R'
    : 'R';

  const primaryHeadline =
    currentUser?.headline ||
    (activeRole === 'CLIENT'
      ? 'Client • Trust Vault Escrow'
      : activeRole === 'SCOUT'
        ? 'Verified Refeir Scout'
        : activeRole === 'AGENCY'
          ? 'Verified Refeir Agency'
          : `${userSkills.slice(0, 2).map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' | ') || 'Talent'}...`);

  const tourRoleLabel = isClient
    ? 'Client'
    : isScout
      ? 'Scout'
      : isAgency
        ? 'Agency'
        : 'Talent';

  const tourStorageKey = `refeir_jobs_tour_done_${userKey}_${activeRole || 'GUEST'}`;
  const [showTour, setShowTour] = useState<boolean>(() => {
    try {
      return localStorage.getItem(tourStorageKey) !== '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      setShowTour(localStorage.getItem(tourStorageKey) !== '1');
    } catch {}
  }, [tourStorageKey]);

  const finishTour = () => {
    setShowTour(false);
    try {
      localStorage.setItem(tourStorageKey, '1');
    } catch {}
  };

  useEffect(() => {
    if (showTour || !showFilterHint) {
      setFilterHintReady(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setFilterHintReady(true);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [showTour, showFilterHint]);

  const tourSteps: SpotlightStep[] = useMemo(
    () => [
      {
        id: 'rail',
        target: '[data-tour="rail-nav"]',
        title: 'Your workspace navigation rail',
        description: isClient
          ? 'Jump between Home, Chats, Jobs, Deals, Payments, Refrica AI, and your account switcher from this left rail.'
          : isScout
            ? 'Navigate between Home, Chats, Network, Deals, Payments, Refrica AI, and your scout tools from this rail.'
            : isAgency
              ? 'Switch seamlessly between Home, Chats, Gigs, Deals, Payments, Refrica AI, and your agency profile.'
              : 'Move effortlessly between Home, Chats, Gigs, Deals, Payments, Refrica AI, and your profile settings.',
        icon: <Compass size={18} />,
        placement: 'right'
      },
      {
        id: 'hero',
        target: '[data-tour="hero"]',
        title: isClient
          ? 'Launch escrow-protected briefs'
          : isScout
            ? 'Your scout command deck'
            : isAgency
              ? 'Win multi-seat agency contracts'
              : 'Stand out & get hired faster',
        description: isClient
          ? 'Post a contract, request a vetted shortlist via Refeir Desk, or review Trust Vault USD escrow protection right here.'
          : isScout
            ? 'Share your verified scout links, track brief demand, and earn guaranteed commissions on every successful placement.'
            : isAgency
              ? 'Highlight your agency roster, explore Refeir Pro insights, and pitch enterprise briefs with Trust Vault protection.'
              : 'Discover Boosted Proposals, Refeir Pro bid insights, and 5% direct contract protection in your rotating highlights.',
        icon: <Compass size={18} />,
        placement: 'bottom'
      },
      {
        id: 'search',
        target: '[data-tour="search"]',
        title: isClient ? 'Instant talent & agency search' : 'Instant brief search',
        description: isClient
          ? 'Search vetted specialists and agencies by skill, role, or country in real time.'
          : 'Search active contracts and briefs by stack, skill, or keyword in real time.',
        icon: <Search size={18} />,
        placement: 'bottom'
      },
      {
        id: 'tabs-filters',
        target: '[data-tour="tabs-filters"]',
        title: 'Feed views & precision filters',
        description: isClient
          ? 'Switch between For You, Top rated, Saved talent, and Agencies—or open Filters to narrow down.'
          : 'Switch between For You, Latest, Pinned jobs, and Invites—or open Filters for rate, location, and client history.',
        icon: <SlidersHorizontal size={18} />,
        placement: 'bottom'
      },
      {
        id: 'feed',
        target: '[data-tour="feed"]',
        title: isClient ? 'Review profiles & hire directly' : 'Curated opportunities feed',
        description: isClient
          ? 'Inspect verified credentials, ratings, and localized rates—then hire directly or refer talent in one click.'
          : 'See client verification, proposal activity, and localized rates. Pin favorites or click Apply now to submit your proposal.',
        icon: <Briefcase size={18} />,
        placement: 'top'
      },
      {
        id: 'sidebar-profile',
        target: '[data-tour="sidebar-profile"]',
        title: isClient
          ? 'Company profile & verification'
          : isScout
            ? 'Scout profile & active status'
            : isAgency
              ? 'Agency profile & visibility'
              : 'Your profile & visibility',
        description: isClient
          ? 'Keep your company verification and profile complete so top talent and agencies respond faster.'
          : isAgency
            ? 'Check your agency visibility and profile completion to win higher-value team briefs.'
            : 'Track your profile completion and visibility so clients and scouts can discover you effortlessly.',
        icon: <CheckCircle2 size={18} />,
        placement: 'left'
      },
      {
        id: 'sidebar-tools',
        target: '[data-tour="sidebar-tools"]',
        title: isClient ? 'Quick hiring & concierge tools' : 'Control your live availability',
        description: isClient
          ? 'Post a new job, jump into active contracts, or request a curated shortlist from Refeir Desk anytime.'
          : isScout
            ? 'Toggle your sourcing status and boost your scout profile so clients and talent can reach you first.'
            : isAgency
              ? 'Manage retainer availability, team brief status, and agency profile boosts with a single tap.'
              : 'Toggle Work Now, Open for work, or Boost your profile to appear higher in client searches.',
        icon: <TrendingUp size={18} />,
        placement: 'left'
      },
      {
        id: 'sidebar-credits',
        target: '[data-tour="sidebar-credits"]',
        title: isClient
          ? 'Trust Vault escrow & billing'
          : isScout
            ? '10% lifetime scout commissions'
            : 'Credits & Refeir Pro',
        description: isClient
          ? 'Fund milestones in USD escrow and open your full Client Dashboard whenever you need deeper analytics.'
          : isScout
            ? 'Monitor your referral pipeline and grab your shareable scout link to earn 10% on verified placements.'
            : 'Track your Refeir Credits balance, inspect wallet details, or upgrade to Refeir Pro for priority access.',
        icon: <ShieldCheck size={18} />,
        placement: 'left'
      }
    ],
    [isClient, isScout, isAgency]
  );

  if (isClient) {
    return <ClientHomeView onNavigate={onNavigate} />;
  }

  const isSearchView =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('view') === 'search';

  return (
    <div className="rf-jb">
      {isSearchView ? (
        <JobSearchView
          jobs={jobsList}
          userCountry={currentUser?.country}
          pinnedJobIds={pinnedJobIds}
          onTogglePin={handleTogglePin}
          onSelectJob={j => (isScout ? setSelectedJobForRefer(j) : setSelectedJobForProposal(j))}
          onBackToFeed={() => onNavigate('/jobs')}
        />
      ) : (
      <div className="rf-jb-layout">
        <div className="rf-jb-main">
          {/* Hero Promo Slideshow */}
          {(() => {
            const heroSlides = [
              {
                id: 'boosted',
                theme: 'is-green',
                eyebrow: isClient
                  ? 'Hire vetted African talent'
                  : isScout
                    ? 'Place vetted talent faster'
                    : isAgency
                      ? 'Win team & enterprise briefs'
                      : 'Get hired faster',
                title: isClient
                  ? 'Post escrow-protected contracts and reach top talent in minutes'
                  : isScout
                    ? 'Match top specialists to active briefs and earn guaranteed scout fees'
                    : isAgency
                      ? 'Showcase your agency roster and land high-value multi-seat contracts 2X faster'
                      : 'Boosted Proposals help top talent stand out and win 2X faster',
                cta: canPostJob ? 'Post a job' : isScout ? 'Share scout link' : isAgency ? 'Manage roster' : 'Learn how',
                action: () =>
                  canPostJob
                    ? setShowPostJobModal(true)
                    : isScout
                      ? onNavigate('/scout-links')
                      : isAgency
                        ? onNavigate('/account/profile')
                        : onNavigate('/pricing')
              },
              {
                id: 'insights',
                theme: 'is-dark',
                eyebrow: isClient
                  ? 'Refeir Desk Concierge'
                  : isScout
                    ? 'Scout Commission Insights'
                    : 'Gain a winning edge',
                title: isClient
                  ? 'Need a curated shortlist? Let Refeir Scouts source & vet specialists for your brief'
                  : isScout
                    ? 'Track live brief demand, client budgets & placement velocity with Refeir Pro'
                    : 'Unlock proposal insights on applicants, bids, and hiring activity with Refeir Pro',
                cta: isClient ? 'Request shortlist' : 'Learn more',
                action: () => onNavigate(isClient ? '/scout-sourcing' : '/pricing')
              },
              {
                id: 'contracts',
                theme: 'is-dark',
                eyebrow: isClient ? 'USD Escrow & Trust Vault' : 'Direct Contracts & Trust Vault',
                title: isClient
                  ? 'Fund milestones securely with multi-currency settlement and 5% transparent fee.'
                  : 'Keep more of what you earn with a 5% fee and USD escrow protection on Refeir.',
                cta: isClient ? 'View escrow' : isScout ? 'Share scout link' : 'View wallet',
                action: () => onNavigate(isScout ? '/scout-links' : '/wallet')
              }
            ];
            const visibleSlides = heroSlides.filter(s => !dismissedSlideIds.includes(s.id));
            const safeSlideIndex = Math.min(heroSlide, visibleSlides.length - 1);
            const slide = visibleSlides[safeSlideIndex];

            return (
              <section className={`rf-jb-hero ${slide.theme}`} data-tour="hero" aria-label="Refeir highlights">
                {slide.id !== 'boosted' && (
                  <button
                    type="button"
                    className="rf-jb-hero-close"
                    onClick={() => {
                      setDismissedSlideIds(prev => (prev.includes(slide.id) ? prev : [...prev, slide.id]));
                      setHeroSlide(0);
                    }}
                    aria-label={`Dismiss ${slide.eyebrow}`}
                  >
                    <X size={16} />
                  </button>
                )}

                <div className="rf-jb-hero-inner">
                  <div className="rf-jb-hero-copy">
                    <span className="rf-jb-hero-eyebrow">{slide.eyebrow}</span>
                    <h1 className="rf-jb-hero-title">{slide.title}</h1>
                    <button
                      type="button"
                      onClick={slide.action}
                      className="rf-jb-hero-btn"
                    >
                      {slide.cta}
                    </button>
                  </div>

                  <div className="rf-jb-hero-art" aria-hidden="true">
                    {slide.id === 'boosted' && (
                      <div className="rf-jb-hero-stack">
                        <div className="rf-jb-hero-card is-top">
                          <span className="rf-jb-hero-badge">BOOSTED</span>
                          <span className="rf-jb-hero-line is-w70" />
                          <span className="rf-jb-hero-line is-w45" />
                        </div>
                        <div className="rf-jb-hero-card is-mid" />
                        <div className="rf-jb-hero-card is-back" />
                      </div>
                    )}

                    {slide.id === 'insights' && (
                      <div className="rf-jb-hero-insights">
                        <div className="rf-jb-hero-win-bar">
                          <span className="rf-jb-hero-dot is-blue" />
                          <span className="rf-jb-hero-dot is-green" />
                        </div>
                        <div className="rf-jb-hero-win-body">
                          <div className="rf-jb-hero-bars-art">
                            <span className="rf-jb-hero-col is-1" />
                            <span className="rf-jb-hero-col is-2" />
                            <span className="rf-jb-hero-col is-3" />
                          </div>
                          <div className="rf-jb-hero-trend-art">
                            <TrendingUp size={34} strokeWidth={2.6} />
                          </div>
                        </div>
                      </div>
                    )}

                    {slide.id === 'contracts' && (
                      <div className="rf-jb-hero-contract">
                        <div className="rf-jb-hero-contract-sheet">
                          <span className="rf-jb-hero-c-line is-short" />
                          <span className="rf-jb-hero-c-line" />
                          <span className="rf-jb-hero-c-line" />
                          <span className="rf-jb-hero-c-line is-mid" />
                          <span className="rf-jb-hero-c-seal" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {visibleSlides.length > 1 && (
                  <div className="rf-jb-hero-controls">
                    <button
                      type="button"
                      className="rf-jb-hero-pause"
                      onClick={() => setHeroPaused(p => !p)}
                      aria-label={heroPaused ? 'Play slideshow' : 'Pause slideshow'}
                    >
                      {heroPaused ? <Play size={11} /> : <Pause size={11} />}
                    </button>
                    <div className="rf-jb-hero-segments" role="tablist" aria-label="Slide selector">
                      {visibleSlides.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          role="tab"
                          aria-selected={safeSlideIndex === idx}
                          aria-label={`Slide ${idx + 1}: ${s.eyebrow}`}
                          onClick={() => setHeroSlide(idx)}
                          className={`rf-jb-hero-seg ${idx < safeSlideIndex ? 'is-done' : ''} ${safeSlideIndex === idx ? (heroPaused ? 'is-active is-paused' : 'is-active') : ''}`}
                        >
                          <span className="rf-jb-hero-seg-fill" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            );
          })()}

          {/* Mobile Quick Shortcuts above Dismissible Banner (< 768px) */}
          <div className="rf-jb-mobile-shortcuts">
            <button
              type="button"
              className="rf-jb-mobile-shortcut"
              onClick={() =>
                isClient
                  ? setShowPostJobModal(true)
                  : onNavigate(isScout ? '/introductions' : '/proposals')
              }
            >
              <span>
                {isClient
                  ? 'Post a job'
                  : isScout
                    ? 'My referrals'
                    : isAgency
                      ? 'Agency proposals'
                      : 'My proposals'}
              </span>
              <ChevronRight size={18} className="rf-jb-mobile-shortcut-arrow" />
            </button>
            <button
              type="button"
              className="rf-jb-mobile-shortcut"
              onClick={() => onNavigate('/account/profile')}
            >
              <span>{isAgency ? 'Agency profile' : 'My profile'}</span>
              <ChevronRight size={18} className="rf-jb-mobile-shortcut-arrow" />
            </button>
          </div>

          {/* Dismissible Refeir Pro Banner */}
          {showProBanner && !currentUser?.is_pro && (
            <div className="rf-jb-pro-banner" role="region" aria-label="Refeir Pro">
              <div className="rf-jb-pro-main">
                <span className="rf-jb-pro-icon" aria-hidden="true">
                  <Zap size={16} />
                </span>
                <span>
                  {isClient
                    ? 'Unlock priority shortlists, zero concierge fees & team seats with Refeir Pro.'
                    : isScout
                      ? 'Earn 10% lifetime referral commissions on every verified placement.'
                      : isAgency
                        ? 'Land multi-seat retainers and priority enterprise briefs with Refeir Pro.'
                        : 'Stop scrolling job boards—let your dream role ping you first.'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('/pricing')}
                className="rf-jb-pro-cta"
              >
                Join Refeir Pro
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowProBanner(false);
                  try {
                    localStorage.setItem('refeir_jobs_pro_banner_dismissed', '1');
                  } catch {}
                }}
                className="rf-jb-pro-close"
                aria-label="Dismiss banner"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {/* Standalone Search */}
          <div className="rf-jb-search-wrap" data-tour="search">
            <Search size={17} className="rf-jb-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="rf-jb-search"
              placeholder={
                isClient
                  ? 'Search vetted talent, agencies & specialists'
                  : isScout
                    ? 'Search briefs to refer talent'
                    : isAgency
                      ? 'Search team & enterprise briefs'
                      : 'Search for jobs'
              }
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              aria-label={isClient ? 'Search vetted talent' : 'Search jobs'}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="rf-jb-clear"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Feed Tabs + Filter Trigger */}
          <div className="rf-jb-tabs-row" data-tour="tabs-filters">
            <div className="rf-jb-chips" role="tablist" aria-label="Job feed views">
              {feedTabs.map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={feedTab === tab.id}
                  onClick={() => setFeedTab(tab.id)}
                  className={`rf-jb-chip ${feedTab === tab.id ? 'is-active' : ''}`}
                >
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && tab.count > 0 && (
                    <span className="rf-jb-chip-count">({tab.count})</span>
                  )}
                </button>
              ))}
            </div>

            <div className="rf-jb-filter-wrap">
              {showFilterHint && !showTour && filterHintReady && (
                <div className="rf-jb-filter-hint" role="status" aria-label="Job Filters tip">
                  <div className="rf-jb-filter-hint-head">
                    <div className="rf-jb-filter-hint-title-row">
                      <span className="rf-jb-filter-hint-title">Job Filters</span>
                      <span className="rf-jb-filter-hint-badge">New</span>
                    </div>
                    <button
                      type="button"
                      onClick={dismissFilterHint}
                      className="rf-jb-filter-hint-close"
                      aria-label="Dismiss tip"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <p className="rf-jb-filter-hint-text">
                    Find jobs you&apos;re interested in. Narrow down your results by rate, location, client history, and more.
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  dismissFilterHint();
                  setDraftFilters(appliedFilters);
                  setShowFiltersModal(true);
                }}
                className={`rf-jb-filter-btn ${showFiltersModal || activeFilterCount > 0 ? 'is-open' : ''}`}
                aria-expanded={showFiltersModal}
                aria-label="Filters"
              >
                <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <circle cx="6.25" cy="6.5" r="2.5" stroke="currentColor" strokeWidth="1.9" />
                  <path d="M11 6.5H16.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                  <path d="M3.5 13.5H9" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                  <circle cx="13.75" cy="13.5" r="2.5" stroke="currentColor" strokeWidth="1.9" />
                </svg>
                <span className="rf-jb-filter-label">Filters</span>
                {activeFilterCount > 0 && (
                  <span className="rf-jb-filter-count">{activeFilterCount}</span>
                )}
              </button>
            </div>
          </div>

      {/* Main Feed: Talent & Agencies for Clients, Jobs for Talent / Agency / Scout */}
      {isClient ? (
        filteredTalent.length > 0 ? (
          <div className="rf-jb-list" data-tour="feed">
            {filteredTalent.slice(0, visibleCount).map(talent => (
              <TalentCard
                key={talent.id}
                talent={talent}
                onSelect={() => onNavigate('/marketplace')}
                onRefer={() => onNavigate('/marketplace')}
              />
            ))}

            {visibleCount < filteredTalent.length && (
              <div className="rf-jb-load-more-wrap">
                <button
                  type="button"
                  onClick={() => setVisibleCount(c => c + 4)}
                  className="rf-jb-load-more"
                >
                  Load more talent
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="rf-jb-empty">
            <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.0625rem', fontWeight: 700 }}>
              {feedTab === 'PINNED' ? 'No saved talent yet' : 'No talent matches your search'}
            </h3>
            <p style={{ margin: '0 0 1rem', fontSize: '0.875rem', color: 'var(--rf-slate-400)' }}>
              {feedTab === 'PINNED'
                ? 'Explore the marketplace to bookmark vetted specialists and agencies.'
                : 'Try another skill, country, or switch to For You.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFeedTab('BEST_MATCHES');
              }}
              className="rf-btn rf-btn-secondary rf-btn-sm"
            >
              {feedTab === 'PINNED' ? 'Browse For You' : 'Clear search'}
            </button>
          </div>
        )
      ) : filteredJobs.length > 0 ? (
        <div className="rf-jb-list" data-tour="feed">
          {feedTab === 'INVITES' && showArchivedInvites && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--rf-slate-400)' }}>
                Archived invites
              </span>
              <button
                type="button"
                onClick={() => setShowArchivedInvites(false)}
                style={{
                  border: 0,
                  background: 'transparent',
                  color: 'var(--rf-green)',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0,
                  textDecoration: 'underline'
                }}
              >
                Back to active invites
              </button>
            </div>
          )}
          {(feedTab === 'MOST_RECENT' ? filteredJobs.slice(0, visibleCount) : filteredJobs).map(job => (
            <JobCard
              key={job.id}
              job={job}
              onSelect={j => (isScout ? setSelectedJobForRefer(j) : setSelectedJobForProposal(j))}
              isPinned={pinnedJobIds.includes(job.id)}
              onTogglePin={handleTogglePin}
              isInvited={invitedJobIds.includes(job.id)}
              onDeclineInvite={feedTab === 'INVITES' && !showArchivedInvites ? handleDeclineInvite : undefined}
              reaction={jobReactions[job.id]}
              onReact={handleReact}
            />
          ))}

          {feedTab === 'MOST_RECENT' && visibleCount < filteredJobs.length && (
            <div className="rf-jb-load-more-wrap">
              <button
                type="button"
                onClick={() => setVisibleCount(c => c + 4)}
                className="rf-jb-load-more"
              >
                Load more jobs
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="rf-jb-empty">
          <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.0625rem', fontWeight: 700 }}>
            {feedTab === 'PINNED'
              ? 'No pinned jobs yet'
              : feedTab === 'INVITES'
                ? showArchivedInvites
                  ? 'No archived invites'
                  : 'No invites yet'
                : 'No jobs match your search'}
          </h3>
          <p style={{ margin: '0 0 1rem', fontSize: '0.875rem', color: 'var(--rf-slate-400)' }}>
            {feedTab === 'PINNED'
              ? 'Tap the bookmark icon on any job to save it here.'
              : feedTab === 'INVITES'
                ? "Clients can invite you to apply when your profile matches what they're looking for."
                : 'Try another keyword or switch to For You.'}
          </p>
          {feedTab === 'INVITES' ? (
            <button
              type="button"
              onClick={() => setShowArchivedInvites(v => !v)}
              style={{
                border: 0,
                background: 'transparent',
                color: 'var(--rf-green)',
                fontSize: '0.875rem',
                fontWeight: 700,
                cursor: 'pointer',
                textDecoration: 'underline',
                padding: '0.25rem 0.5rem'
              }}
            >
              {showArchivedInvites ? 'Back to active invites' : 'View archived invites'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFeedTab('BEST_MATCHES');
              }}
              className="rf-btn rf-btn-secondary rf-btn-sm"
            >
              {feedTab === 'PINNED' ? 'Browse For You' : 'Clear search'}
            </button>
          )}
        </div>
      )}
        </div>

        {/* Desktop Right Sidebar */}
        <aside className="rf-jb-sidebar" aria-label="Profile and availability">
          {/* Card 1: Profile Card */}
          <div className="rf-jb-side-card" data-tour="sidebar-profile">
            <div
              className="rf-jb-side-profile"
              role="button"
              tabIndex={0}
              onClick={() => onNavigate('/account/profile')}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onNavigate('/account/profile');
                }
              }}
              style={{ cursor: 'pointer' }}
            >
              <div className="rf-jb-side-avatar">
                {currentUser?.avatar_url ? (
                  <img src={currentUser.avatar_url} alt={displayName} />
                ) : (
                  <span>{profileInitials}</span>
                )}
                <span className="rf-jb-side-online" aria-hidden="true" />
              </div>
              <div className="rf-jb-side-who">
                <div className="rf-jb-side-name">{displayName}</div>
                <div className="rf-jb-side-role">{primaryHeadline}</div>
              </div>
            </div>

            <div className="rf-jb-side-vis">
              <span>
                {isClient
                  ? 'Company profile'
                  : isScout
                    ? 'Scout status'
                    : isAgency
                      ? 'Agency visibility'
                      : 'Profile visibility'}
              </span>
              <span className="rf-jb-side-vis-val">
                {isClient ? 'Verified' : isScout ? 'Active' : 'Public'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/account/profile')}
              className="rf-jb-side-link"
            >
              {isClient
                ? 'Manage company profile'
                : isAgency
                  ? 'Complete agency profile'
                  : 'Complete your profile'}
            </button>

            <div className="rf-jb-side-progress-row">
              <div className="rf-jb-side-progress-track">
                <div className="rf-jb-side-progress-fill" style={{ width: '100%' }} />
              </div>
              <span className="rf-jb-side-progress-pct">100% Complete</span>
            </div>
          </div>

          {/* Card 2: Role-Specific Actions / Availability */}
          {isClient ? (
            <div className="rf-jb-side-card" data-tour="sidebar-tools">
              <h2 className="rf-jb-side-title">Hiring tools</h2>
              <div className="rf-jb-side-toggles">
                <button
                  type="button"
                  onClick={() => setShowPostJobModal(true)}
                  className="rf-jb-side-toggle-row"
                >
                  <span className="rf-jb-side-toggle-label">
                    <Plus size={14} />
                    <span>Post a new job</span>
                  </span>
                  <span className="rf-jb-side-toggle-right">
                    <ChevronRight size={14} />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/orders?tab=active')}
                  className="rf-jb-side-toggle-row"
                >
                  <span className="rf-jb-side-toggle-label">
                    <Briefcase size={14} />
                    <span>Active contracts</span>
                  </span>
                  <span className="rf-jb-side-toggle-right">
                    <span className={`rf-jb-side-pill ${myClientProjectsCount > 0 ? 'is-on' : ''}`}>
                      {myClientProjectsCount}
                    </span>
                    <ChevronRight size={14} />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/scout-sourcing')}
                  className="rf-jb-side-toggle-row"
                >
                  <span className="rf-jb-side-toggle-label">
                    <CheckCircle2 size={14} />
                    <span>Refeir Desk concierge</span>
                  </span>
                  <span className="rf-jb-side-toggle-right">
                    <ChevronRight size={14} />
                  </span>
                </button>
              </div>
            </div>
          ) : isScout ? (
            <div className="rf-jb-side-card" data-tour="sidebar-tools">
              <h2 className="rf-jb-side-title">Scout quick actions</h2>
              <div className="rf-jb-side-toggles">
                <button
                  type="button"
                  onClick={handleCopyScoutIntroLink}
                  className="rf-jb-side-toggle-row"
                >
                  <span className="rf-jb-side-toggle-label">
                    <Copy size={14} />
                    <span>Copy client intro link</span>
                  </span>
                  <span className="rf-jb-side-toggle-right">
                    <ChevronRight size={14} />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/introductions')}
                  className="rf-jb-side-toggle-row"
                >
                  <span className="rf-jb-side-toggle-label">
                    <Users size={14} />
                    <span>Introduce a client</span>
                  </span>
                  <span className="rf-jb-side-toggle-right">
                    <ChevronRight size={14} />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/scout-links')}
                  className="rf-jb-side-toggle-row"
                >
                  <span className="rf-jb-side-toggle-label">
                    <TrendingUp size={14} />
                    <span>Active referrals</span>
                  </span>
                  <span className="rf-jb-side-toggle-right">
                    <span className={`rf-jb-side-pill ${activeScoutReferralsCount > 0 ? 'is-on' : ''}`}>
                      {activeScoutReferralsCount}
                    </span>
                    <ChevronRight size={14} />
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rf-jb-side-card" data-tour="sidebar-tools">
              <h2 className="rf-jb-side-title">
                {isAgency ? 'Agency capacity' : 'Reach more clients'}
              </h2>

              <div className="rf-jb-side-toggles">
                <button
                  type="button"
                  onClick={() =>
                    toggleAvailability(
                      'workNow',
                      isAgency ? 'Accepting retainers' : 'Work Now'
                    )
                  }
                  className="rf-jb-side-toggle-row"
                >
                  <span className="rf-jb-side-toggle-label">
                    <Clock size={14} />
                    <span>{isAgency ? 'Accepting retainers' : 'Work Now'}</span>
                  </span>
                  <span className="rf-jb-side-toggle-right">
                    <span className={`rf-jb-side-pill ${availabilityToggles.workNow ? 'is-on' : ''}`}>
                      {availabilityToggles.workNow ? 'On' : 'Off'}
                    </span>
                    <Pencil size={13} />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    toggleAvailability(
                      'openForWork',
                      isAgency ? 'Open for team briefs' : 'Open for work'
                    )
                  }
                  className="rf-jb-side-toggle-row"
                >
                  <span className="rf-jb-side-toggle-label">
                    <CheckCircle2 size={14} />
                    <span>{isAgency ? 'Open for team briefs' : 'Open for work'}</span>
                  </span>
                  <span className="rf-jb-side-toggle-right">
                    <span className={`rf-jb-side-pill ${availabilityToggles.openForWork ? 'is-on' : ''}`}>
                      {availabilityToggles.openForWork ? 'On' : 'Off'}
                    </span>
                    <Pencil size={13} />
                  </span>
                </button>

                {isAgency ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('/account/profile')}
                    className="rf-jb-side-toggle-row"
                  >
                    <span className="rf-jb-side-toggle-label">
                      <Users size={14} />
                      <span>Manage team & roster</span>
                    </span>
                    <span className="rf-jb-side-toggle-right">
                      <ChevronRight size={14} />
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleAvailability('boostProfile', 'Boost your profile')}
                    className="rf-jb-side-toggle-row"
                  >
                    <span className="rf-jb-side-toggle-label">
                      <TrendingUp size={14} />
                      <span>Boost your profile</span>
                    </span>
                    <span className="rf-jb-side-toggle-right">
                      <span className={`rf-jb-side-pill ${availabilityToggles.boostProfile ? 'is-on' : ''}`}>
                        {availabilityToggles.boostProfile ? 'On' : 'Off'}
                      </span>
                      <Pencil size={13} />
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Card 3: Escrow / Commission / Credits Card */}
          <div className="rf-jb-side-card" data-tour="sidebar-credits">
            <div className="rf-jb-side-credits-head">
              <span className="rf-jb-side-title" style={{ margin: 0 }}>
                {isClient
                  ? 'Escrow & Billing'
                  : isScout
                    ? 'Scout Commission: 10%'
                    : isAgency
                      ? `Agency Credits: ${currentUser?.is_pro ? 'Pro' : '20'}`
                      : `Refeir Credits: ${currentUser?.is_pro ? 'Pro' : '20'}`}
              </span>
            </div>
            <div className="rf-jb-side-credits-links">
              <button
                type="button"
                onClick={() =>
                  onNavigate(isClient ? '/wallet' : isScout ? '/scout-links' : '/wallet')
                }
                className="rf-jb-side-link"
              >
                {isClient ? 'Fund escrow' : isScout ? 'View referrals' : 'View details'}
              </button>
              <span className="rf-jb-side-sep" aria-hidden="true">|</span>
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    isClient
                      ? '/dashboards'
                      : isScout
                        ? '/dashboard/scout'
                        : '/pricing'
                  )
                }
                className="rf-jb-side-link"
              >
                {isClient
                  ? 'Client Dashboard'
                  : isScout
                    ? 'Scout Dashboard'
                    : currentUser?.is_pro
                      ? 'Manage Pro'
                      : 'Get Refeir Pro'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowTour(true)}
            className="rf-jb-tour-trigger"
          >
            <Compass size={15} />
            <span>Take a quick tour</span>
          </button>
        </aside>
      </div>
      )}

      {/* Post a Job Modal */}
      {showPostJobModal && (
        <div className="rf-modal-backdrop" onClick={() => setShowPostJobModal(false)}>
          <div className="rf-modal-content" onClick={e => e.stopPropagation()} style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: isDark ? '#FFFFFF' : '#122B1A', margin: 0 }}>
                  Post a New Project Requirement
                </h3>
                <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B', margin: '4px 0 0 0' }}>
                  Reach vetted African talent with Trust Vault milestone escrow.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowPostJobModal(false)}
                aria-label="Close"
                style={{
                  width: '36px',
                  height: '36px',
                  minWidth: '36px',
                  minHeight: '36px',
                  borderRadius: '10px',
                  border: 'none',
                  background: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(18, 43, 26, 0.05)',
                  color: isDark ? '#94A3B8' : '#475569',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(18, 43, 26, 0.1)';
                  e.currentTarget.style.color = isDark ? '#FFFFFF' : '#122B1A';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(18, 43, 26, 0.05)';
                  e.currentTarget.style.color = isDark ? '#94A3B8' : '#475569';
                }}
              >
                <X size={20} strokeWidth={2.2} style={{ flexShrink: 0 }} />
              </button>
            </div>

            <form onSubmit={handleCreateJob}>
              <div className="rf-form-group">
                <label className="rf-label">Project Title</label>
                <input
                  type="text"
                  required
                  className="rf-input"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Senior Mobile Engineer for Cross-Border Payments App"
                />
              </div>

              <div className="rf-form-group">
                <label className="rf-label">Category</label>
                <select className="rf-select" value={newCategory} onChange={e => setNewCategory(e.target.value)}>
                  <option value="Development & Tech">Development & Tech</option>
                  <option value="Design & Creative">Design & Creative</option>
                  <option value="AI & Data Science">AI & Data Science</option>
                  <option value="Marketing & Sales">Marketing & Sales</option>
                </select>
              </div>

              <div className="rf-form-group">
                <label className="rf-label">Project Description</label>
                <textarea
                  required
                  className="rf-textarea"
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  placeholder="Describe deliverables, required tech stack, and timeline..."
                />
              </div>

              <div className="rf-form-group">
                <label className="rf-label">Required Skills (Comma-separated)</label>
                <input
                  type="text"
                  className="rf-input"
                  value={newSkills}
                  onChange={e => setNewSkills(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                <div className="rf-form-group">
                  <label className="rf-label">Budget (Major Units)</label>
                  <input
                    type="number"
                    required
                    className="rf-input"
                    value={newBudget}
                    onChange={e => setNewBudget(e.target.value)}
                  />
                </div>

                <div className="rf-form-group">
                  <label className="rf-label">Currency</label>
                  <select className="rf-select" value={newCurrency} onChange={e => setNewCurrency(e.target.value)}>
                    <option value="NGN">NGN (₦)</option>
                    <option value="GHS">GHS (GH₵)</option>
                    <option value="KES">KES (KSh)</option>
                    <option value="ZAR">ZAR (R)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: '1rem' }}>
                <div className="rf-form-group">
                  <label className="rf-label">Experience Level</label>
                  <select
                    className="rf-select"
                    value={newExperienceLevel}
                    onChange={e => setNewExperienceLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Expert')}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Expert">Expert</option>
                  </select>
                </div>

                <div className="rf-form-group">
                  <label className="rf-label">Est. Time</label>
                  <select
                    className="rf-select"
                    value={newEstimatedTime}
                    onChange={e => setNewEstimatedTime(e.target.value)}
                  >
                    <option value="Less than 1 week">Less than 1 week</option>
                    <option value="1 to 4 weeks">1 to 4 weeks</option>
                    <option value="1 to 3 months">1 to 3 months</option>
                    <option value="3+ months">3+ months</option>
                  </select>
                </div>
              </div>

              <div className="rf-grid-2">
                <div className="rf-form-group">
                  <label className="rf-label">Hours per week (Optional)</label>
                  <select
                    className="rf-select"
                    value={newHoursPerWeek}
                    onChange={e => setNewHoursPerWeek(e.target.value)}
                  >
                    <option value="">Not specified</option>
                    <option value="Less than 30 hrs/week">Less than 30 hrs/week</option>
                    <option value="30+ hrs/week">30+ hrs/week</option>
                  </select>
                </div>

                <div className="rf-form-group">
                  <label className="rf-label">Geographic Preference</label>
                  <select className="rf-select" value={newCountryPref} onChange={e => setNewCountryPref(e.target.value)}>
                    <option value="Africa-wide">Africa-wide (All Countries)</option>
                    <option value="West Africa">West Africa</option>
                    <option value="East Africa">East Africa</option>
                    <option value="Southern Africa">Southern Africa</option>
                    <option value="North Africa">North Africa</option>
                    <option value="Central Africa">Central Africa</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowPostJobModal(false)} className="rf-btn rf-btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="rf-btn rf-btn-primary" style={{ flex: 1 }}>
                  Publish Job
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submit Proposal Modal with 5%+5% Fee Split & In-Platform Chat Rule */}
      {selectedJobForProposal && (
        <div className="rf-modal-backdrop" onClick={() => setSelectedJobForProposal(null)}>
          <div
            className="rf-modal-content"
            onClick={e => e.stopPropagation()}
            style={{
              maxWidth: '620px',
              padding: 0,
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              borderRadius: '20px'
            }}
          >
            {/* Header (Pinned) */}
            <div
              style={{
                padding: '1.25rem 1.75rem',
                borderBottom: isDark ? '1px solid var(--rf-bg-card-border)' : '1px solid rgba(18, 43, 26, 0.08)',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '1rem',
                flexShrink: 0,
                background: isDark ? 'var(--rf-bg-card)' : '#FFFFFF'
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: isDark ? '#FFFFFF' : '#122B1A', margin: 0, lineHeight: 1.35 }}>
                  {activeRole === 'SCOUT'
                    ? selectedJobForProposal.title
                    : `Submit Proposal for ${selectedJobForProposal.title}`}
                </h3>
                <p style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', margin: '4px 0 0 0' }}>
                  Client Budget: {formatLocalizedMoney(selectedJobForProposal.budget, currentUser?.country)}
                  {getCurrencyForCountry(currentUser?.country) !== 'USD' &&
                    ` (${formatMoney(getUsdSettlementMoney(selectedJobForProposal.budget))} USD)`}{' '}
                  • Settled strictly in USD • Client: {selectedJobForProposal.client_name} ({selectedJobForProposal.client_country})
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedJobForProposal(null)}
                aria-label="Close"
                style={{
                  width: '36px',
                  height: '36px',
                  minWidth: '36px',
                  minHeight: '36px',
                  borderRadius: '10px',
                  border: 'none',
                  background: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(18, 43, 26, 0.05)',
                  color: isDark ? '#94A3B8' : '#475569',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'all 0.15s ease',
                  marginTop: '2px'
                }}
              >
                <X size={20} strokeWidth={2.2} style={{ flexShrink: 0 }} />
              </button>
            </div>

            {activeRole === 'SCOUT' ? (
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
                <div className="rp-sleek-scroll" style={{ padding: '1.5rem 1.75rem', overflowY: 'auto', flex: 1 }}>
                  <div style={{ marginBottom: '1.25rem' }}>
                    <ClientReputationScorecard
                      clientId={selectedJobForProposal.client_id}
                      clientName={selectedJobForProposal.client_name}
                    />
                  </div>
                  <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: isDark ? '#CBD5E1' : '#334155', margin: '0 0 1rem' }}>
                    {selectedJobForProposal.description}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                    {selectedJobForProposal.skills.map(skill => (
                      <span key={skill} className="rf-jc-skill">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    padding: '1rem 1.75rem',
                    borderTop: isDark ? '1px solid var(--rf-bg-card-border)' : '1px solid rgba(18, 43, 26, 0.08)',
                    display: 'flex',
                    gap: '0.75rem',
                    background: isDark ? 'var(--rf-bg-card)' : '#FFFFFF',
                    flexShrink: 0
                  }}
                >
                  <button type="button" onClick={() => setSelectedJobForProposal(null)} className="rf-btn rf-btn-secondary" style={{ flex: 1 }}>
                    Close
                  </button>
                  {activeRole === 'SCOUT' && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedJobForProposal(null);
                        onNavigate('/marketplace');
                      }}
                      className="rf-btn rf-btn-primary"
                      style={{ flex: 1 }}
                    >
                      Browse talent to refer
                    </button>
                  )}
                </div>
              </div>
            ) : (
            <form onSubmit={handleSubmitProposal} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
              <div
                className="rp-sleek-scroll"
                style={{
                  padding: '1.5rem 1.75rem',
                  overflowY: 'auto',
                  flex: 1
                }}
              >
                {/* Client Reputation Scorecard Snippet */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <ClientReputationScorecard
                    clientId={selectedJobForProposal.client_id}
                    clientName={selectedJobForProposal.client_name}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
                  <div className="rf-form-group">
                    <label className="rf-label">Proposed Price ({selectedJobForProposal.budget.currency})</label>
                    <input
                      type="number"
                      required
                      className="rf-input"
                      value={proposalPrice}
                      onChange={e => setProposalPrice(e.target.value)}
                    />
                  </div>
                  <div className="rf-form-group">
                    <label className="rf-label">Timeline (Days)</label>
                    <input
                      type="number"
                      required
                      className="rf-input"
                      value={proposalTimeline}
                      onChange={e => setProposalTimeline(e.target.value)}
                    />
                  </div>
                </div>

                {/* 5% Client + 5% Talent Fee Breakdown Card */}
                <div
                  className="rf-card-inner-box"
                  style={{
                    padding: '1rem',
                    marginBottom: '1.25rem',
                    background: isDark ? 'rgba(255, 255, 255, 0.02)' : '#F8FAFC',
                    border: isDark ? '1px solid var(--rf-bg-card-border)' : '1px solid #E2E8F0',
                    borderRadius: '12px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.8125rem', color: isDark ? '#CBD5E1' : '#475569', fontWeight: 600 }}>
                      Client Escrow Total (Amount + 5% Fee):
                    </span>
                    <span style={{ fontSize: '0.875rem', fontWeight: 800, color: isDark ? '#FFFFFF' : '#0F172A' }}>
                      {formatLocalizedMoney(proposalBreakdown.client_total_amount, currentUser?.country)}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.8125rem', color: isDark ? '#A3F55B' : '#15803D', fontWeight: 700 }}>
                      Talent Net Payout (Amount - 5% Success Fee at Final Milestone):
                    </span>
                    <span style={{ fontSize: '0.9375rem', fontWeight: 900, color: isDark ? '#A3F55B' : '#15803D' }}>
                      {formatLocalizedMoney(proposalBreakdown.talent_net_amount, currentUser?.country)}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#64748B', borderTop: isDark ? '1px solid var(--rf-bg-card-border)' : '1px solid #E2E8F0', paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                    All escrow &amp; payment gateway transactions settle strictly in USD (Client Escrow:{' '}
                    <strong>{formatMoney(getUsdSettlementMoney(proposalBreakdown.client_total_amount))} USD</strong> • Talent Net:{' '}
                    <strong>{formatMoney(getUsdSettlementMoney(proposalBreakdown.talent_net_amount))} USD</strong>). Refeir collects 5% from client + 5% from talent upon final milestone release.
                  </div>
                </div>

                <div className="rf-form-group" style={{ marginBottom: '1.25rem' }}>
                  <label className="rf-label">Cover Message & Technical Approach</label>
                  <textarea
                    required
                    rows={4}
                    className="rf-textarea"
                    value={proposalMsg}
                    onChange={e => setProposalMsg(e.target.value)}
                    placeholder="Explain why you are the best fit, relevant past work, and how you will tackle the requirements..."
                  />
                </div>

                {/* Strict In-Platform Chat Rule Banner */}
                <div
                  style={{
                    background: isDark ? 'rgba(239, 68, 68, 0.08)' : '#FEF2F2',
                    border: isDark ? '1px solid rgba(239, 68, 68, 0.35)' : '1px solid #FECACA',
                    borderRadius: '10px',
                    padding: '0.75rem 1rem',
                    marginBottom: '0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem'
                  }}
                >
                  <Lock size={16} color="#EF4444" style={{ flexShrink: 0 }} />
                  <div style={{ fontSize: '0.75rem', color: isDark ? '#FCA5A5' : '#B91C1C', lineHeight: 1.4 }}>
                    <strong style={{ color: isDark ? '#FFFFFF' : '#991B1B' }}>Mandatory Platform Policy:</strong> All chatting, negotiations, and milestone submissions must be done strictly within Refeir to maintain 100% Trust Vault payment protection.
                  </div>
                </div>
              </div>

              {/* Footer Actions (Pinned) */}
              <div
                style={{
                  padding: '1rem 1.75rem',
                  borderTop: isDark ? '1px solid var(--rf-bg-card-border)' : '1px solid rgba(18, 43, 26, 0.08)',
                  display: 'flex',
                  gap: '0.75rem',
                  background: isDark ? 'var(--rf-bg-card)' : '#FFFFFF',
                  flexShrink: 0
                }}
              >
                <button type="button" onClick={() => setSelectedJobForProposal(null)} className="rf-btn rf-btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="rf-btn rf-btn-mint" style={{ flex: 1, gap: '0.5rem', fontWeight: 800 }}>
                  <Send size={15} />
                  <span>Submit Proposal</span>
                </button>
              </div>
            </form>
            )}
          </div>
        </div>
      )}

      {/* Responsive Filters Drawer (Bottom-sheet on mobile, 3-col dialog on desktop) */}
      {showFiltersModal && (
        <div
          className="rf-jb-filter-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rf-jb-filter-title"
          onClick={e => {
            if (e.target === e.currentTarget) setShowFiltersModal(false);
          }}
        >
          <div className="rf-jb-filter-sheet">
            <div className="rf-jb-filter-head">
              <h2 id="rf-jb-filter-title" className="rf-jb-filter-title">
                Filters
              </h2>
              <button
                type="button"
                onClick={() => setShowFiltersModal(false)}
                className="rf-jb-filter-close"
                aria-label="Close filters"
              >
                <X size={16} />
              </button>
            </div>

            <div className="rf-jb-filter-body">
              <div className="rf-jb-filter-note">
                <Info size={16} />
                <span>
                  Filters will only apply to &ldquo;For You,&rdquo; &ldquo;Latest,&rdquo; and &ldquo;Nigerian&rdquo; only searches.
                </span>
              </div>

              {/* Primary 6 Filter Groups */}
              <div className="rf-jb-filter-grid">
                {/* 1. Currency */}
                <div className="rf-jb-filter-group">
                  <h3 className="rf-jb-filter-group-title">Currency</h3>
                  {['NGN', 'GHS', 'KES', 'USD', 'ZAR'].map(ccy => (
                    <label key={ccy} className="rf-jb-check">
                      <input
                        type="checkbox"
                        checked={draftFilters.currencies.includes(ccy)}
                        onChange={() => toggleDraftArray('currencies', ccy)}
                      />
                      <span>{ccy}</span>
                    </label>
                  ))}
                </div>

                {/* 2. Client Info */}
                <div className="rf-jb-filter-group">
                  <h3 className="rf-jb-filter-group-title">Client info</h3>
                  <label className="rf-jb-check">
                    <input
                      type="checkbox"
                      checked={draftFilters.paymentVerified}
                      onChange={e =>
                        setDraftFilters(prev => ({ ...prev, paymentVerified: e.target.checked }))
                      }
                    />
                    <span>Payment verified</span>
                  </label>
                  <label className="rf-jb-check">
                    <input
                      type="checkbox"
                      checked={draftFilters.previousClients}
                      onChange={e =>
                        setDraftFilters(prev => ({ ...prev, previousClients: e.target.checked }))
                      }
                    />
                    <span>My previous clients</span>
                  </label>
                </div>

                {/* 3. Experience */}
                <div className="rf-jb-filter-group">
                  <h3 className="rf-jb-filter-group-title">Experience</h3>
                  {['Entry level', 'Intermediate', 'Expert'].map(lvl => (
                    <label key={lvl} className="rf-jb-check">
                      <input
                        type="checkbox"
                        checked={draftFilters.experience.includes(lvl)}
                        onChange={() => toggleDraftArray('experience', lvl)}
                      />
                      <span>{lvl}</span>
                    </label>
                  ))}
                </div>

                {/* 4. Number of proposals */}
                <div className="rf-jb-filter-group">
                  <h3 className="rf-jb-filter-group-title">Number of proposals</h3>
                  {['Fewer than 5', '5 to 10', '10 to 15', '15 to 20', '20 to 50'].map(range => (
                    <label key={range} className="rf-jb-check">
                      <input
                        type="checkbox"
                        checked={draftFilters.proposals.includes(range)}
                        onChange={() => toggleDraftArray('proposals', range)}
                      />
                      <span>{range}</span>
                    </label>
                  ))}
                </div>

                {/* 5. Job type */}
                <div className="rf-jb-filter-group">
                  <h3 className="rf-jb-filter-group-title">Job type</h3>
                  {['Hourly', 'Fixed-price'].map(jt => (
                    <label key={jt} className="rf-jb-check">
                      <input
                        type="checkbox"
                        checked={draftFilters.jobTypes.includes(jt)}
                        onChange={() => toggleDraftArray('jobTypes', jt)}
                      />
                      <span>{jt}</span>
                    </label>
                  ))}
                </div>

                {/* 6. Client history */}
                <div className="rf-jb-filter-group">
                  <h3 className="rf-jb-filter-group-title">Client history</h3>
                  {['No hires', '1 to 9 hires', '10+ hires'].map(ch => (
                    <label key={ch} className="rf-jb-check">
                      <input
                        type="checkbox"
                        checked={draftFilters.clientHistory.includes(ch)}
                        onChange={() => toggleDraftArray('clientHistory', ch)}
                      />
                      <span>{ch}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Show more / Show less toggle */}
              <button
                type="button"
                onClick={() => setShowMoreFilters(v => !v)}
                className="rf-jb-more-btn"
              >
                <span>{showMoreFilters ? 'Show less filters' : 'Show more filters'}</span>
                {showMoreFilters ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>

              {/* Expanded 7–11 Filter Groups */}
              {showMoreFilters && (
                <div className="rf-jb-filter-grid">
                  {/* 7. Hours per week */}
                  <div className="rf-jb-filter-group">
                    <h3 className="rf-jb-filter-group-title">Hours per week</h3>
                    {['Less than 30 hrs/week', 'More than 30 hrs/week'].map(hpw => (
                      <label key={hpw} className="rf-jb-check">
                        <input
                          type="checkbox"
                          checked={draftFilters.hoursPerWeek.includes(hpw)}
                          onChange={() => toggleDraftArray('hoursPerWeek', hpw)}
                        />
                        <span>{hpw}</span>
                      </label>
                    ))}
                  </div>

                  {/* 8. Project length */}
                  <div className="rf-jb-filter-group">
                    <h3 className="rf-jb-filter-group-title">Project length</h3>
                    {['Less than 1 month', '1 to 3 months', '3 to 6 months', 'More than 6 months'].map(pl => (
                      <label key={pl} className="rf-jb-check">
                        <input
                          type="checkbox"
                          checked={draftFilters.projectLength.includes(pl)}
                          onChange={() => toggleDraftArray('projectLength', pl)}
                        />
                        <span>{pl}</span>
                      </label>
                    ))}
                  </div>

                  {/* 9. Job duration */}
                  <div className="rf-jb-filter-group">
                    <h3 className="rf-jb-filter-group-title">Job duration</h3>
                    {['Less than 1 week', '1 to 4 weeks', '1 to 3 months', '3+ months'].map(jd => (
                      <label key={jd} className="rf-jb-check">
                        <input
                          type="checkbox"
                          checked={draftFilters.jobDuration.includes(jd)}
                          onChange={() => toggleDraftArray('jobDuration', jd)}
                        />
                        <span>{jd}</span>
                      </label>
                    ))}
                  </div>

                  {/* 10. Client location */}
                  <div className="rf-jb-filter-group">
                    <h3 className="rf-jb-filter-group-title">Client location</h3>
                    {['Nigeria', 'Kenya', 'Ghana', 'South Africa', 'United Kingdom', 'United States'].map(loc => (
                      <label key={loc} className="rf-jb-check">
                        <input
                          type="checkbox"
                          checked={draftFilters.clientLocations.includes(loc)}
                          onChange={() => toggleDraftArray('clientLocations', loc)}
                        />
                        <span>{loc}</span>
                      </label>
                    ))}
                  </div>

                  {/* 11. Category */}
                  <div className="rf-jb-filter-group">
                    <h3 className="rf-jb-filter-group-title">Category</h3>
                    {[
                      'Development & Tech',
                      'Design & Creative',
                      'AI & Data Science',
                      'Marketing & Sales'
                    ].map(cat => (
                      <label key={cat} className="rf-jb-check">
                        <input
                          type="checkbox"
                          checked={draftFilters.categories.includes(cat)}
                          onChange={() => toggleDraftArray('categories', cat)}
                        />
                        <span>{cat}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Footer for Mobile & Desktop */}
            <footer className="rf-jb-filter-foot">
              <button
                type="button"
                onClick={() => {
                  setDraftFilters(EMPTY_JOB_FILTERS);
                  setAppliedFilters(EMPTY_JOB_FILTERS);
                }}
                className="rf-btn rf-btn-secondary rf-btn-sm"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => {
                  setAppliedFilters(draftFilters);
                  if (feedTab !== 'BEST_MATCHES' && feedTab !== 'MOST_RECENT') {
                    setFeedTab('BEST_MATCHES');
                  }
                  setShowFiltersModal(false);
                }}
                className="rf-btn rf-btn-primary rf-btn-sm"
              >
                Apply filters
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Complete Your Profile Modal */}
      {showCompleteProfileModal && (
        <div
          className="rf-jb-profile-backdrop"
          onClick={() => setShowCompleteProfileModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="rf-cp-title"
        >
          <div className="rf-jb-profile-modal" onClick={e => e.stopPropagation()}>
            <div className="rf-jb-profile-head">
              <h2 id="rf-cp-title" className="rf-jb-profile-title">
                Complete your profile
              </h2>
              <button
                type="button"
                className="rf-jb-profile-close"
                onClick={() => setShowCompleteProfileModal(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <p className="rf-jb-profile-sub">
              Talent and scouts with complete, quality profiles are <strong>4.5 times</strong> more likely to get hired by clients.
            </p>

            <div className="rf-jb-profile-grid">
              <div className="rf-jb-profile-summary">
                <div className="rf-jb-profile-avatar">
                  {currentUser?.avatar_url ? (
                    <img
                      src={currentUser.avatar_url}
                      alt={`${currentUser.first_name} ${currentUser.last_name}`}
                    />
                  ) : (
                    <span>
                      {(currentUser?.first_name?.charAt(0) || 'R') + (currentUser?.last_name?.charAt(0) || '')}
                    </span>
                  )}
                </div>
                <span className="rf-jb-profile-pct">100% Complete</span>
                <h3 className="rf-jb-profile-done">Well done!</h3>
                <button
                  type="button"
                  className="rf-jb-side-link"
                  style={{ alignSelf: 'center' }}
                  onClick={() => {
                    setShowCompleteProfileModal(false);
                    onNavigate('/profile');
                  }}
                >
                  Learn more
                </button>
              </div>

              <div className="rf-jb-profile-list">
                {[
                  {
                    title: 'Employment history',
                    desc: 'Past job experiences and positions (+10%)',
                    path: '/profile'
                  },
                  {
                    title: 'Video introduction',
                    desc: 'A short 30–60 second intro (+10%)',
                    path: '/profile'
                  },
                  {
                    title: 'Certifications',
                    desc: 'Recognized skills and knowledge (+5%)',
                    path: '/profile'
                  }
                ].map(item => (
                  <button
                    key={item.title}
                    type="button"
                    className="rf-jb-profile-row"
                    onClick={() => {
                      setShowCompleteProfileModal(false);
                      onNavigate(item.path);
                    }}
                  >
                    <div>
                      <div className="rf-jb-profile-row-title">{item.title}</div>
                      <div className="rf-jb-profile-row-desc">{item.desc}</div>
                    </div>
                    <ChevronRight size={18} className="rf-jb-profile-row-arrow" />
                  </button>
                ))}

                <button
                  type="button"
                  className="rf-jb-profile-show-completed"
                  onClick={() => setShowCompletedItems(v => !v)}
                  aria-expanded={showCompletedItems}
                >
                  <span>{showCompletedItems ? 'Hide completed (7)' : 'Show completed (7)'}</span>
                  {showCompletedItems ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>

                {showCompletedItems && (
                  <div className="rf-jb-profile-completed-list">
                    {[
                      'Profile photo uploaded',
                      'Headline & professional bio',
                      'Core skills & categories',
                      'Country & localized rate',
                      'Portfolio deliverables',
                      'Identity verification',
                      'Payout method configured'
                    ].map(doneItem => (
                      <div key={doneItem} className="rf-jb-profile-completed-item">
                        <CheckCircle2 size={15} />
                        <span>{doneItem}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="rf-jb-profile-foot">
              <button
                type="button"
                className="rf-jb-profile-close-btn"
                onClick={() => setShowCompleteProfileModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scout Refer Talent to Brief Modal */}
      {selectedJobForRefer && (
        <div
          className="rf-modal-backdrop"
          onClick={() => {
            setSelectedJobForRefer(null);
            setReferTalentSearch('');
          }}
        >
          <div
            className="rf-modal-content"
            onClick={e => e.stopPropagation()}
            style={{ padding: '1.5rem', maxWidth: 'min(540px, calc(100vw - 1rem))' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ minWidth: 0 }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#108a00', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                  Scout Referral • 10% Commission
                </span>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, margin: '0.25rem 0 0', color: isDark ? '#FFFFFF' : '#122B1A' }}>
                  Refer talent to &ldquo;{selectedJobForRefer.title}&rdquo;
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedJobForRefer(null);
                  setReferTalentSearch('');
                }}
                style={{
                  border: 0,
                  background: 'transparent',
                  color: isDark ? '#94A3B8' : '#64748B',
                  cursor: 'pointer',
                  padding: '0.25rem'
                }}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="rf-jb-search-wrap" style={{ marginBottom: '0.9rem' }}>
              <Search size={16} className="rf-jb-search-icon" aria-hidden="true" />
              <input
                type="text"
                className="rf-jb-search"
                placeholder="Search vetted talent or skills..."
                value={referTalentSearch}
                onChange={e => setReferTalentSearch(e.target.value)}
                aria-label="Search vetted talent to refer"
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '300px', overflowY: 'auto', marginBottom: '1rem' }}>
              {talentList
                .filter(t => {
                  const q = referTalentSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    t.full_name.toLowerCase().includes(q) ||
                    t.headline.toLowerCase().includes(q) ||
                    t.skills.some(s => s.toLowerCase().includes(q))
                  );
                })
                .slice(0, 6)
                .map(talent => (
                  <div
                    key={talent.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.7rem 0.8rem',
                      borderRadius: '12px',
                      border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #E2E8F0',
                      background: isDark ? 'rgba(255,255,255,0.03)' : '#F8FAFC'
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: isDark ? '#FFFFFF' : '#0F172A' }}>
                        {talent.full_name}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: isDark ? '#94A3B8' : '#64748B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {talent.headline}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="rf-btn rf-btn-primary rf-btn-sm"
                      style={{ flexShrink: 0 }}
                      onClick={() => {
                        const code = `${scoutId.slice(-4)}-${talent.id.slice(-4)}-${selectedJobForRefer.id.slice(-4)}`.toUpperCase();
                        const link = `${window.location.origin}/r/${code}`;
                        try {
                          navigator.clipboard.writeText(link);
                        } catch {}
                        showToast(
                          'Referral Link Ready!',
                          `Copied tracked referral link for ${talent.full_name} on "${selectedJobForRefer.title}".`,
                          'SUCCESS'
                        );
                        setSelectedJobForRefer(null);
                        setReferTalentSearch('');
                      }}
                    >
                      Refer &amp; Copy Link
                    </button>
                  </div>
                ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="rf-jb-side-link"
                onClick={() => {
                  setSelectedJobForRefer(null);
                  onNavigate('/scout-links');
                }}
              >
                Manage all scout links
              </button>
              <button
                type="button"
                className="rf-btn rf-btn-secondary rf-btn-sm"
                onClick={() => {
                  setSelectedJobForRefer(null);
                  setReferTalentSearch('');
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <SpotlightTour
        steps={tourSteps}
        isOpen={showTour}
        onClose={finishTour}
        onComplete={finishTour}
        roleLabel={tourRoleLabel}
      />
    </div>
  );
};
