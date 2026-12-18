import React, { useMemo, useState } from 'react';
import { Transaction, TransactionType } from '../../types';
import { formatMoney } from '../../data/currencies';
import {
  Calendar,
  Check,
  ChevronDown,
  DollarSign,
  FolderOpen,
  History,
  Hourglass,
  Info,
  Search,
} from 'lucide-react';

interface AgencyTransactionsViewProps {
  transactions: Transaction[];
  pendingBalanceMinor: number;
  availableBalanceMinor: number;
  currencyCode: string;
  onAddWithdrawalMethod: () => void;
  onOpenWithdraw: () => void;
  onOpenStatement: () => void;
  onNavigate: (path: string) => void;
}

type DateRangeKey =
  | 'all_time'
  | 'this_week'
  | 'last_week'
  | 'this_month'
  | 'last_month'
  | 'this_year'
  | 'last_year'
  | 'custom';

const DATE_RANGE_OPTIONS: { key: DateRangeKey; label: string; sub: string }[] = [
  { key: 'all_time', label: 'All time', sub: '' },
  { key: 'this_week', label: 'This week', sub: 'Dec 13, 2026 - Dec 18, 2026' },
  { key: 'last_week', label: 'Last week', sub: 'Dec 6, 2026 - Dec 12, 2026' },
  { key: 'this_month', label: 'This month', sub: 'Dec 1, 2026 - Dec 18, 2026' },
  { key: 'last_month', label: 'Last month', sub: 'Nov 1, 2026 - Nov 30, 2026' },
  { key: 'this_year', label: 'This year', sub: 'Jan 1, 2026 - Dec 18, 2026' },
  { key: 'last_year', label: 'Last year', sub: 'Jan 1, 2025 - Dec 31, 2025' },
  { key: 'custom', label: 'Custom date range', sub: 'Dec 1, 2026 - Dec 18, 2026' },
];

type TypeFilterKey = 'ALL' | 'EARNINGS' | 'WITHDRAWALS' | 'HOLDS';

const EARNING_TYPES = new Set<TransactionType>([
  'TALENT_EARNING_RELEASE',
  'SCOUT_COMMISSION_CREDIT',
  'REFUND_RETURN',
  'DISPUTE_SETTLEMENT',
]);

