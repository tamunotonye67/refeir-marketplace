import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { createMoney, formatLocalizedMoney } from '../data/currencies';
import { CountryFlag } from '../components/common/CountryFlag';
import '../styles/workspace-pages.css';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  HelpCircle,
  MessageSquare,
  XCircle
} from 'lucide-react';

interface ProposalsPageProps {
  onNavigate: (path: string) => void;
}

type ProposalTab = 'ACTIVE' | 'REFERRALS' | 'ARCHIVED';

interface ProposalRecord {
  id: string;
  jobId: string;
  jobTitle: string;
  clientName: string;
  clientCountry: string;
  bidAmountUsd: number;
  timeline: string;
  submittedAt: string;
  coverNote: string;
  status: 'SUBMITTED' | 'INTERVIEWING' | 'OFFER_RECEIVED' | 'WITHDRAWN' | 'DECLINED';
}

export const ProposalsPage: React.FC<ProposalsPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { jobsList, talentList, createProject } = useMarketplace();
  const { showToast } = useNotification();

  const userKey = currentUser?.id || 'guest';
  const storageKey = `refeir_proposals_records_${userKey}`;
  const agencyLabel =
    currentUser?.company_name ||
    (currentUser?.first_name ? `${currentUser.first_name}'s Workspace` : 'Refeir Workspace');

  const [tab, setTab] = useState<ProposalTab>('ACTIVE');
  const [scopeFilter, setScopeFilter] = useState<string>('WORKSPACE');
  const [stageFilter, setStageFilter] = useState<string>('ALL');
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    offers: true,
    active: true,
    submitted: false,
    invites: false,
    refTalents: false,
    refJobs: true,
    archProposals: false,
    archInterviews: false
  });
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  const [records, setRecords] = useState<ProposalRecord[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved) as ProposalRecord[];
    } catch {}
    const j1 = jobsList[0];
    const j2 = jobsList[1];
    const j3 = jobsList[2];
    return [
      {
        id: 'prop-1',
        jobId: j1?.id || 'job-1',
        jobTitle: j1?.title || 'Senior React & Node.js Developer for Cross-Border Cargo Platform',
        clientName: j1?.client_name || 'David Kamau (Twiga Logistics)',
        clientCountry: j1?.client_country || 'Kenya',
        bidAmountUsd: 1450,
        timeline: '4 weeks',
        submittedAt: '2 days ago',
        coverNote: 'Built multi-currency logistics dashboards and real-time GPS tracking for East African fleet operators.',
        status: 'INTERVIEWING'
      },
      {
        id: 'prop-2',
        jobId: j2?.id || 'job-2',
        jobTitle: j2?.title || 'Complete Mobile App Design & Prototyping for Telemedicine App',
        clientName: j2?.client_name || 'Folake Balogun (Apex Health Tech)',
        clientCountry: j2?.client_country || 'Nigeria',
        bidAmountUsd: 950,
        timeline: '2 weeks',
        submittedAt: '5 hours ago',
        coverNote: 'Available immediately to deliver the complete Figma component library and consultation flows.',
        status: 'OFFER_RECEIVED'
      },
      {
        id: 'prop-3',
        jobId: j3?.id || 'job-3',
        jobTitle: j3?.title || 'Flutter Cross-Platform Mobile Engineer for Loyalty & POS App',
        clientName: j3?.client_name || 'Liam Botha (Vanguard Retail)',
        clientCountry: j3?.client_country || 'South Africa',
        bidAmountUsd: 1200,
        timeline: '6 weeks',
        submittedAt: '1 week ago',
        coverNote: 'Extensive Flutter + Firebase POS integrations with instant QR payment support.',
        status: 'SUBMITTED'
      }
    ];
  });

  const saveRecords = (next: ProposalRecord[]) => {
    setRecords(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  };

  const handleWithdraw = (id: string) => {
    const next = records.map(r => (r.id === id ? { ...r, status: 'WITHDRAWN' as const } : r));
    saveRecords(next);
    showToast('Proposal withdrawn', 'Moved to your archived proposals.', 'INFO');
  };

  const handleDeclineOffer = (id: string) => {
    const next = records.map(r => (r.id === id ? { ...r, status: 'DECLINED' as const } : r));
    saveRecords(next);
    showToast('Offer declined', 'The client has been notified.', 'INFO');
  };

  const handleAcceptOffer = (record: ProposalRecord) => {
    const talentProfile = talentList[0];
    if (talentProfile) {
      createProject({
        title: record.jobTitle,
        talent: talentProfile,
        client: {
          id: 'client-offer',
          name: record.clientName,
          country: record.clientCountry
        },
        amount: createMoney(record.bidAmountUsd, 'USD'),
        is_proposal_hire: true
      });
    }
    const next = records.map(r => (r.id === record.id ? { ...r, status: 'WITHDRAWN' as const } : r));
    saveRecords(next);
    showToast('Offer accepted!', 'Order created in your Contracts workspace with USD escrow protection.', 'SUCCESS');
    onNavigate('/orders?tab=all');
  };

  const offersList = useMemo(
    () => records.filter(r => r.status === 'OFFER_RECEIVED'),
    [records]
  );
  const interviewingList = useMemo(
    () => records.filter(r => r.status === 'INTERVIEWING'),
    [records]
  );
  const submittedList = useMemo(
    () => records.filter(r => r.status === 'SUBMITTED'),
    [records]
  );
  const archivedList = useMemo(
    () => records.filter(r => r.status === 'WITHDRAWN' || r.status === 'DECLINED'),
    [records]
  );

  const toggleSection = (key: string) => {
    setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const renderProposalRow = (item: ProposalRecord) => {
    const bidFormatted = formatLocalizedMoney(
      createMoney(item.bidAmountUsd, 'USD'),
      currentUser?.country
    );
    return (
      <article key={item.id} className="rf-ws-card" style={{ boxShadow: 'none' }}>
        <div className="rf-ws-card-top">
          <div>
            <h3 className="rf-ws-card-title">{item.jobTitle}</h3>
            <div className="rf-ws-card-meta" style={{ marginTop: '0.35rem' }}>
              <span>{item.clientName}</span>
              <CountryFlag countryIsoOrName={item.clientCountry} />
              <span>Bid: {bidFormatted}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <Clock size={13} />
                {item.timeline}
              </span>
              <span>Sent {item.submittedAt}</span>
            </div>
          </div>
          <span
            className={`rf-ws-pill ${
              item.status === 'OFFER_RECEIVED'
                ? 'is-green'
                : item.status === 'INTERVIEWING'
                  ? 'is-blue'
                  : ''
            }`}
          >
            {item.status === 'OFFER_RECEIVED'
              ? 'Offer received'
              : item.status === 'INTERVIEWING'
                ? 'Interviewing'
                : item.status === 'SUBMITTED'
                  ? 'Submitted'
                  : item.status === 'DECLINED'
                    ? 'Declined'
                    : 'Withdrawn'}
          </span>
        </div>

        <p className="rf-ws-card-desc">{item.coverNote}</p>

        <div className="rf-ws-card-actions">
          {item.status === 'OFFER_RECEIVED' && (
            <>
              <button
                type="button"
                className="rf-ws-btn is-primary"
                onClick={() => handleAcceptOffer(item)}
              >
                <CheckCircle2 size={15} />
                <span>Accept offer</span>
              </button>
              <button
                type="button"
                className="rf-ws-btn is-danger"
                onClick={() => handleDeclineOffer(item.id)}
              >
                <XCircle size={15} />
                <span>Decline</span>
              </button>
            </>
          )}
          {(item.status === 'SUBMITTED' || item.status === 'INTERVIEWING') && (
            <button
              type="button"
              className="rf-ws-btn is-danger"
              onClick={() => handleWithdraw(item.id)}
            >
              Withdraw proposal
            </button>
          )}
          <button type="button" className="rf-ws-btn" onClick={() => onNavigate('/messages')}>
            <MessageSquare size={15} />
            <span>Message client</span>
          </button>
          <button type="button" className="rf-ws-btn" onClick={() => onNavigate('/jobs')}>
            View job board
          </button>
        </div>
      </article>
    );
  };

  const renderSectionCard = (opts: {
    id: string;
    title: string;
    count: number;
    tooltip?: string;
    badge?: string;
    children: React.ReactNode;
  }) => {
    const isOpen = !!openSections[opts.id];
    return (
      <section className={`rf-po-card ${isOpen ? 'is-open' : ''}`}>
        <div
          role="button"
          tabIndex={0}
          className="rf-po-card-head"
          onClick={() => toggleSection(opts.id)}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              toggleSection(opts.id);
            }
          }}
          aria-expanded={isOpen}
        >
          <div className="rf-po-card-title-row">
            <h2 className="rf-po-card-title">
              {opts.title} ({opts.count})
            </h2>
            {opts.tooltip && (
              <span
                className="rf-po-help-wrap"
                onClick={e => e.stopPropagation()}
              >
                <button
                  type="button"
                  className="rf-po-help-btn"
                  aria-label={`About ${opts.title}`}
                  onClick={() => setActiveTooltip(t => (t === opts.id ? null : opts.id))}
                >
                  <HelpCircle size={15} />
                </button>
                {activeTooltip === opts.id && (
                  <span className="rf-po-help-tip" role="tooltip">
                    {opts.tooltip}
                  </span>
                )}
              </span>
            )}
            {opts.badge && <span className="rf-po-badge">{opts.badge}</span>}
          </div>
          {isOpen ? <ChevronUp size={18} color="#64748b" /> : <ChevronDown size={18} color="#64748b" />}
        </div>

        {isOpen && <div className="rf-po-card-body">{opts.children}</div>}
      </section>
    );
  };

  return (
    <div className="rf-ws">
      <h1 className="rf-ac-title">Proposals and offers</h1>

      <div className="rf-po-filters">
        <select
          className="rf-po-filter-select"
          value={scopeFilter}
          onChange={e => setScopeFilter(e.target.value)}
          aria-label="Filter by workspace"
        >
          <option value="WORKSPACE">{agencyLabel}</option>
          <option value="ALL_TEAM">All team members</option>
          <option value="DIRECT">Direct pipeline</option>
        </select>

        <select
          className="rf-po-filter-select"
          value={stageFilter}
          onChange={e => setStageFilter(e.target.value)}
          aria-label="Filter by proposal stage"
        >
          <option value="ALL">All</option>
          <option value="OFFERS">Offers</option>
          <option value="INVITES">Invites from clients</option>
          <option value="ACTIVE">Active proposals</option>
          <option value="SUBMITTED">Submitted proposals</option>
        </select>
      </div>

      <div className="rf-po-tabs" role="tablist" aria-label="Proposals and offers sections">
        {([
          { key: 'ACTIVE', label: 'Active' },
          { key: 'REFERRALS', label: 'Referrals' },
          { key: 'ARCHIVED', label: 'Archived' }
        ] as const).map(t => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`rf-po-tab ${tab === t.key ? 'is-active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'ACTIVE' && (
        <div className="rf-po-stack">
          {(stageFilter === 'ALL' || stageFilter === 'OFFERS') &&
            renderSectionCard({
              id: 'offers',
              title: 'Offers',
              count: offersList.length,
              tooltip: 'Direct contract offers sent by clients ready for your acceptance.',
              children:
                offersList.length === 0 ? (
                  <p className="rf-ws-sub" style={{ margin: 0 }}>
                    No pending contract offers right now.
                  </p>
                ) : (
                  offersList.map(renderProposalRow)
                )
            })}

          {(stageFilter === 'ALL' || stageFilter === 'INVITES') &&
            renderSectionCard({
              id: 'invites',
              title: 'Invites from clients',
              count: 0,
              tooltip: 'Clients who specifically invited your agency to interview for a project.',
              badge: '0 fee to apply to these jobs',
              children: (
                <p className="rf-ws-sub" style={{ margin: 0 }}>
                  You don&apos;t have any open client invitations at the moment.
                </p>
              )
            })}

          {(stageFilter === 'ALL' || stageFilter === 'ACTIVE') &&
            renderSectionCard({
              id: 'active',
              title: 'Active proposals',
              count: interviewingList.length,
              tooltip: 'Proposals where a client has responded and opened an interview.',
              children:
                interviewingList.length === 0 ? (
                  <p className="rf-ws-sub" style={{ margin: 0 }}>
                    No active interviews yet.
                  </p>
                ) : (
                  interviewingList.map(renderProposalRow)
                )
            })}

          {(stageFilter === 'ALL' || stageFilter === 'SUBMITTED') &&
            renderSectionCard({
              id: 'submitted',
              title: 'Submitted proposals',
              count: submittedList.length,
              tooltip: 'Proposals you have sent that are awaiting client review.',
              children:
                submittedList.length === 0 ? (
                  <p className="rf-ws-sub" style={{ margin: 0 }}>
                    No submitted proposals awaiting review.
                  </p>
                ) : (
                  submittedList.map(renderProposalRow)
                )
            })}
        </div>
      )}

      {tab === 'REFERRALS' && (
        <div className="rf-po-stack">
          {renderSectionCard({
            id: 'refTalents',
            title: 'Talents you referred',
            count: 0,
            children: (
              <p className="rf-ws-sub" style={{ margin: 0 }}>
                Talents you refer to client roles will appear here with commission tracking.
              </p>
            )
          })}

          {renderSectionCard({
            id: 'refJobs',
            title: 'Jobs referred to you',
            count: 1,
            children: (
              <div className="rf-po-ref-row">
                <div className="rf-po-ref-left">
                  <div>
                    <div className="rf-po-ref-date">Received Dec 12, 2026</div>
                    <div className="rf-po-ref-ago">6 days ago</div>
                  </div>
                  <button
                    type="button"
                    className="rf-po-ref-link"
                    onClick={() => onNavigate('/jobs')}
                  >
                    Senior Product Designer (Full Time)
                  </button>
                </div>
                <div className="rf-po-ref-by">
                  <span>Referred by</span>
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80"
                    alt="Ayokunle A."
                  />
                  <button
                    type="button"
                    className="rf-po-ref-link"
                    onClick={() => onNavigate('/messages')}
                  >
                    Ayokunle A.
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {tab === 'ARCHIVED' && (
        <div className="rf-po-stack">
          {renderSectionCard({
            id: 'archProposals',
            title: 'Archived proposals',
            count: archivedList.length,
            tooltip: 'Withdrawn, declined, or closed proposals.',
            children:
              archivedList.length === 0 ? (
                <p className="rf-ws-sub" style={{ margin: 0 }}>
                  No archived proposals.
                </p>
              ) : (
                archivedList.map(renderProposalRow)
              )
          })}

          {renderSectionCard({
            id: 'archInterviews',
            title: 'Archived interviews',
            count: 0,
            tooltip: 'Past client interviews for closed or filled roles.',
            children: (
              <p className="rf-ws-sub" style={{ margin: 0 }}>
                No archived interviews.
              </p>
            )
          })}
        </div>
      )}

      <div className="rf-po-footer-links">
        <button type="button" onClick={() => onNavigate('/jobs')}>
          Search for jobs
        </button>
        <span>|</span>
        <button type="button" onClick={() => onNavigate('/settings')}>
          Manage your profile
        </button>
      </div>
    </div>
  );
};
