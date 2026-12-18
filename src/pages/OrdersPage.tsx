import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { createMoney, formatLocalizedMoney } from '../data/currencies';
import { CountryFlag } from '../components/common/CountryFlag';
import { ModernSelect } from '../components/common/ModernSelect';
import { FilterIcon } from '../components/common/FilterIcon';
import '../styles/workspace-pages.css';
import {
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleX,
  Clock,
  ExternalLink,
  FilePlus2,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  X
} from 'lucide-react';

interface OrdersPageProps {
  onNavigate: (path: string) => void;
  currentPath?: string;
  defaultSortBy?: 'start_date' | 'end_date' | 'client_name' | 'title' | 'talent_name';
  defaultSortDir?: 'desc' | 'asc';
  defaultFilters?: Array<'PENDING' | 'ACTIVE' | 'ENDED' | 'PAUSED'>;
}

type OrdersTab = 'active' | 'all' | 'diary' | 'direct';

interface DiaryEntry {
  id: string;
  projectTitle: string;
  date: string;
  hours: number;
  memo: string;
}

interface DirectOrderRecord {
  id: string;
  title: string;
  counterpartyName: string;
  amountUsd: number;
  dueDate: string;
  status: 'PENDING_ACCEPTANCE' | 'FUNDED_ESCROW' | 'COMPLETED';
  notes: string;
}

function resolveTab(path?: string): OrdersTab {
  try {
    const query = path?.includes('?') ? path.slice(path.indexOf('?')) : window.location.search;
    const t = new URLSearchParams(query).get('tab');
    if (t === 'all' || t === 'diary' || t === 'direct' || t === 'active') return t;
  } catch {}
  return 'active';
}

