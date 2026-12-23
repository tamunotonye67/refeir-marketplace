import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, X, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../styles/refeir-credits.css';

interface RefeirCreditsPageProps {
  onNavigate: (path: string) => void;
}

interface CreditGuide {
  id: string;
  title: string;
  preview: string;
  full: string;
}

interface CreditTransaction {
  id: string;
  label: string;
  date: string;
  amount: string;
}

const CREDIT_GUIDES: CreditGuide[] = [
  {
    id: 'what-are-credits',
    title: 'What are Refeir Credits?',
    preview:
      'Refeir Credits are the virtual tokens Talent and Agencies use on Refeir to submit proposals for briefs, as well as for visibility boosts and Availability Badges.',
    full: 'Refeir Credits are virtual tokens used across Refeir by Talent and Agencies to apply to open client briefs, boost proposals for priority review, and activate profile visibility features such as the Availability Badge.',
  },
  {
    id: 'how-to-use',
    title: 'How do I use Credits?',
    preview:
      'You can use Refeir Credits to let clients know you’re ready to work in several ways. You can submit a proposal, boost your proposal, turn on your Availability Badge...',
    full: 'Use Refeir Credits whenever you submit a proposal on a client brief, place a boost bid on high-value projects, or keep your Availability Badge active so hiring teams know you can start right away.',
  },
  {
    id: 'how-to-buy',
    title: 'How do I buy Credits?',
    preview:
      'Credits cost $0.15 (USD) each and are sold in bundles. To buy Credits, you’ll need to have a verified billing method set up on your account. This is required even if...',
    full: 'Refeir Credits are sold in flexible bundles starting at 20 Credits ($3 USD or local NGN/KES/GHS equivalent). Click Buy Credits at the top of this page to select a bundle or apply a promo code.',
  },
  {
    id: 'how-to-get-free',
    title: 'How do I get free Credits?',
    preview:
      'You can get free Credits through Credits rewards for new Talent, monthly Refeir One drops, earning Rising Talent badges, and completing different activities.',
    full: 'New verified Talent receive welcome Credits, and active members can earn bonus Credits by completing profile milestones, earning Rising Talent or Top Rated badges, and joining Refeir One.',
  },
  {
    id: 'where-see-earned',
    title: 'Where can I see earned Credits?',
    preview:
      'Go to the Activities section on your Refeir Credits page to see your progress. If you’ve hit the reward limit, the activity will show as "completed."',
    full: 'All earned and purchased Credits appear in your Balance card above and in the History panel below. Activity progress counters show how many bonus Credits you have unlocked.',
  },
  {
    id: 'how-redeem-rewards',
    title: 'How do I redeem Credit rewards?',
    preview:
      'From time to time, we offer free Credits as part of a promotion and issue a promo code. To use a promo code, visit Buy Credits, select an amount...',
    full: 'Open Buy Credits from the top-right Balance card, enter your Refeir promotional code in the promo field, and click Apply to add bonus Credits directly to your account.',
  },
  {
    id: 'how-manage-credits',
    title: 'How do I manage my Credits?',
    preview:
      'Credits are a valuable resource. Before using yours to submit a proposal, we recommend that you: Carefully review the brief scope to make sure it matches your...',
    full: 'Review brief requirements, client payment verification, and budget alignment before spending Credits. Set a weekly spend cap on your Availability Badge and Profile Boost so you stay in control.',
  },
  {
    id: 'when-refunded',
    title: 'When are Credits refunded?',
    preview:
      'If a client cancels a brief before a contract is made, your Credits will be returned (does not apply to expired posts). If Refeir removes a brief for policy...',
    full: 'Your spent Credits are automatically returned to your balance if a client cancels a brief without hiring or if Refeir removes a brief for violating marketplace standards.',
  },
  {
    id: 'when-not-refunded',
    title: 'When are Credits not refunded?',
    preview:
      'Credits are not refunded if the client declines your proposal, chooses another specialist, the brief expires without a hire, or you withdraw your proposal.',
    full: 'Credits used to submit proposals or run visibility boosts are non-refundable when a client selects another candidate, declines a proposal, lets a brief expire, or when you withdraw.',
  },
  {
    id: 'how-many-needed',
    title: 'How many Credits do I need to submit a proposal?',
    preview:
      'You can see how many Credits you need to send a proposal when you open the brief, below the Apply now and Save buttons. The number varies per brief...',
    full: 'Most briefs require between 2 and 8 Credits depending on project budget, timeline, and client demand. The exact Credit cost is always shown before you submit.',
  },
  {
    id: 'why-number-changes',
    title: 'Why does the number of Credits to submit a proposal change?',
    preview:
      'The number of Credits needed to submit a proposal can change while a brief is live. This happens because we take several factors into account—like the size...',
    full: 'Dynamic Credit pricing reflects brief budget, verified client demand, and marketplace competition so serious, well-matched Talent stand out without spam.',
  },
];

