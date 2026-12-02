import React, { useState } from 'react';
import { Job, Proposal } from '../types';
import { useMarketplace } from '../context/MarketplaceContext';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { JobCard } from '../components/marketplace/JobCard';
import { ClientReputationScorecard } from '../components/marketplace/ClientReputationScorecard';
import { CountryFlag } from '../components/common/CountryFlag';
import { formatMoney, createMoney } from '../data/currencies';
import { calculateProposalJobBreakdown } from '../services/commissionEngine';
import { AFRICAN_COUNTRIES } from '../data/countries';
import '../styles/jobs.css';
import {
  Briefcase,
  Plus,
  Search,
  Filter,
  ArrowRight,
  CheckCircle2,
  Clock,
  Send,
  MessageSquare,
  Lock,
  Star,
  Info,
  DollarSign,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface JobBoardPageProps {
  onNavigate: (path: string) => void;
}

export const JobBoardPage: React.FC<JobBoardPageProps> = ({ onNavigate }) => {
  const { currentUser, login } = useAuth();
  const { jobsList, talentList, postJob, createProject, getClientScorecard } = useMarketplace();
  const { showToast } = useNotification();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [showPostJobModal, setShowPostJobModal] = useState(false);
  const [selectedJobForProposal, setSelectedJobForProposal] = useState<Job | null>(null);

  // New Job Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Development & Tech');
  const [newDesc, setNewDesc] = useState('');
  const [newSkills, setNewSkills] = useState('React, TypeScript, Node.js');
  const [newBudget, setNewBudget] = useState('500000');
  const [newCurrency, setNewCurrency] = useState('NGN');
  const [newCountryPref, setNewCountryPref] = useState('Africa-wide');

  // Proposal State
  const [proposalPrice, setProposalPrice] = useState('450000');
  const [proposalTimeline, setProposalTimeline] = useState('14');
  const [proposalMsg, setProposalMsg] = useState('');

  const filteredJobs = jobsList.filter(job => {
    if (selectedCategory !== 'ALL' && job.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = job.title.toLowerCase().includes(q);
      const matchDesc = job.description.toLowerCase().includes(q);
      const matchSkill = job.skills.some(s => s.toLowerCase().includes(q));
      if (!matchTitle && !matchDesc && !matchSkill) return false;
    }
    return true;
  });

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

    // Ensure user is signed in as talent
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
  const canPostJob = activeRole === 'CLIENT' || activeRole === 'ADMIN';

  const jobCategories = [
    'ALL',
    'Development & Tech',
    'Design & Creative',
    'AI & Data Science',
    'Marketing & Sales'
  ];

  return (
    <div className="rf-jb">
      {/* Header */}
      <header className="rf-jb-header">
        <div>
          <h1 className="rf-jb-title">Open jobs</h1>
          <p className="rf-jb-sub">
            {activeRole === 'CLIENT'
              ? 'Post a project or browse active listings across Africa.'
              : activeRole === 'SCOUT'
                ? 'Browse open client requirements and match vetted talent.'
                : 'Browse protected contracts and submit proposals.'}
          </p>
        </div>

        {canPostJob && (
          <button
            type="button"
            onClick={() => setShowPostJobModal(true)}
            className="rf-btn rf-btn-primary"
          >
            <Plus size={16} />
            <span>Post a job</span>
          </button>
        )}
      </header>

      {/* Search & Category Chips */}
      <section className="rf-jb-toolbar" aria-label="Search and filter jobs">
        <div className="rf-jb-search-wrap">
          <Search size={17} className="rf-jb-search-icon" aria-hidden="true" />
          <input
            type="text"
            className="rf-jb-search"
            placeholder="Search job titles, skills, or deliverables..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            aria-label="Search jobs"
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

        <div className="rf-jb-chips" role="group" aria-label="Filter by category">
          {jobCategories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rf-jb-chip ${selectedCategory === cat ? 'is-active' : ''}`}
            >
              {cat === 'ALL' ? 'All categories' : cat}
            </button>
          ))}
        </div>
      </section>

      {/* Job Cards */}
      {filteredJobs.length > 0 ? (
        <div className="rf-jb-list">
          {filteredJobs.map(job => (
            <JobCard
              key={job.id}
              job={job}
              onSelect={j => setSelectedJobForProposal(j)}
            />
          ))}
        </div>
      ) : (
        <div className="rf-jb-empty">
          <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.0625rem', fontWeight: 700 }}>
            No jobs match your search
          </h3>
          <p style={{ margin: '0 0 1rem', fontSize: '0.875rem', color: 'var(--rf-slate-400)' }}>
            Try another keyword or clear your category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('ALL');
            }}
            className="rf-btn rf-btn-secondary rf-btn-sm"
          >
            Clear filters
          </button>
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
                  {activeRole === 'CLIENT' || activeRole === 'SCOUT'
                    ? selectedJobForProposal.title
                    : `Submit Proposal for ${selectedJobForProposal.title}`}
                </h3>
                <p style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', margin: '4px 0 0 0' }}>
                  Client Budget: {formatMoney(selectedJobForProposal.budget)} • Client: {selectedJobForProposal.client_name} ({selectedJobForProposal.client_country})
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

            {activeRole === 'CLIENT' || activeRole === 'SCOUT' ? (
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
                      {formatMoney(proposalBreakdown.client_total_amount)}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.8125rem', color: isDark ? '#A3F55B' : '#15803D', fontWeight: 700 }}>
                      Talent Net Payout (Amount - 5% Success Fee at Final Milestone):
                    </span>
                    <span style={{ fontSize: '0.9375rem', fontWeight: 900, color: isDark ? '#A3F55B' : '#15803D' }}>
                      {formatMoney(proposalBreakdown.talent_net_amount)}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#64748B', borderTop: isDark ? '1px solid var(--rf-bg-card-border)' : '1px solid #E2E8F0', paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                    Refeir collects 5% from client + 5% from talent upon final milestone release (10% total Refeir revenue).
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
    </div>
  );
};