export const AgencyTransactionsView: React.FC<AgencyTransactionsViewProps> = ({
  transactions,
  pendingBalanceMinor,
  availableBalanceMinor,
  currencyCode,
  onAddWithdrawalMethod,
  onOpenWithdraw,
  onOpenStatement,
  onNavigate,
}) => {
  const [dateRange, setDateRange] = useState<DateRangeKey>('this_month');
  const [typeFilter, setTypeFilter] = useState<TypeFilterKey>('ALL');
  const [selectedClient, setSelectedClient] = useState<string>('ALL');
  const [selectedContract, setSelectedContract] = useState<string>('ALL');
  const [openDropdown, setOpenDropdown] = useState<'DATE' | 'TYPE' | 'CLIENT' | 'CONTRACT' | 'DOWNLOAD' | null>(null);
  const [typeSearch, setTypeSearch] = useState('');
  const [clientSearch, setClientSearch] = useState('');
  const [contractSearch, setContractSearch] = useState('');
  const [showPendingInfo, setShowPendingInfo] = useState(false);

  const activeDateObj = DATE_RANGE_OPTIONS.find(d => d.key === dateRange) || DATE_RANGE_OPTIONS[3];

  const typeOptions: { key: TypeFilterKey; label: string }[] = [
    { key: 'ALL', label: 'All types' },
    { key: 'EARNINGS', label: 'Earnings' },
    { key: 'WITHDRAWALS', label: 'Withdrawals' },
    { key: 'HOLDS', label: 'Fees & holds' },
  ];

  const filteredTx = useMemo(() => {
    return transactions.filter(tx => {
      if (typeFilter === 'EARNINGS' && !EARNING_TYPES.has(tx.type)) return false;
      if (typeFilter === 'WITHDRAWALS' && tx.type !== 'PAYOUT_WITHDRAWAL') return false;
      if (
        typeFilter === 'HOLDS' &&
        tx.type !== 'PROJECT_PAYMENT_PROTECTION_HOLD' &&
        tx.type !== 'PLATFORM_FEE_COLLECTION'
      ) {
        return false;
      }
      return true;
    });
  }, [transactions, typeFilter]);

  const hasActiveQuickFilter = typeFilter !== 'ALL' || dateRange !== 'this_month';

  const pendingFormatted = formatMoney({ amount_minor: pendingBalanceMinor, currency: currencyCode });
  const availableFormatted = formatMoney({ amount_minor: availableBalanceMinor, currency: currencyCode });

  const totalFilteredMinor = filteredTx.reduce((acc, tx) => acc + (tx.amount?.amount_minor || 0), 0);

  return (
    <div style={{ maxWidth: 1120, margin: '0 auto', padding: '1.75rem 1.25rem 4rem' }}>
      <h1
        style={{
          margin: '0 0 1.5rem',
          fontSize: 'clamp(1.65rem, 3vw, 2.05rem)',
          fontWeight: 600,
          color: 'var(--rf-cream)',
        }}
      >
        Transactions
      </h1>

      {/* 3 Top Summary Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1rem',
        }}
      >
        {/* Card 1: Pending earnings */}
        <div
          style={{
            background: 'var(--rf-bg-card)',
            border: '1px solid var(--rf-navy-border)',
            borderRadius: 12,
            padding: '1.15rem 1.25rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: 136,
            position: 'relative',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                Pending earnings
              </span>
              <Hourglass size={16} color="var(--rf-muted)" />
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', marginTop: '0.45rem', position: 'relative' }}>
              <span style={{ fontSize: '1.65rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                {pendingFormatted}
              </span>
              <button
                type="button"
                onClick={() => setShowPendingInfo(v => !v)}
                onMouseEnter={() => setShowPendingInfo(true)}
                onMouseLeave={() => setShowPendingInfo(false)}
                aria-label="Pending earnings security period info"
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 2,
                  color: 'var(--rf-muted)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                <Info size={16} />
              </button>

              {showPendingInfo && (
                <div
                  role="tooltip"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 10px)',
                    left: -12,
                    width: 'min(310px, calc(100vw - 2.5rem))',
                    background: '#18181b',
                    color: '#ffffff',
                    borderRadius: 8,
                    padding: '0.85rem 1rem',
                    fontSize: '0.84rem',
                    lineHeight: 1.45,
                    boxShadow: '0 10px 28px rgba(0,0,0,0.22)',
                    zIndex: 40,
                  }}
                >
                  <div>
                    Pending payments become available for you after they&rsquo;ve successfully passed through the security period.
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/pay-protection')}
                    style={{
                      marginTop: '0.45rem',
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: '#ffffff',
                      fontWeight: 600,
                      fontSize: '0.84rem',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                    }}
                  >
                    Learn more
                  </button>
                </div>
              )}
            </div>
          </div>

          <div style={{ fontSize: '0.78rem', color: 'var(--rf-muted)', marginTop: '0.85rem' }}>
            {pendingBalanceMinor > 0 ? 'Clearing security period' : 'No pending transactions'}
          </div>
        </div>

        {/* Card 2: Withdrawal schedule */}
        <div
          style={{
            background: 'var(--rf-bg-card)',
            border: '1px solid var(--rf-navy-border)',
            borderRadius: 12,
            padding: '1.15rem 1.25rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: 136,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                Withdrawal schedule
              </span>
              <History size={16} color="var(--rf-muted)" />
            </div>
            <p style={{ margin: '0.55rem 0 0', fontSize: '0.8rem', lineHeight: 1.45, color: 'var(--rf-muted)' }}>
              You will be able to set up a withdrawal schedule once you&rsquo;ve added a withdrawal method.
            </p>
          </div>
          <button
            type="button"
            onClick={onAddWithdrawalMethod}
            style={{
              marginTop: '0.8rem',
              alignSelf: 'flex-start',
              background: 'none',
              border: 'none',
              padding: 0,
              color: 'var(--rf-cream)',
              fontSize: '0.82rem',
              fontWeight: 600,
              textDecoration: 'underline',
              cursor: 'pointer',
            }}
          >
            Add withdrawal method
          </button>
        </div>

        {/* Card 3: Available balance */}
        <div
          style={{
            background: 'var(--rf-bg-card)',
            border: '1px solid var(--rf-navy-border)',
            borderRadius: 12,
            padding: '1.15rem 1.25rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: 136,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                Available balance
              </span>
              <DollarSign size={16} color="var(--rf-muted)" />
            </div>
            <div style={{ fontSize: '1.65rem', fontWeight: 600, color: 'var(--rf-cream)', marginTop: '0.45rem' }}>
              {availableFormatted}
            </div>
          </div>

          <button
            type="button"
            disabled={availableBalanceMinor <= 0}
            onClick={onOpenWithdraw}
            style={{
              marginTop: '0.75rem',
              alignSelf: 'flex-start',
              padding: '0.48rem 1.15rem',
              borderRadius: 9999,
              border: 'none',
              background: availableBalanceMinor > 0 ? '#108a00' : 'var(--rf-bg-elevated)',
              color: availableBalanceMinor > 0 ? '#ffffff' : 'var(--rf-muted)',
              fontWeight: 600,
              fontSize: '0.84rem',
              cursor: availableBalanceMinor > 0 ? 'pointer' : 'not-allowed',
            }}
          >
            Withdrawals
          </button>
        </div>
      </div>

      {/* Filter Controls Row */}
      <div
        style={{
          marginTop: '1.5rem',
          paddingTop: '1.35rem',
          borderTop: '1px solid var(--rf-navy-border)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '0.9rem',
        }}
      >
        {/* Date range */}
        <div style={{ position: 'relative' }}>
          <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
            Date range
          </div>
          <button
            type="button"
            onClick={() => setOpenDropdown(prev => (prev === 'DATE' ? null : 'DATE'))}
            style={{
              width: '100%',
              padding: '0.58rem 0.85rem',
              borderRadius: 9,
              border: '1px solid var(--rf-navy-border)',
              background: 'var(--rf-bg-card)',
              color: 'var(--rf-cream)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {activeDateObj.sub || activeDateObj.label}
            </span>
            <Calendar size={16} style={{ flexShrink: 0 }} />
          </button>

          {openDropdown === 'DATE' && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                left: 0,
                width: 'min(290px, calc(100vw - 2rem))',
                background: 'var(--rf-bg-card)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: 12,
                boxShadow: '0 12px 32px rgba(0,0,0,0.16)',
                padding: '0.45rem',
                zIndex: 35,
              }}
            >
              {DATE_RANGE_OPTIONS.map(opt => {
                const selected = dateRange === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setDateRange(opt.key);
                      setOpenDropdown(null);
                    }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '0.5rem 0.65rem',
                      borderRadius: 8,
                      border: 'none',
                      background: selected ? 'var(--rf-bg-elevated)' : 'transparent',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.55rem',
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ width: 16, paddingTop: 2, color: 'var(--rf-cream)' }}>
                      {selected && <Check size={14} />}
                    </span>
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                        {opt.label}
                      </div>
                      {opt.sub && (
                        <div style={{ fontSize: '0.76rem', color: 'var(--rf-muted)', marginTop: 1 }}>
                          {opt.sub}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Transaction type */}
        <div style={{ position: 'relative' }}>
          <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
            Transaction type
          </div>
          <button
            type="button"
            onClick={() => setOpenDropdown(prev => (prev === 'TYPE' ? null : 'TYPE'))}
            style={{
              width: '100%',
              padding: '0.58rem 0.85rem',
              borderRadius: 9,
              border: '1px solid var(--rf-navy-border)',
              background: 'var(--rf-bg-card)',
              color: 'var(--rf-cream)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            <span>{typeOptions.find(t => t.key === typeFilter)?.label || 'All types'}</span>
            <ChevronDown size={16} />
          </button>

          {openDropdown === 'TYPE' && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                left: 0,
                width: 'min(260px, calc(100vw - 2rem))',
                background: 'var(--rf-bg-card)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: 12,
                boxShadow: '0 12px 32px rgba(0,0,0,0.16)',
                padding: '0.65rem',
                zIndex: 35,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: 9999,
                  padding: '0.35rem 0.75rem',
                  marginBottom: '0.55rem',
                }}
              >
                <Search size={14} color="var(--rf-muted)" />
                <input
                  type="text"
                  className="rf-bare-input"
                  placeholder="Search"
                  value={typeSearch}
                  onChange={e => setTypeSearch(e.target.value)}
                  style={{ width: '100%', fontSize: '0.84rem' }}
                />
              </div>
              {typeOptions
                .filter(o => o.label.toLowerCase().includes(typeSearch.trim().toLowerCase()))
                .map(opt => (
                  <label
                    key={opt.key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.55rem',
                      padding: '0.42rem 0.35rem',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      color: 'var(--rf-cream)',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={typeFilter === opt.key}
                      onChange={() => {
                        setTypeFilter(opt.key);
                        setOpenDropdown(null);
                      }}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
            </div>
          )}
        </div>

        {/* Client */}
        <div style={{ position: 'relative' }}>
          <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
            Client
          </div>
          <button
            type="button"
            onClick={() => setOpenDropdown(prev => (prev === 'CLIENT' ? null : 'CLIENT'))}
            style={{
              width: '100%',
              padding: '0.58rem 0.85rem',
              borderRadius: 9,
              border: '1px solid var(--rf-navy-border)',
              background: 'var(--rf-bg-card)',
              color: 'var(--rf-cream)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            <span>{selectedClient === 'ALL' ? 'All clients' : selectedClient}</span>
            <ChevronDown size={16} />
          </button>

          {openDropdown === 'CLIENT' && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                left: 0,
                width: 'min(260px, calc(100vw - 2rem))',
                background: 'var(--rf-bg-card)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: 12,
                boxShadow: '0 12px 32px rgba(0,0,0,0.16)',
                padding: '0.65rem',
                zIndex: 35,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: 9999,
                  padding: '0.35rem 0.75rem',
                  marginBottom: '0.55rem',
                }}
              >
                <Search size={14} color="var(--rf-muted)" />
                <input
                  type="text"
                  className="rf-bare-input"
                  placeholder="Search"
                  value={clientSearch}
                  onChange={e => setClientSearch(e.target.value)}
                  style={{ width: '100%', fontSize: '0.84rem' }}
                />
              </div>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.55rem',
                  padding: '0.42rem 0.35rem',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  color: 'var(--rf-cream)',
                }}
              >
                <input
                  type="checkbox"
                  checked={selectedClient === 'ALL'}
                  onChange={() => {
                    setSelectedClient('ALL');
                    setOpenDropdown(null);
                  }}
                />
                <span>All clients</span>
              </label>
            </div>
          )}
        </div>

        {/* Contract */}
        <div style={{ position: 'relative' }}>
          <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}>
            Contract
          </div>
          <button
            type="button"
            onClick={() => setOpenDropdown(prev => (prev === 'CONTRACT' ? null : 'CONTRACT'))}
            style={{
              width: '100%',
              padding: '0.58rem 0.85rem',
              borderRadius: 9,
              border: '1px solid var(--rf-navy-border)',
              background: 'var(--rf-bg-card)',
              color: 'var(--rf-cream)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            <span>{selectedContract === 'ALL' ? 'All contracts' : selectedContract}</span>
            <ChevronDown size={16} />
          </button>

          {openDropdown === 'CONTRACT' && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                right: 0,
                width: 'min(260px, calc(100vw - 2rem))',
                background: 'var(--rf-bg-card)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: 12,
                boxShadow: '0 12px 32px rgba(0,0,0,0.16)',
                padding: '0.65rem',
                zIndex: 35,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: 9999,
                  padding: '0.35rem 0.75rem',
                  marginBottom: '0.55rem',
                }}
              >
                <Search size={14} color="var(--rf-muted)" />
                <input
                  type="text"
                  className="rf-bare-input"
                  placeholder="Search"
                  value={contractSearch}
                  onChange={e => setContractSearch(e.target.value)}
                  style={{ width: '100%', fontSize: '0.84rem' }}
                />
              </div>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.55rem',
                  padding: '0.42rem 0.35rem',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  color: 'var(--rf-cream)',
                }}
              >
                <input
                  type="checkbox"
                  checked={selectedContract === 'ALL'}
                  onChange={() => {
                    setSelectedContract('ALL');
                    setOpenDropdown(null);
                  }}
                />
                <span>All contracts</span>
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Quick Filters + Select Download Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
          marginTop: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--rf-muted)' }}>Quick filters:</span>
          {[
            {
              label: 'Earnings',
              active: typeFilter === 'EARNINGS',
              onClick: () => setTypeFilter(prev => (prev === 'EARNINGS' ? 'ALL' : 'EARNINGS')),
            },
            {
              label: 'Withdrawals',
              active: typeFilter === 'WITHDRAWALS',
              onClick: () => setTypeFilter(prev => (prev === 'WITHDRAWALS' ? 'ALL' : 'WITHDRAWALS')),
            },
            {
              label: 'Last year',
              active: dateRange === 'last_year',
              onClick: () => setDateRange(prev => (prev === 'last_year' ? 'this_month' : 'last_year')),
            },
            {
              label: 'This year',
              active: dateRange === 'this_year',
              onClick: () => setDateRange(prev => (prev === 'this_year' ? 'this_month' : 'this_year')),
            },
          ].map(chip => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.onClick}
              style={{
                padding: '0.32rem 0.78rem',
                borderRadius: 9999,
                border: chip.active ? '1px solid #108a00' : '1px solid var(--rf-navy-border)',
                background: chip.active ? 'rgba(16, 138, 0, 0.12)' : 'var(--rf-bg-elevated)',
                color: chip.active ? '#108a00' : 'var(--rf-cream)',
                fontSize: '0.8rem',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setOpenDropdown(prev => (prev === 'DOWNLOAD' ? null : 'DOWNLOAD'))}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--rf-muted)',
              fontSize: '0.84rem',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
            }}
          >
            <span>Select download</span>
            <ChevronDown size={15} />
          </button>
          {openDropdown === 'DOWNLOAD' && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                right: 0,
                minWidth: 180,
                background: 'var(--rf-bg-card)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: 10,
                boxShadow: '0 10px 26px rgba(0,0,0,0.14)',
                padding: '0.35rem',
                zIndex: 35,
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setOpenDropdown(null);
                  onOpenStatement();
                }}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.48rem 0.7rem',
                  borderRadius: 6,
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--rf-cream)',
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                }}
              >
                Statement of earnings (PDF)
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenDropdown(null);
                  onOpenStatement();
                }}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.48rem 0.7rem',
                  borderRadius: 6,
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--rf-cream)',
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                }}
              >
                Transactions (CSV)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filtered Totals Bar */}
      <div
        style={{
          marginTop: '1.15rem',
          background: 'var(--rf-bg-elevated)',
          borderRadius: 10,
          padding: '0.9rem 1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1.5rem',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--rf-cream)' }}>
          Filtered totals
        </span>
        <span style={{ fontSize: '0.84rem', color: 'var(--rf-muted)' }}>
          {hasActiveQuickFilter
            ? `${filteredTx.length} matching transaction${filteredTx.length === 1 ? '' : 's'} • Net total: ${formatMoney({
                amount_minor: totalFilteredMinor,
                currency: currencyCode,
              })}`
            : 'Select a filter to get a breakdown of your earnings, fees, and taxes.'}
        </span>
      </div>

      {/* Empty State or Transactions List */}
      {filteredTx.length === 0 ? (
        <div
          style={{
            marginTop: '1.15rem',
            background: 'var(--rf-bg-elevated)',
            borderRadius: 14,
            padding: '4.5rem 1.5rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            gap: '1rem',
          }}
        >
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: 16,
              background: 'rgba(16, 138, 0, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#108a00',
            }}
          >
            <FolderOpen size={36} />
          </div>
          <div style={{ fontSize: '1.12rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
            No transactions yet.
          </div>
        </div>
      ) : (
        <div
          style={{
            marginTop: '1.15rem',
            background: 'var(--rf-bg-card)',
            border: '1px solid var(--rf-navy-border)',
            borderRadius: 14,
            overflowX: 'auto',
          }}
        >
          <table className="rf-wl-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Description</th>
                <th>Status</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {filteredTx.map(tx => (
                <tr key={tx.id}>
                  <td>{new Date(tx.timestamp).toLocaleDateString()}</td>
                  <td>{tx.type.replace(/_/g, ' ')}</td>
                  <td>{tx.payment_provider || tx.reference_code || 'Agency transaction'}</td>
                  <td>{tx.status}</td>
                  <td>{formatMoney(tx.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
