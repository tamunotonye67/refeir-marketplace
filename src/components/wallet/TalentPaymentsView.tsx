import React, { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  Download,
  FileSpreadsheet,
  Folder,
  History,
  Info,
  Landmark,
  Lock,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import '../../styles/talent-payments.css';

export type TalentPaymentsTab = 'overview' | 'transactions' | 'billing' | 'reports' | 'taxes';

interface TalentPaymentsViewProps {
  activeTab: TalentPaymentsTab;
  onNavigate: (path: string) => void;
}

interface DemoTx {
  id: string;
  date: string;
  year: number;
  type: 'Withdrawal' | 'Subscription' | 'Fixed-price';
  category: 'EARNINGS' | 'WITHDRAWALS' | 'FEES';
  title: string;
  subtitle: string;
  client: string;
  clientInitials: string;
  status: string;
  amountUsd: number;
}

const DEMO_TRANSACTIONS: DemoTx[] = [
  {
    id: 'tx-1',
    date: 'Jul 20, 2026',
    year: 2026,
    type: 'Withdrawal',
    category: 'WITHDRAWALS',
    title: 'ACH / Local Bank 7315',
    subtitle: '',
    client: '',
    clientInitials: '',
    status: 'Completed',
    amountUsd: -42.31,
  },
  {
    id: 'tx-2',
    date: 'Jul 18, 2026',
    year: 2026,
    type: 'Subscription',
    category: 'FEES',
    title: 'Membership fee',
    subtitle: '',
    client: '',
    clientInitials: '',
    status: '',
    amountUsd: -16.11,
  },
  {
    id: 'tx-3',
    date: 'Jun 24, 2026',
    year: 2026,
    type: 'Fixed-price',
    category: 'EARNINGS',
    title: 'Fintech Checkout UI System',
    subtitle: 'Milestone 5 - Checkout Flow Adjustments',
    client: 'PaySwift Africa',
    clientInitials: 'PA',
    status: 'Added',
    amountUsd: 185.0,
  },
  {
    id: 'tx-4',
    date: 'Jun 24, 2026',
    year: 2026,
    type: 'Fixed-price',
    category: 'EARNINGS',
    title: 'Fintech Checkout UI System',
    subtitle: 'Milestone 4 - Paystack & M-Pesa Integration',
    client: 'PaySwift Africa',
    clientInitials: 'PA',
    status: 'Added',
    amountUsd: 350.7,
  },
  {
    id: 'tx-5',
    date: 'May 15, 2026',
    year: 2026,
    type: 'Fixed-price',
    category: 'EARNINGS',
    title: 'Mobile Banking Design Kit',
    subtitle: 'Milestone 3 - Component Library',
    client: 'KudiFlow Tech',
    clientInitials: 'KT',
    status: 'Added',
    amountUsd: 210.71,
  },
  {
    id: 'tx-6',
    date: 'May 2, 2025',
    year: 2025,
    type: 'Fixed-price',
    category: 'EARNINGS',
    title: 'Mobile Banking Design Kit',
    subtitle: 'Milestone 2 - Onboarding Screens',
    client: 'KudiFlow Tech',
    clientInitials: 'KT',
    status: 'Added',
    amountUsd: 196.0,
  },
];

const TAX_FORMS = [
  { id: 'tax-1', year: '2026', submitted: 'December 2', status: 'Completed' },
  { id: 'tax-2', year: '2026', submitted: 'December 1', status: 'Completed' },
  { id: 'tax-3', year: '2023', submitted: 'December 26', status: 'Completed' },
  { id: 'tax-4', year: '2023', submitted: 'April 9', status: 'Completed' },
];

export const TalentPaymentsView: React.FC<TalentPaymentsViewProps> = ({ activeTab, onNavigate }) => {
  const { currentUser } = useAuth();
  const { showToast } = useNotification();

  // Transactions filters
  const [quickFilter, setQuickFilter] = useState<'NONE' | 'EARNINGS' | 'WITHDRAWALS' | 'LAST_YEAR' | 'THIS_YEAR'>('NONE');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'Fixed-price' | 'Withdrawal' | 'Subscription'>('ALL');
  const [clientFilter, setClientFilter] = useState<string>('ALL');

  // Billings & Earnings state
  const [billingSubTab, setBillingSubTab] = useState<'BILLINGS' | 'LIFETIME'>('BILLINGS');
  const [selectedLifetimeClient, setSelectedLifetimeClient] = useState('PaySwift Africa');

  // Taxes state + bottom-to-top flyout
  const [taxesSideTab, setTaxesSideTab] = useState<'FORMS' | 'INFO'>('FORMS');
  const [flyoutTaxForm, setFlyoutTaxForm] = useState<(typeof TAX_FORMS)[number] | null>(null);

  const filteredTx = useMemo(() => {
    return DEMO_TRANSACTIONS.filter(tx => {
      if (typeFilter !== 'ALL' && tx.type !== typeFilter) return false;
      if (clientFilter !== 'ALL' && tx.client !== clientFilter) return false;
      if (quickFilter === 'EARNINGS' && tx.category !== 'EARNINGS') return false;
      if (quickFilter === 'WITHDRAWALS' && tx.category !== 'WITHDRAWALS') return false;
      if (quickFilter === 'THIS_YEAR' && tx.year !== 2026) return false;
      if (quickFilter === 'LAST_YEAR' && tx.year !== 2025) return false;
      return true;
    });
  }, [typeFilter, clientFilter, quickFilter]);

  const hasActiveTxFilter = quickFilter !== 'NONE' || typeFilter !== 'ALL' || clientFilter !== 'ALL';

  const filteredSummary = useMemo(() => {
    const earnings = filteredTx.filter(t => t.amountUsd > 0).reduce((s, t) => s + t.amountUsd, 0);
    const outflows = filteredTx.filter(t => t.amountUsd < 0).reduce((s, t) => s + Math.abs(t.amountUsd), 0);
    return { earnings, outflows };
  }, [filteredTx]);

  const exportCsv = (filename: string, rows: string[]) => {
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV exported', `${filename} has been downloaded.`, 'SUCCESS');
  };

  const fullName = currentUser
    ? `${currentUser.first_name} ${currentUser.last_name}`.trim()
    : 'Tamunotonye Taylor';

  /* ======================================================================
     1. OVERVIEW
     ====================================================================== */
  if (activeTab === 'overview') {
    return (
      <div className="rf-container rf-tp-page">
        <h1 className="rf-tp-title">Overview</h1>

        <div className="rf-tp-ov-grid">
          <div>
            <div className="rf-tp-ov-label">Work in progress <Info size={13} /></div>
            <div className="rf-tp-ov-val">$0.00</div>
          </div>
          <div>
            <div className="rf-tp-ov-label">In review <Info size={13} /></div>
            <div className="rf-tp-ov-val">$0.00</div>
          </div>
          <div>
            <div className="rf-tp-ov-label">Pending <Info size={13} /></div>
            <div className="rf-tp-ov-val">$0.00</div>
          </div>
          <div>
            <div className="rf-tp-ov-label">Available <Info size={13} /></div>
            <div className="rf-tp-ov-val">$0.00</div>
            <div className="rf-tp-ov-sub">Last payment: $42.31</div>
          </div>
        </div>

        <div className="rf-tp-ov-empty">
          You have no work in progress
        </div>

        <div className="rf-tp-note">
          Note: this report is updated every hour.
        </div>
      </div>
    );
  }

  /* ======================================================================
     2. TRANSACTIONS
     ====================================================================== */
  if (activeTab === 'transactions') {
    return (
      <div className="rf-container rf-tp-page">
        <h1 className="rf-tp-title">Transactions</h1>

        <div className="rf-tp-tx-cards">
          <div className="rf-tp-tx-card">
            <div className="rf-tp-tx-card-head">
              <span>Pending earnings</span>
              <Clock size={16} />
            </div>
            <div className="rf-tp-tx-card-val">$0.00</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)' }}>No pending transactions</div>
          </div>

          <div className="rf-tp-tx-card">
            <div className="rf-tp-tx-card-head">
              <span>Scheduled withdrawal</span>
              <History size={16} />
            </div>
            <div className="rf-tp-tx-card-val">Dec 30</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)', lineHeight: 1.45 }}>
              To Bank account ending in 7315 if balance is $100.00 or more
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('/account/settings?tab=withdrawals')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: '#108a00',
                    textDecoration: 'underline',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    marginTop: '2px',
                  }}
                >
                  Manage settings
                </button>
              </div>
            </div>
          </div>

          <div className="rf-tp-tx-card">
            <div className="rf-tp-tx-card-head">
              <span>Available balance</span>
              <DollarSign size={16} />
            </div>
            <div className="rf-tp-tx-card-val">$0.00</div>
            <div>
              <button
                type="button"
                className="rf-btn rf-btn-secondary rf-btn-sm"
                onClick={() => onNavigate('/account/settings?tab=withdrawals')}
              >
                Withdrawals
              </button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="rf-tp-tx-filters">
          <div className="rf-tp-filter-group">
            <span className="rf-tp-filter-label">Date range</span>
            <button type="button" className="rf-tp-select-pill" onClick={() => setQuickFilter('NONE')}>
              <span>All time</span>
              <Calendar size={15} />
            </button>
          </div>

          <div className="rf-tp-filter-group">
            <span className="rf-tp-filter-label">Transaction type</span>
            <select
              className="rf-tp-select-pill"
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value as typeof typeFilter)}
            >
              <option value="ALL">All types</option>
              <option value="Fixed-price">Fixed-price</option>
              <option value="Withdrawal">Withdrawal</option>
              <option value="Subscription">Subscription</option>
            </select>
          </div>

          <div className="rf-tp-filter-group">
            <span className="rf-tp-filter-label">Client</span>
            <select
              className="rf-tp-select-pill"
              value={clientFilter}
              onChange={e => setClientFilter(e.target.value)}
            >
              <option value="ALL">All clients</option>
              <option value="PaySwift Africa">PaySwift Africa</option>
              <option value="KudiFlow Tech">KudiFlow Tech</option>
            </select>
          </div>
        </div>

        <div className="rf-tp-quick-row">
          <span style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)' }}>Quick filters:</span>
          {(
            [
              { id: 'EARNINGS', label: 'Earnings' },
              { id: 'WITHDRAWALS', label: 'Withdrawals' },
              { id: 'LAST_YEAR', label: 'Last year' },
              { id: 'THIS_YEAR', label: 'This year' },
            ] as const
          ).map(q => (
            <button
              key={q.id}
              type="button"
              className={`rf-tp-quick-pill ${quickFilter === q.id ? 'is-active' : ''}`}
              onClick={() => setQuickFilter(prev => (prev === q.id ? 'NONE' : q.id))}
            >
              {q.label}
            </button>
          ))}
        </div>

        <div className="rf-tp-totals-bar">
          <strong>Filtered totals</strong>
          {!hasActiveTxFilter ? (
            <span style={{ color: 'var(--rf-slate-300)' }}>
              Select a filter to get a breakdown of your earnings, fees, and taxes.
            </span>
          ) : (
            <span style={{ color: 'var(--rf-slate-200)' }}>
              Earnings: <strong>${filteredSummary.earnings.toFixed(2)}</strong> &nbsp;•&nbsp; Withdrawals &amp; Fees:{' '}
              <strong>-${filteredSummary.outflows.toFixed(2)}</strong>
            </span>
          )}
        </div>

        <div className="rf-tp-table-wrap">
          <table className="rf-tp-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Contract / Details</th>
                <th>Client</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {filteredTx.map(tx => (
                <tr key={tx.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{tx.date}</td>
                  <td>{tx.type}</td>
                  <td>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                      {tx.type === 'Withdrawal' && <Landmark size={15} color="var(--rf-slate-300)" />}
                      <div>
                        <div style={{ fontWeight: 500 }}>{tx.title}</div>
                        {tx.subtitle && (
                          <div style={{ fontSize: '0.78125rem', color: 'var(--rf-slate-300)' }}>{tx.subtitle}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    {tx.client && (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span
                          style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '50%',
                            background: 'var(--rf-bg-deep)',
                            display: 'grid',
                            placeItems: 'center',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                          }}
                        >
                          {tx.clientInitials}
                        </span>
                        <span>{tx.client}</span>
                      </div>
                    )}
                  </td>
                  <td>{tx.status && <span className="rf-tp-status-pill">{tx.status}</span>}</td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap', fontWeight: 600, color: tx.amountUsd > 0 ? '#108a00' : 'var(--rf-cream)' }}>
                    {tx.amountUsd > 0 ? `+$${tx.amountUsd.toFixed(2)}` : `-$${Math.abs(tx.amountUsd).toFixed(2)}`}
                    <ChevronRight size={14} style={{ marginLeft: '0.35rem', verticalAlign: 'middle', color: 'var(--rf-slate-400)' }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  /* ======================================================================
     3. BILLINGS & EARNINGS
     ====================================================================== */
  if (activeTab === 'billing') {
    return (
      <div className="rf-container rf-tp-page">
        <h1 className="rf-tp-title" style={{ marginBottom: '0.5rem' }}>Billings &amp; Earnings</h1>
        <p style={{ margin: 0, fontSize: '0.90625rem', color: 'var(--rf-slate-200)' }}>
          View your earnings and any applicable fees or taxes by client for the past 3 years. For earnings past three years, go to{' '}
          <button
            type="button"
            onClick={() => onNavigate('/wallet?tab=transactions')}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              color: '#108a00',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            transaction history
          </button>
          .
        </p>

        <div className="rf-tp-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={billingSubTab === 'BILLINGS'}
            className={`rf-tp-tab ${billingSubTab === 'BILLINGS' ? 'is-active' : ''}`}
            onClick={() => setBillingSubTab('BILLINGS')}
          >
            Billings &amp; Earnings
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={billingSubTab === 'LIFETIME'}
            className={`rf-tp-tab ${billingSubTab === 'LIFETIME' ? 'is-active' : ''}`}
            onClick={() => setBillingSubTab('LIFETIME')}
          >
            Lifetime Billed
          </button>
        </div>

        {billingSubTab === 'BILLINGS' ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
              <span className="rf-tp-select-pill" style={{ cursor: 'default' }}>
                <span>Jan 1, 2026 - Dec 23, 2026</span>
                <Calendar size={15} />
              </span>
              <button
                type="button"
                className="rf-btn rf-btn-secondary rf-btn-sm"
                onClick={() =>
                  exportCsv('refeir-billings-earnings.csv', [
                    'Client,DateRange,GrossUSD,FeesUSD,NetUSD',
                    'PaySwift Africa,2026,535.70,26.78,508.92',
                  ])
                }
              >
                Download CSV
              </button>
            </div>

            <div className="rf-tp-empty-box">
              <div
                style={{
                  width: '58px',
                  height: '58px',
                  borderRadius: '14px',
                  background: 'rgba(16, 138, 0, 0.12)',
                  color: '#108a00',
                  display: 'inline-grid',
                  placeItems: 'center',
                  marginBottom: '1rem',
                }}
              >
                <Folder size={28} />
              </div>
              <h3 style={{ margin: '0 0 0.45rem', fontSize: '1.2rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                There are no earnings to display for the selected date range.
              </h3>
              <p style={{ margin: '0 0 1.25rem', fontSize: '0.875rem', color: 'var(--rf-slate-300)' }}>
                If you believe this is a mistake, please contact customer support.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/help')}
                style={{
                  appearance: 'none',
                  border: 'none',
                  borderRadius: '9999px',
                  background: '#108a00',
                  color: '#FFFFFF',
                  padding: '0.6rem 1.35rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Contact customer support
              </button>
            </div>
          </>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
              <button
                type="button"
                onClick={() =>
                  exportCsv('refeir-lifetime-billed.csv', [
                    'Client,LifetimeBilledUSD',
                    `${selectedLifetimeClient},86.00`,
                  ])
                }
                style={{
                  appearance: 'none',
                  border: 'none',
                  borderRadius: '9999px',
                  background: '#108a00',
                  color: '#FFFFFF',
                  padding: '0.55rem 1.25rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Download CSV
              </button>
            </div>

            <div className="rf-tp-lifetime-grid">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {['PaySwift Africa', 'KudiFlow Tech'].map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedLifetimeClient(c)}
                    style={{
                      appearance: 'none',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '0.65rem 0.9rem',
                      textAlign: 'left',
                      background: selectedLifetimeClient === c ? 'var(--rf-bg-deep)' : 'transparent',
                      color: 'var(--rf-cream)',
                      fontWeight: selectedLifetimeClient === c ? 600 : 500,
                      fontSize: '0.875rem',
                      cursor: 'pointer',
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="rf-tp-lifetime-card">
                <div
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '16px',
                    background: 'rgba(246, 178, 26, 0.14)',
                    color: '#D97706',
                    display: 'inline-grid',
                    placeItems: 'center',
                    marginBottom: '1rem',
                  }}
                >
                  <DollarSign size={28} />
                </div>
                <h3 style={{ margin: '0 0 0.45rem', fontSize: '1.25rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                  Your lifetime billed amount is {selectedLifetimeClient === 'PaySwift Africa' ? '$535.70' : '$406.71'}
                </h3>
                <p style={{ margin: 0, fontSize: '0.84375rem', color: 'var(--rf-slate-300)' }}>
                  This is a total sum of invoices (paid or pending to be paid), excluding taxes and fees.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  /* ======================================================================
     4. MY REPORTS
     ====================================================================== */
  if (activeTab === 'reports') {
    const isPro = Boolean(currentUser?.is_pro);
    return (
      <div className="rf-container rf-tp-page">
        <h1 className="rf-tp-title">My reports</h1>

        <div className="rf-tp-table-wrap">
          <table className="rf-tp-table" style={{ minWidth: '520px' }}>
            <thead>
              <tr>
                <th>Report</th>
                <th>Date range</th>
                <th style={{ textAlign: 'right' }} />
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <button
                    type="button"
                    onClick={() =>
                      exportCsv('refeir-weekly-summary.csv', ['Week,Hours,EarningsUSD', 'Current week,12,$350.70'])
                    }
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: 'var(--rf-cream)',
                      textDecoration: 'underline',
                      fontWeight: 500,
                      fontSize: '0.9375rem',
                      cursor: 'pointer',
                    }}
                  >
                    Weekly summary
                  </button>
                </td>
                <td style={{ color: 'var(--rf-slate-200)' }}>Current week</td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    type="button"
                    className="rf-tp-outline-green-btn"
                    onClick={() =>
                      exportCsv('refeir-weekly-summary.csv', ['Week,Hours,EarningsUSD', 'Current week,12,$350.70'])
                    }
                  >
                    <FileSpreadsheet size={15} />
                    <span>Export CSV</span>
                  </button>
                </td>
              </tr>

              <tr>
                <td style={{ color: isPro ? 'var(--rf-cream)' : 'var(--rf-slate-400)' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span>Weekly summary by client</span>
                    {!isPro && <Lock size={14} />}
                  </span>
                </td>
                <td style={{ color: 'var(--rf-slate-300)' }}>Current week</td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    type="button"
                    className={isPro ? 'rf-tp-outline-green-btn' : 'rf-btn rf-btn-secondary rf-btn-sm'}
                    disabled={!isPro}
                    onClick={() =>
                      exportCsv('refeir-weekly-by-client.csv', ['Client,Week,EarningsUSD', 'PaySwift Africa,Current week,$350.70'])
                    }
                  >
                    <FileSpreadsheet size={15} />
                    <span>Export CSV</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  /* ======================================================================
     5. TAXES (with bottom-to-top Flyout Sheet on clicking View)
     ====================================================================== */
  return (
    <div className="rf-container rf-tp-page">
      <h1 className="rf-tp-title">Taxes</h1>

      <div className="rf-tp-taxes-layout">
        <div className="rf-tp-taxes-nav">
          <button
            type="button"
            className={`rf-tp-taxes-nav-btn ${taxesSideTab === 'FORMS' ? 'is-active' : ''}`}
            onClick={() => setTaxesSideTab('FORMS')}
          >
            Tax forms
          </button>
          <button
            type="button"
            className={`rf-tp-taxes-nav-btn ${taxesSideTab === 'INFO' ? 'is-active' : ''}`}
            onClick={() => setTaxesSideTab('INFO')}
          >
            Tax information
          </button>
        </div>

        <div>
          {taxesSideTab === 'FORMS' ? (
            <>
              <h2 style={{ margin: '0 0 0.45rem', fontSize: '1.5rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                Tax forms
              </h2>
              <p style={{ margin: '0 0 1.75rem', fontSize: '0.875rem', color: 'var(--rf-slate-200)' }}>
                For more details, such as your tax residence and identification, go to{' '}
                <button
                  type="button"
                  onClick={() => setTaxesSideTab('INFO')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: 'var(--rf-cream)',
                    textDecoration: 'underline',
                    fontSize: 'inherit',
                    cursor: 'pointer',
                  }}
                >
                  tax information
                </button>
                .
              </p>

              <h3 style={{ margin: '0 0 0.75rem', fontSize: '1.25rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                W-8BEN
              </h3>

              <div className="rf-tp-table-wrap">
                <table className="rf-tp-table" style={{ minWidth: '460px' }}>
                  <thead>
                    <tr>
                      <th>Year</th>
                      <th>Submitted</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }} />
                    </tr>
                  </thead>
                  <tbody>
                    {TAX_FORMS.map(form => (
                      <tr key={form.id}>
                        <td>{form.year}</td>
                        <td>{form.submitted}</td>
                        <td>{form.status}</td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className="rf-tp-outline-green-btn"
                            onClick={() => setFlyoutTaxForm(form)}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div
                style={{
                  marginTop: '2.25rem',
                  padding: '1.25rem 1.5rem',
                  borderRadius: '14px',
                  border: '1px solid var(--rf-bg-card-border)',
                  background: 'var(--rf-bg-card)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.84375rem', color: 'var(--rf-slate-300)', marginBottom: '0.25rem' }}>
                    Refeir Community
                  </div>
                  <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    Find all the answers you need on local taxes and service fees in our hub
                  </div>
                </div>
                <button type="button" className="rf-btn rf-btn-secondary rf-btn-sm" onClick={() => onNavigate('/community')}>
                  Visit Hub
                </button>
              </div>
            </>
          ) : (
            <div className="rf-tp-tx-card" style={{ padding: '1.75rem' }}>
              <h2 style={{ margin: '0 0 1.25rem', fontSize: '1.35rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                Tax information
              </h2>
              <div className="rf-tp-flyout-grid">
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.25rem' }}>Legal name</div>
                  <div style={{ color: 'var(--rf-slate-300)' }}>{fullName}</div>
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.25rem' }}>Federal tax classification</div>
                  <div style={{ color: 'var(--rf-slate-300)' }}>Individual</div>
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.25rem' }}>Country</div>
                  <div style={{ color: 'var(--rf-slate-300)' }}>{currentUser?.country || 'Nigeria'}</div>
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.25rem' }}>Tax identification number (TIN)</div>
                  <div style={{ color: 'var(--rf-slate-300)' }}>***.***.363</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom-to-Top Flyout Sheet when View is clicked */}
      {flyoutTaxForm && (
        <div className="rf-tp-flyout-backdrop" onClick={() => setFlyoutTaxForm(null)}>
          <div
            className="rf-tp-flyout-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="W-8BEN Tax Form Details"
            onClick={e => e.stopPropagation()}
          >
            <div className="rf-tp-flyout-inner">
              <button
                type="button"
                onClick={() => setFlyoutTaxForm(null)}
                style={{
                  appearance: 'none',
                  background: 'none',
                  border: 'none',
                  padding: '0.25rem 0',
                  marginBottom: '1.5rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontSize: '0.90625rem',
                  fontWeight: 600,
                  color: 'var(--rf-cream)',
                  cursor: 'pointer',
                }}
              >
                <ChevronLeft size={16} />
                <span>Back to tax forms</span>
              </button>

              <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.6rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                W-8BEN
              </h2>
              <div style={{ fontSize: '0.84375rem', color: 'var(--rf-slate-300)', paddingBottom: '1.25rem', borderBottom: '1px solid var(--rf-bg-card-border)' }}>
                Updated on {flyoutTaxForm.submitted}, {flyoutTaxForm.year}
              </div>

              <div style={{ padding: '1.5rem 0', borderBottom: '1px solid var(--rf-bg-card-border)' }}>
                <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.35rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                  Taxpayer identification
                </h3>
                <div className="rf-tp-flyout-grid">
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.25rem' }}>Legal name</div>
                    <div style={{ color: 'var(--rf-slate-300)' }}>{fullName}</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.25rem' }}>Federal tax classification</div>
                    <div style={{ color: 'var(--rf-slate-300)' }}>Individual</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--rf-cream)' }}>I am a non U.S. person</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.25rem' }}>Date of birth</div>
                    <div style={{ color: 'var(--rf-slate-300)' }}>January 21, 1998</div>
                  </div>
                </div>
              </div>

              <div style={{ padding: '1.5rem 0', borderBottom: '1px solid var(--rf-bg-card-border)' }}>
                <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.35rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                  Tax address
                </h3>
                <div className="rf-tp-flyout-grid">
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.25rem' }}>Country</div>
                    <div style={{ color: 'var(--rf-slate-300)' }}>{currentUser?.country || 'Nigeria'}</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.25rem' }}>Address</div>
                    <div style={{ color: 'var(--rf-slate-300)' }}>16 Elijah Wobo Street, Ada George</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.25rem' }}>Postal code</div>
                    <div style={{ color: 'var(--rf-slate-300)' }}>500272</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.25rem' }}>City</div>
                    <div style={{ color: 'var(--rf-slate-300)' }}>{currentUser?.city || 'Port Harcourt'}</div>
                  </div>
                </div>
              </div>

              <div style={{ paddingTop: '1.5rem' }}>
                <h3 style={{ margin: '0 0 0.85rem', fontSize: '1.35rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                  Identification number
                </h3>
                <div style={{ fontSize: '0.84375rem', fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.45rem' }}>
                  Tax identification number (TIN)
                </div>
                <div
                  style={{
                    maxWidth: '420px',
                    padding: '0.65rem 0.9rem',
                    borderRadius: '10px',
                    border: '1px solid var(--rf-bg-card-border)',
                    color: 'var(--rf-cream)',
                    fontSize: '0.9375rem',
                  }}
                >
                  ***.***.363
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
