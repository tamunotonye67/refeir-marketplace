import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  LayoutGrid,
  List,
  Lock,
  Plus,
  ShieldCheck,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { RefeirProModal } from '../components/common/RefeirProModal';
import '../styles/talent-feed-analytics.css';

interface TalentFeedAnalyticsPageProps {
  onNavigate: (path: string) => void;
}

type DateRangeKey = '7d' | '14d' | '30d' | '90d';
type TopSortKey = 'impressions' | 'engagement' | 'saves';

interface FeedPostMetric {
  id: string;
  title: string;
  thumb: string;
  category: string;
  impressions: number;
  engagement: number;
  saves: number;
  ctr: string;
  inquiries: number;
}

const RANGE_LABELS: Record<DateRangeKey, string> = {
  '7d': 'Last 7 days',
  '14d': 'Last 14 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
};

const RANGE_MULTIPLIER: Record<DateRangeKey, number> = {
  '7d': 0.28,
  '14d': 0.54,
  '30d': 1,
  '90d': 2.65,
};

const RANGE_DELTAS: Record<
  DateRangeKey,
  {
    impressions: { pct: number; up: boolean };
    engagement: { pct: number; up: boolean };
    saves: { pct: number; up: boolean };
  }
> = {
  '7d': {
    impressions: { pct: 18, up: true },
    engagement: { pct: 12, up: true },
    saves: { pct: 25, up: true },
  },
  '14d': {
    impressions: { pct: 9, up: true },
    engagement: { pct: 6, up: true },
    saves: { pct: 14, up: true },
  },
  '30d': {
    impressions: { pct: 24, up: true },
    engagement: { pct: 19, up: true },
    saves: { pct: 33, up: true },
  },
  '90d': {
    impressions: { pct: 41, up: true },
    engagement: { pct: 29, up: true },
    saves: { pct: 48, up: true },
  },
};

const BASE_FEED_POSTS: FeedPostMetric[] = [
  {
    id: 'post-1',
    title: 'Senior React & Next.js Fintech Checkout Architecture',
    thumb: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=240&q=80',
    category: 'Frontend & Fintech',
    impressions: 1370,
    engagement: 35,
    saves: 9,
    ctr: '2.55%',
    inquiries: 6,
  },
  {
    id: 'post-2',
    title: 'M-Pesa, Paystack & Cross-Border Escrow API Integration',
    thumb: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=240&q=80',
    category: 'Backend & Payments',
    impressions: 842,
    engagement: 21,
    saves: 4,
    ctr: '2.49%',
    inquiries: 4,
  },
  {
    id: 'post-3',
    title: 'SaaS Product Design System & Mobile Responsive Audit',
    thumb: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=240&q=80',
    category: 'UI/UX Design',
    impressions: 510,
    engagement: 12,
    saves: 3,
    ctr: '2.35%',
    inquiries: 2,
  },
];

const GROW_GUIDES = [
  {
    id: 'guide-1',
    title: 'Create and Boost Job Feed Posts with Refeir Pro',
    duration: '20m',
    bg: '#EDE9FE',
    pills: ['Targeting', 'Skills', 'Escrow', 'Boost'],
    summary:
      'Learn how to structure your talent feed posts with high-intent client keywords, clear milestone pricing, and Pro visibility boosts.',
  },
  {
    id: 'guide-2',
    title: 'Getting Started with Talent Feed Impressions',
    duration: '30m',
    bg: '#EFE7DA',
    pills: ['Feed Rank', 'Client Views'],
    summary:
      'Understand how Refeir surfaces your job feed posts to verified clients in Nigeria, Kenya, Ghana, South Africa, and the diaspora.',
  },
  {
    id: 'guide-3',
    title: 'Understanding Refeir Feed Formats & Portfolios',
    duration: '23m',
    bg: '#C5DB9B',
    pills: ['Case Study', 'Live Demo'],
    summary:
      'Compare case-study thumbnails, milestone packages, and video walkthroughs to maximize client saves and shortlist rates.',
  },
  {
    id: 'guide-4',
    title: 'Converting Feed Views into Escrow Contracts',
    duration: '10m',
    bg: '#F8D4FA',
    pills: ['Hook', 'Scope', 'Trust'],
    summary:
      'Turn profile impressions into funded USD or local-currency milestones using clear deliverables and fast response times.',
  },
];

