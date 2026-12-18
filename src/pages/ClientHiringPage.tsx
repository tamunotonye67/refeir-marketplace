import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  MoreHorizontal,
  Search,
  X,
} from 'lucide-react';
import { FilterIcon } from '../components/common/FilterIcon';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';

interface ClientHiringPageProps {
  onNavigate: (path: string) => void;
}

interface HiringJobRow {
  id: string;
  title: string;
  postedText: string;
  visibilityAndBudget: string;
  visibility: 'Public' | 'Invite-only';
  budgetType: 'Hourly' | 'Fixed';
  proposalsCount: number;
  newProposalsCount: number;
  messagedCount: number;
  hiredCount: number;
}

type ContractSortBy =
  | 'Start date'
  | 'End date'
  | 'Freelancer name'
  | 'Team'
  | 'Contract name';

export const ClientHiringPage: React.FC<ClientHiringPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { jobsList, projectsList } = useMarketplace();

  const getInitialTab = (): 'JOBS' | 'CONTRACTS' => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('tab') === 'contracts' ? 'CONTRACTS' : 'JOBS';
    } catch {
      return 'JOBS';
    }
  };

  const [viewTab, setViewTab] = useState<'JOBS' | 'CONTRACTS'>(getInitialTab);

  useEffect(() => {
    const syncFromUrl = () => {
      setViewTab(getInitialTab());
    };
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  // Job Posts state
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [budgetFilter, setBudgetFilter] = useState<'ALL' | 'Hourly' | 'Fixed'>('ALL');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  // Contracts state
  const [contractSearch, setContractSearch] = useState('');
  const [showContractFilters, setShowContractFilters] = useState(false);
  const [sortByOpen, setSortByOpen] = useState(false);
  const [sortDirOpen, setSortDirOpen] = useState(false);
  const [contractSortBy, setContractSortBy] = useState<ContractSortBy>('Start date');
  const [contractSortDir, setContractSortDir] = useState<'Ascending' | 'Descending'>('Descending');

  // Contract filter fields
  const [contractType, setContractType] = useState<'All' | 'Hourly' | 'Fixed-Price'>('All');
  const [contractStatuses, setContractStatuses] = useState<string[]>(['All']);
  const [milestoneStatuses, setMilestoneStatuses] = useState<string[]>(['All']);
  const [refundStatuses, setRefundStatuses] = useState<string[]>(['Any']);
  const [startDateFilter, setStartDateFilter] = useState('');
  const [endDateFilter, setEndDateFilter] = useState('');

  const toggleMultiOption = (
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    value: string,
    allKey: string
  ) => {
    if (value === allKey) {
      setList([allKey]);
      return;
    }
    const withoutAll = list.filter(item => item !== allKey);
    const next = withoutAll.includes(value)
      ? withoutAll.filter(item => item !== value)
      : [...withoutAll, value];
    setList(next.length === 0 ? [allKey] : next);
  };

  const clientJobs: HiringJobRow[] = useMemo(() => {
    const owned = jobsList.filter(j => currentUser && j.client_id === currentUser.id);
    if (owned.length > 0) {
      return owned.map(j => ({
        id: j.id,
        title: j.title,
        postedText: 'Posted recently by You',
        visibilityAndBudget: `Public - ${j.job_type === 'FIXED' ? 'Fixed price' : 'Hourly'}`,
        visibility: 'Public',
        budgetType: j.job_type === 'FIXED' ? 'Fixed' : 'Hourly',
        proposalsCount: j.proposals_count || 4,
        newProposalsCount: j.proposals_count || 4,
        messagedCount: 0,
        hiredCount: 0,
      }));
    }

    return [
      {
        id: 'client-job-default-1',
        title: 'I need a designer',
        postedText: 'Posted 2 hours ago by You',
        visibilityAndBudget: 'Public - Hourly',
        visibility: 'Public',
        budgetType: 'Hourly',
        proposalsCount: 9,
        newProposalsCount: 9,
        messagedCount: 0,
        hiredCount: 0,
      },
    ];
  }, [jobsList, currentUser]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clientJobs.filter(job => {
      if (budgetFilter !== 'ALL' && job.budgetType !== budgetFilter) return false;
      if (!q) return true;
      return `${job.title} ${job.visibilityAndBudget}`.toLowerCase().includes(q);
    });
  }, [clientJobs, searchQuery, budgetFilter]);

  const clientContracts = useMemo(() => {
    if (!currentUser) return [];
    const owned = projectsList.filter(p => p.client_id === currentUser.id);
    const q = contractSearch.trim().toLowerCase();
    const filtered = owned.filter(c => {
      if (q && !`${c.title} ${c.status}`.toLowerCase().includes(q)) return false;
      return true;
    });
    return [...filtered].sort((a, b) => {
      const cmp =
        contractSortBy === 'Contract name'
          ? a.title.localeCompare(b.title)
          : a.id.localeCompare(b.id);
      return contractSortDir === 'Ascending' ? cmp : -cmp;
    });
  }, [projectsList, currentUser, contractSearch, contractSortBy, contractSortDir]);

  const switchTab = (next: 'JOBS' | 'CONTRACTS') => {
    setViewTab(next);
    setSortByOpen(false);
    setSortDirOpen(false);
    const targetUrl = next === 'CONTRACTS' ? '/hiring?tab=contracts' : '/hiring';
    window.history.replaceState({}, '', targetUrl);
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 72px)',
        background: 'var(--rf-navy)',
        color: 'var(--rf-cream)',
        padding: 'clamp(1.25rem, 3vw, 2.25rem) clamp(1rem, 3vw, 2.5rem) 3.5rem',
      }}
    >
      <div style={{ maxWidth: '1120px', margin: '0 auto', width: '100%' }}>
        {/* Header Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', minWidth: 0 }}>
            <h1
              style={{
                margin: 0,
                fontSize: 'clamp(1.45rem, 1.2rem + 1vw, 1.95rem)',
                fontWeight: 600,
                letterSpacing: '-0.02em',
              }}
            >
              {viewTab === 'JOBS' ? 'Job posts' : 'Contracts'}
            </h1>

            <div
              role="tablist"
              aria-label="Hiring view"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                background: 'var(--rf-bg-deep)',
                borderRadius: '999px',
                padding: '0.22rem',
                border: '1px solid var(--rf-navy-border)',
                maxWidth: '100%',
              }}
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewTab === 'JOBS'}
                onClick={() => switchTab('JOBS')}
                style={{
                  border: 0,
                  borderRadius: '999px',
                  padding: '0.42rem 0.95rem',
                  fontFamily: 'inherit',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: viewTab === 'JOBS' ? 'var(--rf-bg-card)' : 'transparent',
                  color: viewTab === 'JOBS' ? 'var(--rf-cream)' : 'var(--rf-slate-400)',
                  boxShadow: viewTab === 'JOBS' ? '0 1px 4px rgba(15, 23, 42, 0.08)' : 'none',
                }}
              >
                All job posts
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewTab === 'CONTRACTS'}
                onClick={() => switchTab('CONTRACTS')}
                style={{
                  border: 0,
                  borderRadius: '999px',
                  padding: '0.42rem 0.95rem',
                  fontFamily: 'inherit',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: viewTab === 'CONTRACTS' ? 'var(--rf-bg-card)' : 'transparent',
                  color: viewTab === 'CONTRACTS' ? 'var(--rf-cream)' : 'var(--rf-slate-400)',
                  boxShadow: viewTab === 'CONTRACTS' ? '0 1px 4px rgba(15, 23, 42, 0.08)' : 'none',
                }}
              >
                All contracts
              </button>
            </div>
          </div>

          {viewTab === 'JOBS' && (
            <button
              type="button"
              onClick={() => onNavigate('/post-job')}
              style={{
                border: 0,
                borderRadius: '999px',
                background: '#108a00',
                color: '#ffffff',
                fontFamily: 'inherit',
                fontSize: '0.9rem',
                fontWeight: 600,
                padding: '0.62rem 1.35rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Post a new job
            </button>
          )}
        </div>

        {viewTab === 'JOBS' ? (
          <>
            {/* Search & Filters */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.9rem',
                marginBottom: '1.25rem',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  flex: '1 1 min(100%, 280px)',
                  maxWidth: '460px',
                  minWidth: 0,
                }}
              >
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '0.9rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--rf-slate-400)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search job postings"
                  aria-label="Search job postings"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '0.58rem 2.2rem 0.58rem 2.45rem',
                    borderRadius: '999px',
                    border: '1px solid var(--rf-navy-border)',
                    background: 'var(--rf-bg-card)',
                    color: 'var(--rf-cream)',
                    fontFamily: 'inherit',
                    fontSize: '16px',
                    outline: 'none',
                  }}
                />
                {searchQuery.length > 0 && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery('')}
                    style={{
                      position: 'absolute',
                      right: '0.7rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      border: 0,
                      background: 'transparent',
                      color: 'var(--rf-slate-400)',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      padding: '0.2rem',
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowFilters(v => !v)}
                style={{
                  border: 0,
                  background: 'transparent',
                  color: '#108a00',
                  fontFamily: 'inherit',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  cursor: 'pointer',
                  padding: '0.4rem 0.5rem',
                }}
              >
                <FilterIcon size={16} />
                <span>Filters</span>
              </button>
            </div>

            {showFilters && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                  marginBottom: '1rem',
                }}
              >
                {(['ALL', 'Hourly', 'Fixed'] as const).map(opt => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setBudgetFilter(opt)}
                    style={{
                      border: budgetFilter === opt ? '1px solid #108a00' : '1px solid var(--rf-navy-border)',
                      borderRadius: '999px',
                      background: budgetFilter === opt ? '#108a00' : 'var(--rf-bg-card)',
                      color: budgetFilter === opt ? '#ffffff' : 'var(--rf-cream)',
                      padding: '0.36rem 0.85rem',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {opt === 'ALL' ? 'All types' : opt}
                  </button>
                ))}
              </div>
            )}

            {/* Job Post Rows */}
            <div style={{ borderTop: '1px solid var(--rf-navy-border)' }}>
              {filteredJobs.length === 0 ? (
                <div
                  style={{
                    padding: '2.5rem 1rem',
                    textAlign: 'center',
                    color: 'var(--rf-slate-400)',
                    borderBottom: '1px solid var(--rf-navy-border)',
                  }}
                >
                  No job postings match your search.
                </div>
              ) : (
                filteredJobs.map(job => (
                  <div
                    key={job.id}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1.25rem',
                      padding: '1.35rem 0.25rem',
                      borderBottom: '1px solid var(--rf-navy-border)',
                    }}
                  >
                    {/* Title & Meta */}
                    <div style={{ flex: '1 1 min(100%, 240px)', minWidth: 0 }}>
                      <button
                        type="button"
                        onClick={() => onNavigate('/post-job')}
                        style={{
                          border: 0,
                          background: 'transparent',
                          padding: 0,
                          textAlign: 'left',
                          fontFamily: 'inherit',
                          fontSize: '1.08rem',
                          fontWeight: 600,
                          color: 'var(--rf-cream)',
                          cursor: 'pointer',
                          marginBottom: '0.25rem',
                          display: 'block',
                        }}
                      >
                        {job.title}
                      </button>
                      <div style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)', marginBottom: '0.55rem' }}>
                        {job.postedText}
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--rf-slate-300)' }}>
                        {job.visibilityAndBudget}
                      </div>
                    </div>

                    {/* Metrics */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                        gap: '0.75rem',
                        flex: '1 1 min(100%, 240px)',
                        width: '100%',
                        maxWidth: '360px',
                        minWidth: 0,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                          {job.proposalsCount} ({job.newProposalsCount} new)
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>Proposals</div>
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{job.messagedCount}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>Messaged</div>
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{job.hiredCount}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>Hired</div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div
                      style={{
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        flexShrink: 0,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onNavigate('/post-job')}
                        style={{
                          border: '1.5px solid #108a00',
                          borderRadius: '999px',
                          background: 'transparent',
                          color: '#108a00',
                          fontFamily: 'inherit',
                          fontSize: '0.88rem',
                          fontWeight: 600,
                          padding: '0.52rem 1.2rem',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        View proposals
                      </button>

                      <button
                        type="button"
                        aria-label="More job actions"
                        onClick={() => setOpenMenuId(prev => (prev === job.id ? null : job.id))}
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
                        }}
                      >
                        <MoreHorizontal size={16} />
                      </button>

                      {openMenuId === job.id && (
                        <div
                          style={{
                            position: 'absolute',
                            right: 0,
                            top: '44px',
                            minWidth: '185px',
                            background: 'var(--rf-bg-card)',
                            border: '1px solid var(--rf-navy-border)',
                            borderRadius: '12px',
                            boxShadow: '0 14px 36px rgba(15, 23, 42, 0.16)',
                            padding: '0.4rem',
                            zIndex: 30,
                            display: 'flex',
                            flexDirection: 'column',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onNavigate('/post-job');
                            }}
                            style={{
                              border: 0,
                              background: 'transparent',
                              textAlign: 'left',
                              padding: '0.5rem 0.7rem',
                              borderRadius: '8px',
                              fontSize: '0.85rem',
                              color: 'var(--rf-cream)',
                              cursor: 'pointer',
                            }}
                          >
                            View job post
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onNavigate('/marketplace');
                            }}
                            style={{
                              border: 0,
                              background: 'transparent',
                              textAlign: 'left',
                              padding: '0.5rem 0.7rem',
                              borderRadius: '8px',
                              fontSize: '0.85rem',
                              color: 'var(--rf-cream)',
                              cursor: 'pointer',
                            }}
                          >
                            Invite freelancers
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onNavigate('/dashboards');
                            }}
                            style={{
                              border: 0,
                              background: 'transparent',
                              textAlign: 'left',
                              padding: '0.5rem 0.7rem',
                              borderRadius: '8px',
                              fontSize: '0.85rem',
                              color: 'var(--rf-cream)',
                              cursor: 'pointer',
                            }}
                          >
                            Hiring analytics
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Pagination Footer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.75rem',
                paddingTop: '1.15rem',
                fontSize: '0.85rem',
                color: 'var(--rf-slate-400)',
              }}
            >
              <span>
                {filteredJobs.length === 0 ? '0' : '1'} - {filteredJobs.length} of {filteredJobs.length} Job posts
              </span>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={page <= 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    border: 0,
                    background: 'transparent',
                    color: 'var(--rf-slate-400)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: page <= 1 ? 'default' : 'pointer',
                    opacity: page <= 1 ? 0.5 : 1,
                  }}
                >
                  <ChevronLeft size={16} />
                </button>
                <span
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    background: 'var(--rf-bg-deep)',
                    color: 'var(--rf-cream)',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {page}
                </span>
                <button
                  type="button"
                  aria-label="Next page"
                  disabled
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    border: 0,
                    background: 'transparent',
                    color: 'var(--rf-slate-400)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: 0.5,
                  }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Contracts Toolbar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.9rem',
                marginBottom: '1.25rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.9rem',
                  flex: '1 1 min(100%, 320px)',
                  minWidth: 0,
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    flex: '1 1 min(100%, 260px)',
                    maxWidth: '420px',
                    minWidth: 0,
                  }}
                >
                  <Search
                    size={16}
                    style={{
                      position: 'absolute',
                      left: '0.9rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--rf-slate-400)',
                      pointerEvents: 'none',
                    }}
                  />
                  <input
                    type="text"
                    value={contractSearch}
                    onChange={e => setContractSearch(e.target.value)}
                    placeholder="Search by contract, freelancer, or agency name"
                    aria-label="Search by contract, freelancer, or agency name"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '0.58rem 2.2rem 0.58rem 2.45rem',
                      borderRadius: '999px',
                      border: '1px solid var(--rf-navy-border)',
                      background: 'var(--rf-bg-card)',
                      color: 'var(--rf-cream)',
                      fontFamily: 'inherit',
                      fontSize: '16px',
                      outline: 'none',
                    }}
                  />
                  {contractSearch.length > 0 && (
                    <button
                      type="button"
                      aria-label="Clear contract search"
                      onClick={() => setContractSearch('')}
                      style={{
                        position: 'absolute',
                        right: '0.7rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        border: 0,
                        background: 'transparent',
                        color: 'var(--rf-slate-400)',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        padding: '0.2rem',
                      }}
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowContractFilters(v => !v)}
                  aria-expanded={showContractFilters}
                  style={{
                    border: 0,
                    background: 'transparent',
                    color: '#108a00',
                    fontFamily: 'inherit',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    cursor: 'pointer',
                    padding: '0.4rem 0.5rem',
                  }}
                >
                  <FilterIcon size={16} />
                  <span>Filters</span>
                </button>
              </div>

              {/* Sort by & Direction Controls */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.65rem',
                }}
              >
                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  Sort by
                </span>

                {/* Sort By Dropdown */}
                <div style={{ position: 'relative' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setSortByOpen(v => !v);
                      setSortDirOpen(false);
                    }}
                    aria-expanded={sortByOpen}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      minWidth: '142px',
                      padding: '0.52rem 0.85rem',
                      borderRadius: '10px',
                      border: sortByOpen
                        ? '1.5px solid var(--rf-cream)'
                        : '1px solid var(--rf-navy-border)',
                      background: 'var(--rf-bg-card)',
                      color: 'var(--rf-cream)',
                      fontFamily: 'inherit',
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{contractSortBy}</span>
                    {sortByOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>

                  {sortByOpen && (
                    <div
                      role="listbox"
                      aria-label="Sort contracts by"
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 6px)',
                        left: 0,
                        minWidth: '210px',
                        maxWidth: 'calc(100vw - 2rem)',
                        background: 'var(--rf-bg-card)',
                        border: '1px solid var(--rf-navy-border)',
                        borderRadius: '12px',
                        boxShadow: '0 16px 38px rgba(15, 23, 42, 0.16)',
                        padding: '0.45rem 0',
                        zIndex: 40,
                      }}
                    >
                      {(
                        [
                          'Start date',
                          'End date',
                          'Freelancer name',
                          'Team',
                          'Contract name',
                        ] as ContractSortBy[]
                      ).map(option => (
                        <button
                          key={option}
                          type="button"
                          role="option"
                          aria-selected={contractSortBy === option}
                          onClick={() => {
                            setContractSortBy(option);
                            setSortByOpen(false);
                          }}
                          style={{
                            width: '100%',
                            border: 0,
                            background: 'transparent',
                            padding: '0.58rem 0.9rem',
                            textAlign: 'left',
                            fontFamily: 'inherit',
                            fontSize: '0.9rem',
                            color: 'var(--rf-cream)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                          }}
                        >
                          <span style={{ width: '16px', display: 'inline-flex', justifyContent: 'center' }}>
                            {contractSortBy === option && <Check size={15} />}
                          </span>
                          <span>{option}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Direction Dropdown */}
                <div style={{ position: 'relative' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setSortDirOpen(v => !v);
                      setSortByOpen(false);
                    }}
                    aria-expanded={sortDirOpen}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      minWidth: '132px',
                      padding: '0.52rem 0.85rem',
                      borderRadius: '10px',
                      border: sortDirOpen
                        ? '1.5px solid var(--rf-cream)'
                        : '1px solid var(--rf-navy-border)',
                      background: 'var(--rf-bg-card)',
                      color: 'var(--rf-cream)',
                      fontFamily: 'inherit',
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{contractSortDir}</span>
                    {sortDirOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>

                  {sortDirOpen && (
                    <div
                      role="listbox"
                      aria-label="Sort direction"
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 6px)',
                        right: 0,
                        minWidth: '175px',
                        maxWidth: 'calc(100vw - 2rem)',
                        background: 'var(--rf-bg-card)',
                        border: '1px solid var(--rf-navy-border)',
                        borderRadius: '12px',
                        boxShadow: '0 16px 38px rgba(15, 23, 42, 0.16)',
                        padding: '0.45rem 0',
                        zIndex: 40,
                      }}
                    >
                      {(['Ascending', 'Descending'] as const).map(dir => (
                        <button
                          key={dir}
                          type="button"
                          role="option"
                          aria-selected={contractSortDir === dir}
                          onClick={() => {
                            setContractSortDir(dir);
                            setSortDirOpen(false);
                          }}
                          style={{
                            width: '100%',
                            border: 0,
                            background: 'transparent',
                            padding: '0.58rem 0.9rem',
                            textAlign: 'left',
                            fontFamily: 'inherit',
                            fontSize: '0.9rem',
                            color: 'var(--rf-cream)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                          }}
                        >
                          <span style={{ width: '16px', display: 'inline-flex', justifyContent: 'center' }}>
                            {contractSortDir === dir && <Check size={15} />}
                          </span>
                          <span>{dir}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <span style={{ fontSize: '0.86rem', color: 'var(--rf-slate-400)', marginLeft: '0.2rem' }}>
                  {clientContracts.length} total
                </span>
              </div>
            </div>

            {/* Expandable Contracts Filter Panel */}
            {showContractFilters && (
              <div
                style={{
                  borderTop: '1px solid var(--rf-navy-border)',
                  padding: '1.5rem 0 1.75rem',
                  marginBottom: '1rem',
                }}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))',
                    gap: '1.5rem',
                    marginBottom: '1.5rem',
                  }}
                >
                  {/* Contract type */}
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: '0.75rem' }}>
                      Contract type
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {(['All', 'Hourly', 'Fixed-Price'] as const).map(opt => (
                        <label
                          key={opt}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.55rem',
                            fontSize: '0.88rem',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="radio"
                            name="rf-contract-type"
                            checked={contractType === opt}
                            onChange={() => setContractType(opt)}
                            style={{ accentColor: '#0f172a', width: '16px', height: '16px', cursor: 'pointer' }}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Contract status */}
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: '0.75rem' }}>
                      Contract status
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {['All', 'Pending', 'Active', 'Ended', 'Paused'].map(opt => (
                        <label
                          key={opt}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.55rem',
                            fontSize: '0.88rem',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={contractStatuses.includes(opt)}
                            onChange={() =>
                              toggleMultiOption(contractStatuses, setContractStatuses, opt, 'All')
                            }
                            style={{ accentColor: '#0f172a', width: '16px', height: '16px', cursor: 'pointer' }}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Milestone status */}
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: '0.75rem' }}>
                      Milestone status
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {['All', 'Active', 'Awaiting funding', 'Payment requested'].map(opt => (
                        <label
                          key={opt}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.55rem',
                            fontSize: '0.88rem',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={milestoneStatuses.includes(opt)}
                            onChange={() =>
                              toggleMultiOption(milestoneStatuses, setMilestoneStatuses, opt, 'All')
                            }
                            style={{ accentColor: '#0f172a', width: '16px', height: '16px', cursor: 'pointer' }}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Refund status */}
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: '0.15rem' }}>
                      Refund status
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', marginBottom: '0.65rem' }}>
                      From project funds
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {['Any', 'Requested', 'Approved', 'Not approved'].map(opt => (
                        <label
                          key={opt}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.55rem',
                            fontSize: '0.88rem',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={refundStatuses.includes(opt)}
                            onChange={() =>
                              toggleMultiOption(refundStatuses, setRefundStatuses, opt, 'Any')
                            }
                            style={{ accentColor: '#0f172a', width: '16px', height: '16px', cursor: 'pointer' }}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Contract start & end dates */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: 0 }}>
                    <div>
                      <label
                        htmlFor="rf-contract-start-date"
                        style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', marginBottom: '0.45rem' }}
                      >
                        Contract start dates
                      </label>
                      <div style={{ position: 'relative' }}>
                        <input
                          id="rf-contract-start-date"
                          type="text"
                          value={startDateFilter}
                          onChange={e => setStartDateFilter(e.target.value)}
                          placeholder="All start dates"
                          style={{
                            width: '100%',
                            boxSizing: 'border-box',
                            padding: '0.52rem 2.2rem 0.52rem 0.85rem',
                            borderRadius: '10px',
                            border: '1px solid var(--rf-navy-border)',
                            background: 'var(--rf-bg-card)',
                            color: 'var(--rf-cream)',
                            fontFamily: 'inherit',
                            fontSize: '16px',
                          }}
                        />
                        <Calendar
                          size={16}
                          style={{
                            position: 'absolute',
                            right: '0.75rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: 'var(--rf-slate-400)',
                            pointerEvents: 'none',
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="rf-contract-end-date"
                        style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', marginBottom: '0.45rem' }}
                      >
                        Contract end dates
                      </label>
                      <div style={{ position: 'relative' }}>
                        <input
                          id="rf-contract-end-date"
                          type="text"
                          value={endDateFilter}
                          onChange={e => setEndDateFilter(e.target.value)}
                          placeholder="All end dates"
                          style={{
                            width: '100%',
                            boxSizing: 'border-box',
                            padding: '0.52rem 2.2rem 0.52rem 0.85rem',
                            borderRadius: '10px',
                            border: '1px solid var(--rf-navy-border)',
                            background: 'var(--rf-bg-card)',
                            color: 'var(--rf-cream)',
                            fontFamily: 'inherit',
                            fontSize: '16px',
                          }}
                        />
                        <Calendar
                          size={16}
                          style={{
                            position: 'absolute',
                            right: '0.75rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: 'var(--rf-slate-400)',
                            pointerEvents: 'none',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowContractFilters(false)}
                  style={{
                    border: 0,
                    borderRadius: '999px',
                    background: '#108a00',
                    color: '#ffffff',
                    fontFamily: 'inherit',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    padding: '0.6rem 1.4rem',
                    cursor: 'pointer',
                  }}
                >
                  Apply filters
                </button>
              </div>
            )}

            {/* Contracts Empty State or List */}
            {clientContracts.length === 0 ? (
              <div
                style={{
                  background: 'var(--rf-bg-deep)',
                  borderRadius: '16px',
                  padding: 'clamp(2.75rem, 6vw, 4.75rem) 1.25rem',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg
                  width="96"
                  height="96"
                  viewBox="0 0 96 96"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  style={{ marginBottom: '1.25rem', maxWidth: '100%', height: 'auto' }}
                >
                  {/* Document sheet */}
                  <rect
                    x="22"
                    y="16"
                    width="42"
                    height="56"
                    rx="4"
                    transform="rotate(-4 43 44)"
                    fill="#E2E8F0"
                    stroke="#CBD5E1"
                    strokeWidth="1.2"
                  />
                  <line x1="31" y1="30" x2="52" y2="28.5" stroke="#108A00" strokeWidth="2" strokeLinecap="round" />
                  <line x1="31.5" y1="37" x2="53" y2="35.5" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
                  <line x1="32" y1="43" x2="53.5" y2="41.5" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
                  <line x1="32.5" y1="49" x2="46" y2="48" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
                  {/* Signature line */}
                  <path
                    d="M32 60C35 56 37 62 40 58C42 56 44 60 47 59L54 58.5"
                    stroke="#EC4899"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Signing pen */}
                  <g transform="rotate(42 64 46)">
                    <rect x="61" y="24" width="6" height="36" rx="2" fill="#1D4ED8" />
                    <rect x="61" y="24" width="6" height="7" rx="1.5" fill="#F59E0B" />
                    <path d="M61 60L64 67L67 60H61Z" fill="#0F172A" />
                  </g>
                </svg>

                <h2
                  style={{
                    margin: '0 0 0.55rem',
                    fontSize: 'clamp(1.2rem, 1.05rem + 0.65vw, 1.45rem)',
                    fontWeight: 600,
                    color: 'var(--rf-cream)',
                  }}
                >
                  You don&apos;t have any contracts yet.
                </h2>
                <p
                  style={{
                    margin: '0 0 0.3rem',
                    fontSize: '0.88rem',
                    color: 'var(--rf-slate-400)',
                    maxWidth: '48ch',
                  }}
                >
                  Your pending and active contracts will be available here when you start hiring talent.
                </p>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rf-slate-400)' }}>
                  <button
                    type="button"
                    onClick={() => onNavigate('/post-job')}
                    style={{
                      border: 0,
                      background: 'transparent',
                      padding: 0,
                      fontFamily: 'inherit',
                      fontSize: 'inherit',
                      color: 'var(--rf-cream)',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                    }}
                  >
                    Post a job
                  </button>{' '}
                  or{' '}
                  <button
                    type="button"
                    onClick={() => switchTab('JOBS')}
                    style={{
                      border: 0,
                      background: 'transparent',
                      padding: 0,
                      fontFamily: 'inherit',
                      fontSize: 'inherit',
                      color: 'var(--rf-cream)',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                    }}
                  >
                    check out who&apos;s applied
                  </button>{' '}
                  to your existing job posts.
                </p>
              </div>
            ) : (
              <div style={{ borderTop: '1px solid var(--rf-navy-border)' }}>
                {clientContracts.map(c => (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '1rem',
                      padding: '1.15rem 0.25rem',
                      borderBottom: '1px solid var(--rf-navy-border)',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '1rem' }}>{c.title}</div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--rf-slate-400)' }}>
                        Status: {c.status}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('/orders')}
                      style={{
                        border: '1.5px solid #108a00',
                        borderRadius: '999px',
                        background: 'transparent',
                        color: '#108a00',
                        fontWeight: 600,
                        fontSize: '0.86rem',
                        padding: '0.48rem 1.1rem',
                        cursor: 'pointer',
                      }}
                    >
                      View contract
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
