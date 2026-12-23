import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FolderPlus,
  Heart,
  MapPin,
  Search,
  Star,
  ThumbsDown,
} from 'lucide-react';
import { Job } from '../../types';
import { formatLocalizedMoney } from '../../data/currencies';
import { useNotification } from '../../context/NotificationContext';
import '../../styles/job-search.css';

interface JobSearchViewProps {
  jobs: Job[];
  userCountry?: string;
  pinnedJobIds: string[];
  onTogglePin: (jobId: string) => void;
  onSelectJob: (job: Job) => void;
  onBackToFeed: () => void;
}

export const JobSearchView: React.FC<JobSearchViewProps> = ({
  jobs,
  userCountry,
  pinnedJobIds,
  onTogglePin,
  onSelectJob,
  onBackToFeed,
}) => {
  const { showToast } = useNotification();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [experienceLevels, setExperienceLevels] = useState<string[]>([]);
  const [jobTypes, setJobTypes] = useState<string[]>([]);
  const [minRate, setMinRate] = useState('');
  const [maxRate, setMaxRate] = useState('');
  const [proposalBands, setProposalBands] = useState<string[]>([]);
  const [onlyVerifiedClient, setOnlyVerifiedClient] = useState(false);
  const [clientLocation, setClientLocation] = useState('ALL');
  const [projectLengths, setProjectLengths] = useState<string[]>([]);
  const [hoursPerWeek, setHoursPerWeek] = useState<string[]>([]);
  const [contractToHire, setContractToHire] = useState(false);

  const [scopeFilter, setScopeFilter] = useState<'ALL' | 'SAVED' | 'VERIFIED'>('ALL');
  const [sortBy, setSortBy] = useState<'BEST' | 'RECENT' | 'BUDGET'>('BEST');
  const [dislikedIds, setDislikedIds] = useState<string[]>([]);
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const toggleItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setList(prev => (prev.includes(val) ? prev.filter(x => x !== val) : [...prev, val]));
    setPage(1);
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    jobs.forEach(j => {
      if (j.category) set.add(j.category);
    });
    return Array.from(set);
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const list = jobs.filter(job => {
      if (dislikedIds.includes(job.id)) return false;
      if (scopeFilter === 'SAVED' && !pinnedJobIds.includes(job.id)) return false;
      if (scopeFilter === 'VERIFIED' && !job.payment_verified) return false;
      if (category !== 'ALL' && job.category !== category) return false;
      if (onlyVerifiedClient && !job.payment_verified) return false;
      if (clientLocation !== 'ALL' && !job.client_country.toLowerCase().includes(clientLocation.toLowerCase())) {
        return false;
      }

      if (experienceLevels.length > 0) {
        const exp = (job.experience_level || 'Intermediate').toLowerCase();
        if (!experienceLevels.some(lvl => exp.includes(lvl.toLowerCase()))) return false;
      }

      const budgetMajor = (job.budget?.amount_minor || 0) / 100;
      if (jobTypes.length > 0) {
        const isHourly = job.job_type === 'HOURLY';
        if (jobTypes.includes('HOURLY') && !jobTypes.includes('FIXED') && !isHourly) return false;
        if (jobTypes.includes('FIXED') && !jobTypes.includes('HOURLY') && isHourly) return false;
      }

      if (minRate && budgetMajor < Number(minRate)) return false;
      if (maxRate && budgetMajor > Number(maxRate)) return false;

      if (proposalBands.length > 0) {
        const count = job.proposals_count || 0;
        const ok = proposalBands.some(b => {
          if (b === '<5') return count < 5;
          if (b === '5-10') return count >= 5 && count <= 10;
          if (b === '10-15') return count > 10 && count <= 15;
          return count > 15;
        });
        if (!ok) return false;
      }

      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${job.title} ${job.description} ${job.skills.join(' ')} ${job.client_country}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'RECENT') {
      return [...list].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    if (sortBy === 'BUDGET') {
      return [...list].sort((a, b) => (b.budget?.amount_minor || 0) - (a.budget?.amount_minor || 0));
    }
    return list;
  }, [
    jobs,
    dislikedIds,
    scopeFilter,
    pinnedJobIds,
    category,
    onlyVerifiedClient,
    clientLocation,
    experienceLevels,
    jobTypes,
    minRate,
    maxRate,
    proposalBands,
    query,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / perPage));
  const pagedJobs = filteredJobs.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="rf-container rf-js-page">
      {/* Top Search Header */}
      <div className="rf-js-topbar">
        <div className="rf-js-search-pill">
          <Search size={17} color="var(--rf-slate-400)" />
          <input
            type="text"
            className="rf-bare-input"
            placeholder="Search Refeir jobs, skills, or countries..."
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setPage(1);
            }}
            style={{ width: '100%', fontSize: '0.9375rem', color: 'var(--rf-cream)' }}
          />
        </div>

        <button
          type="button"
          className="rf-js-link-btn"
          onClick={() => showToast('Advanced search', 'Use the filters on the left to narrow by budget, proposals, and client location.', 'INFO')}
        >
          Advanced search
        </button>

        <button
          type="button"
          className="rf-js-link-btn"
          style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--rf-slate-200)' }}
          onClick={onBackToFeed}
        >
          <ArrowLeft size={15} />
          <span>Back to Job Feeds</span>
        </button>
      </div>

      <div className="rf-js-layout">
        {/* Left Sidebar Filters */}
        <aside className="rf-js-sidebar" aria-label="Job search filters">
          <div className="rf-js-filter-group">
            <button type="button" className="rf-js-filter-head">
              <span>Category</span>
              <ChevronUp size={16} />
            </button>
            <select
              className="rf-js-select"
              value={category}
              onChange={e => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">Select Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="rf-js-filter-group">
            <button type="button" className="rf-js-filter-head">
              <span>Experience level</span>
              <ChevronUp size={16} />
            </button>
            {[
              { label: 'Entry Level', count: '142' },
              { label: 'Intermediate', count: '684' },
              { label: 'Expert', count: '318' },
            ].map(lvl => (
              <label key={lvl.label} className="rf-js-check-row">
                <input
                  type="checkbox"
                  checked={experienceLevels.includes(lvl.label)}
                  onChange={() => toggleItem(experienceLevels, setExperienceLevels, lvl.label)}
                />
                <span>
                  {lvl.label} <span className="rf-js-count">({lvl.count})</span>
                </span>
              </label>
            ))}
          </div>

          <div className="rf-js-filter-group">
            <button type="button" className="rf-js-filter-head">
              <span>Job type</span>
              <ChevronUp size={16} />
            </button>

            <label className="rf-js-check-row">
              <input
                type="checkbox"
                checked={jobTypes.includes('HOURLY')}
                onChange={() => toggleItem(jobTypes, setJobTypes, 'HOURLY')}
              />
              <span>
                Hourly <span className="rf-js-count">(412)</span>
              </span>
            </label>

            <div className="rf-js-rate-row">
              <div className="rf-js-rate-box">
                <span>$</span>
                <input
                  type="number"
                  className="rf-bare-input"
                  placeholder="Min"
                  value={minRate}
                  onChange={e => setMinRate(e.target.value)}
                  style={{ width: '100%', fontSize: '0.8125rem' }}
                />
              </div>
              <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-300)' }}>/hr</span>
              <div className="rf-js-rate-box">
                <span>$</span>
                <input
                  type="number"
                  className="rf-bare-input"
                  placeholder="Max"
                  value={maxRate}
                  onChange={e => setMaxRate(e.target.value)}
                  style={{ width: '100%', fontSize: '0.8125rem' }}
                />
              </div>
              <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-300)' }}>/hr</span>
            </div>

            <label className="rf-js-check-row">
              <input
                type="checkbox"
                checked={jobTypes.includes('FIXED')}
                onChange={() => toggleItem(jobTypes, setJobTypes, 'FIXED')}
              />
              <span>
                Fixed-Price <span className="rf-js-count">(732)</span>
              </span>
            </label>
          </div>

          <div className="rf-js-filter-group">
            <button type="button" className="rf-js-filter-head">
              <span>Number of proposals</span>
              <ChevronUp size={16} />
            </button>
            {[
              { id: '<5', label: 'Fewer than 5', count: '214' },
              { id: '5-10', label: '5 to 10', count: '186' },
              { id: '10-15', label: '10 to 15', count: '94' },
              { id: '15+', label: '15 to 20', count: '52' },
            ].map(b => (
              <label key={b.id} className="rf-js-check-row">
                <input
                  type="checkbox"
                  checked={proposalBands.includes(b.id)}
                  onChange={() => toggleItem(proposalBands, setProposalBands, b.id)}
                />
                <span>
                  {b.label} <span className="rf-js-count">({b.count})</span>
                </span>
              </label>
            ))}
          </div>

          <div className="rf-js-filter-group">
            <button type="button" className="rf-js-filter-head">
              <span>Client info</span>
              <ChevronUp size={16} />
            </button>
            <label className="rf-js-check-row">
              <input
                type="checkbox"
                checked={onlyVerifiedClient}
                onChange={e => {
                  setOnlyVerifiedClient(e.target.checked);
                  setPage(1);
                }}
              />
              <span>
                Payment verified <span className="rf-js-count">(920)</span>
              </span>
            </label>
          </div>

          <div className="rf-js-filter-group">
            <button type="button" className="rf-js-filter-head">
              <span>Client location</span>
              <ChevronUp size={16} />
            </button>
            <select
              className="rf-js-select"
              value={clientLocation}
              onChange={e => {
                setClientLocation(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">Select client locations</option>
              <option value="Nigeria">Nigeria</option>
              <option value="Kenya">Kenya</option>
              <option value="Ghana">Ghana</option>
              <option value="South Africa">South Africa</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="USA">United States</option>
            </select>
          </div>

          <div className="rf-js-filter-group">
            <button type="button" className="rf-js-filter-head">
              <span>Project length</span>
              <ChevronUp size={16} />
            </button>
            {['Less than one month', '1 to 3 months', '3 to 6 months', 'More than 6 months'].map(len => (
              <label key={len} className="rf-js-check-row">
                <input
                  type="checkbox"
                  checked={projectLengths.includes(len)}
                  onChange={() => toggleItem(projectLengths, setProjectLengths, len)}
                />
                <span>{len}</span>
              </label>
            ))}
          </div>

          <div className="rf-js-filter-group">
            <button type="button" className="rf-js-filter-head">
              <span>Hours per week</span>
              <ChevronUp size={16} />
            </button>
            {['Less than 30 hrs/week', 'More than 30 hrs/week'].map(hr => (
              <label key={hr} className="rf-js-check-row">
                <input
                  type="checkbox"
                  checked={hoursPerWeek.includes(hr)}
                  onChange={() => toggleItem(hoursPerWeek, setHoursPerWeek, hr)}
                />
                <span>{hr}</span>
              </label>
            ))}
          </div>

          <div className="rf-js-filter-group">
            <button type="button" className="rf-js-filter-head">
              <span>Job duration</span>
              <ChevronUp size={16} />
            </button>
            <label className="rf-js-check-row">
              <input
                type="checkbox"
                checked={contractToHire}
                onChange={e => setContractToHire(e.target.checked)}
              />
              <span>Contract-to-hire roles</span>
            </label>
          </div>
        </aside>

        {/* Right Results Column */}
        <section style={{ minWidth: 0 }}>
          <div className="rf-js-results-head">
            <button
              type="button"
              className="rf-js-action-link"
              onClick={() => showToast('Search saved', 'You will receive alerts for new Refeir jobs matching this search.', 'SUCCESS')}
            >
              <FolderPlus size={16} />
              <span>Save search</span>
            </button>

            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <button
                type="button"
                className="rf-js-action-link"
                onClick={() => setScopeFilter(prev => (prev === 'SAVED' ? 'ALL' : 'SAVED'))}
              >
                <Heart size={15} fill={scopeFilter === 'SAVED' ? '#108a00' : 'none'} />
                <span>Saved jobs ({pinnedJobIds.length})</span>
              </button>

              <select
                className="rf-js-pill-select"
                value={scopeFilter}
                onChange={e => setScopeFilter(e.target.value as typeof scopeFilter)}
              >
                <option value="ALL">Jobs: All jobs</option>
                <option value="SAVED">Jobs: Saved jobs</option>
                <option value="VERIFIED">Jobs: Escrow verified</option>
              </select>

              <select
                className="rf-js-pill-select"
                value={sortBy}
                onChange={e => setSortBy(e.target.value as typeof sortBy)}
              >
                <option value="BEST">Sort by: Best Matches</option>
                <option value="RECENT">Sort by: Most Recent</option>
                <option value="BUDGET">Sort by: Highest Budget</option>
              </select>
            </div>
          </div>

          {pagedJobs.length === 0 ? (
            <div style={{ padding: '3.5rem 1rem', textAlign: 'center', color: 'var(--rf-slate-300)' }}>
              No jobs match your current filters. Try clearing a filter or searching another keyword.
            </div>
          ) : (
            pagedJobs.map(job => {
              const isSaved = pinnedJobIds.includes(job.id);
              const budgetText = formatLocalizedMoney(job.budget, userCountry);
              return (
                <article key={job.id} className="rf-js-job-item">
                  <div className="rf-js-job-top">
                    <div style={{ minWidth: 0 }}>
                      <div className="rf-js-job-meta">
                        Posted {job.created_at || 'recently'} · Proposals:{' '}
                        {job.proposals_count < 5 ? 'Fewer than 5' : job.proposals_count}
                      </div>
                      <button
                        type="button"
                        className="rf-js-job-title"
                        onClick={() => onSelectJob(job)}
                      >
                        {job.title}
                      </button>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className="rf-js-icon-circle"
                        aria-label="Hide job"
                        onClick={() => setDislikedIds(prev => [...prev, job.id])}
                      >
                        <ThumbsDown size={15} />
                      </button>
                      <button
                        type="button"
                        className={`rf-js-icon-circle ${isSaved ? 'is-saved' : ''}`}
                        aria-label={isSaved ? 'Unsave job' : 'Save job'}
                        onClick={() => onTogglePin(job.id)}
                      >
                        <Heart size={15} fill={isSaved ? '#108a00' : 'none'} />
                      </button>
                    </div>
                  </div>

                  <div className="rf-js-trust-row">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: job.payment_verified ? '#2563EB' : 'var(--rf-slate-400)', fontWeight: 600 }}>
                      <BadgeCheck size={15} />
                      <span>{job.payment_verified ? 'Payment verified' : 'Payment unverified'}</span>
                    </span>

                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                      {[1, 2, 3, 4, 5].map(i => (
                        <Star key={i} size={13} fill="#F97316" color="#F97316" />
                      ))}
                      <span style={{ marginLeft: '0.3rem', fontWeight: 600, color: 'var(--rf-cream)' }}>5.0</span>
                    </span>

                    <span>{budgetText} spent</span>

                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      <MapPin size={13} />
                      <span>{job.client_country}</span>
                    </span>
                  </div>

                  <div style={{ fontSize: '0.84375rem', color: 'var(--rf-slate-200)', marginBottom: '0.55rem' }}>
                    Fixed price - {job.experience_level || 'Intermediate'} - Est. budget: {budgetText}
                  </div>

                  <p className="rf-js-desc">{job.description}</p>

                  <div className="rf-js-tags">
                    {job.skills.slice(0, 5).map(skill => (
                      <span key={skill} className="rf-js-tag">
                        {skill}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })
          )}

          {/* Bottom Pagination */}
          <div className="rf-js-pagination">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.875rem', color: 'var(--rf-slate-200)' }}>
              <span>Jobs Per Page:</span>
              <select
                className="rf-js-pill-select"
                value={perPage}
                onChange={e => {
                  setPerPage(Number(e.target.value));
                  setPage(1);
                }}
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              <button
                type="button"
                className="rf-js-page-btn"
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  type="button"
                  className={`rf-js-page-btn ${page === p ? 'is-active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                className="rf-js-page-btn"
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