const formatCompact = (n: number): string => {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(2).replace(/\.00$/, '')}k`;
  }
  return String(n);
};

export const TalentFeedAnalyticsPage: React.FC<TalentFeedAnalyticsPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { servicesList } = useMarketplace();
  const { showToast } = useNotification();

  const isPro = Boolean(currentUser?.is_pro);
  const [demoEnabled, setDemoEnabled] = useState(true);
  const [showProModal, setShowProModal] = useState(false);

  const [dateRange, setDateRange] = useState<DateRangeKey>('30d');
  const [rangeMenuOpen, setRangeMenuOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [sortBy, setSortBy] = useState<TopSortKey>('impressions');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [showFullBreakdown, setShowFullBreakdown] = useState(false);
  const [selectedPost, setSelectedPost] = useState<FeedPostMetric | null>(null);
  const [activeGuide, setActiveGuide] = useState<(typeof GROW_GUIDES)[number] | null>(null);

  const displayName = currentUser
    ? `${currentUser.first_name} ${currentUser.last_name}`.trim()
    : 'Chidi Okonkwo';
  const handle = currentUser?.first_name
    ? `@${currentUser.first_name.toLowerCase().replace(/[^a-z0-9]/g, '')}refeir`
    : '@chidirefeir';
  const initials = displayName
    .split(' ')
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const scaledPosts = useMemo(() => {
    const mult = RANGE_MULTIPLIER[dateRange];
    const ownedServices = servicesList.filter(
      s => s.talent_id === currentUser?.id || (currentUser?.first_name && s.talent_name.includes(currentUser.first_name))
    );

    const posts = BASE_FEED_POSTS.map((post, idx) => {
      const matchedService = ownedServices[idx];
      return {
        ...post,
        title: matchedService ? matchedService.title : post.title,
        impressions: Math.round(post.impressions * mult),
        engagement: Math.max(1, Math.round(post.engagement * mult)),
        saves: Math.max(1, Math.round(post.saves * mult)),
        inquiries: Math.max(1, Math.round(post.inquiries * mult)),
      };
    });

    return posts.sort((a, b) => b[sortBy] - a[sortBy]);
  }, [dateRange, sortBy, servicesList, currentUser]);

  const totals = useMemo(() => {
    return scaledPosts.reduce(
      (acc, item) => ({
        impressions: acc.impressions + item.impressions,
        engagement: acc.engagement + item.engagement,
        saves: acc.saves + item.saves,
      }),
      { impressions: 0, engagement: 0, saves: 0 }
    );
  }, [scaledPosts]);

  const deltas = RANGE_DELTAS[dateRange];
  const canViewAnalytics = isPro || demoEnabled;

  return (
    <div className="rf-container rf-tfa-page">
      {/* Pro Demo Bar (lets user access Pro analytics immediately in demo mode or test the Pro gate) */}
      {!isPro && (
        <div className="rf-tfa-demo-bar" role="region" aria-label="Refeir Pro Demo">
          <div className="rf-tfa-demo-left">
            <span className="rf-tfa-demo-pill">
              <ShieldCheck size={12} />
              <span>{demoEnabled ? 'Pro Demo Active' : 'Pro Feature'}</span>
            </span>
            <span className="rf-tfa-demo-text">
              {demoEnabled
                ? 'You are previewing Talent Pro Job Feed Analytics with live interactive demo data.'
                : 'Upgrade to Refeir Pro to unlock Job Feed impressions, engagement, and client save analytics.'}
            </span>
          </div>
          <div className="rf-tfa-demo-actions">
            <button
              type="button"
              className="rf-btn rf-btn-secondary rf-btn-sm"
              onClick={() => setDemoEnabled(v => !v)}
            >
              {demoEnabled ? 'Preview Pro Lock' : 'Launch Pro Demo'}
            </button>
            <button
              type="button"
              className="rf-btn rf-btn-primary rf-btn-sm"
              onClick={() => setShowProModal(true)}
            >
              Upgrade to Pro
            </button>
          </div>
        </div>
      )}

      {/* Top Profile Header Bar (Screenshot 1) */}
      <div className="rf-tfa-topbar">
        <div className="rf-tfa-profile">
          {currentUser?.avatar_url ? (
            <img src={currentUser.avatar_url} alt={displayName} className="rf-tfa-avatar" />
          ) : (
            <div className="rf-tfa-avatar">{initials}</div>
          )}
          <div style={{ minWidth: 0 }}>
            <button
              type="button"
              className="rf-tfa-profile-name"
              onClick={() => onNavigate('/account/profile')}
            >
              {displayName}
            </button>
            <div className="rf-tfa-profile-meta">
              <span>{handle}</span>
              <span>•</span>
              <button
                type="button"
                className="rf-tfa-inline-link"
                onClick={() => onNavigate('/my-services')}
              >
                Talent creator
              </button>
              <span>•</span>
              <button
                type="button"
                className="rf-tfa-inline-link"
                onClick={() => onNavigate('/jobs')}
              >
                View Job Feed
              </button>
            </div>
          </div>
        </div>

        <div className="rf-tfa-score-box">
          <div className="rf-tfa-score-label">Feed Quality Score</div>
          <div className="rf-tfa-score-link-row">
            <span className="rf-tfa-score-dot" aria-hidden="true" />
            <button
              type="button"
              className="rf-tfa-blue-link"
              onClick={() =>
                showToast(
                  'Feed tracking active',
                  'Your Talent Job Feed impressions, clicks, and client saves are tracked automatically.',
                  'INFO'
                )
              }
            >
              Tracking active
            </button>
          </div>
        </div>
      </div>

      {!canViewAnalytics ? (
        <div className="rf-tfa-gate-card">
          <div className="rf-tfa-gate-icon">
            <Lock size={26} />
          </div>
          <h1 style={{ margin: '0 0 0.65rem', fontSize: '1.5rem', fontWeight: 800, color: 'var(--rf-cream)' }}>
            Unlock Talent Pro Feed Analytics
          </h1>
          <p style={{ margin: '0 auto 1.5rem', maxWidth: '460px', color: 'var(--rf-slate-300)', lineHeight: 1.6 }}>
            Track impressions, client engagement, saves, and top-performing job feed posts across 7, 14, 30, and 90-day windows.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button type="button" className="rf-btn rf-btn-primary" onClick={() => setShowProModal(true)}>
              <span>Upgrade to Talent Pro</span>
              <ArrowRight size={15} />
            </button>
            <button type="button" className="rf-btn rf-btn-secondary" onClick={() => setDemoEnabled(true)}>
              Preview Pro Demo
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Heading + Date Range Dropdown (Screenshots 1 & 2) */}
          <div className="rf-tfa-heading-row">
            <h1 className="rf-tfa-page-title">
              <span>Data and analytics:</span>
              <button
                type="button"
                className="rf-tfa-range-trigger"
                onClick={() => setRangeMenuOpen(v => !v)}
                aria-expanded={rangeMenuOpen}
                aria-haspopup="listbox"
              >
                <span>{RANGE_LABELS[dateRange]}</span>
                <ChevronDown size={20} strokeWidth={2.2} />
              </button>
            </h1>

            {rangeMenuOpen && (
              <div className="rf-tfa-range-menu" role="listbox" aria-label="Select date range">
                <div className="rf-tfa-range-hint">View data from the selected date range</div>
                {(Object.keys(RANGE_LABELS) as DateRangeKey[]).map(key => (
                  <button
                    key={key}
                    type="button"
                    role="option"
                    aria-selected={dateRange === key}
                    className="rf-tfa-range-option"
                    onClick={() => {
                      setDateRange(key);
                      setRangeMenuOpen(false);
                    }}
                  >
                    <span>{key === '7d' ? '7 days' : key === '14d' ? '14 days' : key === '30d' ? '30 days' : '90 days'}</span>
                    {dateRange === key && <Check size={16} strokeWidth={2.5} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Main Rounded Container: Your Job Feed (Screenshots 1 & 2) */}
          <section className="rf-tfa-main-card" aria-label="Your Job Feed Analytics">
            <div className="rf-tfa-main-head">
              <h2 className="rf-tfa-main-title">Your Job Feed</h2>
              <div className="rf-tfa-main-actions">
                <button
                  type="button"
                  className="rf-tfa-view-link"
                  onClick={() => setShowFullBreakdown(v => !v)}
                >
                  <span>{showFullBreakdown ? 'Compact View' : 'View Analytics'}</span>
                  <LayoutGrid size={15} />
                </button>

                <button
                  type="button"
                  className="rf-tfa-create-btn"
                  onClick={() => setCreateMenuOpen(v => !v)}
                  aria-expanded={createMenuOpen}
                >
                  <span>Create</span>
                  <ChevronDown size={15} />
                </button>

                {createMenuOpen && (
                  <div className="rf-tfa-create-menu">
                    <button
                      type="button"
                      className="rf-tfa-create-item"
                      onClick={() => {
                        setCreateMenuOpen(false);
                        onNavigate('/my-services');
                      }}
                    >
                      <Plus size={15} />
                      <span>Post new feed service</span>
                    </button>
                    <button
                      type="button"
                      className="rf-tfa-create-item"
                      onClick={() => {
                        setCreateMenuOpen(false);
                        onNavigate('/jobs');
                      }}
                    >
                      <TrendingUp size={15} />
                      <span>Browse client job feed</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="rf-tfa-split">
              {/* Left Panel: Organic summary */}
              <div className="rf-tfa-panel">
                <div className="rf-tfa-panel-head">
                  <h3 className="rf-tfa-panel-title">Organic summary</h3>
                </div>

                <div className="rf-tfa-metric-list">
                  <div className="rf-tfa-metric-row">
                    <div>
                      <div className="rf-tfa-metric-label">Impressions</div>
                      <div className="rf-tfa-metric-val">{formatCompact(totals.impressions)}</div>
                    </div>
                    <span className={`rf-tfa-delta ${deltas.impressions.up ? 'is-up' : 'is-down'}`}>
                      {deltas.impressions.up ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                      {deltas.impressions.pct}%
                    </span>
                  </div>

                  <div className="rf-tfa-metric-row">
                    <div>
                      <div className="rf-tfa-metric-label">Engagement</div>
                      <div className="rf-tfa-metric-val">{formatCompact(totals.engagement)}</div>
                    </div>
                    <span className={`rf-tfa-delta ${deltas.engagement.up ? 'is-up' : 'is-down'}`}>
                      {deltas.engagement.up ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                      {deltas.engagement.pct}%
                    </span>
                  </div>

                  <div className="rf-tfa-metric-row">
                    <div>
                      <div className="rf-tfa-metric-label">Saves</div>
                      <div className="rf-tfa-metric-val">{formatCompact(totals.saves)}</div>
                    </div>
                    <span className={`rf-tfa-delta ${deltas.saves.up ? 'is-up' : 'is-down'}`}>
                      {deltas.saves.up ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                      {deltas.saves.pct}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Panel: Top Job Posts */}
              <div className="rf-tfa-panel">
                <div className="rf-tfa-panel-head">
                  <button
                    type="button"
                    className="rf-tfa-sort-btn"
                    onClick={() => setSortMenuOpen(v => !v)}
                    aria-expanded={sortMenuOpen}
                  >
                    <span>Top Job Posts</span>
                    <ChevronDown size={15} />
                  </button>

                  {sortMenuOpen && (
                    <div className="rf-tfa-create-menu" style={{ left: 0, right: 'auto' }}>
                      {(
                        [
                          { id: 'impressions', label: 'Sort by Impressions' },
                          { id: 'engagement', label: 'Sort by Engagement' },
                          { id: 'saves', label: 'Sort by Saves' },
                        ] as const
                      ).map(opt => (
                        <button
                          key={opt.id}
                          type="button"
                          className="rf-tfa-create-item"
                          onClick={() => {
                            setSortBy(opt.id);
                            setSortMenuOpen(false);
                          }}
                        >
                          <span>{opt.label}</span>
                          {sortBy === opt.id && <Check size={14} style={{ marginLeft: 'auto' }} />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rf-tfa-posts-list">
                  {scaledPosts.map(post => (
                    <button
                      key={post.id}
                      type="button"
                      className="rf-tfa-post-row"
                      onClick={() => setSelectedPost(post)}
                    >
                      <img src={post.thumb} alt={post.title} className="rf-tfa-post-thumb" />
                      <div className="rf-tfa-post-title">{post.title}</div>
                      <div>
                        <div className="rf-tfa-post-stat-label">Impressions</div>
                        <div className="rf-tfa-post-stat-val">{formatCompact(post.impressions)}</div>
                      </div>
                      <div>
                        <div className="rf-tfa-post-stat-label">Engagement</div>
                        <div className="rf-tfa-post-stat-val">{formatCompact(post.engagement)}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {showFullBreakdown && (
              <div
                style={{
                  marginTop: '1.25rem',
                  padding: '1rem 1.25rem',
                  borderRadius: '12px',
                  background: 'var(--rf-bg-deep)',
                  border: '1px solid var(--rf-bg-card-border)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '1.25rem 2.5rem',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div className="rf-tfa-post-stat-label">Avg. Engagement Rate</div>
                  <div className="rf-tfa-post-stat-val">
                    {totals.impressions > 0 ? `${((totals.engagement / totals.impressions) * 100).toFixed(2)}%` : '0%'}
                  </div>
                </div>
                <div>
                  <div className="rf-tfa-post-stat-label">Client Shortlist Saves</div>
                  <div className="rf-tfa-post-stat-val">{totals.saves}</div>
                </div>
                <div>
                  <div className="rf-tfa-post-stat-label">Direct Inquiries</div>
                  <div className="rf-tfa-post-stat-val">
                    {scaledPosts.reduce((sum, p) => sum + p.inquiries, 0)}
                  </div>
                </div>
                <div>
                  <div className="rf-tfa-post-stat-label">Top Performing Category</div>
                  <div className="rf-tfa-post-stat-val">{scaledPosts[0]?.category}</div>
                </div>
              </div>
            )}
          </section>

          {/* Grow Your Reach (Screenshot 3 — 4-card grid) */}
          <section aria-label="Grow your reach">
            <h2 className="rf-tfa-section-title">Grow your reach</h2>
            <div className="rf-tfa-grow-grid">
              {GROW_GUIDES.map(guide => (
                <button
                  key={guide.id}
                  type="button"
                  className="rf-tfa-grow-card"
                  onClick={() => setActiveGuide(guide)}
                >
                  <div className="rf-tfa-grow-banner" style={{ background: guide.bg }}>
                    <div className="rf-tfa-grow-mini-ui">
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {guide.pills.map(pill => (
                          <span
                            key={pill}
                            style={{
                              padding: '3px 7px',
                              borderRadius: '9999px',
                              background: 'rgba(15, 46, 30, 0.08)',
                              color: '#122B1A',
                              fontSize: '0.68rem',
                              fontWeight: 700,
                            }}
                          >
                            {pill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="rf-tfa-grow-body">
                    <h3 className="rf-tfa-grow-title">{guide.title}</h3>
                    <div className="rf-tfa-grow-footer">
                      <span className="rf-tfa-grow-time">
                        <List size={15} />
                        <span>{guide.duration}</span>
                      </span>
                      <span className="rf-tfa-grow-arrow" aria-hidden="true">
                        <ChevronRight size={15} />
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Get More Insights (Screenshots 3 & 4) */}
          <section className="rf-tfa-insights-wrap" aria-label="Get more insights">
            <h2 className="rf-tfa-section-title" style={{ marginBottom: '0.35rem' }}>
              Get more insights
            </h2>
            <p className="rf-tfa-insights-sub">
              To find specific answers, see the{' '}
              <button
                type="button"
                className="rf-tfa-inline-link"
                onClick={() => onNavigate('/help')}
              >
                Help Center
              </button>
            </p>

            <div className="rf-tfa-insights-list">
              <div className="rf-tfa-insight-row">
                <span className="rf-tfa-insight-icon" style={{ background: 'rgba(46, 125, 50, 0.12)', color: '#16A34A' }}>
                  <Calendar size={16} />
                </span>
                <span>
                  Refeir Talent Advisors are here to ensure you succeed on Refeir.{' '}
                  <button
                    type="button"
                    className="rf-tfa-inline-link"
                    onClick={() =>
                      showToast(
                        'Advisor call requested',
                        'A Refeir Talent Pro advisor will reach out via your inbox with available slots.',
                        'SUCCESS'
                      )
                    }
                  >
                    Schedule a call
                  </button>
                </span>
              </div>

              <div className="rf-tfa-insight-row">
                <span className="rf-tfa-insight-icon" style={{ background: 'rgba(147, 51, 234, 0.12)', color: '#9333EA' }}>
                  <Award size={16} />
                </span>
                <span>
                  Learn how top-rated African talent found success on Refeir.{' '}
                  <button
                    type="button"
                    className="rf-tfa-inline-link"
                    onClick={() => onNavigate('/reviews')}
                  >
                    View success stories
                  </button>
                </span>
              </div>

              <div className="rf-tfa-insight-row">
                <span className="rf-tfa-insight-icon" style={{ background: 'rgba(244, 124, 32, 0.12)', color: '#EA580C' }}>
                  <Briefcase size={16} />
                </span>
                <span>
                  Get inspired and share your wins on the{' '}
                  <button
                    type="button"
                    className="rf-tfa-inline-link"
                    onClick={() => onNavigate('/community')}
                  >
                    Refeir Talent Community
                  </button>
                </span>
              </div>

              <div className="rf-tfa-insight-row">
                <span className="rf-tfa-insight-icon" style={{ background: 'rgba(37, 99, 235, 0.12)', color: '#2563EB' }}>
                  <HelpCircle size={16} />
                </span>
                <span>
                  Find answers to common Pro analytics questions.{' '}
                  <button
                    type="button"
                    className="rf-tfa-inline-link"
                    onClick={() => onNavigate('/help')}
                  >
                    View FAQ
                  </button>
                </span>
              </div>
            </div>
          </section>
        </>
      )}

      {/* Post Detail Modal */}
      {selectedPost && (
        <div className="rf-modal-backdrop" onClick={() => setSelectedPost(null)}>
          <div
            className="rf-modal-content"
            style={{ maxWidth: '480px', padding: '1.5rem' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                {selectedPost.title}
              </h3>
              <button type="button" className="rf-toast-close" onClick={() => setSelectedPost(null)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div className="rf-tfa-metric-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.25rem' }}>
                <span className="rf-tfa-post-stat-label">Impressions ({RANGE_LABELS[dateRange]})</span>
                <span className="rf-tfa-post-stat-val">{selectedPost.impressions.toLocaleString()}</span>
              </div>
              <div className="rf-tfa-metric-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.25rem' }}>
                <span className="rf-tfa-post-stat-label">Engagement</span>
                <span className="rf-tfa-post-stat-val">{selectedPost.engagement}</span>
              </div>
              <div className="rf-tfa-metric-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.25rem' }}>
                <span className="rf-tfa-post-stat-label">Client Saves</span>
                <span className="rf-tfa-post-stat-val">{selectedPost.saves}</span>
              </div>
              <div className="rf-tfa-metric-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.25rem' }}>
                <span className="rf-tfa-post-stat-label">Engagement Rate</span>
                <span className="rf-tfa-post-stat-val">{selectedPost.ctr}</span>
              </div>
            </div>
            <button
              type="button"
              className="rf-btn rf-btn-primary"
              style={{ width: '100%' }}
              onClick={() => {
                setSelectedPost(null);
                onNavigate('/my-services');
              }}
            >
              Manage in My Services
            </button>
          </div>
        </div>
      )}

      {/* Guide Modal */}
      {activeGuide && (
        <div className="rf-modal-backdrop" onClick={() => setActiveGuide(null)}>
          <div
            className="rf-modal-content"
            style={{ maxWidth: '460px', padding: '1.5rem' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                {activeGuide.title}
              </h3>
              <button type="button" className="rf-toast-close" onClick={() => setActiveGuide(null)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <p style={{ margin: '0 0 1.25rem', color: 'var(--rf-slate-200)', lineHeight: 1.6 }}>
              {activeGuide.summary}
            </p>
            <button type="button" className="rf-btn rf-btn-primary" onClick={() => setActiveGuide(null)}>
              Got it
            </button>
          </div>
        </div>
      )}

      <RefeirProModal
        isOpen={showProModal}
        onClose={() => setShowProModal(false)}
        defaultTier="TALENT_PRO"
      />
    </div>
  );
};
