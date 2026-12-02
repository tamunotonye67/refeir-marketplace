import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { CountryFlag } from '../components/common/CountryFlag';
import '../styles/introductions.css';
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  DollarSign,
  MessageCircle,
  Plus,
  Search,
  ShieldCheck,
  TrendingUp,
  Users,
  X
} from 'lucide-react';

interface ActiveIntroductionsPageProps {
  onNavigate: (path: string) => void;
}

export const ActiveIntroductionsPage: React.FC<ActiveIntroductionsPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { talentList, clientIntroductionsList, submitClientIntroduction } = useMarketplace();
  const { showToast } = useNotification();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SCOPING' | 'FUNDED' | 'COMPLETED' | 'PENDING'>('ALL');
  const [showNewIntroModal, setShowNewIntroModal] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [newClientName, setNewClientName] = useState('');
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [selectedTalentId, setSelectedTalentId] = useState(talentList[0]?.id || '');
  const [estimatedBudget, setEstimatedBudget] = useState('₦3,500,000');

  useEffect(() => {
    if (!showNewIntroModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowNewIntroModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showNewIntroModal]);

  const userId = currentUser ? currentUser.id : 'user-sarah';
  const scoutName = currentUser ? `${currentUser.first_name} ${currentUser.last_name}` : 'Sarah Adeyemi';

  const fallbackIntroductions = [
    {
      id: 'intro-demo-1',
      client_contact_name: 'Babajide Adeleke',
      company_name: 'ApexPay Technologies',
      country_iso: 'NG',
      talent_name: 'Amaka Nwosu',
      talent_role: 'Senior FinTech Architect',
      stage: 'FUNDED',
      deal_amount_formatted: '₦4,500,000',
      scout_cut_formatted: '₦450,000',
      last_activity: 'Milestone 1 funded • 2h ago',
      chat_thread_id: 't1'
    },
    {
      id: 'intro-demo-2',
      client_contact_name: 'Dr. Michael Chen',
      company_name: 'Equator Ventures London',
      country_iso: 'GB',
      talent_name: 'David Kamau',
      talent_role: 'Mobile Wallet Engineer',
      stage: 'SCOPING',
      deal_amount_formatted: '₦3,800,000',
      scout_cut_formatted: '₦380,000',
      last_activity: 'Proposal under review • 5h ago',
      chat_thread_id: 't2'
    },
    {
      id: 'intro-demo-3',
      client_contact_name: 'Fatima Al-Hassan',
      company_name: 'Zambezi Logistics Group',
      country_iso: 'ZA',
      talent_name: 'Thabo Mokoena',
      talent_role: 'Cloud Infrastructure Lead',
      stage: 'COMPLETED',
      deal_amount_formatted: '₦2,400,000',
      scout_cut_formatted: '₦240,000',
      last_activity: 'Paid to Scout Wallet',
      chat_thread_id: 't3'
    },
    {
      id: 'intro-demo-4',
      client_contact_name: 'Kojo Asante',
      company_name: 'Accra HealthTech Inc.',
      country_iso: 'GH',
      talent_name: 'Kofi Mensah',
      talent_role: 'Full-Stack Developer',
      stage: 'SCOPING',
      deal_amount_formatted: '₦1,750,000',
      scout_cut_formatted: '₦175,000',
      last_activity: 'Scoping active • Yesterday',
      chat_thread_id: 't4'
    },
    {
      id: 'intro-demo-5',
      client_contact_name: 'Tariq Al-Mansoor',
      company_name: 'Nile Port Solutions',
      country_iso: 'EG',
      talent_name: 'Amina Bello',
      talent_role: 'Product Design Lead',
      stage: 'PENDING',
      deal_amount_formatted: '₦2,200,000',
      scout_cut_formatted: '₦220,000',
      last_activity: 'Invite sent • 2d ago',
      chat_thread_id: null
    }
  ];

  const myIntroductions = clientIntroductionsList
    .filter(i => i.scout_id === userId)
    .map(i => {
      const stage = i.has_closed_deal
        ? 'COMPLETED'
        : i.deal_project_id
          ? 'FUNDED'
          : i.has_registered
            ? 'SCOPING'
            : 'PENDING';

      return {
        id: i.id,
        client_contact_name: i.client_contact_name,
        company_name: i.company_name,
        country_iso: 'NG',
        talent_name: 'Recommended Talent',
        talent_role: 'Verified Specialist',
        stage,
        deal_amount_formatted: i.deal_amount_formatted || '₦3,000,000',
        scout_cut_formatted: '₦300,000',
        last_activity: `Code ${i.referral_link_code}`,
        chat_thread_id: 't1'
      };
    });

  const allIntroductions =
    myIntroductions.length > 0
      ? [...myIntroductions, ...fallbackIntroductions.slice(myIntroductions.length)]
      : fallbackIntroductions;

  const filteredIntroductions = allIntroductions.filter(item => {
    if (statusFilter !== 'ALL' && item.stage !== statusFilter) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.client_contact_name.toLowerCase().includes(q) ||
      item.company_name.toLowerCase().includes(q) ||
      item.talent_name.toLowerCase().includes(q) ||
      item.talent_role.toLowerCase().includes(q)
    );
  });

  const handleCopyLink = (id: string, code: string) => {
    const url = `${window.location.origin}/r/${code}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    showToast('Link copied', 'Share this link directly with the client.');
    setTimeout(() => setCopiedId(null), 3000);
  };

  const handleCreateIntroduction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim() || !newCompanyName.trim()) {
      showToast('Missing fields', 'Enter both contact name and company name.', 'WARNING');
      return;
    }

    submitClientIntroduction(
      userId,
      scoutName,
      newClientName.trim(),
      newCompanyName.trim(),
      newClientEmail.trim() || undefined,
      newClientPhone.trim() || undefined
    );

    showToast(
      'Introduction logged',
      `Tracking link created for ${newCompanyName}. 10% commission is locked.`
    );

    setNewClientName('');
    setNewCompanyName('');
    setNewClientEmail('');
    setNewClientPhone('');
    setShowNewIntroModal(false);
  };

  const renderStagePill = (stage: string) => {
    switch (stage) {
      case 'FUNDED':
        return (
          <span className="rf-ai-pill is-info">
            <ShieldCheck size={11} />
            <span>Funded</span>
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="rf-ai-pill is-success">
            <CheckCircle2 size={11} />
            <span>Paid</span>
          </span>
        );
      case 'SCOPING':
        return (
          <span className="rf-ai-pill is-warn">
            <Clock size={11} />
            <span>Scoping</span>
          </span>
        );
      default:
        return (
          <span className="rf-ai-pill">
            <Clock size={11} />
            <span>Pending</span>
          </span>
        );
    }
  };

  return (
    <div className="rf-ai">
      <button
        type="button"
        onClick={() => onNavigate('/dashboard/scout')}
        className="rf-ai-back"
      >
        <ArrowLeft size={15} />
        <span>Scout Hub</span>
      </button>

      {/* Header */}
      <header className="rf-ai-header">
        <div>
          <h1 className="rf-ai-title">Introductions</h1>
          <p className="rf-ai-sub">
            Track client-talent intros, active contracts, and 10% rewards.
          </p>
        </div>

        <div className="rf-ai-actions">
          <button
            type="button"
            onClick={() => onNavigate('/messages')}
            className="rf-btn rf-btn-secondary rf-btn-sm"
          >
            <MessageCircle size={14} />
            <span>Messages</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNewIntroModal(true)}
            className="rf-btn rf-btn-primary rf-btn-sm"
          >
            <Plus size={15} />
            <span>Log intro</span>
          </button>
        </div>
      </header>

      {/* KPIs */}
      <section className="rf-ai-kpis" aria-label="Introduction metrics">
        <div className="rf-ai-kpi">
          <div className="rf-ai-kpi-top">
            <span className="rf-ai-kpi-label">Active intros</span>
            <span className="rf-ai-kpi-icon" aria-hidden="true">
              <Users size={15} />
            </span>
          </div>
          <div className="rf-ai-kpi-val">{allIntroductions.length}</div>
          <div className="rf-ai-kpi-note">Logged introductions</div>
        </div>

        <div className="rf-ai-kpi">
          <div className="rf-ai-kpi-top">
            <span className="rf-ai-kpi-label">In escrow</span>
            <span className="rf-ai-kpi-icon" aria-hidden="true">
              <ShieldCheck size={15} />
            </span>
          </div>
          <div className="rf-ai-kpi-val">₦8,300,000</div>
          <div className="rf-ai-kpi-note">Protected milestones</div>
        </div>

        <div className="rf-ai-kpi">
          <div className="rf-ai-kpi-top">
            <span className="rf-ai-kpi-label">Locked 10% cut</span>
            <span className="rf-ai-kpi-icon" aria-hidden="true">
              <DollarSign size={15} />
            </span>
          </div>
          <div className="rf-ai-kpi-val is-accent">₦830,000</div>
          <div className="rf-ai-kpi-note">Releases on approval</div>
        </div>

        <div className="rf-ai-kpi">
          <div className="rf-ai-kpi-top">
            <span className="rf-ai-kpi-label">Avg. close time</span>
            <span className="rf-ai-kpi-icon" aria-hidden="true">
              <TrendingUp size={15} />
            </span>
          </div>
          <div className="rf-ai-kpi-val">5.4 days</div>
          <div className="rf-ai-kpi-note">Intro to funded</div>
        </div>
      </section>

      {/* Pipeline Panel */}
      <section className="rf-ai-panel" aria-label="Introductions pipeline">
        <div className="rf-ai-toolbar">
          <div className="rf-ai-tabs" role="tablist" aria-label="Filter by stage">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'SCOPING', label: 'Scoping' },
              { id: 'FUNDED', label: 'Funded' },
              { id: 'COMPLETED', label: 'Paid' },
              { id: 'PENDING', label: 'Pending' }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.id}
                onClick={() => setStatusFilter(tab.id as any)}
                className={`rf-ai-tab ${statusFilter === tab.id ? 'is-active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="rf-ai-search-wrap">
            <Search size={15} className="rf-ai-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="rf-ai-search"
              placeholder="Search client or talent..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              aria-label="Search introductions"
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="rf-ai-table-wrap">
          <table className="rf-ai-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Talent</th>
                <th>Stage</th>
                <th>Contract</th>
                <th>10% reward</th>
                <th>Activity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredIntroductions.map(intro => (
                <tr key={intro.id}>
                  <td>
                    <div className="rf-ai-client-cell">
                      <div className="rf-ai-avatar" aria-hidden="true">
                        <Building2 size={16} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--rf-cream)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <span>{intro.client_contact_name}</span>
                          <CountryFlag countryIsoOrName={intro.country_iso} showName={false} />
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)' }}>
                          {intro.company_name}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--rf-cream)' }}>{intro.talent_name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)' }}>{intro.talent_role}</div>
                  </td>

                  <td>{renderStagePill(intro.stage)}</td>

                  <td style={{ fontWeight: 700, color: 'var(--rf-cream)' }}>{intro.deal_amount_formatted}</td>

                  <td style={{ fontWeight: 800, color: 'var(--rf-green)' }}>{intro.scout_cut_formatted}</td>

                  <td style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)' }}>{intro.last_activity}</td>

                  <td>
                    <div className="rf-ai-row-actions">
                      {intro.chat_thread_id && (
                        <button
                          type="button"
                          onClick={() => onNavigate(`/messages?thread=${intro.chat_thread_id}`)}
                          className="rf-btn rf-btn-secondary rf-btn-sm"
                          title="Open chat"
                        >
                          <MessageCircle size={13} />
                          <span>Chat</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopyLink(intro.id, `INT-${intro.id}`)}
                        className="rf-btn rf-btn-ghost rf-btn-sm"
                        style={{ padding: '0.35rem', color: 'var(--rf-slate-400)' }}
                        title="Copy tracking link"
                        aria-label={`Copy link for ${intro.company_name}`}
                      >
                        {copiedId === intro.id ? <Check size={14} color="var(--rf-green)" /> : <Copy size={14} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <ul className="rf-ai-cards">
          {filteredIntroductions.map(intro => (
            <li key={intro.id} className="rf-ai-card">
              <div className="rf-ai-card-top">
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--rf-cream)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>{intro.client_contact_name}</span>
                    <CountryFlag countryIsoOrName={intro.country_iso} showName={false} />
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)' }}>
                    {intro.company_name}
                  </div>
                </div>
                {renderStagePill(intro.stage)}
              </div>

              <div className="rf-ai-card-grid">
                <div>
                  Talent
                  <b>{intro.talent_name}</b>
                </div>
                <div>
                  10% reward
                  <b style={{ color: 'var(--rf-green)' }}>{intro.scout_cut_formatted}</b>
                </div>
                <div>
                  Contract
                  <b>{intro.deal_amount_formatted}</b>
                </div>
                <div>
                  Activity
                  <b>{intro.last_activity}</b>
                </div>
              </div>

              <div className="rf-ai-card-foot">
                {intro.chat_thread_id ? (
                  <button
                    type="button"
                    onClick={() => onNavigate(`/messages?thread=${intro.chat_thread_id}`)}
                    className="rf-btn rf-btn-secondary rf-btn-sm"
                  >
                    <MessageCircle size={13} />
                    <span>Chat</span>
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => handleCopyLink(intro.id, `INT-${intro.id}`)}
                  className="rf-btn rf-btn-ghost rf-btn-sm"
                >
                  {copiedId === intro.id ? <Check size={14} color="var(--rf-green)" /> : <Copy size={14} />}
                  <span>{copiedId === intro.id ? 'Copied' : 'Copy link'}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Guarantee Strip */}
      <div className="rf-ai-strip">
        <div className="rf-ai-strip-icon" aria-hidden="true">
          <ShieldCheck size={16} />
        </div>
        <div className="rf-ai-strip-text">
          <strong>30-day lock:</strong> Logged introductions bind the client to your Scout profile for 30 days, locking your 10% reward on funded milestones.
        </div>
      </div>

      {/* Log New Introduction Modal */}
      {showNewIntroModal && (
        <div
          className="rf-ai-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rf-ai-modal-title"
          onClick={e => {
            if (e.target === e.currentTarget) setShowNewIntroModal(false);
          }}
        >
          <div className="rf-ai-dialog">
            <div className="rf-ai-modal-head">
              <div>
                <h3 id="rf-ai-modal-title" style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800 }}>
                  Log introduction
                </h3>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>
                  Lock your 10% commission before contract signing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewIntroModal(false)}
                className="rf-btn rf-btn-ghost rf-btn-sm"
                aria-label="Close modal"
                style={{ padding: '0.35rem' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateIntroduction} style={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minHeight: 0 }}>
              <div className="rf-ai-modal-body">
                <div className="rf-form-group" style={{ marginBottom: 0 }}>
                  <label className="rf-label">Contact name *</label>
                  <input
                    type="text"
                    required
                    className="rf-input"
                    style={{ fontSize: '16px' }}
                    placeholder="e.g. Tunde Oladipo"
                    value={newClientName}
                    onChange={e => setNewClientName(e.target.value)}
                  />
                </div>

                <div className="rf-form-group" style={{ marginBottom: 0 }}>
                  <label className="rf-label">Company name *</label>
                  <input
                    type="text"
                    required
                    className="rf-input"
                    style={{ fontSize: '16px' }}
                    placeholder="e.g. FlutterPay Technologies"
                    value={newCompanyName}
                    onChange={e => setNewCompanyName(e.target.value)}
                  />
                </div>

                <div className="rf-ai-modal-grid">
                  <div className="rf-form-group" style={{ marginBottom: 0 }}>
                    <label className="rf-label">Client email</label>
                    <input
                      type="email"
                      className="rf-input"
                      style={{ fontSize: '16px' }}
                      placeholder="client@company.com"
                      value={newClientEmail}
                      onChange={e => setNewClientEmail(e.target.value)}
                    />
                  </div>
                  <div className="rf-form-group" style={{ marginBottom: 0 }}>
                    <label className="rf-label">WhatsApp / phone</label>
                    <input
                      type="tel"
                      className="rf-input"
                      style={{ fontSize: '16px' }}
                      placeholder="+234 801 234 5678"
                      value={newClientPhone}
                      onChange={e => setNewClientPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div className="rf-form-group" style={{ marginBottom: 0 }}>
                  <label className="rf-label">Referred talent</label>
                  <select
                    className="rf-select"
                    style={{ fontSize: '16px', width: '100%' }}
                    value={selectedTalentId}
                    onChange={e => setSelectedTalentId(e.target.value)}
                  >
                    {talentList.slice(0, 10).map(t => (
                      <option key={t.id} value={t.id}>
                        {t.full_name} ({t.headline})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rf-form-group" style={{ marginBottom: 0 }}>
                  <label className="rf-label">Estimated budget</label>
                  <input
                    type="text"
                    className="rf-input"
                    style={{ fontSize: '16px' }}
                    placeholder="₦3,500,000"
                    value={estimatedBudget}
                    onChange={e => setEstimatedBudget(e.target.value)}
                  />
                </div>
              </div>

              <div className="rf-ai-modal-foot">
                <button
                  type="button"
                  onClick={() => setShowNewIntroModal(false)}
                  className="rf-btn rf-btn-secondary rf-btn-sm"
                >
                  Cancel
                </button>
                <button type="submit" className="rf-btn rf-btn-primary rf-btn-sm">
                  Save &amp; generate link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