export const OrdersPage: React.FC<OrdersPageProps> = ({
  onNavigate,
  currentPath,
  defaultSortBy = 'start_date',
  defaultSortDir = 'desc',
  defaultFilters = ['ACTIVE', 'PENDING']
}) => {
  const { currentUser } = useAuth();
  const { projectsList, talentList, createProject } = useMarketplace();
  const { showToast } = useNotification();

  const activeRole = (currentUser?.active_role || 'CLIENT').toUpperCase();
  const isAgency = activeRole === 'AGENCY';

  const userKey = currentUser?.id || 'guest';
  const diaryKey = `refeir_work_diary_${userKey}`;
  const directKey = `refeir_direct_orders_${userKey}`;

  const [tab, setTab] = useState<OrdersTab>(() => resolveTab(currentPath));
  const [search, setSearch] = useState('');
  const [contractFilters, setContractFilters] = useState<Array<'PENDING' | 'ACTIVE' | 'ENDED' | 'PAUSED'>>(defaultFilters);
  const [draftContractType, setDraftContractType] = useState<'ALL' | 'HOURLY' | 'FIXED'>('ALL');
  const [appliedContractType, setAppliedContractType] = useState<'ALL' | 'HOURLY' | 'FIXED'>('ALL');
  const [draftContractStatuses, setDraftContractStatuses] = useState<Array<'PENDING' | 'ACTIVE' | 'ENDED' | 'PAUSED'>>(defaultFilters);
  const [draftMilestoneStatuses, setDraftMilestoneStatuses] = useState<Array<'ALL' | 'ACTIVE' | 'AWAITING_FUNDING' | 'PAYMENT_REQUESTED'>>(['ALL']);
  const [draftRefundStatuses, setDraftRefundStatuses] = useState<Array<'ANY' | 'REQUESTED' | 'APPROVED' | 'NOT_APPROVED'>>(['ANY']);
  const [draftStartDateRange, setDraftStartDateRange] = useState<string>('ALL');
  const [appliedStartDateRange, setAppliedStartDateRange] = useState<string>('ALL');
  const [draftEndDateRange, setDraftEndDateRange] = useState<string>('ALL');
  const [appliedEndDateRange, setAppliedEndDateRange] = useState<string>('ALL');
  const [customStartFrom, setCustomStartFrom] = useState('');
  const [customStartTo, setCustomStartTo] = useState('');
  const [customEndFrom, setCustomEndFrom] = useState('');
  const [customEndTo, setCustomEndTo] = useState('');
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);
  const [openAcMenu, setOpenAcMenu] = useState<'sortBy' | 'sortDir' | 'startDate' | 'endDate' | null>(null);
  const [sortBy, setSortBy] = useState<'start_date' | 'end_date' | 'client_name' | 'title' | 'talent_name'>(defaultSortBy);
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>(defaultSortDir);

  useEffect(() => {
    setTab(resolveTab(currentPath));
  }, [currentPath]);

  useEffect(() => {
    setSortBy(defaultSortBy);
    setSortDir(defaultSortDir);
    setContractFilters(defaultFilters);
    setDraftContractStatuses(defaultFilters);
  }, [defaultSortBy, defaultSortDir, defaultFilters.join(',')]);

  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(diaryKey);
      if (saved) return JSON.parse(saved) as DiaryEntry[];
    } catch {}
    return [
      {
        id: 'diary-1',
        projectTitle: projectsList[0]?.title || 'Cross-Border Cargo Tracking Dashboard',
        date: 'Today',
        hours: 4.5,
        memo: 'Completed real-time shipment telemetry table and multi-currency invoice export.'
      },
      {
        id: 'diary-2',
        projectTitle: projectsList[0]?.title || 'Cross-Border Cargo Tracking Dashboard',
        date: 'Yesterday',
        hours: 6.0,
        memo: 'Integrated driver dispatch status updates and escrow milestone checklist.'
      }
    ];
  });

  const [directOrders, setDirectOrders] = useState<DirectOrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(directKey);
      if (saved) return JSON.parse(saved) as DirectOrderRecord[];
    } catch {}
    return [
      {
        id: 'do-1',
        title: 'Direct Advisory & UI Audit Sprint',
        counterpartyName: 'Kofi Mensah (Accra Pay)',
        amountUsd: 650,
        dueDate: '7 days',
        status: 'FUNDED_ESCROW',
        notes: 'Direct Refeir contract with 5% fee and USD escrow protection.'
      }
    ];
  });

  const [showDiaryModal, setShowDiaryModal] = useState(false);
  const [diaryProject, setDiaryProject] = useState(projectsList[0]?.title || 'Client Order');
  const [diaryHours, setDiaryHours] = useState('2.5');
  const [diaryMemo, setDiaryMemo] = useState('');

  const [showDirectModal, setShowDirectModal] = useState(false);
  const [directTitle, setDirectTitle] = useState('');
  const [directCounterparty, setDirectCounterparty] = useState('');
  const [directAmountUsd, setDirectAmountUsd] = useState('500');
  const [directDue, setDirectDue] = useState('14 Days');
  const [directNotes, setDirectNotes] = useState('');

  const activeProjects = useMemo(
    () =>
      projectsList.filter(
        p => p.status !== 'COMPLETED' && p.status !== 'SETTLED' && p.status !== 'CANCELLED'
      ),
    [projectsList]
  );

  const filteredProjects = useMemo(() => {
    const base = tab === 'active' ? activeProjects : projectsList;
    if (!search.trim()) return base;
    const q = search.toLowerCase();
    return base.filter(
      p =>
        p.title.toLowerCase().includes(q) ||
        p.client_name.toLowerCase().includes(q) ||
        p.talent_name.toLowerCase().includes(q)
    );
  }, [tab, activeProjects, projectsList, search]);

  const totalWeeklyHours = useMemo(
    () => diaryEntries.reduce((sum, e) => sum + (Number(e.hours) || 0), 0),
    [diaryEntries]
  );

  const handleAddDiary = (e: React.FormEvent) => {
    e.preventDefault();
    const hrs = Math.max(0.25, Math.min(24, Number(diaryHours) || 1));
    if (!diaryMemo.trim()) {
      showToast('Add a memo', 'Please describe what you worked on.', 'WARNING');
      return;
    }
    const entry: DiaryEntry = {
      id: `diary-${Date.now()}`,
      projectTitle: diaryProject,
      date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      hours: hrs,
      memo: diaryMemo.trim()
    };
    const next = [entry, ...diaryEntries];
    setDiaryEntries(next);
    try {
      localStorage.setItem(diaryKey, JSON.stringify(next));
    } catch {}
    setShowDiaryModal(false);
    setDiaryMemo('');
    showToast('Work diary updated', `Logged ${hrs} hrs to ${diaryProject}.`, 'SUCCESS');
  };

  const handleCreateDirectOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!directTitle.trim() || !directCounterparty.trim()) {
      showToast('Missing fields', 'Enter an order title and client/talent name.', 'WARNING');
      return;
    }
    const amt = Math.max(25, Number(directAmountUsd) || 500);
    const created: DirectOrderRecord = {
      id: `do-${Date.now()}`,
      title: directTitle.trim(),
      counterpartyName: directCounterparty.trim(),
      amountUsd: amt,
      dueDate: directDue || '14 Days',
      status: 'PENDING_ACCEPTANCE',
      notes: directNotes.trim() || 'Direct contract protected by Refeir USD Escrow.'
    };
    const next = [created, ...directOrders];
    setDirectOrders(next);
    try {
      localStorage.setItem(directKey, JSON.stringify(next));
    } catch {}
    const talentProfile = talentList[0];
    if (talentProfile) {
      createProject({
        title: directTitle.trim(),
        talent: talentProfile,
        client: {
          id: 'direct-client',
          name: directCounterparty.trim(),
          country: currentUser?.country || 'Nigeria'
        },
        amount: createMoney(amt, 'USD'),
        origin: 'DIRECT_HIRE'
      });
    }
    setShowDirectModal(false);
    setDirectTitle('');
    setDirectCounterparty('');
    setDirectNotes('');
    showToast('Direct order created', 'Protected by Refeir USD Escrow with a 5% platform fee.', 'SUCCESS');
  };

  const CONTRACT_FILTER_LABELS: Record<'PENDING' | 'ACTIVE' | 'ENDED' | 'PAUSED', string> = {
    ACTIVE: 'Active contracts',
    PENDING: 'Pending',
    ENDED: 'Ended',
    PAUSED: 'Paused'
  };

  const SORT_BY_OPTIONS: Array<{ value: 'start_date' | 'end_date' | 'client_name' | 'title' | 'talent_name'; label: string }> = [
    { value: 'start_date', label: 'Start date' },
    { value: 'end_date', label: 'End date' },
    { value: 'client_name', label: 'Client name' },
    { value: 'title', label: 'Contract name' },
    { value: 'talent_name', label: 'Agency talent name' }
  ];

  const DATE_RANGE_PRESETS = useMemo(() => {
    const now = new Date();
    const fmt = (d: Date) =>
      d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    const lastWeekStart = new Date(startOfWeek);
    lastWeekStart.setDate(startOfWeek.getDate() - 7);
    const lastWeekEnd = new Date(startOfWeek);
    lastWeekEnd.setDate(startOfWeek.getDate() - 1);

    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    const last30Start = new Date(now);
    last30Start.setDate(now.getDate() - 30);

    return [
      { id: 'CURRENT_WEEK', label: 'Current week', sub: `${fmt(startOfWeek)} - ${fmt(endOfWeek)}`, from: startOfWeek, to: endOfWeek },
      { id: 'LAST_WEEK', label: 'Last week', sub: `${fmt(lastWeekStart)} - ${fmt(lastWeekEnd)}`, from: lastWeekStart, to: lastWeekEnd },
      { id: 'THIS_MONTH', label: 'This month', sub: `${fmt(thisMonthStart)} - ${fmt(thisMonthEnd)}`, from: thisMonthStart, to: thisMonthEnd },
      { id: 'LAST_MONTH', label: 'Last month', sub: `${fmt(lastMonthStart)} - ${fmt(lastMonthEnd)}`, from: lastMonthStart, to: lastMonthEnd },
      { id: 'LAST_30', label: 'Last 30 days', sub: `${fmt(last30Start)} - ${fmt(now)}`, from: last30Start, to: now },
      { id: 'CUSTOM', label: 'Custom date range', sub: '', from: null, to: null }
    ];
  }, []);

  const agencyContracts = useMemo(() => {
    const uid = currentUser?.id;
    if (!uid) return [];
    return projectsList.filter(
      p => p.talent_id === uid || p.client_id === uid || p.scout_id === uid
    );
  }, [projectsList, currentUser?.id]);

  const agencyFilteredContracts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = agencyContracts.filter(p => {
      if (contractFilters.length > 0) {
        const s = (p.status || '').toUpperCase();
        const isEnded = s === 'COMPLETED' || s === 'SETTLED' || s === 'CANCELLED' || s === 'DISPUTED';
        const isPaused = s === 'PAUSED' || s === 'ON_HOLD';
        const isPending = s === 'PENDING' || s === 'PENDING_ACCEPTANCE' || s === 'DRAFT';
        const isActive = !isEnded && !isPaused && !isPending;
        const matchesFilter =
          (contractFilters.includes('ACTIVE') && isActive) ||
          (contractFilters.includes('PENDING') && isPending) ||
          (contractFilters.includes('ENDED') && isEnded) ||
          (contractFilters.includes('PAUSED') && isPaused);
        if (!matchesFilter) return false;
      }
      if (appliedContractType === 'HOURLY' && p.origin !== 'DIRECT_HIRE') {
        // Keep hourly filter functional when hourly contracts exist
        if (!p.title.toLowerCase().includes('hourly')) return false;
      }
      if (appliedStartDateRange !== 'ALL' && p.created_at) {
        const created = new Date(p.created_at).getTime();
        if (appliedStartDateRange === 'CUSTOM') {
          if (customStartFrom && created < new Date(customStartFrom).getTime()) return false;
          if (customStartTo && created > new Date(customStartTo).getTime() + 86400000) return false;
        } else {
          const preset = DATE_RANGE_PRESETS.find(d => d.id === appliedStartDateRange);
          if (preset?.from && created < preset.from.getTime()) return false;
          if (preset?.to && created > preset.to.getTime() + 86400000) return false;
        }
      }
      if (appliedEndDateRange !== 'ALL' && p.completed_at) {
        const ended = new Date(p.completed_at).getTime();
        if (appliedEndDateRange === 'CUSTOM') {
          if (customEndFrom && ended < new Date(customEndFrom).getTime()) return false;
          if (customEndTo && ended > new Date(customEndTo).getTime() + 86400000) return false;
        } else {
          const preset = DATE_RANGE_PRESETS.find(d => d.id === appliedEndDateRange);
          if (preset?.from && ended < preset.from.getTime()) return false;
          if (preset?.to && ended > preset.to.getTime() + 86400000) return false;
        }
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.client_name.toLowerCase().includes(q) ||
        p.talent_name.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'title') {
        cmp = a.title.localeCompare(b.title);
      } else if (sortBy === 'client_name') {
        cmp = a.client_name.localeCompare(b.client_name);
      } else if (sortBy === 'talent_name') {
        cmp = a.talent_name.localeCompare(b.talent_name);
      } else if (sortBy === 'end_date') {
        cmp = new Date(a.completed_at || a.created_at || 0).getTime() - new Date(b.completed_at || b.created_at || 0).getTime();
      } else {
        cmp = new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    agencyContracts,
    contractFilters,
    appliedContractType,
    appliedStartDateRange,
    appliedEndDateRange,
    customStartFrom,
    customStartTo,
    customEndFrom,
    customEndTo,
    DATE_RANGE_PRESETS,
    search,
    sortBy,
    sortDir
  ]);

  const toggleContractFilter = (key: 'PENDING' | 'ACTIVE' | 'ENDED' | 'PAUSED') => {
    setContractFilters(prev => (prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]));
    setDraftContractStatuses(prev => (prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]));
  };

  const toggleDraftStatus = (key: 'PENDING' | 'ACTIVE' | 'ENDED' | 'PAUSED') => {
    setDraftContractStatuses(prev => (prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]));
  };

  const toggleDraftMilestone = (key: 'ALL' | 'ACTIVE' | 'AWAITING_FUNDING' | 'PAYMENT_REQUESTED') => {
    if (key === 'ALL') {
      setDraftMilestoneStatuses(['ALL']);
      return;
    }
    setDraftMilestoneStatuses(prev => {
      const withoutAll = prev.filter(k => k !== 'ALL');
      const next = withoutAll.includes(key) ? withoutAll.filter(k => k !== key) : [...withoutAll, key];
      return next.length === 0 ? ['ALL'] : next;
    });
  };

  const toggleDraftRefund = (key: 'ANY' | 'REQUESTED' | 'APPROVED' | 'NOT_APPROVED') => {
    if (key === 'ANY') {
      setDraftRefundStatuses(['ANY']);
      return;
    }
    setDraftRefundStatuses(prev => {
      const withoutAny = prev.filter(k => k !== 'ANY');
      const next = withoutAny.includes(key) ? withoutAny.filter(k => k !== key) : [...withoutAny, key];
      return next.length === 0 ? ['ANY'] : next;
    });
  };

  const clearAllContractFilters = () => {
    setContractFilters([]);
    setDraftContractStatuses([]);
    setDraftContractType('ALL');
    setAppliedContractType('ALL');
    setDraftMilestoneStatuses(['ALL']);
    setDraftRefundStatuses(['ANY']);
    setDraftStartDateRange('ALL');
    setAppliedStartDateRange('ALL');
    setDraftEndDateRange('ALL');
    setAppliedEndDateRange('ALL');
    setCustomStartFrom('');
    setCustomStartTo('');
    setCustomEndFrom('');
    setCustomEndTo('');
    setSearch('');
  };

  const applyDraftContractFilters = () => {
    setContractFilters(draftContractStatuses);
    setAppliedContractType(draftContractType);
    setAppliedStartDateRange(draftStartDateRange);
    setAppliedEndDateRange(draftEndDateRange);
    setOpenAcMenu(null);
  };

  const getDateRangeDisplay = (val: string, allLabel: string) => {
    if (val === 'ALL') return allLabel;
    return DATE_RANGE_PRESETS.find(d => d.id === val)?.label || allLabel;
  };

  if (isAgency && tab === 'all') {
    const sortByLabel = SORT_BY_OPTIONS.find(o => o.value === sortBy)?.label || 'Start date';
    return (
      <div className="rf-ws">
        <h1 className="rf-ac-title">All contracts</h1>

        <div className="rf-ac-controls">
          <div className="rf-ac-left">
            <div className="rf-ac-search-wrap">
              <Search size={16} color="#64748b" style={{ flexShrink: 0 }} />
              <input
                type="search"
                className="rf-bare-input rf-ac-search-input"
                placeholder="Search by contract, client, or company name"
                value={search}
                onChange={e => setSearch(e.target.value)}
                aria-label="Search by contract, client, or company name"
              />
            </div>

            <button
              type="button"
              className="rf-ac-filters-btn"
              onClick={() => {
                setShowFiltersPanel(v => !v);
                setOpenAcMenu(null);
              }}
              aria-expanded={showFiltersPanel}
            >
              <FilterIcon size={16} />
              <span>Filters</span>
            </button>
          </div>

          <div className="rf-ac-right">
            <span className="rf-ac-sort-lbl">Sort by</span>
            <div className="rf-ac-dd-wrap">
              <button
                type="button"
                className={`rf-ac-dd-btn ${openAcMenu === 'sortBy' ? 'is-open' : ''}`}
                onClick={() => setOpenAcMenu(m => (m === 'sortBy' ? null : 'sortBy'))}
                aria-expanded={openAcMenu === 'sortBy'}
              >
                <span>{sortByLabel}</span>
                {openAcMenu === 'sortBy' ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
              {openAcMenu === 'sortBy' && (
                <div className="rf-ac-dd-menu" role="menu">
                  {SORT_BY_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      className="rf-ac-dd-item"
                      onClick={() => {
                        setSortBy(opt.value);
                        setOpenAcMenu(null);
                      }}
                    >
                      <span className="rf-ac-dd-check">
                        {sortBy === opt.value && <Check size={14} />}
                      </span>
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rf-ac-dd-wrap">
              <button
                type="button"
                className={`rf-ac-dd-btn ${openAcMenu === 'sortDir' ? 'is-open' : ''}`}
                onClick={() => setOpenAcMenu(m => (m === 'sortDir' ? null : 'sortDir'))}
                aria-expanded={openAcMenu === 'sortDir'}
              >
                <span>{sortDir === 'desc' ? 'Descending' : 'Ascending'}</span>
                {openAcMenu === 'sortDir' ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
              {openAcMenu === 'sortDir' && (
                <div className="rf-ac-dd-menu is-right" role="menu">
                  <button
                    type="button"
                    className="rf-ac-dd-item"
                    onClick={() => {
                      setSortDir('asc');
                      setOpenAcMenu(null);
                    }}
                  >
                    <span className="rf-ac-dd-check">{sortDir === 'asc' && <Check size={14} />}</span>
                    <span>Ascending</span>
                  </button>
                  <button
                    type="button"
                    className="rf-ac-dd-item"
                    onClick={() => {
                      setSortDir('desc');
                      setOpenAcMenu(null);
                    }}
                  >
                    <span className="rf-ac-dd-check">{sortDir === 'desc' && <Check size={14} />}</span>
                    <span>Descending</span>
                  </button>
                </div>
              )}
            </div>

            <span className="rf-ac-total">{agencyFilteredContracts.length} total</span>
          </div>
        </div>

        {showFiltersPanel && (
          <div className="rf-ac-filter-panel">
            <div className="rf-ac-filter-grid">
              <div className="rf-ac-filter-col">
                <h3 className="rf-ac-filter-heading">Contract type</h3>
                {([
                  { value: 'ALL', label: 'All' },
                  { value: 'HOURLY', label: 'Hourly' },
                  { value: 'FIXED', label: 'Fixed-Price' }
                ] as const).map(opt => (
                  <label key={opt.value} className="rf-ac-choice">
                    <input
                      type="radio"
                      name="rf-ac-contract-type"
                      checked={draftContractType === opt.value}
                      onChange={() => setDraftContractType(opt.value)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>

              <div className="rf-ac-filter-col">
                <h3 className="rf-ac-filter-heading">Contract status</h3>
                <label className="rf-ac-choice">
                  <input
                    type="checkbox"
                    checked={draftContractStatuses.length === 4}
                    onChange={e =>
                      setDraftContractStatuses(
                        e.target.checked ? ['PENDING', 'ACTIVE', 'ENDED', 'PAUSED'] : []
                      )
                    }
                  />
                  <span>All</span>
                </label>
                {([
                  { key: 'PENDING', label: 'Pending' },
                  { key: 'ACTIVE', label: 'Active' },
                  { key: 'ENDED', label: 'Ended' },
                  { key: 'PAUSED', label: 'Paused' }
                ] as const).map(opt => (
                  <label key={opt.key} className="rf-ac-choice">
                    <input
                      type="checkbox"
                      checked={draftContractStatuses.includes(opt.key)}
                      onChange={() => toggleDraftStatus(opt.key)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>

              <div className="rf-ac-filter-col">
                <h3 className="rf-ac-filter-heading">Milestone status</h3>
                {([
                  { key: 'ALL', label: 'All' },
                  { key: 'ACTIVE', label: 'Active' },
                  { key: 'AWAITING_FUNDING', label: 'Awaiting funding' },
                  { key: 'PAYMENT_REQUESTED', label: 'Payment requested' }
                ] as const).map(opt => (
                  <label key={opt.key} className="rf-ac-choice">
                    <input
                      type="checkbox"
                      checked={draftMilestoneStatuses.includes(opt.key)}
                      onChange={() => toggleDraftMilestone(opt.key)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>

              <div className="rf-ac-filter-col">
                <h3 className="rf-ac-filter-heading">Refund status</h3>
                <p className="rf-ac-filter-sub">From project funds</p>
                {([
                  { key: 'ANY', label: 'Any' },
                  { key: 'REQUESTED', label: 'Requested' },
                  { key: 'APPROVED', label: 'Approved' },
                  { key: 'NOT_APPROVED', label: 'Not approved' }
                ] as const).map(opt => (
                  <label key={opt.key} className="rf-ac-choice">
                    <input
                      type="checkbox"
                      checked={draftRefundStatuses.includes(opt.key)}
                      onChange={() => toggleDraftRefund(opt.key)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>

              <div className="rf-ac-filter-col">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <h3 className="rf-ac-filter-heading">Contract start dates</h3>
                  <div className="rf-ac-dd-wrap">
                    <button
                      type="button"
                      className={`rf-ac-date-btn ${draftStartDateRange === 'ALL' ? 'is-placeholder' : ''} ${openAcMenu === 'startDate' ? 'is-open' : ''}`}
                      onClick={() => setOpenAcMenu(m => (m === 'startDate' ? null : 'startDate'))}
                    >
                      <span>{getDateRangeDisplay(draftStartDateRange, 'All start dates')}</span>
                      <Calendar size={16} color="#475569" />
                    </button>
                    {openAcMenu === 'startDate' && (
                      <div className="rf-ac-date-menu">
                        <button
                          type="button"
                          className="rf-ac-date-item"
                          onClick={() => {
                            setDraftStartDateRange('ALL');
                            setOpenAcMenu(null);
                          }}
                        >
                          <span className="rf-ac-date-item-title">All start dates</span>
                        </button>
                        {DATE_RANGE_PRESETS.map(p => (
                          <button
                            key={p.id}
                            type="button"
                            className="rf-ac-date-item"
                            onClick={() => {
                              setDraftStartDateRange(p.id);
                              setOpenAcMenu(null);
                            }}
                          >
                            <span className="rf-ac-date-item-title">{p.label}</span>
                            {p.sub && <span className="rf-ac-date-item-sub">{p.sub}</span>}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {draftStartDateRange === 'CUSTOM' && (
                    <div className="rf-ac-custom-dates">
                      <input type="date" className="rf-input" value={customStartFrom} onChange={e => setCustomStartFrom(e.target.value)} aria-label="Start date from" />
                      <input type="date" className="rf-input" value={customStartTo} onChange={e => setCustomStartTo(e.target.value)} aria-label="Start date to" />
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginTop: '0.65rem' }}>
                  <h3 className="rf-ac-filter-heading">Contract end dates</h3>
                  <div className="rf-ac-dd-wrap">
                    <button
                      type="button"
                      className={`rf-ac-date-btn ${draftEndDateRange === 'ALL' ? 'is-placeholder' : ''} ${openAcMenu === 'endDate' ? 'is-open' : ''}`}
                      onClick={() => setOpenAcMenu(m => (m === 'endDate' ? null : 'endDate'))}
                    >
                      <span>{getDateRangeDisplay(draftEndDateRange, 'All end dates')}</span>
                      <Calendar size={16} color="#475569" />
                    </button>
                    {openAcMenu === 'endDate' && (
                      <div className="rf-ac-date-menu">
                        <button
                          type="button"
                          className="rf-ac-date-item"
                          onClick={() => {
                            setDraftEndDateRange('ALL');
                            setOpenAcMenu(null);
                          }}
                        >
                          <span className="rf-ac-date-item-title">All end dates</span>
                        </button>
                        {DATE_RANGE_PRESETS.map(p => (
                          <button
                            key={p.id}
                            type="button"
                            className="rf-ac-date-item"
                            onClick={() => {
                              setDraftEndDateRange(p.id);
                              setOpenAcMenu(null);
                            }}
                          >
                            <span className="rf-ac-date-item-title">{p.label}</span>
                            {p.sub && <span className="rf-ac-date-item-sub">{p.sub}</span>}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {draftEndDateRange === 'CUSTOM' && (
                    <div className="rf-ac-custom-dates">
                      <input type="date" className="rf-input" value={customEndFrom} onChange={e => setCustomEndFrom(e.target.value)} aria-label="End date from" />
                      <input type="date" className="rf-input" value={customEndTo} onChange={e => setCustomEndTo(e.target.value)} aria-label="End date to" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="rf-ac-filter-actions">
              <button type="button" className="rf-ac-apply-btn" onClick={applyDraftContractFilters}>
                Apply filters
              </button>
              <button type="button" className="rf-ac-clear" onClick={clearAllContractFilters}>
                <CircleX size={15} />
                <span>Clear all filters</span>
              </button>
            </div>
          </div>
        )}

        {(contractFilters.length > 0 || search.trim() !== '' || appliedContractType !== 'ALL' || appliedStartDateRange !== 'ALL' || appliedEndDateRange !== 'ALL') && (
          <div className="rf-ac-chips">
            {contractFilters.map(key => (
              <button
                key={key}
                type="button"
                className="rf-ac-chip"
                onClick={() => toggleContractFilter(key)}
              >
                <span>{CONTRACT_FILTER_LABELS[key]}</span>
                <X size={13} />
              </button>
            ))}
            {appliedContractType !== 'ALL' && (
              <button
                type="button"
                className="rf-ac-chip"
                onClick={() => {
                  setAppliedContractType('ALL');
                  setDraftContractType('ALL');
                }}
              >
                <span>{appliedContractType === 'HOURLY' ? 'Hourly' : 'Fixed-Price'}</span>
                <X size={13} />
              </button>
            )}
            <button type="button" className="rf-ac-clear" onClick={clearAllContractFilters}>
              <CircleX size={15} />
              <span>Clear all filters</span>
            </button>
          </div>
        )}

        {agencyFilteredContracts.length === 0 ? (
          <div className="rf-ac-empty">
            <svg width="118" height="108" viewBox="0 0 118 108" fill="none" aria-hidden="true">
              <g transform="rotate(-7 54 58)">
                <rect x="20" y="14" width="66" height="82" rx="4" fill="#dfeadc" />
                <line x1="30" y1="26" x2="40" y2="26" stroke="#c026d3" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="30" y1="32" x2="36" y2="32" stroke="#c026d3" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="30" y1="42" x2="72" y2="42" stroke="#d946ef" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
                <line x1="30" y1="49" x2="74" y2="49" stroke="#d946ef" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
                <line x1="30" y1="56" x2="72" y2="56" stroke="#d946ef" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
                <line x1="30" y1="63" x2="66" y2="63" stroke="#d946ef" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
                <path d="M30 78 C34 73, 37 82, 41 77 C44 74, 47 80, 54 78" stroke="#ec4899" strokeWidth="1.5" strokeLinecap="round" fill="none" />
              </g>
              <g transform="translate(56 20) rotate(42)">
                <rect x="0" y="6" width="8" height="44" rx="2" fill="#1d4ed8" />
                <rect x="0" y="13" width="8" height="5" fill="#f59e0b" />
                <rect x="0" y="45" width="8" height="4" fill="#f59e0b" />
                <polygon points="0,50 8,50 4,60" fill="#fef3c7" />
                <polygon points="2.7,57 5.3,57 4,60" fill="#1e293b" />
              </g>
            </svg>
            <h2 className="rf-ac-empty-title">You don’t have any contracts yet.</h2>
            <p className="rf-ac-empty-sub">
              Your pending and active contracts will be available here when you start working with clients.
            </p>
          </div>
        ) : (
          <div className="rf-ws-list">
            {agencyFilteredContracts.map(project => {
              const localizedAmt = formatLocalizedMoney(project.project_amount, currentUser?.country);
              const approvedCount = project.milestones.filter(m => m.status === 'APPROVED').length;
              return (
                <article key={project.id} className="rf-ws-card">
                  <div className="rf-ws-card-top">
                    <div>
                      <h2 className="rf-ws-card-title">{project.title}</h2>
                      <div className="rf-ws-card-meta" style={{ marginTop: '0.35rem' }}>
                        <span>Client: {project.client_name}</span>
                        <CountryFlag countryIsoOrName={project.client_country} />
                        <span>Escrow: {localizedAmt}</span>
                        <span>
                          Milestones: {approvedCount}/{project.milestones.length} approved
                        </span>
                      </div>
                    </div>
                    <span className="rf-ws-pill">{project.status.replace(/_/g, ' ')}</span>
                  </div>
                  <div className="rf-ws-card-actions">
                    <button
                      type="button"
                      className="rf-ws-btn is-primary"
                      onClick={() => onNavigate(`/projects/${project.id}`)}
                    >
                      <ExternalLink size={14} />
                      <span>Open project</span>
                    </button>
                    <button type="button" className="rf-ws-btn" onClick={() => onNavigate('/messages')}>
                      <MessageSquare size={14} />
                      <span>Message client</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (isAgency && tab === 'diary') {
    const selectedDiaryContracts = agencyContracts.filter(
      p => p.status !== 'COMPLETED' && p.status !== 'SETTLED' && p.status !== 'CANCELLED'
    );
    const activeDiaryEntries = diaryEntries.filter(
      e => !diaryProject || e.projectTitle === diaryProject || selectedDiaryContracts.length === 1
    );
    const activeDiaryHours = activeDiaryEntries.reduce((sum, e) => sum + (Number(e.hours) || 0), 0);

    return (
      <div className="rf-ws">
        <div className="rf-ws-head" style={{ marginBottom: '1.35rem' }}>
          <h1 className="rf-ac-title" style={{ margin: 0 }}>Work diary</h1>
          {selectedDiaryContracts.length > 0 && (
            <button
              type="button"
              className="rf-ac-apply-btn"
              onClick={() => setShowDiaryModal(true)}
            >
              + Log hours
            </button>
          )}
        </div>

        {selectedDiaryContracts.length === 0 ? (
          <div className="rf-ac-empty">
            <svg width="118" height="108" viewBox="0 0 118 108" fill="none" aria-hidden="true">
              <g transform="rotate(-7 54 58)">
                <rect x="20" y="14" width="66" height="82" rx="4" fill="#dfeadc" />
                <line x1="30" y1="26" x2="40" y2="26" stroke="#c026d3" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="30" y1="32" x2="36" y2="32" stroke="#c026d3" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="30" y1="42" x2="72" y2="42" stroke="#d946ef" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
                <line x1="30" y1="49" x2="74" y2="49" stroke="#d946ef" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
                <line x1="30" y1="56" x2="72" y2="56" stroke="#d946ef" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
                <line x1="30" y1="63" x2="66" y2="63" stroke="#d946ef" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
                <path d="M30 78 C34 73, 37 82, 41 77 C44 74, 47 80, 54 78" stroke="#ec4899" strokeWidth="1.5" strokeLinecap="round" fill="none" />
              </g>
              <g transform="translate(56 20) rotate(42)">
                <rect x="0" y="6" width="8" height="44" rx="2" fill="#1d4ed8" />
                <rect x="0" y="13" width="8" height="5" fill="#f59e0b" />
                <rect x="0" y="45" width="8" height="4" fill="#f59e0b" />
                <polygon points="0,50 8,50 4,60" fill="#fef3c7" />
                <polygon points="2.7,57 5.3,57 4,60" fill="#1e293b" />
              </g>
            </svg>
            <h2 className="rf-ac-empty-title">You haven't started any contracts yet</h2>
            <button
              type="button"
              className="rf-ac-apply-btn"
              style={{ marginTop: '1.15rem', borderRadius: '10px', padding: '0.62rem 1.45rem' }}
              onClick={() => onNavigate('/jobs')}
            >
              Find work
            </button>
          </div>
        ) : (
          <>
            <div className="rf-ac-controls" style={{ marginBottom: '1.25rem' }}>
              <div className="rf-ac-left" style={{ maxWidth: 420 }}>
                <ModernSelect
                  value={diaryProject}
                  onChange={setDiaryProject}
                  ariaLabel="Select contract for work diary"
                  options={selectedDiaryContracts.map(p => ({
                    value: p.title,
                    label: `${p.title} — ${p.client_name}`
                  }))}
                />
              </div>
              <div className="rf-ac-right">
                <span className="rf-ac-total">
                  {activeDiaryHours.toFixed(1)} hrs logged · {activeDiaryEntries.length} sessions
                </span>
              </div>
            </div>

            <div className="rf-ws-summary-grid">
              <div className="rf-ws-stat">
                <div className="rf-ws-stat-label">Hours this week</div>
                <div className="rf-ws-stat-val">{activeDiaryHours.toFixed(1)} hrs</div>
              </div>
              <div className="rf-ws-stat">
                <div className="rf-ws-stat-label">Active contracts</div>
                <div className="rf-ws-stat-val">{selectedDiaryContracts.length}</div>
              </div>
              <div className="rf-ws-stat">
                <div className="rf-ws-stat-label">Logged memos</div>
                <div className="rf-ws-stat-val">{activeDiaryEntries.length}</div>
              </div>
            </div>

            <div className="rf-ws-list">
              {activeDiaryEntries.map(entry => (
                <article key={entry.id} className="rf-ws-card">
                  <div className="rf-ws-card-top">
                    <div>
                      <h2 className="rf-ws-card-title">{entry.projectTitle}</h2>
                      <div className="rf-ws-card-meta" style={{ marginTop: '0.35rem' }}>
                        <span>
                          <Calendar size={13} style={{ verticalAlign: 'text-bottom', marginRight: '0.25rem' }} />
                          {entry.date}
                        </span>
                        <span>
                          <Clock size={13} style={{ verticalAlign: 'text-bottom', marginRight: '0.25rem' }} />
                          {entry.hours.toFixed(2)} hrs
                        </span>
                      </div>
                    </div>
                    <span className="rf-ws-pill is-green">Verified memo</span>
                  </div>
                  <p className="rf-ws-card-desc">{entry.memo}</p>
                </article>
              ))}
            </div>
          </>
        )}

        {showDiaryModal && (
          <div className="rf-ws-modal-backdrop" onClick={() => setShowDiaryModal(false)}>
            <form className="rf-ws-modal" onClick={e => e.stopPropagation()} onSubmit={handleAddDiary}>
              <div className="rf-ws-card-top">
                <h2 className="rf-ws-card-title">Log work diary hours</h2>
                <button type="button" className="rf-ws-btn" onClick={() => setShowDiaryModal(false)}>
                  Close
                </button>
              </div>
              <div className="rf-ws-field">
                <label htmlFor="ag-diary-project">Contract</label>
                <select
                  id="ag-diary-project"
                  value={diaryProject}
                  onChange={e => setDiaryProject(e.target.value)}
                >
                  {selectedDiaryContracts.map(p => (
                    <option key={p.id} value={p.title}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="rf-ws-field">
                <label htmlFor="ag-diary-hrs">Hours worked</label>
                <input
                  id="ag-diary-hrs"
                  type="number"
                  className="rf-input"
                  step="0.25"
                  min="0.25"
                  max="24"
                  value={diaryHours}
                  onChange={e => setDiaryHours(e.target.value)}
                  required
                />
              </div>
              <div className="rf-ws-field">
                <label htmlFor="ag-diary-memo">Work memo</label>
                <textarea
                  id="ag-diary-memo"
                  className="rf-textarea"
                  rows={3}
                  value={diaryMemo}
                  onChange={e => setDiaryMemo(e.target.value)}
                  placeholder="Summarize deliverables completed during this session..."
                  required
                />
              </div>
              <div className="rf-ws-card-actions" style={{ justifyContent: 'flex-end' }}>
                <button type="button" className="rf-ws-btn" onClick={() => setShowDiaryModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="rf-ws-btn is-primary">
                  Save entry
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rf-ws">
      <div className="rf-ws-head">
        <div>
          <h1 className="rf-ws-title">Deals & orders</h1>
          <p className="rf-ws-sub">
            Manage active contracts, track work diary hours, and launch direct escrow orders.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button type="button" className="rf-ws-btn" onClick={() => setShowDiaryModal(true)}>
            <Clock size={15} />
            <span>Log hours</span>
          </button>
          <button type="button" className="rf-ws-btn is-primary" onClick={() => setShowDirectModal(true)}>
            <FilePlus2 size={15} />
            <span>New direct order</span>
          </button>
        </div>
      </div>

      <div className="rf-ws-tabs" role="tablist" aria-label="Deals and orders tabs">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'active'}
          className={`rf-ws-tab ${tab === 'active' ? 'is-active' : ''}`}
          onClick={() => setTab('active')}
        >
          <span>Active orders</span>
          <span className="rf-ws-count">{activeProjects.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'all'}
          className={`rf-ws-tab ${tab === 'all' ? 'is-active' : ''}`}
          onClick={() => setTab('all')}
        >
          <span>All orders</span>
          <span className="rf-ws-count">{projectsList.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'diary'}
          className={`rf-ws-tab ${tab === 'diary' ? 'is-active' : ''}`}
          onClick={() => setTab('diary')}
        >
          <span>Work diary</span>
          <span className="rf-ws-count">{totalWeeklyHours.toFixed(1)}h</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'direct'}
          className={`rf-ws-tab ${tab === 'direct' ? 'is-active' : ''}`}
          onClick={() => setTab('direct')}
        >
          <span>Direct orders</span>
          <span className="rf-ws-count">{directOrders.length}</span>
        </button>
      </div>

      {(tab === 'active' || tab === 'all') && (
        <>
          <div className="rf-ws-toolbar">
            <div className="rf-ws-search">
              <Search size={16} className="rf-ws-search-icon" />
              <input
                type="search"
                className="rf-ws-input"
                placeholder="Search orders by title, client, or talent..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="rf-ws-empty">
              <Briefcase size={28} color="#94a3b8" />
              <h3 className="rf-ws-empty-title">No orders found</h3>
              <p className="rf-ws-empty-sub">
                Start a contract from Open Jobs or create a Direct Order with USD escrow protection.
              </p>
              <button type="button" className="rf-ws-btn is-primary" onClick={() => onNavigate('/jobs')}>
                Browse Open Jobs
              </button>
            </div>
          ) : (
            <div className="rf-ws-list">
              {filteredProjects.map(project => {
                const localizedAmt = formatLocalizedMoney(project.project_amount, currentUser?.country);
                const approvedCount = project.milestones.filter(m => m.status === 'APPROVED').length;
                return (
                  <article key={project.id} className="rf-ws-card">
                    <div className="rf-ws-card-top">
                      <div>
                        <h2 className="rf-ws-card-title">{project.title}</h2>
                        <div className="rf-ws-card-meta" style={{ marginTop: '0.35rem' }}>
                          <span>Client: {project.client_name}</span>
                          <CountryFlag countryIsoOrName={project.client_country} />
                          <span>Escrow: {localizedAmt}</span>
                          <span>
                            Milestones: {approvedCount}/{project.milestones.length} approved
                          </span>
                        </div>
                      </div>
                      <span
                        className={`rf-ws-pill ${
                          project.status === 'COMPLETED' || project.status === 'SETTLED'
                            ? 'is-green'
                            : 'is-blue'
                        }`}
                      >
                        {project.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="rf-ws-card-actions">
                      <button
                        type="button"
                        className="rf-ws-btn is-primary"
                        onClick={() => onNavigate(`/projects/${project.id}`)}
                      >
                        <ExternalLink size={15} />
                        <span>Open order room</span>
                      </button>
                      <button type="button" className="rf-ws-btn" onClick={() => onNavigate('/messages')}>
                        <MessageSquare size={15} />
                        <span>Message</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === 'diary' && (
        <>
          <div className="rf-ws-summary-grid">
            <div className="rf-ws-stat">
              <div className="rf-ws-stat-label">Logged this week</div>
              <div className="rf-ws-stat-val">{totalWeeklyHours.toFixed(1)} hrs</div>
            </div>
            <div className="rf-ws-stat">
              <div className="rf-ws-stat-label">Diary entries</div>
              <div className="rf-ws-stat-val">{diaryEntries.length}</div>
            </div>
          </div>

          <div className="rf-ws-list">
            {diaryEntries.map(entry => (
              <article key={entry.id} className="rf-ws-card">
                <div className="rf-ws-card-top">
                  <div>
                    <h2 className="rf-ws-card-title">{entry.projectTitle}</h2>
                    <div className="rf-ws-card-meta" style={{ marginTop: '0.3rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Calendar size={13} />
                        {entry.date}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Clock size={13} />
                        {entry.hours} hrs
                      </span>
                    </div>
                  </div>
                  <span className="rf-ws-pill is-green">
                    <CheckCircle2 size={13} />
                    <span>Verified log</span>
                  </span>
                </div>
                <p className="rf-ws-card-desc">{entry.memo}</p>
              </article>
            ))}
          </div>
        </>
      )}

      {tab === 'direct' && (
        <div className="rf-ws-list">
          {directOrders.map(order => {
            const localizedAmt = formatLocalizedMoney(
              createMoney(order.amountUsd, 'USD'),
              currentUser?.country
            );
            return (
              <article key={order.id} className="rf-ws-card">
                <div className="rf-ws-card-top">
                  <div>
                    <h2 className="rf-ws-card-title">{order.title}</h2>
                    <div className="rf-ws-card-meta" style={{ marginTop: '0.35rem' }}>
                      <span>With: {order.counterpartyName}</span>
                      <span>Amount: {localizedAmt}</span>
                      <span>Due: {order.dueDate}</span>
                    </div>
                  </div>
                  <span className="rf-ws-pill is-green">
                    <ShieldCheck size={13} />
                    <span>{order.status.replace(/_/g, ' ')}</span>
                  </span>
                </div>
                <p className="rf-ws-card-desc">{order.notes}</p>
                <div className="rf-ws-card-actions">
                  <button type="button" className="rf-ws-btn" onClick={() => onNavigate('/messages')}>
                    <MessageSquare size={15} />
                    <span>Open chat</span>
                  </button>
                  <button type="button" className="rf-ws-btn" onClick={() => onNavigate('/wallet')}>
                    View escrow
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {showDiaryModal && (
        <div className="rf-ws-modal-backdrop" onClick={() => setShowDiaryModal(false)}>
          <form className="rf-ws-modal" onClick={e => e.stopPropagation()} onSubmit={handleAddDiary}>
            <div className="rf-ws-card-top">
              <h2 className="rf-ws-card-title">Log work diary hours</h2>
              <button type="button" className="rf-ws-btn" onClick={() => setShowDiaryModal(false)}>
                Close
              </button>
            </div>
            <div className="rf-ws-field">
              <label htmlFor="diary-proj">Order / Project</label>
              <input
                id="diary-proj"
                type="text"
                value={diaryProject}
                onChange={e => setDiaryProject(e.target.value)}
                required
              />
            </div>
            <div className="rf-ws-field">
              <label htmlFor="diary-hrs">Hours worked</label>
              <input
                id="diary-hrs"
                type="number"
                step="0.25"
                min="0.25"
                max="24"
                value={diaryHours}
                onChange={e => setDiaryHours(e.target.value)}
                required
              />
            </div>
            <div className="rf-ws-field">
              <label htmlFor="diary-memo">Work memo</label>
              <textarea
                id="diary-memo"
                rows={3}
                value={diaryMemo}
                onChange={e => setDiaryMemo(e.target.value)}
                placeholder="Summarize deliverables completed during this session..."
                required
              />
            </div>
            <div className="rf-ws-card-actions" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="rf-ws-btn" onClick={() => setShowDiaryModal(false)}>
                Cancel
              </button>
              <button type="submit" className="rf-ws-btn is-primary">
                Save entry
              </button>
            </div>
          </form>
        </div>
      )}

      {showDirectModal && (
        <div className="rf-ws-modal-backdrop" onClick={() => setShowDirectModal(false)}>
          <form className="rf-ws-modal" onClick={e => e.stopPropagation()} onSubmit={handleCreateDirectOrder}>
            <div className="rf-ws-card-top">
              <h2 className="rf-ws-card-title">Create direct order</h2>
              <button type="button" className="rf-ws-btn" onClick={() => setShowDirectModal(false)}>
                Close
              </button>
            </div>
            <div className="rf-ws-field">
              <label htmlFor="do-title">Order title</label>
              <input
                id="do-title"
                type="text"
                value={directTitle}
                onChange={e => setDirectTitle(e.target.value)}
                placeholder="e.g. Brand Identity & Pitch Deck"
                required
              />
            </div>
            <div className="rf-ws-field">
              <label htmlFor="do-counterparty">Client or talent name</label>
              <input
                id="do-counterparty"
                type="text"
                value={directCounterparty}
                onChange={e => setDirectCounterparty(e.target.value)}
                placeholder="e.g. Tunde Bakare (Lagos Labs)"
                required
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.65rem' }}>
              <div className="rf-ws-field">
                <label htmlFor="do-amt">Amount (USD)</label>
                <input
                  id="do-amt"
                  type="number"
                  min={25}
                  value={directAmountUsd}
                  onChange={e => setDirectAmountUsd(e.target.value)}
                  required
                />
              </div>
              <div className="rf-ws-field">
                <label htmlFor="do-due">Delivery window</label>
                <input
                  id="do-due"
                  type="text"
                  value={directDue}
                  onChange={e => setDirectDue(e.target.value)}
                />
              </div>
            </div>
            <div className="rf-ws-field">
              <label htmlFor="do-notes">Scope & milestones</label>
              <textarea
                id="do-notes"
                rows={3}
                value={directNotes}
                onChange={e => setDirectNotes(e.target.value)}
                placeholder="Outline deliverables protected by Refeir USD Escrow..."
              />
            </div>
            <div className="rf-ws-card-actions" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="rf-ws-btn" onClick={() => setShowDirectModal(false)}>
                Cancel
              </button>
              <button type="submit" className="rf-ws-btn is-primary">
                <Plus size={15} />
                <span>Create direct order</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
