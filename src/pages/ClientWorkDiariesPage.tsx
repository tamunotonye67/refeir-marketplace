import React, { useState } from 'react';
import { Calendar, Check, ChevronDown, ChevronLeft, ChevronUp } from 'lucide-react';

interface ClientWorkDiariesPageProps {
  onNavigate?: (path: string) => void;
}

const DATE_OPTIONS = ['Dec 10, 2026', 'Dec 9, 2026', 'Dec 8, 2026', 'Dec 7, 2026'];

export const ClientWorkDiariesPage: React.FC<ClientWorkDiariesPageProps> = () => {
  const [dateIdx, setDateIdx] = useState(0);
  const [dateOpen, setDateOpen] = useState(false);

  const [talentFilter, setTalentFilter] = useState('All talents');
  const [talentOpen, setTalentOpen] = useState(false);

  const [activityFilter, setActivityFilter] = useState('All activities');
  const [activityOpen, setActivityOpen] = useState(false);

  const [sortOrder, setSortOrder] = useState<'Newest' | 'Oldest' | 'Most active'>('Newest');
  const [sortOpen, setSortOpen] = useState(false);

  const closeAllDropdowns = () => {
    setDateOpen(false);
    setTalentOpen(false);
    setActivityOpen(false);
    setSortOpen(false);
  };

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
            margin: '0 0 1.45rem',
            fontSize: 'clamp(1.5rem, 1.25rem + 1vw, 2rem)',
            fontWeight: 600,
            letterSpacing: '-0.02em',
          }}
        >
          All work diaries
        </h1>

        {/* Controls Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.85rem',
            marginBottom: '1.35rem',
          }}
        >
          {/* Left: Previous Day Arrow + Date Picker */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: '0 1 auto', minWidth: 0, maxWidth: '100%' }}>
            <button
              type="button"
              aria-label="Previous day"
              onClick={() => {
                closeAllDropdowns();
                setDateIdx(i => (i + 1) % DATE_OPTIONS.length);
              }}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                border: 0,
                background: 'transparent',
                color: 'var(--rf-cream)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <ChevronLeft size={17} />
            </button>

            <div style={{ position: 'relative', flex: '1 1 min(100%, 175px)', maxWidth: '210px', minWidth: 0 }}>
              <input
                type="text"
                readOnly
                value={DATE_OPTIONS[dateIdx]}
                aria-label="Work diary date"
                onClick={() => {
                  const next = !dateOpen;
                  closeAllDropdowns();
                  setDateOpen(next);
                }}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '0.54rem 2.25rem 0.54rem 0.85rem',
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
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--rf-slate-400)',
                  pointerEvents: 'none',
                }}
              />

              {dateOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    left: 0,
                    minWidth: '185px',
                    maxWidth: 'calc(100vw - 2rem)',
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '12px',
                    boxShadow: '0 16px 38px rgba(15, 23, 42, 0.16)',
                    padding: '0.35rem',
                    zIndex: 35,
                  }}
                >
                  {DATE_OPTIONS.map((d, idx) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        setDateIdx(idx);
                        setDateOpen(false);
                      }}
                      style={{
                        width: '100%',
                        border: 0,
                        background: dateIdx === idx ? 'var(--rf-bg-deep)' : 'transparent',
                        textAlign: 'left',
                        padding: '0.5rem 0.7rem',
                        borderRadius: '8px',
                        fontFamily: 'inherit',
                        fontSize: '0.86rem',
                        fontWeight: dateIdx === idx ? 600 : 400,
                        color: 'var(--rf-cream)',
                        cursor: 'pointer',
                      }}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: All talents, All activities, Sort */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              flex: '1 1 min(100%, 320px)',
              justifyContent: 'flex-end',
              maxWidth: '100%',
              minWidth: 0,
            }}
          >
            {/* All talents */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => {
                  const next = !talentOpen;
                  closeAllDropdowns();
                  setTalentOpen(next);
                }}
                style={{
                  minWidth: '165px',
                  padding: '0.54rem 0.85rem',
                  borderRadius: '10px',
                  border: '1px solid var(--rf-navy-border)',
                  background: 'var(--rf-bg-card)',
                  color: talentFilter === 'All talents' ? 'var(--rf-slate-400)' : 'var(--rf-cream)',
                  fontFamily: 'inherit',
                  fontSize: '0.88rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                {talentFilter}
              </button>

              {talentOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    left: 0,
                    minWidth: '190px',
                    maxWidth: 'calc(100vw - 2rem)',
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '12px',
                    boxShadow: '0 16px 38px rgba(15, 23, 42, 0.16)',
                    padding: '0.4rem 0',
                    zIndex: 35,
                  }}
                >
                  {['All talents', 'Active hourly talent'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setTalentFilter(opt);
                        setTalentOpen(false);
                      }}
                      style={{
                        width: '100%',
                        border: 0,
                        background: 'transparent',
                        padding: '0.55rem 0.85rem',
                        textAlign: 'left',
                        fontFamily: 'inherit',
                        fontSize: '0.88rem',
                        color: 'var(--rf-cream)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                    >
                      <span style={{ width: '16px', display: 'inline-flex', justifyContent: 'center' }}>
                        {talentFilter === opt && <Check size={14} />}
                      </span>
                      <span>{opt}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* All activities */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => {
                  const next = !activityOpen;
                  closeAllDropdowns();
                  setActivityOpen(next);
                }}
                style={{
                  minWidth: '165px',
                  padding: '0.54rem 0.85rem',
                  borderRadius: '10px',
                  border: '1px solid var(--rf-navy-border)',
                  background: 'var(--rf-bg-card)',
                  color: activityFilter === 'All activities' ? 'var(--rf-slate-400)' : 'var(--rf-cream)',
                  fontFamily: 'inherit',
                  fontSize: '0.88rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                {activityFilter}
              </button>

              {activityOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    left: 0,
                    minWidth: '195px',
                    maxWidth: 'calc(100vw - 2rem)',
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '12px',
                    boxShadow: '0 16px 38px rgba(15, 23, 42, 0.16)',
                    padding: '0.4rem 0',
                    zIndex: 35,
                  }}
                >
                  {['All activities', 'Tracked screenshots', 'Manual hours', 'Low activity'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setActivityFilter(opt);
                        setActivityOpen(false);
                      }}
                      style={{
                        width: '100%',
                        border: 0,
                        background: 'transparent',
                        padding: '0.55rem 0.85rem',
                        textAlign: 'left',
                        fontFamily: 'inherit',
                        fontSize: '0.88rem',
                        color: 'var(--rf-cream)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                    >
                      <span style={{ width: '16px', display: 'inline-flex', justifyContent: 'center' }}>
                        {activityFilter === opt && <Check size={14} />}
                      </span>
                      <span>{opt}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Newest sort dropdown */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => {
                  const next = !sortOpen;
                  closeAllDropdowns();
                  setSortOpen(next);
                }}
                aria-expanded={sortOpen}
                style={{
                  minWidth: '155px',
                  padding: '0.54rem 0.85rem',
                  borderRadius: '10px',
                  border: sortOpen ? '1.5px solid var(--rf-cream)' : '1px solid var(--rf-navy-border)',
                  background: 'var(--rf-bg-card)',
                  color: 'var(--rf-cream)',
                  fontFamily: 'inherit',
                  fontSize: '0.88rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.65rem',
                  cursor: 'pointer',
                }}
              >
                <span>{sortOrder}</span>
                {sortOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>

              {sortOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    minWidth: '175px',
                    maxWidth: 'calc(100vw - 2rem)',
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '12px',
                    boxShadow: '0 16px 38px rgba(15, 23, 42, 0.16)',
                    padding: '0.4rem 0',
                    zIndex: 35,
                  }}
                >
                  {(['Newest', 'Oldest', 'Most active'] as const).map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSortOrder(opt);
                        setSortOpen(false);
                      }}
                      style={{
                        width: '100%',
                        border: 0,
                        background: 'transparent',
                        padding: '0.55rem 0.85rem',
                        textAlign: 'left',
                        fontFamily: 'inherit',
                        fontSize: '0.88rem',
                        color: 'var(--rf-cream)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                    >
                      <span style={{ width: '16px', display: 'inline-flex', justifyContent: 'center' }}>
                        {sortOrder === opt && <Check size={14} />}
                      </span>
                      <span>{opt}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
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
            No records to show
          </h2>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--rf-slate-400)' }}>
            Try changing your search terms or filter settings.
          </p>
        </div>
      </div>
    </div>
  );
};
