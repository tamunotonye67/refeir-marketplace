import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { formatLocalizedMoney } from '../data/currencies';
import { OrdersPage } from './OrdersPage';
import '../styles/workspace-pages.css';
import {
  ArrowUpRight,
  Building2,
  Check,
  Copy,
  FileText,
  Mail,
  MessageSquare,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';

interface AgencyClientsPageProps {
  onNavigate: (path: string) => void;
  currentPath?: string;
}

type AgencyClientsTab = 'active' | 'previous' | 'bring';

export const AgencyClientsPage: React.FC<AgencyClientsPageProps> = ({
  onNavigate,
  currentPath,
}) => {
  const { currentUser } = useAuth();
  const { projectsList } = useMarketplace();
  const { showToast } = useNotification();

  const initialTab: AgencyClientsTab = useMemo(() => {
    const query = currentPath?.includes('?')
      ? currentPath.slice(currentPath.indexOf('?'))
      : typeof window !== 'undefined'
        ? window.location.search
        : '';
    const tab = new URLSearchParams(query).get('tab');
    if (tab === 'previous') return 'previous';
    if (tab === 'bring') return 'bring';
    return 'active';
  }, [currentPath]);

  const [activeTab, setActiveTab] = useState<AgencyClientsTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedInvite, setCopiedInvite] = useState(false);

  const [showCreateContractModal, setShowCreateContractModal] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [invitedClients, setInvitedClients] = useState<
    { id: string; name: string; email: string; project: string; sentAt: string }[]
  >(() => {
    try {
      const saved = localStorage.getItem('refeir_agency_client_invites_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sync tab when URL changes
  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const activeProjects = useMemo(
    () => projectsList.filter(p => p.status !== 'COMPLETED' && p.status !== 'SETTLED'),
    [projectsList]
  );

  const previousProjects = useMemo(
    () => projectsList.filter(p => p.status === 'COMPLETED' || p.status === 'SETTLED'),
    [projectsList]
  );

  const filteredList = useMemo(() => {
    const list = activeTab === 'active' ? activeProjects : previousProjects;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      p =>
        p.client_name.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q)
    );
  }, [activeTab, activeProjects, previousProjects, searchQuery]);

  const agencySlug = (currentUser?.company_name || currentUser?.first_name || 'agency')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  const directInviteLink = `https://refeir.com/direct/${agencySlug}`;

  const handleCopyInviteLink = () => {
    try {
      navigator.clipboard?.writeText(directInviteLink);
    } catch {}
    setCopiedInvite(true);
    showToast('Invite link copied', 'Share this link with your client to start a protected Refeir contract.', 'SUCCESS');
    setTimeout(() => setCopiedInvite(false), 2500);
  };

  const handleSendClientInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientEmail.trim()) {
      showToast('Missing details', 'Please enter your client’s name and email address.', 'WARNING');
      return;
    }
    const next = [
      {
        id: `inv-${Date.now()}`,
        name: clientName.trim(),
        email: clientEmail.trim(),
        project: projectTitle.trim() || 'Agency Retainer / Milestone Project',
        sentAt: new Date().toLocaleDateString(),
      },
      ...invitedClients,
    ];
    setInvitedClients(next);
    try {
      localStorage.setItem('refeir_agency_client_invites_v1', JSON.stringify(next));
    } catch {}
    showToast('Client invitation sent', `Sent a Refeir direct contract invite to ${clientName.trim()}.`, 'SUCCESS');
    setClientName('');
    setClientEmail('');
    setProjectTitle('');
  };

  if (activeTab === 'active' || activeTab === 'previous') {
    return (
      <OrdersPage
        onNavigate={onNavigate}
        currentPath="/orders?tab=all"
        defaultSortBy="client_name"
        defaultSortDir="asc"
        defaultFilters={activeTab === 'previous' ? ['ENDED'] : ['PENDING', 'ACTIVE']}
      />
    );
  }

  if (activeTab === 'bring') {
    return (
      <div className="rf-dc-wrap">
        <div className="rf-dc-card">
          {/* Paper planes hero illustration */}
          <svg width="116" height="86" viewBox="0 0 116 86" fill="none" aria-hidden="true">
            <path d="M18 18 C18 14, 23 12, 27 14 C30 11, 37 12, 39 16 C43 16, 45 21, 41 23 L20 23 C16 23, 15 19, 18 18 Z" fill="#eef2f6" />
            {/* Purple plane */}
            <polygon points="34,28 106,12 58,48" fill="#a78bfa" />
            <polygon points="58,48 106,12 66,54" fill="#7c3aed" />
            <polygon points="58,48 66,54 57,62" fill="#5b21b6" />
            {/* Blue plane */}
            <polygon points="8,42 36,36 18,52" fill="#3b82f6" />
            <polygon points="18,52 36,36 22,56" fill="#1d4ed8" />
            {/* Green plane */}
            <polygon points="48,58 92,48 60,74" fill="#84cc16" />
            <polygon points="60,74 92,48 68,80" fill="#108a00" />
          </svg>

          <h1 className="rf-dc-hero-title">Direct Contracts</h1>
          <p className="rf-dc-hero-sub">
            Securely create contracts and quickly collect payment for non-Refeir projects.
          </p>

          <button
            type="button"
            className="rf-dc-cta"
            onClick={() => setShowCreateContractModal(true)}
          >
            Create a contract
          </button>

          <h2 className="rf-dc-section-title">How it works</h2>

          <div className="rf-dc-steps">
            <div className="rf-dc-step">
              <span className="rf-dc-step-num">
                1<span className="rf-dc-step-dot" style={{ background: '#ef4444' }} />
              </span>
              <p className="rf-dc-step-text">
                Create and send a contract to your non-Refeir client.
              </p>
            </div>
            <div className="rf-dc-step">
              <span className="rf-dc-step-num">
                2<span className="rf-dc-step-dot" style={{ background: '#eab308' }} />
              </span>
              <p className="rf-dc-step-text">
                Your client creates an account to accept the contract and then{' '}
                <button
                  type="button"
                  className="rf-dc-step-link"
                  onClick={() => setShowCreateContractModal(true)}
                >
                  funds the project.
                </button>
              </p>
            </div>
            <div className="rf-dc-step">
              <span className="rf-dc-step-num">
                3<span className="rf-dc-step-dot" style={{ background: '#22c55e' }} />
              </span>
              <p className="rf-dc-step-text">
                You&apos;ll get paid when you complete the work.
              </p>
            </div>
          </div>

          <h2 className="rf-dc-section-title" style={{ marginTop: '3.25rem' }}>
            Why use Direct Contracts?
          </h2>

          <div className="rf-dc-why-grid">
            <div className="rf-dc-why-item">
              <svg width="88" height="72" viewBox="0 0 88 72" fill="none" aria-hidden="true">
                <rect x="34" y="10" width="44" height="26" rx="4" transform="rotate(38 34 10)" fill="#16a34a" />
                <rect x="38" y="15" width="34" height="16" rx="2" transform="rotate(38 38 15)" stroke="#86efac" strokeWidth="1.5" fill="none" />
                <circle cx="52" cy="30" r="5" fill="#15803d" />
                <path d="M22 52 C20 44, 28 36, 36 38 L44 42 C48 44, 48 50, 44 54 L34 60 C28 63, 23 58, 22 52 Z" fill="#5c3a21" />
              </svg>
              <p className="rf-dc-why-label">One small freelancer fee</p>
            </div>

            <div className="rf-dc-why-item">
              <svg width="88" height="72" viewBox="0 0 88 72" fill="none" aria-hidden="true">
                <rect x="18" y="34" width="36" height="28" rx="4" fill="#92400e" />
                <rect x="20" y="32" width="32" height="6" rx="2" fill="#b45309" />
                <rect x="44" y="45" width="12" height="7" rx="2" fill="#f59e0b" />
                <rect x="38" y="8" width="22" height="36" rx="4" fill="#e2e8f0" />
                <rect x="41" y="12" width="16" height="26" rx="2" fill="#065f46" />
                <text x="45" y="29" fill="#4ade80" fontSize="11" fontWeight="700">$</text>
                <path d="M56 20 C64 20, 68 26, 66 34 C64 40, 56 40, 52 36 L52 24 Z" fill="#d97706" />
              </svg>
              <p className="rf-dc-why-label">Get paid securely</p>
            </div>

            <div className="rf-dc-why-item">
              <svg width="88" height="72" viewBox="0 0 88 72" fill="none" aria-hidden="true">
                <rect x="14" y="10" width="34" height="46" rx="3" transform="rotate(-8 14 10)" fill="#f1f5f9" />
                <line x1="21" y1="22" x2="40" y2="19" stroke="#ec4899" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="22" y1="28" x2="41" y2="25" stroke="#ec4899" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="23" y1="34" x2="42" y2="31" stroke="#ec4899" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M24 44 C27 40, 30 46, 35 43" stroke="#ec4899" strokeWidth="1.5" fill="none" />
                <circle cx="58" cy="24" r="6" fill="#a16207" />
                <path d="M46 48 C46 36, 70 36, 70 48 L70 54 L46 54 Z" fill="#16a34a" />
                <rect x="34" y="44" width="22" height="14" rx="2" fill="#cbd5e1" />
              </svg>
              <p className="rf-dc-why-label">Client feedback counts toward your Job Success Score</p>
            </div>

            <div className="rf-dc-why-item">
              <svg width="88" height="72" viewBox="0 0 88 72" fill="none" aria-hidden="true">
                <path d="M22 36 C22 20, 66 20, 66 36" stroke="#16a34a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                <circle cx="44" cy="36" r="16" fill="#ffe4e6" />
                <path d="M35 36 C35 42, 53 42, 53 36" fill="#f43f5e" />
                <rect x="17" y="30" width="7" height="16" rx="3.5" fill="#1e293b" />
                <rect x="64" y="30" width="7" height="16" rx="3.5" fill="#1e293b" />
                <path d="M64 42 C64 54, 52 56, 44 56" stroke="#4ade80" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <rect x="38" y="54" width="8" height="4" rx="2" fill="#16a34a" />
              </svg>
              <p className="rf-dc-why-label">Dispute assistance</p>
            </div>
          </div>

          <div className="rf-dc-footer-cta">
            <h2 className="rf-dc-footer-title">Try Direct Contracts</h2>
            <button
              type="button"
              className="rf-dc-cta"
              onClick={() => setShowCreateContractModal(true)}
            >
              Create a contract
            </button>
          </div>
        </div>

        {showCreateContractModal && (
          <div className="rf-ws-modal-backdrop" onClick={() => setShowCreateContractModal(false)}>
            <form
              className="rf-ws-modal"
              onClick={e => e.stopPropagation()}
              onSubmit={e => {
                handleSendClientInvite(e);
                setShowCreateContractModal(false);
              }}
            >
              <div className="rf-ws-card-top">
                <h2 className="rf-ws-card-title">Create a Direct Contract</h2>
                <button
                  type="button"
                  className="rf-ws-btn"
                  onClick={() => setShowCreateContractModal(false)}
                >
                  Close
                </button>
              </div>
              <div className="rf-ws-field">
                <label htmlFor="dc-client-name">Client name</label>
                <input
                  id="dc-client-name"
                  type="text"
                  className="rf-input"
                  value={clientName}
                  onChange={e => setClientName(e.target.value)}
                  placeholder="e.g. Sarah Jenkins (Acme Studio)"
                  required
                />
              </div>
              <div className="rf-ws-field">
                <label htmlFor="dc-client-email">Client email</label>
                <input
                  id="dc-client-email"
                  type="email"
                  className="rf-input"
                  value={clientEmail}
                  onChange={e => setClientEmail(e.target.value)}
                  placeholder="client@company.com"
                  required
                />
              </div>
              <div className="rf-ws-field">
                <label htmlFor="dc-project-title">Contract title</label>
                <input
                  id="dc-project-title"
                  type="text"
                  className="rf-input"
                  value={projectTitle}
                  onChange={e => setProjectTitle(e.target.value)}
                  placeholder="e.g. Q1 Product Design Retainer"
                  required
                />
              </div>
              <div className="rf-ws-card-actions" style={{ justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="rf-ws-btn"
                  onClick={() => setShowCreateContractModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="rf-ws-btn is-primary">
                  Send contract
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1120, margin: '0 auto', padding: '1.75rem 1.25rem 4rem' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
          marginBottom: '1.25rem',
        }}
      >
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: 'clamp(1.6rem, 3vw, 2rem)',
              fontWeight: 600,
              color: 'var(--rf-cream)',
            }}
          >
            Clients
          </h1>
          <p style={{ margin: '0.3rem 0 0', fontSize: '0.9rem', color: 'var(--rf-muted)' }}>
            Manage your agency&rsquo;s active relationships, past engagements, and direct client invites.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveTab('bring');
            onNavigate('/agency-clients?tab=bring');
          }}
          style={{
            padding: '0.58rem 1.25rem',
            borderRadius: 9999,
            border: 'none',
            background: '#108a00',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.86rem',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
          }}
        >
          <Plus size={16} />
          <span>Bring clients to Refeir</span>
        </button>
      </div>

      {/* Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '1.5rem',
          borderBottom: '1px solid var(--rf-navy-border)',
          marginBottom: '1.5rem',
          overflowX: 'auto',
        }}
      >
        {[
          { key: 'active' as const, label: `Active clients (${activeProjects.length})` },
          { key: 'previous' as const, label: `Previous clients (${previousProjects.length})` },
          { key: 'bring' as const, label: 'Bring clients to Refeir' },
        ].map(tab => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                onNavigate(`/agency-clients?tab=${tab.key}`);
              }}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: active ? '2px solid #108a00' : '2px solid transparent',
                padding: '0.7rem 0.15rem',
                color: active ? '#108a00' : 'var(--rf-muted)',
                fontWeight: active ? 600 : 500,
                fontSize: '0.9rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'bring' ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
            gap: '1.5rem',
            alignItems: 'start',
          }}
        >
          {/* Left: Direct Client Invite Link & Benefits */}
          <div
            style={{
              background: 'var(--rf-bg-card)',
              border: '1px solid var(--rf-navy-border)',
              borderRadius: 14,
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#108a00', fontWeight: 600, fontSize: '0.86rem' }}>
              <ShieldCheck size={18} />
              <span>Refeir Direct Contracts • Escrow Protected</span>
            </div>
            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
              Bring your outside clients onto Refeir
            </h2>
            <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.55, color: 'var(--rf-muted)' }}>
              Send your direct contract link to clients you already work with outside Refeir. Manage milestones, invoicing, and cross-border payouts in one protected workspace.
            </p>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                background: 'var(--rf-bg-elevated)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: 10,
                padding: '0.65rem 0.85rem',
                flexWrap: 'wrap',
              }}
            >
              <span
                style={{
                  flex: '1 1 180px',
                  minWidth: 0,
                  fontSize: '0.84rem',
                  color: 'var(--rf-cream)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {directInviteLink}
              </span>
              <button
                type="button"
                onClick={handleCopyInviteLink}
                style={{
                  padding: '0.45rem 0.95rem',
                  borderRadius: 9999,
                  border: '1.5px solid #108a00',
                  background: 'transparent',
                  color: '#108a00',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                {copiedInvite ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedInvite ? 'Copied' : 'Copy link'}</span>
              </button>
            </div>

            {invitedClients.length > 0 && (
              <div style={{ marginTop: '0.5rem' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.55rem' }}>
                  Recent invitations ({invitedClients.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {invitedClients.slice(0, 4).map(inv => (
                    <div
                      key={inv.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '0.6rem 0.8rem',
                        borderRadius: 8,
                        background: 'var(--rf-bg-elevated)',
                        fontSize: '0.82rem',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, color: 'var(--rf-cream)' }}>{inv.name}</div>
                        <div style={{ color: 'var(--rf-muted)', fontSize: '0.76rem' }}>{inv.project}</div>
                      </div>
                      <span style={{ color: '#108a00', fontWeight: 600, fontSize: '0.76rem', flexShrink: 0 }}>
                        Sent {inv.sentAt}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Send Direct Invite Form */}
          <form
            onSubmit={handleSendClientInvite}
            style={{
              background: 'var(--rf-bg-card)',
              border: '1px solid var(--rf-navy-border)',
              borderRadius: 14,
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
              Send a client contract invite
            </h3>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
              <span>Client or company name</span>
              <input
                type="text"
                className="rf-input"
                placeholder="e.g. Paystack Africa"
                value={clientName}
                onChange={e => setClientName(e.target.value)}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
              <span>Client email</span>
              <input
                type="email"
                className="rf-input"
                placeholder="client@company.com"
                value={clientEmail}
                onChange={e => setClientEmail(e.target.value)}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
              <span>Project or retainer title (optional)</span>
              <input
                type="text"
                className="rf-input"
                placeholder="e.g. Q1 Product Design Retainer"
                value={projectTitle}
                onChange={e => setProjectTitle(e.target.value)}
              />
            </label>
            <button
              type="submit"
              style={{
                marginTop: '0.25rem',
                padding: '0.62rem 1.25rem',
                borderRadius: 9999,
                border: 'none',
                background: '#108a00',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
              }}
            >
              <Send size={15} />
              <span>Send contract invite</span>
            </button>
          </form>
        </div>
      ) : (
        <>
          {/* Search Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              maxWidth: 420,
              border: '1px solid var(--rf-navy-border)',
              borderRadius: 9999,
              padding: '0.45rem 0.9rem',
              background: 'var(--rf-bg-card)',
              marginBottom: '1.25rem',
            }}
          >
            <Search size={16} color="var(--rf-muted)" />
            <input
              type="text"
              className="rf-bare-input"
              placeholder="Search clients or contracts..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ width: '100%', fontSize: '0.88rem' }}
            />
          </div>

          {filteredList.length === 0 ? (
            <div
              style={{
                background: 'var(--rf-bg-elevated)',
                borderRadius: 14,
                padding: '3.5rem 1.5rem',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.75rem',
              }}
            >
              <Users size={34} color="#108a00" />
              <div style={{ fontSize: '1.08rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                No previous clients yet
              </div>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--rf-muted)', maxWidth: 420 }}>
                Completed client engagements and retainers will appear here.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {filteredList.map(proj => (
                <div
                  key={proj.id}
                  style={{
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: 14,
                    padding: '1.2rem 1.35rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', minWidth: 0 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: '9999px',
                        background: 'rgba(16, 138, 0, 0.12)',
                        color: '#108a00',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Building2 size={20} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--rf-cream)' }}>
                        {proj.client_name}
                      </div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--rf-muted)', marginTop: '0.15rem' }}>
                        {proj.title} • {formatLocalizedMoney(proj.project_amount, currentUser?.country)}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => onNavigate('/messages')}
                      style={{
                        padding: '0.45rem 0.95rem',
                        borderRadius: 9999,
                        border: '1px solid var(--rf-navy-border)',
                        background: 'transparent',
                        color: 'var(--rf-cream)',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                      }}
                    >
                      <MessageSquare size={14} />
                      <span>Message</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/projects/${proj.id}`)}
                      style={{
                        padding: '0.45rem 0.95rem',
                        borderRadius: 9999,
                        border: '1.5px solid #108a00',
                        background: 'transparent',
                        color: '#108a00',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                      }}
                    >
                      <FileText size={14} />
                      <span>Contract</span>
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
