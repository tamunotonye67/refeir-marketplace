import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { createMoney, formatLocalizedMoney } from '../data/currencies';
import { CountryFlag } from '../components/common/CountryFlag';
import '../styles/workspace-pages.css';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  MessageSquare,
  Search,
  Send,
  XCircle
} from 'lucide-react';

interface ProposalsPageProps {
  onNavigate: (path: string) => void;
}

type ProposalTab = 'ACTIVE' | 'OFFERS' | 'ARCHIVED';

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

  const [tab, setTab] = useState<ProposalTab>('ACTIVE');
  const [search, setSearch] = useState('');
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
    showToast('Offer accepted!', 'Order created in your Deals workspace with USD escrow protection.', 'SUCCESS');
    onNavigate('/orders?tab=active');
  };

  const activeList = useMemo(
    () => records.filter(r => r.status === 'SUBMITTED' || r.status === 'INTERVIEWING'),
    [records]
  );
  const offersList = useMemo(
    () => records.filter(r => r.status === 'OFFER_RECEIVED'),
    [records]
  );
  const archivedList = useMemo(
    () => records.filter(r => r.status === 'WITHDRAWN' || r.status === 'DECLINED'),
    [records]
  );

  const currentList = useMemo(() => {
    const base = tab === 'ACTIVE' ? activeList : tab === 'OFFERS' ? offersList : archivedList;
    if (!search.trim()) return base;
    const q = search.toLowerCase();
    return base.filter(
      r =>
        r.jobTitle.toLowerCase().includes(q) ||
        r.clientName.toLowerCase().includes(q) ||
        r.coverNote.toLowerCase().includes(q)
    );
  }, [tab, activeList, offersList, archivedList, search]);

  return (
    <div className="rf-ws">
      <div className="rf-ws-head">
        <div>
          <h1 className="rf-ws-title">Proposals and offers</h1>
          <p className="rf-ws-sub">Track active bids, client interviews, and incoming contract offers.</p>
        </div>
        <button type="button" className="rf-ws-btn is-primary" onClick={() => onNavigate('/jobs')}>
          <Send size={15} />
          <span>Find open jobs</span>
        </button>
      </div>

      <div className="rf-ws-summary-grid">
        <div className="rf-ws-stat">
          <div className="rf-ws-stat-label">Active proposals</div>
          <div className="rf-ws-stat-val">{activeList.length}</div>
        </div>
        <div className="rf-ws-stat">
          <div className="rf-ws-stat-label">Offers received</div>
          <div className="rf-ws-stat-val">{offersList.length}</div>
        </div>
        <div className="rf-ws-stat">
          <div className="rf-ws-stat-label">Archived</div>
          <div className="rf-ws-stat-val">{archivedList.length}</div>
        </div>
      </div>

      <div className="rf-ws-tabs" role="tablist" aria-label="Proposal categories">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'ACTIVE'}
          className={`rf-ws-tab ${tab === 'ACTIVE' ? 'is-active' : ''}`}
          onClick={() => setTab('ACTIVE')}
        >
          <span>Active proposals</span>
          <span className="rf-ws-count">{activeList.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'OFFERS'}
          className={`rf-ws-tab ${tab === 'OFFERS' ? 'is-active' : ''}`}
          onClick={() => setTab('OFFERS')}
        >
          <span>Offers & invites</span>
          <span className="rf-ws-count">{offersList.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'ARCHIVED'}
          className={`rf-ws-tab ${tab === 'ARCHIVED' ? 'is-active' : ''}`}
          onClick={() => setTab('ARCHIVED')}
        >
          <span>Archived</span>
          <span className="rf-ws-count">{archivedList.length}</span>
        </button>
      </div>

      <div className="rf-ws-toolbar">
        <div className="rf-ws-search">
          <Search size={16} className="rf-ws-search-icon" />
          <input
            type="search"
            className="rf-ws-input"
            placeholder="Filter proposals by job or client..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {currentList.length === 0 ? (
        <div className="rf-ws-empty">
          <Briefcase size={28} color="#94a3b8" />
          <h3 className="rf-ws-empty-title">No proposals in this view</h3>
          <p className="rf-ws-empty-sub">
            Browse verified Pan-African briefs on Open Jobs and submit your next proposal.
          </p>
          <button type="button" className="rf-ws-btn is-primary" onClick={() => onNavigate('/jobs')}>
            Browse Open Jobs
          </button>
        </div>
      ) : (
        <div className="rf-ws-list">
          {currentList.map(item => {
            const bidFormatted = formatLocalizedMoney(
              createMoney(item.bidAmountUsd, 'USD'),
              currentUser?.country
            );
            return (
              <article key={item.id} className="rf-ws-card">
                <div className="rf-ws-card-top">
                  <div>
                    <h2 className="rf-ws-card-title">{item.jobTitle}</h2>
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
          })}
        </div>
      )}
    </div>
  );
};
