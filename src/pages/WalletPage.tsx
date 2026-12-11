import React, { useEffect, useMemo, useState } from 'react';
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
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  FileText,
  HelpCircle,
  Percent,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Star,
  Ticket,
  Trash2,
  UserCheck,
  Wallet,
  X
} from 'lucide-react';

interface WalletPageProps {
  onNavigate: (path: string) => void;
  currentPath?: string;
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

function formatTxType(type: TransactionType): string {
  switch (type) {
    case 'PROJECT_PAYMENT_PROTECTION_HOLD':
      return 'Milestone hold';
    case 'PLATFORM_FEE_COLLECTION':
      return 'Platform fee';
    case 'TALENT_EARNING_RELEASE':
      return 'Milestone payout';
    case 'SCOUT_COMMISSION_CREDIT':
      return 'Scout commission';
    case 'PAYOUT_WITHDRAWAL':
      return 'Withdrawal';
    case 'REFUND_RETURN':
      return 'Refund';
    case 'DISPUTE_SETTLEMENT':
      return 'Dispute settlement';
    default:
      return String(type).replace(/_/g, ' ').toLowerCase();
  }
}

export const WalletPage: React.FC<WalletPageProps> = ({ onNavigate, currentPath }) => {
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
  const isClient = currentUser?.active_role === 'CLIENT';
  const [clientView, setClientView] = useState<'weekly-summary' | 'transactions' | 'overview'>(() => {
    const query = currentPath?.includes('?')
      ? currentPath.slice(currentPath.indexOf('?'))
      : typeof window !== 'undefined'
        ? window.location.search
        : '';
    const tab = new URLSearchParams(query).get('tab');
    if (currentUser?.active_role === 'CLIENT') {
      if (tab === 'transactions') return 'transactions';
      if (!tab || tab === 'weekly-summary' || tab === 'reports') return 'weekly-summary';
    }
    return 'overview';
  });
  const [txHistoryTab, setTxHistoryTab] = useState<'PAYMENTS' | 'CHARGES'>('PAYMENTS');
  const [showChargesBanner, setShowChargesBanner] = useState(true);
  const [txDateRange, setTxDateRange] = useState('All time');
  const [txTypeFilter, setTxTypeFilter] = useState('All types');
  const [txMethodFilter, setTxMethodFilter] = useState('All methods');
  const [txTalentFilter, setTxTalentFilter] = useState('All talents');
  const [txContractFilter, setTxContractFilter] = useState('All contracts');
  const [weekOffset, setWeekOffset] = useState(0);

  const weekLabel = useMemo(() => {
    const baseStart = new Date(Date.UTC(2026, 11, 7 + weekOffset * 7));
    const baseEnd = new Date(Date.UTC(2026, 11, 13 + weekOffset * 7));
    const startMonth = baseStart.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
    const endMonth = baseEnd.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
    const startDay = baseStart.getUTCDate();
    const endDay = baseEnd.getUTCDate();
    const year = baseEnd.getUTCFullYear();
    if (startMonth === endMonth) {
      return `${startMonth} ${startDay} - ${endDay}, ${year}`;
    }
    return `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${year}`;
  }, [weekOffset]);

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

  useEffect(() => {
    const query = currentPath?.includes('?')
      ? currentPath.slice(currentPath.indexOf('?'))
      : window.location.search;
    const tab = new URLSearchParams(query).get('tab');
    if (!tab) {
      if (isClient) setClientView('weekly-summary');
      return;
    }

    if (tab === 'weekly-summary') {
      setClientView('weekly-summary');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (tab === 'transactions') {
      if (isClient) {
        setClientView('transactions');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setClientView('overview');
        setTxFilter('ALL');
        setTimeout(() => document.getElementById('wallet-transactions')?.scrollIntoView({ behavior: 'smooth' }), 60);
      }
    } else if (tab === 'billing') {
      setClientView('overview');
      setTxFilter('EARNINGS');
      setTimeout(() => document.getElementById('wallet-transactions')?.scrollIntoView({ behavior: 'smooth' }), 60);
    } else if (tab === 'withdraw') {
      setClientView('overview');
      handleOpenWithdraw(activeBalance.currency, activeBalance.available_minor);
    } else if (tab === 'reports') {
      if (isClient) {
        setClientView('weekly-summary');
      } else {
        setShowStatementModal(true);
      }
    } else if (tab === 'taxes') {
      setShowTaxModal(true);
    } else if (tab === 'overview') {
      setClientView('overview');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentPath, isClient]);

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
      title: 'Verify identity',
      desc: compliance.isVerified ? 'ID verified' : 'Upload a government ID',
      done: compliance.isVerified,
      actionLabel: 'Verify',
      onAction: () => onNavigate('/verification')
    },
    {
      id: 'tax',
      title: 'Tax info',
      desc: compliance.isTaxCompliant
        ? `TIN ${compliance.taxIdNumber || 'verified'} (${userCountry})`
        : 'Add your tax ID',
      done: compliance.isTaxCompliant,
      actionLabel: 'Add',
      onAction: () => setShowTaxModal(true)
    },
    {
      id: 'payout',
      title: 'Payout method',
      desc:
        wallet.payout_methods.length > 0
          ? `${wallet.payout_methods.length} linked`
          : 'Add a bank or mobile wallet',
      done: wallet.payout_methods.length > 0,
      actionLabel: 'Add',
      onAction: () => setShowAddPayoutModal(true)
    },
    {
      id: 'bachs',
      title: 'Bachs payouts',
      desc: bachsStatus.payoutsActive
        ? 'Active'
        : bachsStatus.hasAccount
          ? 'Finish setup below'
          : 'Enable direct payouts',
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
      {isClient && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            flexWrap: 'wrap',
            marginBottom: '1.25rem',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setClientView('weekly-summary');
              onNavigate('/wallet?tab=weekly-summary');
            }}
            className={`rf-wl-tab ${clientView === 'weekly-summary' ? 'is-active' : ''}`}
          >
            Weekly summary
          </button>
          <button
            type="button"
            onClick={() => {
              setClientView('overview');
              onNavigate('/wallet?tab=overview');
            }}
            className={`rf-wl-tab ${clientView === 'overview' ? 'is-active' : ''}`}
          >
            Billing overview
          </button>
          <button
            type="button"
            onClick={() => {
              setClientView('transactions');
              onNavigate('/wallet?tab=transactions');
            }}
            className={`rf-wl-tab ${clientView === 'transactions' ? 'is-active' : ''}`}
          >
            Transactions
          </button>
          <button
            type="button"
            onClick={() => setShowStatementModal(true)}
            className="rf-wl-tab"
          >
            Spend reports
          </button>
          <button
            type="button"
            onClick={() => setShowTaxModal(true)}
            className="rf-wl-tab"
          >
            Tax documents
          </button>
        </div>
      )}

