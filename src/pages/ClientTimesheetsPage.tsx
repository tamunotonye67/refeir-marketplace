import React, { useState } from 'react';
import { Calendar, Eye } from 'lucide-react';
import { FilterIcon } from '../components/common/FilterIcon';

interface ClientTimesheetsPageProps {
  onNavigate?: (path: string) => void;
}

const DATE_PRESETS = [
  'Dec 7, 2026 - Dec 10, 2026',
  'Nov 30, 2026 - Dec 6, 2026',
  'Nov 10, 2026 - Dec 10, 2026',
  'All time',
];

export const ClientTimesheetsPage: React.FC<ClientTimesheetsPageProps> = () => {
  const [dateRange, setDateRange] = useState(DATE_PRESETS[0]);
  const [showDatePresets, setShowDatePresets] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showDisplaySettings, setShowDisplaySettings] = useState(false);
  const [timeFilter, setTimeFilter] = useState<'ALL' | 'TRACKED' | 'MANUAL'>('ALL');
  const [showMemos, setShowMemos] = useState(true);
  const [showAmounts, setShowAmounts] = useState(true);

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 72px)',
        background: 'var(--rf-navy)',
        color: 'var(--rf-cream)',
        padding: 'clamp(1.25rem, 3vw, 2.25rem) clamp(1rem, 3vw, 2.5rem) 3.5rem',
      }}
    >
      <div style={{ maxWidth: '1120px', margin: '0 auto', width: '100%' }}>
        <h1
          style={{
            margin: '0 0 1.25rem',
            fontSize: 'clamp(1.5rem, 1.25rem + 1vw, 2rem)',
            fontWeight: 600,
            letterSpacing: '-0.02em',
          }}
        >
          Timesheets
        </h1>

        {/* Controls */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label
            htmlFor="rf-ts-date-range"
            style={{
              display: 'block',
              fontSize: '0.84rem',
              fontWeight: 500,
              color: 'var(--rf-cream)',
              marginBottom: '0.45rem',
            }}
          >
            Date range
          </label>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            {/* Date range input + presets */}
            <div style={{ position: 'relative', flex: '1 1 min(100%, 260px)', maxWidth: '300px', minWidth: 0 }}>
              <input
                id="rf-ts-date-range"
                type="text"
                readOnly
                value={dateRange}
                onClick={() => {
                  setShowDatePresets(v => !v);
                  setShowDisplaySettings(false);
                }}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '0.56rem 2.3rem 0.56rem 0.9rem',
                  borderRadius: '10px',
                  border: '1px solid var(--rf-navy-border)',
                  background: 'var(--rf-bg-card)',
                  color: 'var(--rf-cream)',
                  fontFamily: 'inherit',
                  fontSize: '16px',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              />
              <Calendar
                size={16}
                style={{
                  position: 'absolute',
                  right: '0.8rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--rf-slate-400)',
                  pointerEvents: 'none',
                }}
              />

              {showDatePresets && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    left: 0,
                    minWidth: '240px',
                    maxWidth: 'calc(100vw - 2rem)',
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '12px',
                    boxShadow: '0 16px 38px rgba(15, 23, 42, 0.16)',
                    padding: '0.4rem',
                    zIndex: 35,
                  }}
                >
                  {DATE_PRESETS.map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setDateRange(preset);
                        setShowDatePresets(false);
                      }}
                      style={{
                        width: '100%',
                        border: 0,
                        background: dateRange === preset ? 'var(--rf-bg-deep)' : 'transparent',
                        textAlign: 'left',
                        padding: '0.52rem 0.75rem',
                        borderRadius: '8px',
                        fontFamily: 'inherit',
                        fontSize: '0.86rem',
                        fontWeight: dateRange === preset ? 600 : 400,
                        color: 'var(--rf-cream)',
                        cursor: 'pointer',
                      }}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Filters button */}
            <button
              type="button"
              onClick={() => {
                setShowFilters(v => !v);
                setShowDatePresets(false);
                setShowDisplaySettings(false);
              }}
              aria-expanded={showFilters}
              style={{
                border: '1px solid var(--rf-navy-border)',
                borderRadius: '10px',
                background: 'var(--rf-bg-card)',
                color: '#108a00',
                fontFamily: 'inherit',
                fontSize: '0.88rem',
                fontWeight: 600,
                padding: '0.56rem 1rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                cursor: 'pointer',
              }}
            >
              <FilterIcon size={16} />
              <span>Filters</span>
            </button>

            {/* Display settings button + popover */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => {
                  setShowDisplaySettings(v => !v);
                  setShowDatePresets(false);
                }}
                aria-expanded={showDisplaySettings}
                style={{
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: '10px',
                  background: 'var(--rf-bg-card)',
                  color: '#108a00',
                  fontFamily: 'inherit',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  padding: '0.56rem 1rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  cursor: 'pointer',
                }}
              >
                <Eye size={15} />
                <span>Display settings</span>
              </button>

              {showDisplaySettings && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    left: 0,
                    minWidth: '215px',
                    maxWidth: 'calc(100vw - 2rem)',
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '12px',
                    boxShadow: '0 16px 38px rgba(15, 23, 42, 0.16)',
                    padding: '0.75rem 0.9rem',
                    zIndex: 35,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.6rem',
                  }}
                >
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.86rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={showMemos}
                      onChange={e => setShowMemos(e.target.checked)}
                      style={{ accentColor: '#108a00' }}
                    />
                    <span>Show memo notes</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.86rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={showAmounts}
                      onChange={e => setShowAmounts(e.target.checked)}
                      style={{ accentColor: '#108a00' }}
                    />
                    <span>Show hourly amounts</span>
                  </label>
                </div>
              )}
            </div>
          </div>

          {showFilters && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
                marginTop: '0.85rem',
              }}
            >
              {(
                [
                  { id: 'ALL', label: 'All entries' },
                  { id: 'TRACKED', label: 'Tracked time' },
                  { id: 'MANUAL', label: 'Manual time' },
                ] as const
              ).map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTimeFilter(opt.id)}
                  style={{
                    border: timeFilter === opt.id ? '1px solid #108a00' : '1px solid var(--rf-navy-border)',
                    borderRadius: '999px',
                    background: timeFilter === opt.id ? '#108a00' : 'var(--rf-bg-card)',
                    color: timeFilter === opt.id ? '#ffffff' : 'var(--rf-cream)',
                    padding: '0.38rem 0.9rem',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Empty State */}
        <div
          style={{
            background: 'var(--rf-bg-deep)',
            borderRadius: '16px',
            padding: 'clamp(3rem, 7vw, 5.25rem) 1.25rem',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            width="104"
            height="104"
            viewBox="0 0 104 104"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            style={{ marginBottom: '1.15rem', maxWidth: '100%', height: 'auto' }}
          >
            {/* Document */}
            <path
              d="M28 18H56L68 30V72C68 74.2 66.2 76 64 76H28C25.8 76 24 74.2 24 72V22C24 19.8 25.8 18 28 18Z"
              fill="#E2E8F0"
              stroke="#CBD5E1"
              strokeWidth="1.2"
            />
            <path d="M56 18V30H68" fill="#CBD5E1" />
            {/* Magnifying glass */}
            <circle cx="56" cy="56" r="16" fill="#DCFCE7" stroke="#108A00" strokeWidth="3.5" />
            <path d="M68 68L82 82" stroke="#9A3412" strokeWidth="5.5" strokeLinecap="round" />
            {/* Red X inside lens */}
            <path
              d="M50.5 50.5L61.5 61.5M61.5 50.5L50.5 61.5"
              stroke="#EF4444"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </svg>

          <h2
            style={{
              margin: '0 0 0.45rem',
              fontSize: 'clamp(1.25rem, 1.05rem + 0.7vw, 1.5rem)',
              fontWeight: 600,
              color: 'var(--rf-cream)',
            }}
          >
            No entries found
          </h2>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--rf-slate-400)' }}>
            Try changing the date range.
          </p>
        </div>
      </div>
    </div>
  );
};
