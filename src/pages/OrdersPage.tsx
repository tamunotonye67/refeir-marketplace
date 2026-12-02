import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { createMoney, formatLocalizedMoney } from '../data/currencies';
import { CountryFlag } from '../components/common/CountryFlag';
import '../styles/workspace-pages.css';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FilePlus2,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck
} from 'lucide-react';

interface OrdersPageProps {
  onNavigate: (path: string) => void;
  currentPath?: string;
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

export const OrdersPage: React.FC<OrdersPageProps> = ({ onNavigate, currentPath }) => {
  const { currentUser } = useAuth();
  const { projectsList, talentList, createProject } = useMarketplace();
  const { showToast } = useNotification();

  const userKey = currentUser?.id || 'guest';
  const diaryKey = `refeir_work_diary_${userKey}`;
  const directKey = `refeir_direct_orders_${userKey}`;

  const [tab, setTab] = useState<OrdersTab>(() => resolveTab(currentPath));
  const [search, setSearch] = useState('');

  useEffect(() => {
    setTab(resolveTab(currentPath));
  }, [currentPath]);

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