      {isClient && clientView === 'transactions' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.85rem' }}>
            <h1 style={{ margin: 0, fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
              Transaction history
            </h1>
            <button
              type="button"
              onClick={() => {
                setClientView('overview');
                onNavigate('/wallet?tab=overview');
              }}
              style={{
                border: '1px solid var(--rf-navy-border)',
                borderRadius: '10px',
                background: 'var(--rf-bg-deep)',
                color: 'var(--rf-cream)',
                padding: '0.55rem 0.95rem',
                fontSize: '0.84rem',
                fontWeight: 500,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                cursor: 'pointer',
              }}
            >
              <span>Outstanding balance: $0.00</span>
              <ChevronRight size={15} />
            </button>
          </div>

          {/* Payments | Charges Sub-tabs */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1.5rem',
              borderBottom: '1px solid var(--rf-navy-border)',
            }}
          >
            {(
              [
                { id: 'PAYMENTS', label: 'Payments' },
                { id: 'CHARGES', label: 'Charges' },
              ] as const
            ).map(tab => {
              const active = txHistoryTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTxHistoryTab(tab.id)}
                  style={{
                    border: 0,
                    background: 'transparent',
                    padding: '0.65rem 0.15rem',
                    fontFamily: 'inherit',
                    fontSize: '0.95rem',
                    fontWeight: active ? 600 : 500,
                    color: active ? 'var(--rf-cream)' : 'var(--rf-slate-400)',
                    borderBottom: active ? '2.5px solid var(--rf-cream)' : '2.5px solid transparent',
                    cursor: 'pointer',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {txHistoryTab === 'PAYMENTS' && showChargesBanner && (
            <div
              style={{
                background: 'rgba(59, 130, 246, 0.08)',
                border: '1px solid rgba(59, 130, 246, 0.22)',
                borderRadius: '10px',
                padding: '0.8rem 1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                fontSize: '0.86rem',
                color: 'var(--rf-cream)',
              }}
            >
              <button
                type="button"
                onClick={() => setTxHistoryTab('CHARGES')}
                style={{
                  border: 0,
                  background: 'transparent',
                  padding: 0,
                  color: 'inherit',
                  fontFamily: 'inherit',
                  fontSize: 'inherit',
                  fontWeight: 500,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <SlidersHorizontal size={16} color="#3b82f6" />
                <span>Looking for filtered totals? Go to the &ldquo;Charges&rdquo; tab</span>
              </button>
              <button
                type="button"
                aria-label="Dismiss banner"
                onClick={() => setShowChargesBanner(false)}
                style={{
                  border: 0,
                  background: 'transparent',
                  color: 'var(--rf-slate-400)',
                  padding: '0.2rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* Filter Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.9rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.9rem', flex: 1, minWidth: 0 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                <span>Date range</span>
                <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                  <select
                    value={txDateRange}
                    onChange={e => setTxDateRange(e.target.value)}
                    style={{
                      appearance: 'none',
                      padding: '0.52rem 2.2rem 0.52rem 0.85rem',
                      borderRadius: '10px',
                      border: '1px solid var(--rf-navy-border)',
                      background: 'var(--rf-bg-card)',
                      color: 'var(--rf-cream)',
                      fontFamily: 'inherit',
                      fontSize: '0.86rem',
                      minWidth: '155px',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="All time">All time</option>
                    <option value="Last 30 days">Last 30 days</option>
                    <option value="Last 90 days">Last 90 days</option>
                    <option value="This year">This year</option>
                  </select>
                  <Calendar size={15} color="var(--rf-slate-400)" style={{ position: 'absolute', right: '0.7rem', pointerEvents: 'none' }} />
                </div>
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                <span>Transaction type</span>
                <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                  <select
                    value={txTypeFilter}
                    onChange={e => setTxTypeFilter(e.target.value)}
                    style={{
                      appearance: 'none',
                      padding: '0.52rem 2.2rem 0.52rem 0.85rem',
                      borderRadius: '10px',
                      border: '1px solid var(--rf-navy-border)',
                      background: 'var(--rf-bg-card)',
                      color: 'var(--rf-cream)',
                      fontFamily: 'inherit',
                      fontSize: '0.86rem',
                      minWidth: '140px',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="All types">All types</option>
                    <option value="Escrow funding">Escrow funding</option>
                    <option value="Milestone release">Milestone release</option>
                    <option value="Refund">Refund</option>
                  </select>
                  <ChevronDown size={15} color="var(--rf-slate-400)" style={{ position: 'absolute', right: '0.7rem', pointerEvents: 'none' }} />
                </div>
              </label>

              {txHistoryTab === 'PAYMENTS' ? (
                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  <span>Payment method</span>
                  <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                    <select
                      value={txMethodFilter}
                      onChange={e => setTxMethodFilter(e.target.value)}
                      style={{
                        appearance: 'none',
                        padding: '0.52rem 2.2rem 0.52rem 0.85rem',
                        borderRadius: '10px',
                        border: '1px solid var(--rf-navy-border)',
                        background: 'var(--rf-bg-card)',
                        color: 'var(--rf-cream)',
                        fontFamily: 'inherit',
                        fontSize: '0.86rem',
                        minWidth: '145px',
                        cursor: 'pointer',
                      }}
                    >
                      <option value="All methods">All methods</option>
                      <option value="Card">Card</option>
                      <option value="Bank transfer">Bank transfer</option>
                      <option value="Mobile money">Mobile money</option>
                    </select>
                    <ChevronDown size={15} color="var(--rf-slate-400)" style={{ position: 'absolute', right: '0.7rem', pointerEvents: 'none' }} />
                  </div>
                </label>
              ) : (
                <>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    <span>Talent</span>
                    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                      <select
                        value={txTalentFilter}
                        onChange={e => setTxTalentFilter(e.target.value)}
                        style={{
                          appearance: 'none',
                          padding: '0.52rem 2.2rem 0.52rem 0.85rem',
                          borderRadius: '10px',
                          border: '1px solid var(--rf-navy-border)',
                          background: 'var(--rf-bg-card)',
                          color: 'var(--rf-cream)',
                          fontFamily: 'inherit',
                          fontSize: '0.86rem',
                          minWidth: '140px',
                          cursor: 'pointer',
                        }}
                      >
                        <option value="All talents">All talents</option>
                      </select>
                      <ChevronDown size={15} color="var(--rf-slate-400)" style={{ position: 'absolute', right: '0.7rem', pointerEvents: 'none' }} />
                    </div>
                  </label>

                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    <span>Contract</span>
                    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                      <select
                        value={txContractFilter}
                        onChange={e => setTxContractFilter(e.target.value)}
                        style={{
                          appearance: 'none',
                          padding: '0.52rem 2.2rem 0.52rem 0.85rem',
                          borderRadius: '10px',
                          border: '1px solid var(--rf-navy-border)',
                          background: 'var(--rf-bg-card)',
                          color: 'var(--rf-cream)',
                          fontFamily: 'inherit',
                          fontSize: '0.86rem',
                          minWidth: '140px',
                          cursor: 'pointer',
                        }}
                      >
                        <option value="All contracts">All contracts</option>
                      </select>
                      <ChevronDown size={15} color="var(--rf-slate-400)" style={{ position: 'absolute', right: '0.7rem', pointerEvents: 'none' }} />
                    </div>
                  </label>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowStatementModal(true)}
              style={{
                border: 0,
                background: 'transparent',
                color: 'var(--rf-slate-400)',
                fontFamily: 'inherit',
                fontSize: '0.86rem',
                fontWeight: 500,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.5rem 0.25rem',
                cursor: 'pointer',
              }}
            >
              <span>Select download</span>
              <ChevronDown size={15} />
            </button>
          </div>

          {txHistoryTab === 'CHARGES' && (
            <div
              style={{
                background: 'var(--rf-bg-card)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: '12px',
                padding: '0.85rem 1.1rem',
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
                fontSize: '0.85rem',
              }}
            >
              <span style={{ fontWeight: 600, color: 'var(--rf-cream)', paddingRight: '1rem', borderRight: '1px solid var(--rf-navy-border)' }}>
                Filtered totals
              </span>
              <span style={{ color: 'var(--rf-slate-400)' }}>
                Select a filter to get a breakdown of your spending, fees, and taxes.
              </span>
            </div>
          )}

          {/* Empty State Card */}
          <div
            style={{
              background: 'var(--rf-bg-deep)',
              border: '1px solid var(--rf-navy-border)',
              borderRadius: '14px',
              padding: '4.5rem 1.25rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: '0.9rem',
            }}
          >
            <svg width="78" height="64" viewBox="0 0 84 68" fill="none" aria-hidden="true">
              <path
                d="M8 14C8 10.6863 10.6863 8 14 8H32L38 15H70C73.3137 15 76 17.6863 76 21V54C76 57.3137 73.3137 60 70 60H14C10.6863 60 8 57.3137 8 54V14Z"
                fill="#15803d"
              />
              <path
                d="M8 22C8 19.7909 9.79086 18 12 18H72C74.2091 18 76 19.7909 76 22V54C76 57.3137 73.3137 60 70 60H14C10.6863 60 8 57.3137 8 54V22Z"
                fill="#16a34a"
              />
            </svg>
            <div style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
              No transactions yet.
            </div>
          </div>
        </div>
      ) : isClient && clientView === 'weekly-summary' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          <div>
            <h1 style={{ margin: '0 0 1.25rem', fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
              Weekly summary
            </h1>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                Select week
              </span>
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <button
                    type="button"
                    aria-label="Previous week"
                    onClick={() => setWeekOffset(w => w - 1)}
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: 'var(--rf-slate-400)',
                      padding: '0.35rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1.25rem',
                      padding: '0.5rem 0.85rem',
                      borderRadius: '10px',
                      border: '1px solid var(--rf-navy-border)',
                      background: 'var(--rf-bg-card)',
                      color: 'var(--rf-cream)',
                      fontSize: '0.88rem',
                      fontWeight: 500,
                      minWidth: 'min(100%, 210px)',
                    }}
                  >
                    <span>{weekLabel}</span>
                    <Calendar size={16} color="var(--rf-slate-400)" />
                  </div>
                  <button
                    type="button"
                    aria-label="Next week"
                    onClick={() => setWeekOffset(w => w + 1)}
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: 'var(--rf-slate-400)',
                      padding: '0.35rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>

                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    fontSize: '0.85rem',
                    color: 'var(--rf-slate-400)',
                  }}
                >
                  <span>Times based on UTC.</span>
                  <HelpCircle size={16} />
                </span>
              </div>
            </div>
          </div>

          {/* 3 Summary Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
              gap: '1.15rem',
            }}
          >
            {/* Totals */}
            <div
              style={{
                background: 'var(--rf-bg-card)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: '14px',
                padding: '1.35rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                minHeight: '220px',
              }}
            >
              <h2 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                Totals
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.88rem', color: 'var(--rf-slate-400)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <span>Hourly (0:00 hrs)</span>
                  <span>$0.00</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', paddingLeft: '0.35rem' }}>
                  <span>└ Manual time (0:00 hrs)</span>
                  <span>$0.00</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', paddingTop: '0.35rem' }}>
                  <span>Fixed price and other</span>
                  <span>$0.00</span>
                </div>
              </div>
              <div
                style={{
                  borderTop: '1px solid var(--rf-navy-border)',
                  paddingTop: '0.85rem',
                  textAlign: 'right',
                  fontSize: '1.2rem',
                  fontWeight: 600,
                  color: 'var(--rf-cream)',
                }}
              >
                $0.00
              </div>
            </div>

            {/* Top 5 contracts */}
            <div
              style={{
                background: 'var(--rf-bg-card)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: '14px',
                padding: '1.35rem',
                display: 'flex',
                flexDirection: 'column',
                minHeight: '220px',
              }}
            >
              <h2 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                Top 5 contracts
              </h2>
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  fontSize: '0.88rem',
                  color: 'var(--rf-slate-400)',
                  padding: '1rem 0',
                }}
              >
                There is no data for
                <br />
                the selected week
              </div>
            </div>

            {/* Top 5 activities */}
            <div
              style={{
                background: 'var(--rf-bg-card)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: '14px',
                padding: '1.35rem',
                display: 'flex',
                flexDirection: 'column',
                minHeight: '220px',
              }}
            >
              <h2 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                Top 5 activities
              </h2>
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  fontSize: '0.88rem',
                  color: 'var(--rf-slate-400)',
                  padding: '1rem 0',
                }}
              >
                There is no data for
                <br />
                the selected week
              </div>
            </div>
          </div>

          {/* Hourly section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
              Hourly
            </h2>
            <div
              style={{
                background: 'var(--rf-bg-deep)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: '14px',
                padding: '3rem 1.25rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                gap: '0.5rem',
              }}
            >
              <svg width="78" height="78" viewBox="0 0 80 80" fill="none" aria-hidden="true" style={{ marginBottom: '0.35rem' }}>
                <rect x="20" y="10" width="32" height="42" rx="3" fill="#e2e8f0" />
                <rect x="26" y="14" width="32" height="42" rx="3" fill="#f1f5f9" />
                <circle cx="46" cy="40" r="13" fill="#4ade80" stroke="#15803d" strokeWidth="2.5" />
                <path d="M56 50L66 60" stroke="#9a3412" strokeWidth="5" strokeLinecap="round" />
                <path d="M41.5 35.5L50.5 44.5M50.5 35.5L41.5 44.5" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
              <div style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                No records to show
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--rf-slate-400)' }}>
                There is no hourly data for the selected week
              </div>
            </div>
          </div>

          {/* Fixed price and other payments section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
              Fixed price and other payments
            </h2>
            <div
              style={{
                background: 'var(--rf-bg-deep)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: '14px',
                padding: '3rem 1.25rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                gap: '0.5rem',
              }}
            >
              <svg width="78" height="78" viewBox="0 0 80 80" fill="none" aria-hidden="true" style={{ marginBottom: '0.35rem' }}>
                <rect x="20" y="10" width="32" height="42" rx="3" fill="#e2e8f0" />
                <rect x="26" y="14" width="32" height="42" rx="3" fill="#f1f5f9" />
                <circle cx="46" cy="40" r="13" fill="#4ade80" stroke="#15803d" strokeWidth="2.5" />
                <path d="M56 50L66 60" stroke="#9a3412" strokeWidth="5" strokeLinecap="round" />
                <path d="M41.5 35.5L50.5 44.5M50.5 35.5L41.5 44.5" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
              <div style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                No records to show
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--rf-slate-400)' }}>
                There is no fixed price or other payment data for the selected week
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
      {/* Header */}
      <header className="rf-wl-header">
        <div>
          <h1 className="rf-wl-title">Wallet</h1>
          <p className="rf-wl-subtitle">
            Manage your balances, payout methods, and transactions.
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
            <span>Tax info</span>
          </button>

          <button
            type="button"
            onClick={() => setShowStatementModal(true)}
            className="rf-wl-btn rf-wl-btn-primary rf-wl-btn-sm"
            title="Download Statement of Account"
          >
            <FileText size={14} />
            <span>Statement</span>
          </button>
        </div>
      </header>

      {/* Top Overview: Hero Balance + Payout Setup */}
      <section className="rf-wl-overview" aria-label="Balance and payout setup">
        <div className="rf-wl-hero">
          <div className="rf-wl-hero-top">
            <span className="rf-wl-hero-label">
              <Wallet size={15} />
              <span>Available balance</span>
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
                <span>Pending</span>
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
                <span>Payout methods</span>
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
              ? 'Ready for local bank and mobile money payouts.'
              : 'Finish your payout setup to withdraw funds.'}
          </p>
        </div>

        {/* Payout Setup Checklist */}
        <aside className="rf-wl-panel" aria-labelledby="wl-ready-title">
          <div className="rf-wl-panel-head">
            <div>
              <h2 id="wl-ready-title" className="rf-wl-h2">
                Payout setup
              </h2>
            </div>
            <span className={`rf-wl-pill ${readyToWithdraw ? 'is-success' : 'is-warn'}`}>
              {readyToWithdraw ? 'Ready' : 'Incomplete'}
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
            <strong>Airfee Tokens ({totalTokensCount}):</strong> Use{' '}
            <code>{activeAirfeeToken ? activeAirfeeToken.code : 'RF-AIRTOKEN-2026-08'}</code> for 0% platform fees.
          </div>
          <div className="rf-wl-strip-meta">
            Saved: <b>₦180,000</b>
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
            <strong>Client Protection:</strong> Milestone funds stay protected until you approve the work.
          </div>
          <div className="rf-wl-strip-meta">
            Fee: <b>0%</b>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/dashboard/client')}
            className="rf-wl-btn rf-wl-btn-outline rf-wl-btn-sm"
          >
            Dashboard
          </button>
        </div>
      ) : (
        <div className="rf-wl-strip">
          <div className="rf-wl-strip-icon" aria-hidden="true">
            <CheckCircle2 size={18} />
          </div>
          <div className="rf-wl-strip-text">
            <strong>Protected Earnings:</strong> Released milestones go straight to your wallet.
          </div>
          <div className="rf-wl-strip-meta">
            Payouts: <b>Direct local</b>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/dashboard/talent')}
            className="rf-wl-btn rf-wl-btn-outline rf-wl-btn-sm"
          >
            Dashboard
          </button>
        </div>
      )}

      {/* Multi-Currency Balances */}
      <section className="rf-wl-section" aria-labelledby="wl-ccy-title">
        <div className="rf-wl-section-head">
          <h2 id="wl-ccy-title" className="rf-wl-h2">
            Balances
          </h2>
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

      {/* Payout Methods & Bachs Connect Split */}
      <div className="rf-wl-split">
        <section className="rf-wl-panel" aria-labelledby="wl-methods-title">
          <div className="rf-wl-panel-head">
            <div>
              <h2 id="wl-methods-title" className="rf-wl-h2">
                Payout methods
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAddPayoutModal(true)}
              className="rf-wl-btn rf-wl-btn-outline rf-wl-btn-sm"
            >
              <Plus size={14} />
              <span>Add method</span>
            </button>
          </div>

          {wallet.payout_methods.length === 0 ? (
            <div className="rf-wl-empty">
              <div className="rf-wl-empty-icon">
                <Building size={20} />
              </div>
              <h3 className="rf-wl-empty-title">No payout methods yet</h3>
              <p className="rf-wl-empty-text">
                Add a bank account or mobile money wallet to withdraw.
              </p>
              <button
                type="button"
                onClick={() => setShowAddPayoutModal(true)}
                className="rf-wl-btn rf-wl-btn-primary rf-wl-btn-sm"
              >
                <Plus size={14} />
                <span>Add payout method</span>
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

      {/* Transactions */}
      <section id="wallet-transactions" className="rf-wl-panel" aria-labelledby="wl-tx-title">
        <div className="rf-wl-panel-head">
          <div>
            <h2 id="wl-tx-title" className="rf-wl-h2">
              Transactions
            </h2>
          </div>

          <div className="rf-wl-tabs" role="tablist" aria-label="Filter transactions">
            {(
              [
                { id: 'ALL', label: 'All' },
                { id: 'EARNINGS', label: 'Earnings' },
                { id: 'WITHDRAWALS', label: 'Withdrawals' },
                { id: 'HOLDS', label: 'Fees & holds' }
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
            <h3 className="rf-wl-empty-title">No transactions yet</h3>
            <p className="rf-wl-empty-text" style={{ marginBottom: 0 }}>
              Your earnings, fees, and withdrawals will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="rf-wl-table-wrap">
              <table className="rf-wl-table">
                <thead>
                  <tr>
                    <th>Activity</th>
                    <th>Method</th>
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
                              <div className="rf-wl-tx-title">{formatTxType(tx.type)}</div>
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
                        <div className="rf-wl-tx-title">{formatTxType(tx.type)}</div>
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
        </>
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
