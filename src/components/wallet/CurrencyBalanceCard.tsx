import React from 'react';
import { WalletCurrencyBalance } from '../../types';
import { formatMoney, SUPPORTED_CURRENCIES } from '../../data/currencies';

interface CurrencyBalanceCardProps {
  balance: WalletCurrencyBalance;
  selected?: boolean;
  onSelect: (currency: string) => void;
}

export const CurrencyBalanceCard: React.FC<CurrencyBalanceCardProps> = ({
  balance,
  selected = false,
  onSelect
}) => {
  const config = SUPPORTED_CURRENCIES[balance.currency];
  const symbol = config?.symbol || balance.currency;
  const name = config?.name || balance.currency;
  const hasPending = balance.pending_minor > 0;
  const hasProcessing = balance.processing_minor > 0;

  return (
    <button
      type="button"
      onClick={() => onSelect(balance.currency)}
      className={`rf-wl-ccy ${selected ? 'is-selected' : ''}`}
      aria-pressed={selected}
    >
      <div className="rf-wl-ccy-head">
        <span className="rf-wl-ccy-symbol" aria-hidden="true">
          {symbol}
        </span>
        <div>
          <div className="rf-wl-ccy-code">{balance.currency}</div>
          <div className="rf-wl-ccy-name">{name}</div>
        </div>
      </div>

      <div className="rf-wl-ccy-amount">
        {formatMoney({ amount_minor: balance.available_minor, currency: balance.currency })}
      </div>

      <div className="rf-wl-ccy-meta">
        <span>
          {hasPending
            ? `Pending: ${formatMoney({ amount_minor: balance.pending_minor, currency: balance.currency })}`
            : 'No pending holds'}
        </span>
        <span>
          {hasProcessing
            ? `In transit: ${formatMoney({ amount_minor: balance.processing_minor, currency: balance.currency })}`
            : 'Available'}
        </span>
      </div>
    </button>
  );
};