const BUNDLES = [
  { credits: 20, usd: 3, ngn: '₦4,650' },
  { credits: 40, usd: 6, ngn: '₦9,300' },
  { credits: 80, usd: 12, ngn: '₦18,600' },
  { credits: 150, usd: 22.5, ngn: '₦34,875' },
];

const DATES = ['Dec 17', 'Dec 18', 'Dec 19', 'Dec 20', 'Dec 21', 'Dec 22', 'Dec 23'];

export const RefeirCreditsPage: React.FC<RefeirCreditsPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const [balance, setBalance] = useState<number>(currentUser?.is_pro ? 80 : 0);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [guideIndex, setGuideIndex] = useState<number>(0);
  const [engagementTab, setEngagementTab] = useState<'VIEWS' | 'INVITES' | 'PROPOSALS'>('VIEWS');
  const [selectedGuide, setSelectedGuide] = useState<CreditGuide | null>(null);
  const [showAllGuidesModal, setShowAllGuidesModal] = useState(false);
  const [showAllActivitiesModal, setShowAllActivitiesModal] = useState(false);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [selectedBundleIdx, setSelectedBundleIdx] = useState<number>(1);
  const [promoCode, setPromoCode] = useState('');
  const [bidModalType, setBidModalType] = useState<'BOOST' | 'AVAILABILITY' | null>(null);
  const [bidLimit, setBidLimit] = useState('4');
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const maxGuideIndex = Math.max(0, CREDIT_GUIDES.length - 3);

  const handlePurchaseBundle = () => {
    const bundle = BUNDLES[selectedBundleIdx];
    const bonus = promoCode.trim().toUpperCase() === 'REFEIR10' ? 10 : 0;
    const added = bundle.credits + bonus;
    setBalance(prev => prev + added);
    setTransactions(prev => [
      {
        id: `tx-${Date.now()}`,
        label: bonus > 0 ? `Purchased ${bundle.credits} + ${bonus} Promo Credits` : `Purchased ${bundle.credits} Refeir Credits`,
        date: 'Dec 23, 2026',
        amount: `+${added}`,
      },
      ...prev,
    ]);
    setPromoCode('');
    setShowBuyModal(false);
    setStatusNote(`Added ${added} Refeir Credits to your balance.`);
    setTimeout(() => setStatusNote(null), 4000);
  };

  return (
    <div className="rf-cr-page">
      {/* Top Header + Balance Card */}
      <header className="rf-cr-header">
        <div className="rf-cr-title-wrap">
          <h1 className="rf-cr-title">Refeir Credits</h1>
          <p className="rf-cr-subtitle">
            Manage spending, earn more for free, and view performance insights in one place.
          </p>
          {statusNote && (
            <div
              style={{
                marginTop: '0.75rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.45rem 0.85rem',
                borderRadius: '10px',
                background: 'rgba(16, 138, 0, 0.1)',
                color: '#108a00',
                fontSize: '0.85rem',
                fontWeight: 600,
              }}
            >
              <CheckCircle2 size={15} />
              <span>{statusNote}</span>
            </div>
          )}
        </div>

        <div className="rf-cr-balance-card">
          <span className="rf-cr-balance-label">Balance</span>
          <div className="rf-cr-balance-num">{balance}</div>
          <button
            type="button"
            className="rf-cr-buy-link"
            onClick={() => setShowBuyModal(true)}
          >
            Buy Credits
          </button>
        </div>
      </header>

      {/* Earn Free Credits */}
      <section className="rf-cr-section" aria-label="Earn free credits">
        <div className="rf-cr-sec-head">
          <div>
            <h2 className="rf-cr-sec-title">Earn free credits</h2>
            <p className="rf-cr-sec-sub">
              Complete activities that increase chances of success on Refeir. Check back regularly for more.
            </p>
          </div>
          <div className="rf-cr-sec-actions">
            <button
              type="button"
              className="rf-cr-pill-btn"
              onClick={() => setShowAllActivitiesModal(true)}
            >
              View all activities
            </button>
          </div>
        </div>

        <div className="rf-cr-earn-grid">
          <article className="rf-cr-earn-card">
            <div>
              <div className="rf-cr-earn-meta">
                <span className="rf-cr-earn-badge">Earn up to 10 Credits</span>
                <span className="rf-cr-earn-progress">0 of 2 completed</span>
              </div>
              <h3 className="rf-cr-earn-title">Find a job and submit a proposal</h3>
              <p className="rf-cr-earn-desc">
                Search for a job that fits your experience and submit a proposal for it.
              </p>
            </div>
            <button
              type="button"
              className="rf-cr-green-outline-btn"
              onClick={() => onNavigate('/jobs')}
            >
              Find work
            </button>
          </article>

          <article className="rf-cr-earn-card">
            <div>
              <div className="rf-cr-earn-meta">
                <span className="rf-cr-earn-badge">Earn up to 10 Credits</span>
                <span className="rf-cr-earn-progress">0 of 2 completed</span>
              </div>
              <h3 className="rf-cr-earn-title">Boost your profile</h3>
              <p className="rf-cr-earn-desc">
                Improve your profile’s search placement and attract more high-quality invites.
              </p>
            </div>
            <button
              type="button"
              className="rf-cr-green-outline-btn"
              onClick={() => setBidModalType('BOOST')}
            >
              Set bid
            </button>
          </article>

          <article className="rf-cr-earn-card">
            <div>
              <div className="rf-cr-earn-meta">
                <span className="rf-cr-earn-badge">Earn up to 10 Credits</span>
                <span className="rf-cr-earn-progress">0 of 2 completed</span>
              </div>
              <h3 className="rf-cr-earn-title">Turn on Availability badge</h3>
              <p className="rf-cr-earn-desc">
                Let clients know you’re available now—right when they’re ready to hire.
              </p>
            </div>
            <button
              type="button"
              className="rf-cr-green-outline-btn"
              onClick={() => setBidModalType('AVAILABILITY')}
            >
              Set limit
            </button>
          </article>
        </div>
      </section>

      {/* Understanding Credits Carousel */}
      <section className="rf-cr-section" aria-label="Understanding Credits">
        <div className="rf-cr-sec-head">
          <h2 className="rf-cr-sec-title">Understanding Credits</h2>
          <div className="rf-cr-sec-actions">
            <button
              type="button"
              className="rf-cr-pill-btn"
              onClick={() => setShowAllGuidesModal(true)}
            >
              View all
            </button>
            <button
              type="button"
              className="rf-cr-arrow-btn"
              aria-label="Previous guides"
              disabled={guideIndex === 0}
              onClick={() => setGuideIndex(i => Math.max(0, i - 1))}
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              className="rf-cr-arrow-btn"
              aria-label="Next guides"
              disabled={guideIndex >= maxGuideIndex}
              onClick={() => setGuideIndex(i => Math.min(maxGuideIndex, i + 1))}
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        <div className="rf-cr-guide-viewport">
          <div
            className="rf-cr-guide-track"
            style={{
              transform: `translateX(calc(-${guideIndex} * (100% / 3 + 0.383rem)))`,
            }}
          >
            {CREDIT_GUIDES.map(guide => (
              <button
                key={guide.id}
                type="button"
                className="rf-cr-guide-card"
                onClick={() => setSelectedGuide(guide)}
              >
                <h3 className="rf-cr-guide-title">{guide.title}</h3>
                <p className="rf-cr-guide-body">{guide.preview}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Row: Engagement + History */}
      <section className="rf-cr-bottom-grid" aria-label="Engagement and History">
        <div className="rf-cr-panel">
          <div className="rf-cr-panel-head">
            <h2 className="rf-cr-panel-title">Engagement</h2>
            <button
              type="button"
              className="rf-cr-pill-btn"
              onClick={() => onNavigate('/talent/stats')}
            >
              View stats and trends
            </button>
          </div>

          <div className="rf-cr-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={engagementTab === 'VIEWS'}
              className={`rf-cr-tab${engagementTab === 'VIEWS' ? ' is-active' : ''}`}
              onClick={() => setEngagementTab('VIEWS')}
            >
              Profile views
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={engagementTab === 'INVITES'}
              className={`rf-cr-tab${engagementTab === 'INVITES' ? ' is-active' : ''}`}
              onClick={() => setEngagementTab('INVITES')}
            >
              Invites
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={engagementTab === 'PROPOSALS'}
              className={`rf-cr-tab${engagementTab === 'PROPOSALS' ? ' is-active' : ''}`}
              onClick={() => setEngagementTab('PROPOSALS')}
            >
              Proposals
            </button>
          </div>

          {engagementTab === 'VIEWS' && (
            <div>
              <div className="rf-cr-metric-row">
                <span className="rf-cr-metric-num">0</span>
                <span className="rf-cr-metric-label">profile views</span>
              </div>
              <div className="rf-cr-chart-wrap">
                <svg viewBox="0 0 560 190" width="100%" height="190" aria-label="Profile views chart">
                  <text x="14" y="24" fontSize="11" fill="#64748b">1</text>
                  <line x1="34" y1="20" x2="544" y2="20" stroke="#e2e8f0" strokeWidth="1" />
                  <line x1="34" y1="20" x2="34" y2="155" stroke="#e2e8f0" strokeWidth="1" />
                  <text x="14" y="158" fontSize="11" fill="#64748b">0</text>
                  <line x1="34" y1="155" x2="544" y2="155" stroke="#cbd5e1" strokeWidth="1" />
                  {DATES.map((d, idx) => {
                    const x = 75 + idx * 72;
                    return (
                      <g key={d}>
                        <line x1={x - 16} y1="155" x2={x + 16} y2="155" stroke="#93c5fd" strokeWidth="2.5" />
                        <text x={x} y="176" textAnchor="middle" fontSize="11" fill="#64748b">
                          {d}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="rf-cr-legend">
                <span className="rf-cr-legend-item">
                  <span className="rf-cr-dot is-organic" />
                  <span>Organic</span>
                </span>
                <span className="rf-cr-legend-item">
                  <span className="rf-cr-dot is-boosted" />
                  <span>Boosted</span>
                </span>
              </div>
            </div>
          )}

          {engagementTab === 'INVITES' && (
            <div>
              <div className="rf-cr-metric-row">
                <span className="rf-cr-metric-num">0</span>
                <span className="rf-cr-metric-label">invites</span>
              </div>
              <div className="rf-cr-chart-wrap">
                <svg viewBox="0 0 560 190" width="100%" height="190" aria-label="Invites chart">
                  <text x="8" y="24" fontSize="11" fill="#64748b">1.3</text>
                  <line x1="38" y1="20" x2="544" y2="20" stroke="#e2e8f0" strokeWidth="1" />
                  <text x="16" y="92" fontSize="11" fill="#64748b">0</text>
                  <line x1="38" y1="88" x2="544" y2="88" stroke="#93c5fd" strokeWidth="2" />
                  <text x="4" y="158" fontSize="11" fill="#64748b">-1.3</text>
                  <line x1="38" y1="155" x2="544" y2="155" stroke="#e2e8f0" strokeWidth="1" />
                  <line x1="38" y1="20" x2="38" y2="155" stroke="#e2e8f0" strokeWidth="1" />
                  {DATES.map((d, idx) => {
                    const x = 75 + idx * 72;
                    return (
                      <g key={d}>
                        <circle cx={x} cy="88" r="3.5" fill="#ffffff" stroke="#93c5fd" strokeWidth="2" />
                        <text x={x} y="176" textAnchor="middle" fontSize="11" fill="#64748b">
                          {d}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="rf-cr-legend">
                <span className="rf-cr-legend-item">
                  <span className="rf-cr-dot is-organic" />
                  <span>Organic</span>
                </span>
                <span className="rf-cr-legend-item">
                  <span className="rf-cr-dot is-boosted" />
                  <span>Boosted</span>
                </span>
              </div>
            </div>
          )}

          {engagementTab === 'PROPOSALS' && (
            <div>
              <div className="rf-cr-metric-row">
                <span className="rf-cr-metric-num">0%</span>
                <span className="rf-cr-metric-label">hire rate</span>
              </div>
              <div className="rf-cr-proposal-rows">
                {[
                  'proposals sent',
                  'were viewed',
                  'interviews',
                  'hires',
                ].map(label => (
                  <div key={label} className="rf-cr-proposal-row">
                    <div className="rf-cr-proposal-line" />
                    <div className="rf-cr-proposal-stat">
                      <strong>0</strong> {label}
                    </div>
                  </div>
                ))}
              </div>
              <div className="rf-cr-legend">
                <span className="rf-cr-legend-item">
                  <span className="rf-cr-dot is-organic" />
                  <span>Organic</span>
                </span>
                <span className="rf-cr-legend-item">
                  <span className="rf-cr-dot is-boosted" />
                  <span>Boosted</span>
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="rf-cr-panel">
          <div className="rf-cr-panel-head">
            <h2 className="rf-cr-panel-title">History</h2>
            <button
              type="button"
              className="rf-cr-pill-btn"
              onClick={() => onNavigate('/wallet?view=transactions')}
            >
              View all history
            </button>
          </div>

          {transactions.length === 0 ? (
            <div className="rf-cr-history-empty">No Credits transactions</div>
          ) : (
            <div className="rf-cr-history-list">
              {transactions.map(tx => (
                <div key={tx.id} className="rf-cr-history-item">
                  <div>
                    <div style={{ fontWeight: 600 }}>{tx.label}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--rf-slate-300)' }}>{tx.date}</div>
                  </div>
                  <strong style={{ color: '#108a00' }}>{tx.amount}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Guide Detail Modal */}
      {selectedGuide && (
        <div className="rf-modal-backdrop" onClick={() => setSelectedGuide(null)}>
          <div
            className="rf-modal-content"
            style={{ padding: '1.5rem' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '0.85rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>{selectedGuide.title}</h3>
              <button type="button" onClick={() => setSelectedGuide(null)} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <p style={{ margin: '0 0 1.25rem', lineHeight: 1.65, color: 'var(--rf-slate-200)' }}>
              {selectedGuide.full}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="rf-cr-green-outline-btn"
                onClick={() => setSelectedGuide(null)}
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View All Guides Modal */}
      {showAllGuidesModal && (
        <div className="rf-modal-backdrop" onClick={() => setShowAllGuidesModal(false)}>
          <div
            className="rf-modal-content"
            style={{ padding: '1.5rem', maxWidth: '680px' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>Understanding Refeir Credits</h3>
              <button type="button" onClick={() => setShowAllGuidesModal(false)} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {CREDIT_GUIDES.map(g => (
                <div
                  key={g.id}
                  style={{
                    padding: '0.95rem 1rem',
                    borderRadius: '12px',
                    border: '1px solid var(--rf-bg-card-border)',
                    background: 'var(--rf-bg-surface)',
                  }}
                >
                  <div style={{ fontWeight: 600, marginBottom: '0.35rem' }}>{g.title}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--rf-slate-300)', lineHeight: 1.55 }}>{g.full}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* View All Activities Modal */}
      {showAllActivitiesModal && (
        <div className="rf-modal-backdrop" onClick={() => setShowAllActivitiesModal(false)}>
          <div
            className="rf-modal-content"
            style={{ padding: '1.5rem' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>All Credit-Earning Activities</h3>
              <button type="button" onClick={() => setShowAllActivitiesModal(false)} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {[
                { title: 'Find a job and submit a proposal', reward: 'Up to 10 Credits', action: () => { setShowAllActivitiesModal(false); onNavigate('/jobs'); }, cta: 'Find work' },
                { title: 'Boost your profile', reward: 'Up to 10 Credits', action: () => { setShowAllActivitiesModal(false); setBidModalType('BOOST'); }, cta: 'Set bid' },
                { title: 'Turn on Availability badge', reward: 'Up to 10 Credits', action: () => { setShowAllActivitiesModal(false); setBidModalType('AVAILABILITY'); }, cta: 'Set limit' },
              ].map(act => (
                <div
                  key={act.title}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    flexWrap: 'wrap',
                    padding: '0.9rem 1rem',
                    borderRadius: '12px',
                    border: '1px solid var(--rf-bg-card-border)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{act.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--rf-slate-300)' }}>{act.reward}</div>
                  </div>
                  <button type="button" className="rf-cr-green-outline-btn" onClick={act.action}>
                    {act.cta}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Buy Credits Modal */}
      {showBuyModal && (
        <div className="rf-modal-backdrop" onClick={() => setShowBuyModal(false)}>
          <div
            className="rf-modal-content"
            style={{ padding: '1.5rem' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>Buy Refeir Credits</h3>
              <button type="button" onClick={() => setShowBuyModal(false)} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <p style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: 'var(--rf-slate-300)' }}>
              Select a bundle to add Credits to your Talent &amp; Agency balance.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
              {BUNDLES.map((b, idx) => {
                const active = selectedBundleIdx === idx;
                return (
                  <button
                    key={b.credits}
                    type="button"
                    onClick={() => setSelectedBundleIdx(idx)}
                    style={{
                      padding: '0.9rem',
                      borderRadius: '12px',
                      border: active ? '2px solid #108a00' : '1px solid var(--rf-bg-card-border)',
                      background: active ? 'rgba(16, 138, 0, 0.08)' : 'var(--rf-bg-surface)',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--rf-cream)' }}>{b.credits} Credits</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--rf-slate-300)' }}>${b.usd} ({b.ngn})</div>
                  </button>
                );
              })}
            </div>
            <div style={{ marginBottom: '1.15rem' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.4rem' }}>
                Promo code (optional — try REFEIR10)
              </label>
              <div className="rf-cr-promo-wrap">
                <input
                  type="text"
                  className="rf-bare-input"
                  value={promoCode}
                  onChange={e => setPromoCode(e.target.value)}
                  placeholder="Enter promo code"
                  style={{ width: '100%' }}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button type="button" className="rf-cr-pill-btn" onClick={() => setShowBuyModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="rf-btn rf-btn-primary"
                onClick={handlePurchaseBundle}
              >
                Buy {BUNDLES[selectedBundleIdx].credits} Credits
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Set Bid / Availability Limit Modal */}
      {bidModalType && (
        <div className="rf-modal-backdrop" onClick={() => setBidModalType(null)}>
          <div
            className="rf-modal-content"
            style={{ padding: '1.5rem', maxWidth: '460px' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>
                {bidModalType === 'BOOST' ? 'Set Profile Boost Bid' : 'Set Availability Badge Limit'}
              </h3>
              <button type="button" onClick={() => setBidModalType(null)} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <p style={{ margin: '0 0 1rem', fontSize: '0.875rem', color: 'var(--rf-slate-300)', lineHeight: 1.5 }}>
              {bidModalType === 'BOOST'
                ? 'Choose how many Refeir Credits per click you want to bid to appear higher in client searches.'
                : 'Set your weekly Credit cap for keeping your Availability Badge active.'}
            </p>
            <div className="rf-cr-promo-wrap" style={{ marginBottom: '1.15rem' }}>
              <input
                type="number"
                min={1}
                max={50}
                className="rf-bare-input"
                value={bidLimit}
                onChange={e => setBidLimit(e.target.value)}
                style={{ width: '100%' }}
              />
              <span style={{ fontSize: '0.82rem', color: 'var(--rf-slate-300)', flexShrink: 0 }}>Credits</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button type="button" className="rf-cr-pill-btn" onClick={() => setBidModalType(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="rf-btn rf-btn-primary"
                onClick={() => {
                  setBidModalType(null);
                  setStatusNote(
                    bidModalType === 'BOOST'
                      ? `Profile boost bid saved at ${bidLimit} Credits/click.`
                      : `Availability badge weekly limit saved at ${bidLimit} Credits.`
                  );
                  setTimeout(() => setStatusNote(null), 4000);
                }}
              >
                Save setting
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RefeirCreditsPage;
