import React, { useEffect, useMemo, useRef, useState } from 'react';
import { User, StatementItem } from '../../types';
import { formatMoney, createMoney } from '../../data/currencies';
import { getTaxJurisdiction } from '../../data/taxJurisdictions';
import { useTheme } from '../../context/ThemeContext';
import { RefeirLogo } from '../common/RefeirLogo';
import '../../styles/statement-modal.css';
import {
  CheckCircle2,
  Download,
  Percent,
  Printer,
  QrCode,
  Shield,
  X
} from 'lucide-react';

interface StatementOfAccountModalProps {
  user: User | null;
  onClose: () => void;
  onOpenTaxSettings?: () => void;
}

type PeriodOption = 'MTD' | 'LAST_MONTH' | 'Q2_2026' | 'YTD_2026' | 'LIFETIME';

export const StatementOfAccountModal: React.FC<StatementOfAccountModalProps> = ({
  user,
  onClose,
  onOpenTaxSettings
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodOption>('MTD');
  const [selectedCurrency, setSelectedCurrency] = useState<string>('NGN');
  const [isExportingCsv, setIsExportingCsv] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const country = user?.tax_country || user?.country || 'Nigeria';
  const taxJurisdiction = getTaxJurisdiction(country);
  const taxIdDisplay = user?.tax_id_number || (country === 'Nigeria' ? '23891024-0001' : 'A019283746Z');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const periodDetails = useMemo(() => {
    switch (selectedPeriod) {
      case 'MTD':
        return { label: 'August 2026 (MTD)', start: '2026-08-01', end: '2026-08-17' };
      case 'LAST_MONTH':
        return { label: 'July 2026', start: '2026-07-01', end: '2026-07-31' };
      case 'Q2_2026':
        return { label: 'Q2 2026 (Apr – Jun)', start: '2026-04-01', end: '2026-06-30' };
      case 'YTD_2026':
        return { label: '2026 Year-to-Date', start: '2026-01-01', end: '2026-08-17' };
      case 'LIFETIME':
      default:
        return { label: 'All-time statement', start: '2026-01-01', end: '2026-08-17' };
    }
  }, [selectedPeriod]);

  const ledgerItems = useMemo((): StatementItem[] => {
    const role = user?.active_role || 'TALENT';
    const curr = selectedCurrency;
    const factor = curr === 'USD' ? 0.00067 : curr === 'KES' ? 0.088 : curr === 'GHS' ? 0.01 : 1;

    if (role === 'CLIENT') {
      return [
        {
          id: 'item-c1',
          reference_code: 'RF-TXN-202608-9821',
          timestamp: '2026-08-14T11:20:00Z',
          date_formatted: 'Aug 14, 2026',
          description: 'Milestone deposit: Pan-African Dispatch Platform',
          counterparty: 'Amaka Nwosu',
          category: 'ESCROW_DEPOSIT',
          type: 'DEBIT',
          amount: createMoney(Math.round(450000 * factor), curr),
          vat_amount: createMoney(Math.round(450000 * 0.075 * factor), curr),
          wht_amount: createMoney(0, curr),
          balance_after: createMoney(Math.round(850000 * factor), curr),
          status: 'CLEARED'
        },
        {
          id: 'item-c2',
          reference_code: 'RF-TXN-202608-8104',
          timestamp: '2026-08-08T09:15:00Z',
          date_formatted: 'Aug 08, 2026',
          description: 'Milestone 1 release',
          counterparty: 'Amaka Nwosu',
          category: 'MILESTONE_RELEASE',
          type: 'DEBIT',
          amount: createMoney(Math.round(250000 * factor), curr),
          vat_amount: createMoney(0, curr),
          balance_after: createMoney(Math.round(1300000 * factor), curr),
          status: 'COMPLETED'
        },
        {
          id: 'item-c3',
          reference_code: 'RF-TXN-202608-7201',
          timestamp: '2026-08-02T14:45:00Z',
          date_formatted: 'Aug 02, 2026',
          description: 'Wallet funding (Zenith Direct)',
          counterparty: 'Twiga Logistics Kenya',
          category: 'ESCROW_DEPOSIT',
          type: 'CREDIT',
          amount: createMoney(Math.round(1550000 * factor), curr),
          vat_amount: createMoney(0, curr),
          balance_after: createMoney(Math.round(1550000 * factor), curr),
          status: 'COMPLETED'
        }
      ];
    } else if (role === 'SCOUT') {
      return [
        {
          id: 'item-s1',
          reference_code: 'RF-TXN-202608-9842',
          timestamp: '2026-08-15T16:00:00Z',
          date_formatted: 'Aug 15, 2026',
          description: '10% Scout referral commission: Tunde Bakare',
          counterparty: 'Apex Fintech Africa',
          category: 'SCOUT_COMMISSION',
          type: 'CREDIT',
          amount: createMoney(Math.round(45000 * factor), curr),
          vat_amount: createMoney(0, curr),
          wht_amount: createMoney(Math.round(45000 * 0.05 * factor), curr),
          balance_after: createMoney(Math.round(180000 * factor), curr),
          status: 'COMPLETED'
        },
        {
          id: 'item-s2',
          reference_code: 'RF-AIRTOKEN-2026-08',
          timestamp: '2026-08-10T12:00:00Z',
          date_formatted: 'Aug 10, 2026',
          description: 'Airfee Token fee waiver (0% fee)',
          counterparty: 'Refeir Treasury',
          category: 'AIRFEE_SAVING',
          type: 'CREDIT',
          amount: createMoney(Math.round(9000 * factor), curr),
          vat_amount: createMoney(0, curr),
          balance_after: createMoney(Math.round(135000 * factor), curr),
          status: 'COMPLETED'
        },
        {
          id: 'item-s3',
          reference_code: 'RF-TXN-202608-5512',
          timestamp: '2026-08-04T10:30:00Z',
          date_formatted: 'Aug 04, 2026',
          description: 'Bank payout to Access Bank (•••• 3821)',
          counterparty: 'Access Bank Nigeria',
          category: 'WITHDRAWAL_PAYOUT',
          type: 'DEBIT',
          amount: createMoney(Math.round(100000 * factor), curr),
          vat_amount: createMoney(0, curr),
          balance_after: createMoney(Math.round(126000 * factor), curr),
          status: 'COMPLETED'
        }
      ];
    } else {
      return [
        {
          id: 'item-t1',
          reference_code: 'RF-TXN-202608-9901',
          timestamp: '2026-08-16T14:20:00Z',
          date_formatted: 'Aug 16, 2026',
          description: 'Milestone 2 payout: Mobile Banking Design System',
          counterparty: 'David Kamau (Twiga Logistics)',
          category: 'MILESTONE_RELEASE',
          type: 'CREDIT',
          amount: createMoney(Math.round(450000 * factor), curr),
          vat_amount: createMoney(0, curr),
          wht_amount: createMoney(Math.round(450000 * 0.05 * factor), curr),
          balance_after: createMoney(Math.round(2450000 * factor), curr),
          status: 'COMPLETED'
        },
        {
          id: 'item-t2',
          reference_code: 'RF-TXN-202608-8812',
          timestamp: '2026-08-09T11:00:00Z',
          date_formatted: 'Aug 09, 2026',
          description: 'Milestone 1 payout: Wireframes & Design Tokens',
          counterparty: 'David Kamau',
          category: 'MILESTONE_RELEASE',
          type: 'CREDIT',
          amount: createMoney(Math.round(300000 * factor), curr),
          vat_amount: createMoney(0, curr),
          wht_amount: createMoney(Math.round(300000 * 0.05 * factor), curr),
          balance_after: createMoney(Math.round(2000000 * factor), curr),
          status: 'COMPLETED'
        },
        {
          id: 'item-t3',
          reference_code: 'RF-TXN-202608-6204',
          timestamp: '2026-08-03T15:40:00Z',
          date_formatted: 'Aug 03, 2026',
          description: 'Bank payout to Zenith Bank (•••• 9104)',
          counterparty: 'Zenith Bank Nigeria',
          category: 'WITHDRAWAL_PAYOUT',
          type: 'DEBIT',
          amount: createMoney(Math.round(250000 * factor), curr),
          vat_amount: createMoney(0, curr),
          balance_after: createMoney(Math.round(1700000 * factor), curr),
          status: 'COMPLETED'
        }
      ];
    }
  }, [user, selectedCurrency]);

  const summary = useMemo(() => {
    let totalCredits = 0;
    let totalDebits = 0;
    let totalWht = 0;
    let totalVat = 0;

    ledgerItems.forEach(item => {
      if (item.type === 'CREDIT') totalCredits += item.amount.amount_minor;
      if (item.type === 'DEBIT') totalDebits += item.amount.amount_minor;
      if (item.wht_amount) totalWht += item.wht_amount.amount_minor;
      if (item.vat_amount) totalVat += item.vat_amount.amount_minor;
    });

    const closingBalance =
      ledgerItems.length > 0 ? ledgerItems[0].balance_after.amount_minor : totalCredits - totalDebits;
    const openingBalance = Math.max(0, closingBalance - totalCredits + totalDebits);

    return {
      statementNumber: `RF-SOA-202608-${user?.id ? user.id.replace(/\D/g, '').slice(-4) || '8821' : '8821'}`,
      generatedAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }),
      openingBalance,
      totalCredits,
      totalDebits,
      totalWht,
      totalVat,
      closingBalance,
      count: ledgerItems.length,
      digitalHash: 'SHA256: 9e4f2b1a8d0c6e5a7b3c1d9f8e2a4b6c0d8e4f2a1b3c5d7e9f1a3b5c7d9e1f3a'
    };
  }, [ledgerItems, user]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCsv = () => {
    setIsExportingCsv(true);
    const headers = [
      'Statement Reference',
      'Transaction Date',
      'Transaction Code',
      'Description',
      'Counterparty',
      'Category',
      'Entry Type',
      'Currency',
      'Amount',
      'VAT Amount',
      'WHT Amount',
      'Balance After',
      'Status'
    ];

    const rows = ledgerItems.map(item => [
      summary.statementNumber,
      item.date_formatted,
      item.reference_code,
      `"${item.description.replace(/"/g, '""')}"`,
      `"${(item.counterparty || 'Refeir').replace(/"/g, '""')}"`,
      item.category,
      item.type,
      selectedCurrency,
      (item.amount.amount_minor / 100).toFixed(2),
      item.vat_amount ? (item.vat_amount.amount_minor / 100).toFixed(2) : '0.00',
      item.wht_amount ? (item.wht_amount.amount_minor / 100).toFixed(2) : '0.00',
      (item.balance_after.amount_minor / 100).toFixed(2),
      item.status
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Refeir_Statement_${user?.id || 'account'}_${selectedPeriod}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsExportingCsv(false);
  };

  return (
    <div
      className="rf-sm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rf-sm-title"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="rf-sm-dialog">
        {/* Top Toolbar (Hidden in Print) */}
        <header className="rf-sm-head rf-no-print">
          <div className="rf-sm-head-left">
            <div>
              <h2 id="rf-sm-title" className="rf-sm-title">
                Statement of account
              </h2>
              <p className="rf-sm-sub">{periodDetails.label}</p>
            </div>
          </div>

          <div className="rf-sm-controls">
            <select
              aria-label="Statement currency"
              value={selectedCurrency}
              onChange={e => setSelectedCurrency(e.target.value)}
              className="rf-sm-select"
            >
              <option value="NGN">NGN (₦)</option>
              <option value="KES">KES (KSh)</option>
              <option value="GHS">GHS (GH₵)</option>
              <option value="ZAR">ZAR (R)</option>
              <option value="USD">USD ($)</option>
            </select>

            <select
              aria-label="Statement period"
              value={selectedPeriod}
              onChange={e => setSelectedPeriod(e.target.value as PeriodOption)}
              className="rf-sm-select"
            >
              <option value="MTD">Aug 2026 (MTD)</option>
              <option value="LAST_MONTH">Jul 2026</option>
              <option value="Q2_2026">Q2 2026</option>
              <option value="YTD_2026">2026 YTD</option>
              <option value="LIFETIME">All time</option>
            </select>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={isExportingCsv}
              className="rf-btn rf-btn-secondary rf-btn-sm"
              title="Export CSV"
            >
              <Download size={14} />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="rf-btn rf-btn-primary rf-btn-sm"
              title="Print or save as PDF"
            >
              <Printer size={14} />
              <span>PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rf-sm-close"
              aria-label="Close statement"
            >
              <X size={16} />
            </button>
          </div>
        </header>

        {/* Scrollable Printable Statement */}
        <div ref={printRef} id="rf-printable-statement" className="rf-sm-body">
          {/* Letterhead */}
          <div className="rf-sm-letterhead">
            <div>
              <RefeirLogo size="md" isLight={isDark} showTagline={false} />
              <div className="rf-sm-entity">
                Refeir Technologies Ltd. • RC-1892044 • FIRS 24891023-0001
                <br />
                Lagos • Nairobi • Accra • London
              </div>
            </div>

            <div className="rf-sm-meta">
              <span className="rf-sm-badge">Audited statement</span>
              <div className="rf-sm-ref">{summary.statementNumber}</div>
              <div className="rf-sm-date">Issued {summary.generatedAt}</div>
            </div>
          </div>

          {/* Account & Tax Info */}
          <div className="rf-sm-info">
            <div>
              <div className="rf-sm-info-label">Account holder</div>
              <div className="rf-sm-info-val">
                {user ? `${user.first_name} ${user.last_name}`.trim() : 'Refeir User'}
              </div>
              <div className="rf-sm-info-sub">
                {user?.active_role || 'TALENT'} • {user?.id || 'user'}
              </div>
            </div>

            <div>
              <div className="rf-sm-info-label">Tax residency</div>
              <div className="rf-sm-info-val">
                {country} ({taxJurisdiction.tax_authority.split('(')[0].trim()})
              </div>
              <div className="rf-sm-info-sub">
                {country === 'Nigeria' ? 'FIRS / LIRS' : 'Cross-border treaty'}
              </div>
            </div>

            <div>
              <div className="rf-sm-info-label">Tax ID</div>
              <div className="rf-sm-info-val rf-sm-mono">{taxIdDisplay}</div>
              <div className="rf-sm-info-sub" style={{ color: 'var(--rf-green)', fontWeight: 600 }}>
                Verified
              </div>
            </div>
          </div>

          {/* 5-Stat Summary */}
          <div className="rf-sm-stats">
            <div className="rf-sm-stat">
              <div className="rf-sm-stat-label">Opening</div>
              <div className="rf-sm-stat-val">
                {formatMoney(createMoney(summary.openingBalance, selectedCurrency))}
              </div>
            </div>

            <div className="rf-sm-stat">
              <div className="rf-sm-stat-label">Credits</div>
              <div className="rf-sm-stat-val is-in">
                {formatMoney(createMoney(summary.totalCredits, selectedCurrency))}
              </div>
            </div>

            <div className="rf-sm-stat">
              <div className="rf-sm-stat-label">Debits</div>
              <div className="rf-sm-stat-val">
                {formatMoney(createMoney(summary.totalDebits, selectedCurrency))}
              </div>
            </div>

            <div className="rf-sm-stat">
              <div className="rf-sm-stat-label">Taxes &amp; WHT</div>
              <div className="rf-sm-stat-val">
                {formatMoney(createMoney(summary.totalWht + summary.totalVat, selectedCurrency))}
              </div>
            </div>

            <div className="rf-sm-stat is-highlight">
              <div className="rf-sm-stat-label">Closing balance</div>
              <div className="rf-sm-stat-val">
                {formatMoney(createMoney(summary.closingBalance, selectedCurrency))}
              </div>
            </div>
          </div>

          {/* Transactions */}
          <div>
            <div className="rf-sm-section-head">
              <h3 className="rf-sm-h3">Activity</h3>
              <span className="rf-sm-count">{ledgerItems.length} entries</span>
            </div>

            <div className="rf-sm-table-wrap">
              <table className="rf-sm-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th style={{ textAlign: 'right' }}>Tax</th>
                    <th style={{ textAlign: 'right' }}>Amount</th>
                    <th style={{ textAlign: 'right' }}>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {ledgerItems.map(item => (
                    <tr key={item.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 600 }}>{item.date_formatted}</div>
                        <div className="rf-sm-tx-meta rf-sm-mono">{item.reference_code}</div>
                      </td>
                      <td>
                        <div className="rf-sm-tx-desc">{item.description}</div>
                        {item.counterparty && (
                          <div className="rf-sm-tx-meta">{item.counterparty}</div>
                        )}
                      </td>
                      <td style={{ textAlign: 'right', color: 'var(--rf-slate-400)', whiteSpace: 'nowrap' }}>
                        {item.wht_amount && item.wht_amount.amount_minor > 0
                          ? `WHT ${formatMoney(item.wht_amount)}`
                          : item.vat_amount && item.vat_amount.amount_minor > 0
                            ? `VAT ${formatMoney(item.vat_amount)}`
                            : '—'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <span className={`rf-sm-amt ${item.type === 'CREDIT' ? 'is-in' : 'is-out'}`}>
                          {item.type === 'CREDIT' ? '+' : '−'}
                          {formatMoney(item.amount)}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }} className="rf-sm-mono">
                        <strong>{formatMoney(item.balance_after)}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <ul className="rf-sm-cards">
              {ledgerItems.map(item => (
                <li key={item.id} className="rf-sm-card">
                  <div style={{ minWidth: 0 }}>
                    <div className="rf-sm-tx-desc">{item.description}</div>
                    <div className="rf-sm-tx-meta">
                      {item.date_formatted} • {item.reference_code}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div className={`rf-sm-amt ${item.type === 'CREDIT' ? 'is-in' : 'is-out'}`}>
                      {item.type === 'CREDIT' ? '+' : '−'}
                      {formatMoney(item.amount)}
                    </div>
                    <div className="rf-sm-tx-meta rf-sm-mono">
                      Bal {formatMoney(item.balance_after)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Compliance Note */}
          <div className="rf-sm-note">
            <Shield size={15} />
            <span>
              {taxJurisdiction.compliance_notes} Transfers are settled under CBN guidelines and applicable double taxation treaties.
            </span>
          </div>

          {/* Verification Seal */}
          <div className="rf-sm-seal">
            <div>
              <div className="rf-sm-verify">
                <CheckCircle2 size={15} />
                <span>Verified audit hash</span>
              </div>
              <div className="rf-sm-tx-meta rf-sm-mono" style={{ wordBreak: 'break-all' }}>
                {summary.digitalHash}
              </div>
            </div>

            <div className="rf-sm-qr">
              <div className="rf-sm-qr-box" aria-hidden="true">
                <QrCode size={24} />
              </div>
              <div>
                <div style={{ fontSize: '0.8125rem', fontWeight: 700 }}>Refeir Treasury</div>
                <div className="rf-sm-tx-meta">Reconciled statement</div>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Footer (Hidden in Print) */}
        <footer className="rf-sm-foot rf-no-print">
          {onOpenTaxSettings ? (
            <button
              type="button"
              onClick={onOpenTaxSettings}
              className="rf-btn rf-btn-ghost rf-btn-sm"
              style={{ gap: '0.35rem', color: 'var(--rf-green)' }}
            >
              <Percent size={14} />
              <span>Edit tax info</span>
            </button>
          ) : (
            <span className="rf-sm-tx-meta">
              Tax ID: <strong>{taxIdDisplay}</strong> ({country})
            </span>
          )}

          <div className="rf-sm-foot-actions">
            <button type="button" onClick={onClose} className="rf-btn rf-btn-secondary rf-btn-sm">
              Close
            </button>
            <button type="button" onClick={handlePrint} className="rf-btn rf-btn-primary rf-btn-sm">
              <Download size={14} />
              <span>Download PDF</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
