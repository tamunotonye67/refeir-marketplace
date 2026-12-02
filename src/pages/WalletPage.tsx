import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { CurrencyBalanceCard } from '../components/wallet/CurrencyBalanceCard';
import { PayoutModal } from '../components/wallet/PayoutModal';
import { AddPayoutMethodModal } from '../components/wallet/AddPayoutMethodModal';
import { StatementOfAccountModal } from '../components/wallet/StatementOfAccountModal';
import { TaxComplianceModal } from '../components/wallet/TaxComplianceModal';
import { BachsConnectCard } from '../components/wallet/BachsConnectCard';
import { evaluateWithdrawalCompliance } from '../services/complianceEngine';
import { formatMoney } from '../data/currencies';
import { Transaction, TransactionType } from '../types';
import '../styles/wallet.css';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Building,
  CheckCircle2,
  Clock,
  Coins,
  FileText,
  Percent,
  Plus,
  ShieldCheck,
  Smartphone,
  Star,
  Ticket,
  Trash2,
  UserCheck,
  Wallet
} from 'lucide-react';

interface WalletPageProps {
  onNavigate: (path: string) => void;
}

type TxFilter = 'ALL' | 'EARNINGS' | 'WITHDRAWALS' | 'HOLDS';

const OUTFLOW_TYPES = new Set<TransactionType>([
  'PAYOUT_WITHDRAWAL',
  'PLATFORM_FEE_COLLECTION',
  'PROJECT_PAYMENT_PROTECTION_HOLD'
]);

const EARNING_TYPES = new Set<TransactionType>([
  'TALENT_EARNING_RELEASE',
  'SCOUT_COMMISSION_CREDIT',
  'REFUND_RETURN',
  'DISPUTE_SETTLEMENT'
]);

const HOLD_FEE_TYPES = new Set<TransactionType>([
  'PROJECT_PAYMENT_PROTECTION_HOLD',
  'PLATFORM_FEE_COLLECTION'
]);

function getStatusPillClass(status: Transaction['status']): string {
  switch (status) {
    case 'SUCCESS':
      return 'rf-wl-pill is-success';
    case 'PENDING':
      return 'rf-wl-pill is-warn';
    case 'FAILED':
    case 'REVERSED':
      return 'rf-wl-pill is-danger';
    default:
      return 'rf-wl-pill';
  }
}

