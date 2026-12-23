import React, { useState } from 'react';
import {
  ArrowUp,
  Award,
  Check,
  ChevronDown,
  Crown,
  HelpCircle,
  Info,
  Star,
  X,
} from 'lucide-react';
import { useNotification } from '../context/NotificationContext';
import '../styles/talent-stats.css';

interface TalentStatsPageProps {
  onNavigate: (path: string) => void;
}

type RangeKey = '7d' | '30d' | '90d' | '2026';
type BadgeKey = 'RISING_TALENT' | 'TOP_RATED' | 'TOP_RATED_PLUS' | 'EXPERT_VETTED';

const RANGE_LABELS: Record<RangeKey, string> = {
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
  '2026': '2026',
};

export const TalentStatsPage: React.FC<TalentStatsPageProps> = ({ onNavigate }) => {
  const { showToast } = useNotification();

  const [proposalsRange, setProposalsRange] = useState<RangeKey>('7d');
  const [proposalsRangeOpen, setProposalsRangeOpen] = useState(false);

  const [profileRange, setProfileRange] = useState<RangeKey>('7d');
  const [profileRangeOpen, setProfileRangeOpen] = useState(false);
  const [profileMetricTab, setProfileMetricTab] = useState<'VIEWS' | 'INVITES' | 'IMPRESSIONS'>('VIEWS');

  const [showScorePopover, setShowScorePopover] = useState(false);
  const [showBadgesModal, setShowBadgesModal] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<BadgeKey>('RISING_TALENT');

  const renderRangeDropdown = (
    value: RangeKey,
    open: boolean,
    setOpen: React.Dispatch<React.SetStateAction<boolean>>,
    onChange: (r: RangeKey) => void
  ) => (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        style={{
          appearance: 'none',
          background: 'var(--rf-bg-card)',
          border: '1px solid var(--rf-bg-card-border)',
          borderRadius: '10px',
          padding: '0.45rem 0.85rem',
          fontSize: '0.84375rem',
          fontWeight: 500,
          color: 'var(--rf-cream)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.65rem',
          cursor: 'pointer',
        }}
      >
        <span>{RANGE_LABELS[value]}</span>
        <ChevronDown size={15} />
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            right: 0,
            zIndex: 30,
            width: '170px',
            background: 'var(--rf-bg-card)',
            border: '1px solid var(--rf-bg-card-border)',
            borderRadius: '12px',
            boxShadow: '0 14px 32px -8px rgba(15, 23, 42, 0.16)',
            padding: '0.4rem',
          }}
        >
          {(Object.keys(RANGE_LABELS) as RangeKey[]).map(key => (
            <button
              key={key}
              type="button"
              onClick={() => {
                onChange(key);
                setOpen(false);
              }}
              style={{
                width: '100%',
                appearance: 'none',
                background: 'transparent',
                border: 'none',
                borderRadius: '8px',
                padding: '0.5rem 0.65rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.875rem',
                color: 'var(--rf-cream)',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <span style={{ width: '16px', display: 'inline-grid', placeItems: 'center' }}>
                {value === key && <Check size={14} />}
              </span>
              <span>{RANGE_LABELS[key]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="rf-container rf-ts-page">
      <h1 className="rf-ts-title">My stats</h1>
      <p className="rf-ts-sub">
        View proposal history, earnings, profile analytics, and your Job Success Score.
      </p>
      <p className="rf-ts-muted-note">
        Stats are not updated in real-time and may take up to 24 hours to reflect recent activity.
      </p>

      <div className="rf-ts-grid">
        {/* LEFT COLUMN */}
        <div className="rf-ts-col">
          {/* 12-month earnings */}
          <div className="rf-ts-card">
            <div className="rf-ts-card-head">
              <div>
                <h2 className="rf-ts-card-title">12-month earnings</h2>
                <div style={{ marginTop: '0.75rem' }}>
                  <button
                    type="button"
                    className="rf-ts-link"
                    onClick={() => onNavigate('/wallet?tab=transactions')}
                  >
                    Transaction history
                  </button>
                </div>
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 600, color: 'var(--rf-cream)' }}>$0</div>
            </div>
          </div>

          {/* Job Success Score */}
          <div className="rf-ts-card">
            <div className="rf-ts-card-head" style={{ alignItems: 'center' }}>
              <div style={{ maxWidth: '280px' }}>
                <h2 className="rf-ts-card-title">
                  <span>Job Success Score</span>
                  <HelpCircle size={16} color="var(--rf-slate-300)" />
                </h2>
                <p style={{ margin: '0.65rem 0 1rem', fontSize: '0.84375rem', color: 'var(--rf-slate-200)', lineHeight: 1.5 }}>
                  Leverage Job Success insights to help you learn how to earn or regain a score.
                </p>
                <button
                  type="button"
                  className="rf-btn rf-btn-secondary rf-btn-sm"
                  onClick={() => onNavigate('/talent/analytics')}
                >
                  View insights
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                <div className="rf-ts-ring">-</div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84375rem', color: 'var(--rf-cream)' }}>
                  <span>No score</span>
                  <button
                    type="button"
                    aria-label="Why no score?"
                    onClick={() => setShowScorePopover(v => !v)}
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'grid', placeItems: 'center', color: 'var(--rf-cream)' }}
                  >
                    <HelpCircle size={16} />
                  </button>
                </div>
              </div>
            </div>

            {showScorePopover && (
              <div
                style={{
                  position: 'absolute',
                  right: '1rem',
                  bottom: '-4.25rem',
                  zIndex: 25,
                  maxWidth: '340px',
                  background: 'var(--rf-bg-card)',
                  border: '1px solid var(--rf-bg-card-border)',
                  borderRadius: '12px',
                  padding: '0.9rem 1rem',
                  boxShadow: '0 16px 36px -8px rgba(15, 23, 42, 0.18)',
                  display: 'flex',
                  gap: '0.75rem',
                  fontSize: '0.8125rem',
                  color: 'var(--rf-cream)',
                  lineHeight: 1.5,
                }}
              >
                <div>
                  You need more work to establish a Job Success Score or your number of eligible jobs has dropped below 2.{' '}
                  <button
                    type="button"
                    className="rf-ts-link"
                    style={{ fontSize: 'inherit' }}
                    onClick={() => onNavigate('/help')}
                  >
                    See how score ranges are defined.
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setShowScorePopover(false)}
                  aria-label="Close"
                  style={{ background: 'none', border: 'none', padding: 0, color: 'var(--rf-slate-300)', cursor: 'pointer', alignSelf: 'flex-start' }}
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          {/* Profile metrics */}
          <div className="rf-ts-card">
            <div className="rf-ts-card-head" style={{ alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                <h2 className="rf-ts-card-title">Profile metrics</h2>
                <span style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)' }}>7 days ago</span>
              </div>
              {renderRangeDropdown(profileRange, profileRangeOpen, setProfileRangeOpen, setProfileRange)}
            </div>

            <div className="rf-ts-tabs" role="tablist">
              {(
                [
                  { id: 'VIEWS', label: 'Profile views' },
                  { id: 'INVITES', label: 'Invites' },
                  { id: 'IMPRESSIONS', label: 'Impressions and clicks' },
                ] as const
              ).map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={profileMetricTab === tab.id}
                  className={`rf-ts-tab ${profileMetricTab === tab.id ? 'is-active' : ''}`}
                  onClick={() => setProfileMetricTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={{ fontSize: '1.35rem', fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.85rem' }}>
              {profileMetricTab === 'VIEWS'
                ? '0 profile views'
                : profileMetricTab === 'INVITES'
                  ? '0 invites'
                  : '0 impressions and 0 clicks*'}
            </div>

            <svg viewBox="0 0 460 155" width="100%" style={{ display: 'block' }} role="img" aria-label="Profile metrics chart">
              {[
                { label: '6', y: 16 },
                { label: '3', y: 72 },
                { label: '0', y: 128 },
              ].map(t => (
                <g key={t.label}>
                  <line x1="24" y1={t.y} x2="450" y2={t.y} stroke="rgba(148, 163, 184, 0.25)" strokeWidth="1" />
                  <text x="4" y={t.y + 4} fontSize="11" fill="var(--rf-slate-400)">{t.label}</text>
                </g>
              ))}
              <line x1="24" y1="128" x2="450" y2="128" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
              {['Dec 16', 'Dec 17', 'Dec 18', 'Dec 19', 'Dec 20', 'Dec 21', 'Dec 22'].map((d, i) => (
                <text key={d} x={44 + i * 64} y="148" fontSize="10.5" fill="var(--rf-slate-400)" textAnchor="middle">
                  {d}
                </text>
              ))}
            </svg>

            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: '0.75rem', fontSize: '0.8125rem', color: 'var(--rf-slate-200)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {profileMetricTab === 'IMPRESSIONS' ? (
                  <>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#60A5FA', display: 'inline-block' }} />
                      <span>Impressions</span>
                      <HelpCircle size={13} />
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#2563EB', display: 'inline-block' }} />
                      <span>Clicks</span>
                    </span>
                  </>
                ) : (
                  <>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#60A5FA', display: 'inline-block' }} />
                      <span>Open for work badge is off</span>
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#2563EB', display: 'inline-block' }} />
                      <span>Open for work badge is on</span>
                    </span>
                  </>
                )}
              </div>

              <button type="button" className="rf-ts-link" onClick={() => onNavigate('/account/profile')}>
                My profile
              </button>
            </div>

            {profileMetricTab === 'IMPRESSIONS' && (
              <p style={{ margin: '0.65rem 0 0', fontSize: '0.75rem', color: 'var(--rf-slate-300)' }}>
                *This graph only shows impressions and clicks while you boosted your profile.
              </p>
            )}

            <div className="rf-ts-info-banner">
              <Info size={16} color="#2563EB" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>
                With the{' '}
                <button type="button" className="rf-ts-link" style={{ fontSize: 'inherit' }} onClick={() => onNavigate('/jobs')}>
                  availability badge
                </button>
                , you can signal to clients that you&apos;re ready for new work now.
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="rf-ts-col">
          {/* Proposals */}
          <div className="rf-ts-card">
            <div className="rf-ts-card-head" style={{ alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                <h2 className="rf-ts-card-title">Proposals</h2>
                <span style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)' }}>9 months ago</span>
              </div>
              {renderRangeDropdown(proposalsRange, proposalsRangeOpen, setProposalsRangeOpen, setProposalsRange)}
            </div>

            <div style={{ fontSize: '1.35rem', fontWeight: 600, color: 'var(--rf-cream)', margin: '0.5rem 0 1rem' }}>
              0 proposals sent
            </div>

            {['proposals sent', 'were viewed', 'interviews', 'hires'].map(label => (
              <div key={label} className="rf-ts-funnel-row">
                <div className="rf-ts-funnel-line">
                  <span className="rf-ts-funnel-marker" />
                </div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-200)' }}>
                  <strong style={{ color: 'var(--rf-cream)' }}>0</strong> {label}
                </div>
              </div>
            ))}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem', fontSize: '0.8125rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '1rem', color: 'var(--rf-slate-200)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#60A5FA', display: 'inline-block' }} />
                  <span>Organic</span>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#2563EB', display: 'inline-block' }} />
                  <span>Boosted</span>
                </span>
              </div>

              <button type="button" className="rf-ts-link" onClick={() => onNavigate('/proposals')}>
                My proposals
              </button>
            </div>

            <div className="rf-ts-info-banner">
              <Info size={16} color="#2563EB" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>
                Refeir has thousands of available jobs. Browse the ones that best suit you and then send your proposal.{' '}
                <button
                  type="button"
                  className="rf-ts-link"
                  style={{ fontSize: 'inherit', fontWeight: 600 }}
                  onClick={() => onNavigate('/jobs?view=search')}
                >
                  Search jobs
                </button>
              </span>
            </div>
          </div>

          {/* Client relationships */}
          <div className="rf-ts-card">
            <div className="rf-ts-card-head" style={{ alignItems: 'center' }}>
              <div style={{ maxWidth: '300px' }}>
                <h2 className="rf-ts-card-title">Client relationships</h2>
                <p style={{ margin: '0.55rem 0 0.85rem', fontSize: '0.84375rem', color: 'var(--rf-slate-200)', lineHeight: 1.5 }}>
                  Client relationships longer than 90 days can positively impact your Job Success Score.
                </p>
                <button type="button" className="rf-ts-link" onClick={() => onNavigate('/help')}>
                  Explore how it works
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.65rem' }}>
                <div className="rf-ts-ring">-</div>
                <div style={{ fontSize: '0.78125rem', color: 'var(--rf-slate-200)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#2563EB', display: 'inline-block' }} />
                    <span>More than 90 days</span>
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#86EFAC', display: 'inline-block' }} />
                    <span>Less than 90 days</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Pair: Connects / Credits + Rising Talent */}
          <div className="rf-ts-bottom-pair">
            <div className="rf-ts-card">
              <h2 className="rf-ts-card-title" style={{ marginBottom: '0.65rem' }}>Credits: 20</h2>
              <p style={{ margin: '0 0 1.15rem', fontSize: '0.84375rem', color: 'var(--rf-slate-200)', lineHeight: 1.45 }}>
                You&apos;ve earned 20 Refeir Credits for this month
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="rf-btn rf-btn-secondary rf-btn-sm"
                  onClick={() => onNavigate('/settings?tab=membership')}
                >
                  Buy more
                </button>
                <button
                  type="button"
                  className="rf-btn rf-btn-secondary rf-btn-sm"
                  onClick={() => showToast('Free Credits', 'Complete your profile and refer peers to earn bonus Refeir Credits.', 'INFO')}
                >
                  Free Credits
                </button>
              </div>
            </div>

            <div className="rf-ts-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '1rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', opacity: 0.45 }}>
                <span
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    background: 'rgba(16, 138, 0, 0.16)',
                    color: '#108a00',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <ArrowUp size={18} />
                </span>
                <span style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--rf-slate-300)' }}>Rising talent</span>
              </div>

              <button
                type="button"
                className="rf-ts-link"
                onClick={() => {
                  setSelectedBadge('RISING_TALENT');
                  setShowBadgesModal(true);
                }}
              >
                Earn Rising talent
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Badges Modal (Screenshots 7, 8, 9) */}
      {showBadgesModal && (
        <div className="rf-modal-backdrop" onClick={() => setShowBadgesModal(false)}>
          <div
            className="rf-modal-content"
            role="dialog"
            aria-modal="true"
            aria-label="Badges requirements"
            onClick={e => e.stopPropagation()}
            style={{ maxWidth: '720px', width: 'min(calc(100vw - 1.5rem), 720px)', padding: '2rem', borderRadius: '18px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.65rem', fontWeight: 700, color: 'var(--rf-cream)' }}>Badges</h2>
              <button
                type="button"
                onClick={() => setShowBadgesModal(false)}
                aria-label="Close"
                style={{ background: 'none', border: 'none', color: 'var(--rf-slate-300)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--rf-slate-200)', lineHeight: 1.5 }}>
              Badges are attached to your profile after you have completed jobs. Select a badge to learn more about the requirements for each.{' '}
              <button type="button" className="rf-ts-link" onClick={() => { setShowBadgesModal(false); onNavigate('/help'); }}>
                Learn more
              </button>
            </p>

            <div className="rf-ts-badges-grid">
              <div className="rf-ts-badge-list">
                <button
                  type="button"
                  className={`rf-ts-badge-btn ${selectedBadge === 'RISING_TALENT' ? 'is-active' : ''}`}
                  onClick={() => setSelectedBadge('RISING_TALENT')}
                >
                  <span style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#108a00', color: '#FFFFFF', display: 'grid', placeItems: 'center' }}>
                    <ArrowUp size={16} />
                  </span>
                  <span>Rising Talent</span>
                </button>

                <button
                  type="button"
                  className={`rf-ts-badge-btn ${selectedBadge === 'TOP_RATED' ? 'is-active' : ''}`}
                  onClick={() => setSelectedBadge('TOP_RATED')}
                >
                  <span style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#2563EB', color: '#FFFFFF', display: 'grid', placeItems: 'center' }}>
                    <Star size={15} fill="#FFFFFF" />
                  </span>
                  <span>Top Rated</span>
                </button>

                <button
                  type="button"
                  className={`rf-ts-badge-btn ${selectedBadge === 'TOP_RATED_PLUS' ? 'is-active' : ''}`}
                  onClick={() => setSelectedBadge('TOP_RATED_PLUS')}
                >
                  <span style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#EC4899', color: '#FFFFFF', display: 'grid', placeItems: 'center' }}>
                    <Award size={15} />
                  </span>
                  <span>Top Rated Plus</span>
                </button>

                <button
                  type="button"
                  className={`rf-ts-badge-btn ${selectedBadge === 'EXPERT_VETTED' ? 'is-active' : ''}`}
                  onClick={() => setSelectedBadge('EXPERT_VETTED')}
                >
                  <span style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#EAB308', color: '#FFFFFF', display: 'grid', placeItems: 'center' }}>
                    <Crown size={15} />
                  </span>
                  <span>Expert-Vetted</span>
                </button>
              </div>

              <div style={{ paddingTop: '0.35rem' }}>
                {selectedBadge === 'RISING_TALENT' && (
                  <>
                    <h3 style={{ margin: '0 0 1rem', fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Requirements for Rising talent
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.90625rem', color: 'var(--rf-cream)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <Check size={16} color="#108a00" />
                        <span>100% complete profile</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <Check size={16} color="#108a00" />
                        <span>No account holds in the last 90 days</span>
                      </div>
                    </div>
                  </>
                )}

                {selectedBadge === 'TOP_RATED' && (
                  <>
                    <h3 style={{ margin: '0 0 1rem', fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Requirements for Top Rated
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.90625rem', color: 'var(--rf-cream)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <X size={16} color="var(--rf-cream)" />
                        <span>At least 90% Job Success Score</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <Check size={16} color="#108a00" />
                        <span>100% complete profile</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <Check size={16} color="#108a00" />
                        <span>No account holds in the last 90 days</span>
                      </div>
                      <div style={{ marginTop: '0.75rem' }}>
                        <div style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '0.25rem' }}>Eligible weeks</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--rf-slate-300)' }}>16 of 16</div>
                      </div>
                    </div>
                  </>
                )}

                {selectedBadge === 'TOP_RATED_PLUS' && (
                  <>
                    <h3 style={{ margin: '0 0 1rem', fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Requirements for Top Rated Plus
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.90625rem', color: 'var(--rf-cream)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <Check size={16} color="#108a00" />
                        <span>Rising Talent or Top Rated status</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <X size={16} color="var(--rf-cream)" />
                        <span>Proven success on large or ongoing contracts</span>
                      </div>
                    </div>
                  </>
                )}

                {selectedBadge === 'EXPERT_VETTED' && (
                  <>
                    <h3 style={{ margin: '0 0 1rem', fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Requirements for Expert-Vetted
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.90625rem', color: 'var(--rf-cream)' }}>
                      <X size={16} color="var(--rf-cream)" />
                      <span>Expert prescreening</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.75rem' }}>
              <button
                type="button"
                onClick={() => setShowBadgesModal(false)}
                style={{
                  appearance: 'none',
                  border: 'none',
                  borderRadius: '9999px',
                  background: '#108a00',
                  color: '#FFFFFF',
                  padding: '0.6rem 1.5rem',
                  fontSize: '0.90625rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