export const WalletPage: React.FC<WalletPageProps> = ({ onNavigate }) => {
  const { currentUser, updateProfile } = useAuth();
  const {
    getUserWallet,
    transactions,
    getActiveAirfeeToken,
    setDefaultPayoutMethod,
    deletePayoutMethod
  } = useMarketplace();

  const [activeCurrencyWithdraw, setActiveCurrencyWithdraw] = useState<string | null>(null);
  const [activeAvailableMinor, setActiveAvailableMinor] = useState<number>(0);
  const [showStatementModal, setShowStatementModal] = useState(false);
  const [showTaxModal, setShowTaxModal] = useState(false);
  const [showAddPayoutModal, setShowAddPayoutModal] = useState(false);
  const [txFilter, setTxFilter] = useState<TxFilter>('ALL');
  const [bachsStatus, setBachsStatus] = useState<{ hasAccount: boolean; payoutsActive: boolean }>({
    hasAccount: false,
    payoutsActive: false
  });

  const userId = currentUser ? currentUser.id : 'user-sarah';
  const wallet = getUserWallet(userId);
  const activeAirfeeToken = getActiveAirfeeToken(userId);
  const totalTokensCount = currentUser?.airfee_tokens_balance || (currentUser?.is_pro ? 5 : 2);
  const userCountry = currentUser?.tax_country || currentUser?.country || 'Nigeria';

  const compliance = evaluateWithdrawalCompliance(currentUser);
  const balancesList = Object.values(wallet.balances);

  const defaultCurrency = useMemo(() => {
    if (balancesList.length === 0) return 'NGN';
    const highest = [...balancesList].sort((a, b) => b.available_minor - a.available_minor)[0];
    return highest?.currency || balancesList[0].currency;
  }, [balancesList]);

  const [selectedCurrency, setSelectedCurrency] = useState<string>(defaultCurrency);

  const activeBalance =
    balancesList.find(b => b.currency === selectedCurrency) || balancesList[0] || {
      currency: 'NGN',
      available_minor: 0,
      pending_minor: 0,
      processing_minor: 0
    };

  const handleOpenWithdraw = (currency: string, availableMinor: number) => {
    setActiveCurrencyWithdraw(currency);
    setActiveAvailableMinor(availableMinor);
  };

  const countryCode =
    userCountry === 'Ghana'
      ? 'GH'
      : userCountry === 'Kenya'
        ? 'KE'
        : userCountry === 'South Africa'
          ? 'ZA'
          : 'NG';

  const readinessSteps = [
    {
      id: 'kyc',
      title: 'Identity verified (KYC)',
      desc: compliance.isVerified ? 'Government ID & liveness cleared' : 'Required before funds can be disbursed',
      done: compliance.isVerified,
      actionLabel: 'Verify KYC',
      onAction: () => onNavigate('/verification')
    },
    {
      id: 'tax',
      title: 'Tax profile & TIN',
      desc: compliance.isTaxCompliant
        ? `TIN ${compliance.taxIdNumber || 'verified'} (${userCountry})`
        : 'Add your local Tax Identification Number',
      done: compliance.isTaxCompliant,
      actionLabel: 'Add TIN',
      onAction: () => setShowTaxModal(true)
    },
    {
      id: 'payout',
      title: 'Payout channel linked',
      desc:
        wallet.payout_methods.length > 0
          ? `${wallet.payout_methods.length} verified destination${wallet.payout_methods.length === 1 ? '' : 's'} ready`
          : 'Link a bank account or mobile money wallet',
      done: wallet.payout_methods.length > 0,
      actionLabel: 'Link channel',
      onAction: () => setShowAddPayoutModal(true)
    },
    {
      id: 'bachs',
      title: 'Bachs seller settlement',
      desc: bachsStatus.payoutsActive
        ? 'Automated split payouts active'
        : bachsStatus.hasAccount
          ? 'Complete onboarding in Bachs panel'
          : 'Activate Bachs sub-account for direct splits',
      done: bachsStatus.payoutsActive
    }
  ];

  const completedSteps = readinessSteps.filter(s => s.done).length;
  const progressPct = Math.round((completedSteps / readinessSteps.length) * 100);
  const readyToWithdraw = compliance.canWithdraw && wallet.payout_methods.length > 0;

  const filteredTransactions = useMemo(() => {
    switch (txFilter) {
      case 'EARNINGS':
        return transactions.filter(tx => EARNING_TYPES.has(tx.type));
      case 'WITHDRAWALS':
        return transactions.filter(tx => tx.type === 'PAYOUT_WITHDRAWAL');
      case 'HOLDS':
        return transactions.filter(tx => HOLD_FEE_TYPES.has(tx.type));
      default:
        return transactions;
    }
  }, [transactions, txFilter]);

  return (
    <div className="rf-wl">
      {/* Header */}
      <header className="rf-wl-header">
        <div>
          <div className="rf-wl-eyebrow">Multi-currency financial overview</div>
          <h1 className="rf-wl-title">Wallet &amp; Payouts</h1>
          <p className="rf-wl-subtitle">
            Native currency settlement across Africa &amp; USD, with audited statements and compliance controls.
          </p>
        </div>

        <div className="rf-wl-header-actions">
          <button
            type="button"
            onClick={() => setShowTaxModal(true)}
            className="rf-wl-btn rf-wl-btn-outline rf-wl-btn-sm"
            title="Configure Tax ID & Jurisdiction"
          >
            <Percent size={14} />
            <span>Tax Profile ({userCountry})</span>
          </button>

          <button
            type="button"
            onClick={() => setShowStatementModal(true)}
            className="rf-wl-btn rf-wl-btn-primary rf-wl-btn-sm"
            title="Generate & Download Audited Statement of Account"
          >
            <FileText size={14} />
            <span>Download Statement</span>
          </button>
        </div>
      </header>

      {/* Top Overview: Hero Balance + Payout Readiness */}
      <section className="rf-wl-overview" aria-label="Balance and payout readiness">
        <div className="rf-wl-hero">
          <div className="rf-wl-hero-top">
            <span className="rf-wl-hero-label">
              <Wallet size={15} />
              <span>Available to withdraw</span>
            </span>

            {balancesList.length > 0 && (
              <div className="rf-wl-ccy-tabs" role="tablist" aria-label="Active currency">
                {balancesList.map(b => (
                  <button
                    key={b.currency}
                    type="button"
                    role="tab"
                    aria-selected={b.currency === activeBalance.currency}
                    onClick={() => setSelectedCurrency(b.currency)}
                    className={`rf-wl-ccy-tab ${b.currency === activeBalance.currency ? 'is-active' : ''}`}
                  >
                    {b.currency}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rf-wl-hero-amount">
            {formatMoney({
              amount_minor: activeBalance.available_minor,
              currency: activeBalance.currency
            })}
          </div>

          <div className="rf-wl-hero-stats">
            <div>
              <div className="rf-wl-hero-stat-label">
                <Clock size={12} />
                <span>Pending clearance</span>
              </div>
              <div className="rf-wl-hero-stat-value">
                {formatMoney({
                  amount_minor: activeBalance.pending_minor,
                  currency: activeBalance.currency
                })}
              </div>
            </div>

            <div>
              <div className="rf-wl-hero-stat-label">
                <ArrowUpRight size={12} />
                <span>In transit</span>
              </div>
              <div className="rf-wl-hero-stat-value">
                {formatMoney({
                  amount_minor: activeBalance.processing_minor,
                  currency: activeBalance.currency
                })}
              </div>
            </div>

            <div>
              <div className="rf-wl-hero-stat-label">
                <Building size={12} />
                <span>Payout channels</span>
              </div>
              <div className="rf-wl-hero-stat-value">
                {wallet.payout_methods.length} linked
              </div>
            </div>
          </div>

          <div className="rf-wl-hero-actions">
            <button
              type="button"
              onClick={() => handleOpenWithdraw(activeBalance.currency, activeBalance.available_minor)}
              disabled={activeBalance.available_minor <= 0}
              className="rf-wl-btn rf-wl-btn-primary"
            >
              <span>Withdraw {activeBalance.currency}</span>
              <ArrowUpRight size={16} />
            </button>

            <button
              type="button"
              onClick={() => setShowAddPayoutModal(true)}
              className="rf-wl-btn rf-wl-btn-outline"
            >
              <Plus size={16} />
              <span>Add payout method</span>
            </button>
          </div>

          <p className="rf-wl-hero-note">
            {readyToWithdraw
              ? `Transfer rails active for ${compliance.taxIdNumber || userCountry} — local bank and mobile money payouts enabled.`
              : 'Complete the payout readiness checklist to unlock instant withdrawals.'}
          </p>
        </div>

        {/* Payout Readiness Checklist */}
        <aside className="rf-wl-panel" aria-labelledby="wl-ready-title">
          <div className="rf-wl-panel-head">
            <div>
              <h2 id="wl-ready-title" className="rf-wl-h2">
                Payout readiness
              </h2>
              <p className="rf-wl-panel-sub">Required regulatory &amp; settlement checks</p>
            </div>
            <span className={`rf-wl-pill ${readyToWithdraw ? 'is-success' : 'is-warn'}`}>
              {readyToWithdraw ? 'Transfer cleared' : 'Setup incomplete'}
            </span>
          </div>

          <div className="rf-wl-ready-progress">
            <div className="rf-wl-bar" aria-hidden="true">
              <span style={{ width: `${progressPct}%` }} />
            </div>
            <span className="rf-wl-bar-label">
              {completedSteps} of {readinessSteps.length}
            </span>
          </div>

          <ul className="rf-wl-steps">
            {readinessSteps.map(step => (
              <li key={step.id} className={`rf-wl-step ${step.done ? 'is-done' : ''}`}>
                <div className="rf-wl-step-icon" aria-hidden="true">
                  {step.done ? (
                    <CheckCircle2 size={15} />
                  ) : step.id === 'kyc' ? (
                    <UserCheck size={14} />
                  ) : step.id === 'tax' ? (
                    <FileText size={14} />
                  ) : step.id === 'payout' ? (
                    <Plus size={14} />
                  ) : (
                    <Building size={14} />
                  )}
                </div>

                <div className="rf-wl-step-body">
                  <p className="rf-wl-step-title">{step.title}</p>
                  <p className="rf-wl-step-desc" title={step.desc}>
                    {step.desc}
                  </p>
                </div>

                {!step.done && step.onAction && step.actionLabel && (
                  <button
                    type="button"
                    onClick={step.onAction}
                    className="rf-wl-btn rf-wl-btn-ghost rf-wl-btn-sm"
                  >
                    {step.actionLabel}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </aside>
      </section>

      {/* Role-Specific Strip */}
      {currentUser?.active_role === 'SCOUT' ? (
        <div className="rf-wl-strip">
          <div className="rf-wl-strip-icon" aria-hidden="true">
            <Ticket size={18} />
          </div>
          <div className="rf-wl-strip-text">
            <strong>Airfee Token Vault ({totalTokensCount} available):</strong> Active token{' '}
            <code>{activeAirfeeToken ? activeAirfeeToken.code : 'RF-AIRTOKEN-2026-08'}</code> waives 100% of platform fees.
          </div>
          <div className="rf-wl-strip-meta">
            Saved to date: <b>₦180,000</b>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/dashboard/scout')}
            className="rf-wl-btn rf-wl-btn-outline rf-wl-btn-sm"
          >
            Scout Hub
          </button>
        </div>
      ) : currentUser?.active_role === 'CLIENT' ? (
        <div className="rf-wl-strip">
          <div className="rf-wl-strip-icon" aria-hidden="true">
            <ShieldCheck size={18} />
          </div>
          <div className="rf-wl-strip-text">
            <strong>Protected Client Trust Vault:</strong> Milestone funds remain in regulated custody and release only upon your approval.
          </div>
          <div className="rf-wl-strip-meta">
            Custody fee: <b>0%</b>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/dashboard/client')}
            className="rf-wl-btn rf-wl-btn-outline rf-wl-btn-sm"
          >
            Client Dashboard
          </button>
        </div>
      ) : (
        <div className="rf-wl-strip">
          <div className="rf-wl-strip-icon" aria-hidden="true">
            <CheckCircle2 size={18} />
          </div>
          <div className="rf-wl-strip-text">
            <strong>Talent Protected Net Earnings:</strong> Approved deliverables release directly into your multi-currency wallet with transparent fees.
          </div>
          <div className="rf-wl-strip-meta">
            Settlement: <b>Direct local payout</b>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/dashboard/talent')}
            className="rf-wl-btn rf-wl-btn-outline rf-wl-btn-sm"
          >
            Talent Dashboard
          </button>
        </div>
      )}

      {/* Multi-Currency Balances */}
      <section className="rf-wl-section" aria-labelledby="wl-ccy-title">
        <div className="rf-wl-section-head">
          <h2 id="wl-ccy-title" className="rf-wl-h2">
            Currency wallets
          </h2>
          <span className="rf-wl-panel-sub">Click any currency to inspect or withdraw</span>
        </div>

        <div className="rf-wl-ccy-grid">
          {balancesList.map(b => (
            <CurrencyBalanceCard
              key={b.currency}
              balance={b}
              selected={b.currency === activeBalance.currency}
              onSelect={setSelectedCurrency}
            />
          ))}
        </div>
      </section>

      {/* Payout Channels & Bachs Connect Split */}
      <div className="rf-wl-split">
        <section className="rf-wl-panel" aria-labelledby="wl-methods-title">
          <div className="rf-wl-panel-head">
            <div>
              <h2 id="wl-methods-title" className="rf-wl-h2">
                Payout channels
              </h2>
              <p className="rf-wl-panel-sub">
                Bank accounts and mobile money wallets for withdrawals.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddPayoutModal(true)}
              className="rf-wl-btn rf-wl-btn-outline rf-wl-btn-sm"
            >
              <Plus size={14} />
              <span>Add channel</span>
            </button>
          </div>

          {wallet.payout_methods.length === 0 ? (
            <div className="rf-wl-empty">
              <div className="rf-wl-empty-icon">
                <Building size={20} />
              </div>
              <h3 className="rf-wl-empty-title">No payout channels linked</h3>
              <p className="rf-wl-empty-text">
                Link a local bank account, mobile money wallet (M-Pesa, MTN MoMo), or stablecoin address to receive payouts.
              </p>
              <button
                type="button"
                onClick={() => setShowAddPayoutModal(true)}
                className="rf-wl-btn rf-wl-btn-primary rf-wl-btn-sm"
              >
                <Plus size={14} />
                <span>Link your first channel</span>
              </button>
            </div>
          ) : (
            <ul className="rf-wl-list">
              {wallet.payout_methods.map(pm => (
                <li key={pm.id} className="rf-wl-method">
                  <div className="rf-wl-method-icon" aria-hidden="true">
                    {pm.type === 'MOBILE_MONEY' ? (
                      <Smartphone size={18} />
                    ) : pm.type === 'OTHER' ? (
                      <Coins size={18} />
                    ) : (
                      <Building size={18} />
                    )}
                  </div>

                  <div className="rf-wl-method-body">
                    <div className="rf-wl-method-name">
                      <span>{pm.institution_name}</span>
                      {pm.is_default && (
                        <span className="rf-wl-pill is-success">
                          <Star size={10} fill="currentColor" />
                          <span>Primary</span>
                        </span>
                      )}
                    </div>
                    <div className="rf-wl-method-sub">
                      <code>{pm.masked_identifier}</code> • {pm.account_holder_name} • {pm.currency} ({pm.country})
                    </div>
                  </div>

                  <div className="rf-wl-method-actions">
                    {!pm.is_default && (
                      <button
                        type="button"
                        onClick={() => setDefaultPayoutMethod(userId, pm.id)}
                        className="rf-wl-btn rf-wl-btn-ghost rf-wl-btn-sm"
                      >
                        <Star size={12} />
                        <span>Set default</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deletePayoutMethod(userId, pm.id)}
                      className="rf-wl-icon-btn is-danger"
                      title="Remove payout channel"
                      aria-label={`Remove ${pm.institution_name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <BachsConnectCard
          userId={userId}
          userEmail={currentUser?.email || 'seller@example.com'}
          displayName={currentUser ? `${currentUser.first_name} ${currentUser.last_name}`.trim() : 'Refeir Seller'}
          countryCode={countryCode}
          onStatusChange={setBachsStatus}
        />
      </div>

      {/* Transaction History / Ledger */}
      <section className="rf-wl-panel" aria-labelledby="wl-tx-title">
        <div className="rf-wl-panel-head">
          <div>
            <h2 id="wl-tx-title" className="rf-wl-h2">
              Transaction history
            </h2>
            <p className="rf-wl-panel-sub">
              Immutable double-entry ledger across milestone releases, fees, and withdrawals.
            </p>
          </div>

          <div className="rf-wl-tabs" role="tablist" aria-label="Filter transactions">
            {(
              [
                { id: 'ALL', label: 'All' },
                { id: 'EARNINGS', label: 'Earnings' },
                { id: 'WITHDRAWALS', label: 'Withdrawals' },
                { id: 'HOLDS', label: 'Holds & Fees' }
              ] as const
            ).map(tab => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={txFilter === tab.id}
                onClick={() => setTxFilter(tab.id)}
                className={`rf-wl-tab ${txFilter === tab.id ? 'is-active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="rf-wl-empty">
            <div className="rf-wl-empty-icon">
              <FileText size={20} />
            </div>
            <h3 className="rf-wl-empty-title">No transactions found</h3>
            <p className="rf-wl-empty-text" style={{ marginBottom: 0 }}>
              Transactions matching this filter will appear here once payments or payouts settle.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="rf-wl-table-wrap">
              <table className="rf-wl-table">
                <thead>
                  <tr>
                    <th>Transaction</th>
                    <th>Payment rail</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map(tx => {
                    const isOut = OUTFLOW_TYPES.has(tx.type);
                    const formattedDate = new Date(tx.timestamp).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    });
                    return (
                      <tr key={tx.id}>
                        <td>
                          <div className="rf-wl-tx-main">
                            <span className={`rf-wl-tx-dir ${isOut ? 'is-out' : ''}`} aria-hidden="true">
                              {isOut ? <ArrowUpRight size={15} /> : <ArrowDownLeft size={15} />}
                            </span>
                            <div>
                              <div className="rf-wl-tx-title">{tx.type.replace(/_/g, ' ').toLowerCase()}</div>
                              <div className="rf-wl-tx-ref">{tx.reference_code}</div>
                            </div>
                          </div>
                        </td>
                        <td>{tx.payment_provider}</td>
                        <td className="rf-wl-tx-date">{formattedDate}</td>
                        <td>
                          <span className={getStatusPillClass(tx.status)}>{tx.status}</span>
                        </td>
                        <td>
                          <span className={`rf-wl-tx-amount ${!isOut ? 'is-in' : ''}`}>
                            {isOut ? '−' : '+'}
                            {formatMoney(tx.amount)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <ul className="rf-wl-tx-cards">
              {filteredTransactions.map(tx => {
                const isOut = OUTFLOW_TYPES.has(tx.type);
                const formattedDate = new Date(tx.timestamp).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric'
                });
                return (
                  <li key={tx.id} className="rf-wl-tx-card">
                    <div className="rf-wl-tx-main" style={{ flex: 1 }}>
                      <span className={`rf-wl-tx-dir ${isOut ? 'is-out' : ''}`} aria-hidden="true">
                        {isOut ? <ArrowUpRight size={15} /> : <ArrowDownLeft size={15} />}
                      </span>
                      <div>
                        <div className="rf-wl-tx-title">{tx.type.replace(/_/g, ' ').toLowerCase()}</div>
                        <div className="rf-wl-tx-ref">
                          {tx.reference_code} • {tx.payment_provider}
                        </div>
                      </div>
                    </div>

                    <div className="rf-wl-tx-card-right">
                      <span className={`rf-wl-tx-amount ${!isOut ? 'is-in' : ''}`}>
                        {isOut ? '−' : '+'}
                        {formatMoney(tx.amount)}
                      </span>
                      <span className={getStatusPillClass(tx.status)}>{tx.status}</span>
                      <span className="rf-wl-tx-date">{formattedDate}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      {/* Payout Modal */}
      {activeCurrencyWithdraw && (
        <PayoutModal
          userId={userId}
          currency={activeCurrencyWithdraw}
          availableMinor={activeAvailableMinor}
          payoutMethods={wallet.payout_methods}
          onClose={() => setActiveCurrencyWithdraw(null)}
          onSuccess={() => setActiveCurrencyWithdraw(null)}
          onNavigate={onNavigate}
        />
      )}

      {/* Statement of Account Modal */}
      {showStatementModal && (
        <StatementOfAccountModal
          user={currentUser}
          onClose={() => setShowStatementModal(false)}
          onOpenTaxSettings={() => {
            setShowStatementModal(false);
            setShowTaxModal(true);
          }}
        />
      )}

      {/* Tax Compliance Modal */}
      {showTaxModal && (
        <TaxComplianceModal
          user={currentUser}
          onClose={() => setShowTaxModal(false)}
          onSaveTaxProfile={updatedData => updateProfile(updatedData)}
        />
      )}

      {/* Add Payout Channel & Bank Details Modal */}
      <AddPayoutMethodModal
        userId={userId}
        isOpen={showAddPayoutModal}
        onClose={() => setShowAddPayoutModal(false)}
      />
    </div>
  );
};
