import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Info,
  LayoutGrid,
  List,
  Lock,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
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
type OverviewMetricKey = 'impressions' | 'engagement' | 'outboundClicks' | 'saves' | 'totalAudience' | 'engagedAudience';

interface FeedPostMetric {
  id: string;
  title: string;
  thumb: string;
  category: string;
  type: 'Organic' | 'Boosted';
  source: string;
  impressions: number;
  engagement: number;
  outboundClicks: number;
  saves: number;
  totalAudience: number;
  engagedAudience: number;
  inquiries: number;
  recent30: boolean;
}

const RANGE_LABELS: Record<DateRangeKey, string> = {
  '7d': 'Last 7 days',
  '14d': 'Last 14 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
};

const RANGE_SPANS: Record<DateRangeKey, string> = {
  '7d': '12/15/2026 - 12/22/2026',
  '14d': '12/08/2026 - 12/22/2026',
  '30d': '11/21/2026 - 12/21/2026',
  '90d': '09/23/2026 - 12/21/2026',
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
    outbound: { pct: number; up: boolean };
    audience: { pct: number; up: boolean };
    engagedAudience: { pct: number; up: boolean };
  }
> = {
  '7d': {
    impressions: { pct: 18, up: true },
    engagement: { pct: 12, up: true },
    saves: { pct: 25, up: true },
    outbound: { pct: 8, up: true },
    audience: { pct: 15, up: true },
    engagedAudience: { pct: 10, up: true },
  },
  '14d': {
    impressions: { pct: 9, up: true },
    engagement: { pct: 6, up: true },
    saves: { pct: 14, up: true },
    outbound: { pct: 0, up: true },
    audience: { pct: 11, up: true },
    engagedAudience: { pct: 5, up: true },
  },
  '30d': {
    impressions: { pct: 24, up: true },
    engagement: { pct: 19, up: true },
    saves: { pct: 33, up: true },
    outbound: { pct: 12, up: true },
    audience: { pct: 21, up: true },
    engagedAudience: { pct: 16, up: true },
  },
  '90d': {
    impressions: { pct: 41, up: true },
    engagement: { pct: 29, up: true },
    saves: { pct: 48, up: true },
    outbound: { pct: 20, up: true },
    audience: { pct: 36, up: true },
    engagedAudience: { pct: 27, up: true },
  },
};

const BASE_FEED_POSTS: FeedPostMetric[] = [
  {
    id: 'post-1',
    title: 'Senior React & Next.js Fintech Checkout Architecture',
    thumb: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=240&q=80',
    category: 'Frontend & Fintech',
    type: 'Organic',
    source: 'Your Feed',
    impressions: 1370,
    engagement: 35,
    outboundClicks: 14,
    saves: 9,
    totalAudience: 980,
    engagedAudience: 31,
    inquiries: 6,
    recent30: true,
  },
  {
    id: 'post-2',
    title: 'M-Pesa, Paystack & Cross-Border Escrow API Integration',
    thumb: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=240&q=80',
    category: 'Backend & Payments',
    type: 'Organic',
    source: 'Your Feed',
    impressions: 842,
    engagement: 21,
    outboundClicks: 9,
    saves: 4,
    totalAudience: 615,
    engagedAudience: 19,
    inquiries: 4,
    recent30: true,
  },
  {
    id: 'post-3',
    title: 'SaaS Product Design System & Mobile Responsive Audit',
    thumb: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=240&q=80',
    category: 'UI/UX Design',
    type: 'Organic',
    source: 'Your Feed',
    impressions: 510,
    engagement: 12,
    outboundClicks: 5,
    saves: 3,
    totalAudience: 375,
    engagedAudience: 12,
    inquiries: 2,
    recent30: true,
  },
  {
    id: 'post-4',
    title: 'Full-Stack TypeScript & Supabase Real-Time Marketplace',
    thumb: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=240&q=80',
    category: 'Frontend & Fintech',
    type: 'Organic',
    source: 'Your Feed',
    impressions: 295,
    engagement: 9,
    outboundClicks: 3,
    saves: 2,
    totalAudience: 210,
    engagedAudience: 8,
    inquiries: 2,
    recent30: false,
  },
  {
    id: 'post-5',
    title: 'Cross-Border Payroll Dashboard & Multi-Currency Ledger',
    thumb: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=240&q=80',
    category: 'Backend & Payments',
    type: 'Boosted',
    source: 'Your Feed',
    impressions: 218,
    engagement: 7,
    outboundClicks: 2,
    saves: 2,
    totalAudience: 164,
    engagedAudience: 6,
    inquiries: 1,
    recent30: true,
  },
];

const COLLECTIONS = [
  {
    id: 'col-1',
    name: 'Fintech & Escrow Builds',
    postsCount: 8,
    impressions: 2060,
    engagements: 48,
    postClicks: 36,
    outboundClicks: 14,
    saves: 11,
    images: [
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=300&q=80',
    ],
  },
  {
    id: 'col-2',
    name: 'SaaS & Product Design',
    postsCount: 5,
    impressions: 685,
    engagements: 19,
    postClicks: 15,
    outboundClicks: 6,
    saves: 4,
    images: [
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=300&q=80',
    ],
  },
  {
    id: 'col-3',
    name: 'API & Mobile Integrations',
    postsCount: 4,
    impressions: 420,
    engagements: 12,
    postClicks: 9,
    outboundClicks: 4,
    saves: 3,
    images: [
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=300&q=80',
    ],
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

const CHART_SERIES_RATIO = [0.42, 0.48, 0.72, 0.56, 0.68, 0.52, 0.5, 0.34, 0.33, 0.61, 0.67, 0.74, 0.63, 0.4, 0.46, 0.44, 0.69, 0.59, 0.71, 0.6, 0.66, 0.57, 0.43, 0.89, 0.58, 0.96, 0.47, 0.54, 0.38];
const CHART_DATES = ['Nov 21', 'Nov 25', 'Nov 29', 'Dec 3', 'Dec 7', 'Dec 11', 'Dec 15', 'Dec 19'];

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

  const [viewMode, setViewMode] = useState<'summary' | 'overview'>('summary');
  const [focusedPostId, setFocusedPostId] = useState<string | null>(null);

  const [dateRange, setDateRange] = useState<DateRangeKey>('30d');
  const [rangeMenuOpen, setRangeMenuOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [sortBy, setSortBy] = useState<TopSortKey>('impressions');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [activeGuide, setActiveGuide] = useState<(typeof GROW_GUIDES)[number] | null>(null);

  // Overview-specific controls
  const [ovFormatMenuOpen, setOvFormatMenuOpen] = useState(false);
  const [ovRangeMenuOpen, setOvRangeMenuOpen] = useState(false);
  const [ovMetric, setOvMetric] = useState<OverviewMetricKey>('impressions');
  const [ovMetricMenuOpen, setOvMetricMenuOpen] = useState(false);
  const [ovSplitBy, setOvSplitBy] = useState<'No Split' | 'Category' | 'Post Type'>('No Split');
  const [ovSplitMenuOpen, setOvSplitMenuOpen] = useState(false);
  const [ovOnlyRecent30, setOvOnlyRecent30] = useState(false);
  const [ovMoreFilters, setOvMoreFilters] = useState(false);
  const [ovCategoryFilter, setOvCategoryFilter] = useState<string>('ALL');
  const [boardPage, setBoardPage] = useState(0);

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
        outboundClicks: Math.max(1, Math.round(post.outboundClicks * mult)),
        saves: Math.max(1, Math.round(post.saves * mult)),
        totalAudience: Math.round(post.totalAudience * mult),
        engagedAudience: Math.max(1, Math.round(post.engagedAudience * mult)),
        inquiries: Math.max(1, Math.round(post.inquiries * mult)),
      };
    });

    return posts.sort((a, b) => b[sortBy] - a[sortBy]);
  }, [dateRange, sortBy, servicesList, currentUser]);

  const topThreePosts = useMemo(() => scaledPosts.slice(0, 3), [scaledPosts]);

  const overviewPosts = useMemo(() => {
    return scaledPosts.filter(p => {
      if (ovOnlyRecent30 && !p.recent30) return false;
      if (ovCategoryFilter !== 'ALL' && p.category !== ovCategoryFilter) return false;
      return true;
    });
  }, [scaledPosts, ovOnlyRecent30, ovCategoryFilter]);

  const activeOverviewScopePosts = useMemo(() => {
    if (focusedPostId) {
      const found = scaledPosts.find(p => p.id === focusedPostId);
      if (found) return [found];
    }
    return overviewPosts;
  }, [focusedPostId, scaledPosts, overviewPosts]);

  const totals = useMemo(() => {
    return activeOverviewScopePosts.reduce(
      (acc, item) => ({
        impressions: acc.impressions + item.impressions,
        engagement: acc.engagement + item.engagement,
        outboundClicks: acc.outboundClicks + item.outboundClicks,
        saves: acc.saves + item.saves,
        totalAudience: acc.totalAudience + item.totalAudience,
        engagedAudience: acc.engagedAudience + item.engagedAudience,
      }),
      { impressions: 0, engagement: 0, outboundClicks: 0, saves: 0, totalAudience: 0, engagedAudience: 0 }
    );
  }, [activeOverviewScopePosts]);

  const summaryTotals = useMemo(() => {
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
  const focusedPost = focusedPostId ? scaledPosts.find(p => p.id === focusedPostId) || null : null;

  const openPostOverview = (postId: string | null) => {
    setFocusedPostId(postId);
    setViewMode('overview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Chart calculations for Overview
  const activeMetricTotal = totals[ovMetric];
  const chartPeak = Math.max(40, Math.round((activeMetricTotal / 18) * 1.15));
  const yTicks = [0, Math.round(chartPeak * 0.25), Math.round(chartPeak * 0.5), Math.round(chartPeak * 0.75), chartPeak];

  const chartPoints = useMemo(() => {
    const w = 900;
    const h = 220;
    const padX = 48;
    const usableW = w - padX - 65; // leave hatched real-time unavailable zone on right
    return CHART_SERIES_RATIO.map((ratio, idx) => {
      const x = padX + (idx / (CHART_SERIES_RATIO.length - 1)) * usableW;
      const y = h - 24 - ratio * (h - 42);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
  }, [ovMetric, dateRange, focusedPostId]);

  const metricLabelMap: Record<OverviewMetricKey, string> = {
    impressions: 'Impressions',
    engagement: 'Engagements',
    outboundClicks: 'Outbound clicks',
    saves: 'Saves',
    totalAudience: 'Total audience',
    engagedAudience: 'Engaged audience',
  };

  return (
    <div className="rf-container rf-tfa-page">
      {/* Pro Demo Bar */}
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

      {/* Top Profile Header Bar */}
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
      ) : viewMode === 'overview' ? (
        /* ==================================================================
           OVERVIEW VIEW (Matches Pinterest Overview Screenshots 2–7)
           ================================================================== */
        <div>
          <button
            type="button"
            className="rf-tfa-back-btn"
            onClick={() => {
              setViewMode('summary');
              setFocusedPostId(null);
            }}
          >
            <ArrowLeft size={16} />
            <span>Back to Data and analytics</span>
          </button>

          <h1 className="rf-tfa-ov-title">Overview</h1>
          <p className="rf-tfa-ov-sub">
            Percent changes are compared to 30 days before the selected date range. Metrics updated 1 day ago.
          </p>

          {/* Filter Pills Row */}
          <div className="rf-tfa-ov-filters">
            <div className="rf-tfa-ov-filter-group">
              <span className="rf-tfa-ov-filter-label">Date range</span>
              <button
                type="button"
                className="rf-tfa-ov-pill-select"
                onClick={() => setOvRangeMenuOpen(v => !v)}
              >
                <span>{RANGE_LABELS[dateRange]}</span>
                <ChevronDown size={15} />
              </button>
              <span className="rf-tfa-ov-date-span">{RANGE_SPANS[dateRange]}</span>

              {ovRangeMenuOpen && (
                <div className="rf-tfa-create-menu" style={{ left: 0, top: '62px' }}>
                  {(Object.keys(RANGE_LABELS) as DateRangeKey[]).map(key => (
                    <button
                      key={key}
                      type="button"
                      className="rf-tfa-create-item"
                      onClick={() => {
                        setDateRange(key);
                        setOvRangeMenuOpen(false);
                      }}
                    >
                      <span>{RANGE_LABELS[key]}</span>
                      {dateRange === key && <Check size={14} style={{ marginLeft: 'auto' }} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rf-tfa-ov-filter-group">
              <span className="rf-tfa-ov-filter-label">
                <span>Post format</span>
                <Info size={13} />
              </span>
              <button
                type="button"
                className="rf-tfa-ov-pill-select is-blue"
                onClick={() => setOvFormatMenuOpen(v => !v)}
              >
                <span>{focusedPost ? focusedPost.title.slice(0, 26) + (focusedPost.title.length > 26 ? '…' : '') : 'All Posts'}</span>
                <ChevronDown size={15} />
              </button>

              {ovFormatMenuOpen && (
                <div className="rf-tfa-create-menu" style={{ left: 0, top: '62px', width: '270px' }}>
                  <button
                    type="button"
                    className="rf-tfa-create-item"
                    onClick={() => {
                      setFocusedPostId(null);
                      setOvFormatMenuOpen(false);
                    }}
                  >
                    <span>All Posts</span>
                    {!focusedPostId && <Check size={14} style={{ marginLeft: 'auto' }} />}
                  </button>
                  {scaledPosts.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      className="rf-tfa-create-item"
                      onClick={() => {
                        setFocusedPostId(p.id);
                        setOvFormatMenuOpen(false);
                      }}
                    >
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</span>
                      {focusedPostId === p.id && <Check size={14} style={{ marginLeft: 'auto', flexShrink: 0 }} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className="rf-tfa-ov-more-btn"
              onClick={() => setOvMoreFilters(v => !v)}
            >
              <span>More filters</span>
              <SlidersHorizontal size={15} />
            </button>
          </div>

          {ovMoreFilters && (
            <div className="rf-reviews-filters" style={{ justifyContent: 'flex-start', marginTop: '-0.5rem', marginBottom: '1.25rem' }}>
              {['ALL', 'Frontend & Fintech', 'Backend & Payments', 'UI/UX Design'].map(cat => (
                <button
                  key={cat}
                  type="button"
                  className={`rf-reviews-filter-btn ${ovCategoryFilter === cat ? 'is-active' : ''}`}
                  onClick={() => setOvCategoryFilter(cat)}
                >
                  {cat === 'ALL' ? 'All Categories' : cat}
                </button>
              ))}
            </div>
          )}

          {/* Overall performance 6-KPI Card */}
          <section className="rf-tfa-perf-card" aria-label="Overall performance">
            <h2 className="rf-tfa-main-title" style={{ marginBottom: '0.25rem' }}>Overall performance</h2>
            <p className="rf-tfa-ov-sub" style={{ marginBottom: 0 }}>
              Percent changes are compared to 30 days before the selected date range. Metrics updated 1 day ago.
            </p>

            <div className="rf-tfa-perf-grid">
              <div>
                <div className="rf-tfa-perf-label">Impressions <Info size={13} /></div>
                <div className="rf-tfa-perf-val-row">
                  <span className="rf-tfa-perf-val">{formatCompact(totals.impressions)}</span>
                  <span className={`rf-tfa-delta ${deltas.impressions.up ? 'is-up' : 'is-down'}`}>
                    {deltas.impressions.up ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                    {deltas.impressions.pct}%
                  </span>
                </div>
              </div>

              <div>
                <div className="rf-tfa-perf-label">Engagements <Info size={13} /></div>
                <div className="rf-tfa-perf-val-row">
                  <span className="rf-tfa-perf-val">{formatCompact(totals.engagement)}</span>
                  <span className={`rf-tfa-delta ${deltas.engagement.up ? 'is-up' : 'is-down'}`}>
                    {deltas.engagement.up ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                    {deltas.engagement.pct}%
                  </span>
                </div>
              </div>

              <div>
                <div className="rf-tfa-perf-label">Outbound clicks <Info size={13} /></div>
                <div className="rf-tfa-perf-val-row">
                  <span className="rf-tfa-perf-val">{formatCompact(totals.outboundClicks)}</span>
                  <span className="rf-tfa-delta is-up">
                    <ArrowUp size={13} />
                    {deltas.outbound.pct}%
                  </span>
                </div>
              </div>

              <div>
                <div className="rf-tfa-perf-label">Saves <Info size={13} /></div>
                <div className="rf-tfa-perf-val-row">
                  <span className="rf-tfa-perf-val">{formatCompact(totals.saves)}</span>
                  <span className={`rf-tfa-delta ${deltas.saves.up ? 'is-up' : 'is-down'}`}>
                    {deltas.saves.up ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                    {deltas.saves.pct}%
                  </span>
                </div>
              </div>

              <div>
                <div className="rf-tfa-perf-label">Total audience <Info size={13} /></div>
                <div className="rf-tfa-perf-val-row">
                  <span className="rf-tfa-perf-val">{formatCompact(totals.totalAudience)}</span>
                  <span className={`rf-tfa-delta ${deltas.audience.up ? 'is-up' : 'is-down'}`}>
                    {deltas.audience.up ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                    {deltas.audience.pct}%
                  </span>
                </div>
              </div>

              <div>
                <div className="rf-tfa-perf-label">Engaged audience <Info size={13} /></div>
                <div className="rf-tfa-perf-val-row">
                  <span className="rf-tfa-perf-val">{formatCompact(totals.engagedAudience)}</span>
                  <span className={`rf-tfa-delta ${deltas.engagedAudience.up ? 'is-up' : 'is-down'}`}>
                    {deltas.engagedAudience.up ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                    {deltas.engagedAudience.pct}%
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Performance over time */}
          <section className="rf-tfa-chart-section" aria-label="Performance over time">
            <h2 className="rf-tfa-main-title">Performance over time</h2>

            <div className="rf-tfa-chart-controls">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', position: 'relative' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--rf-slate-200)' }}>Metric</span>
                <button
                  type="button"
                  className="rf-tfa-ov-pill-select"
                  onClick={() => setOvMetricMenuOpen(v => !v)}
                >
                  <span>{metricLabelMap[ovMetric]}</span>
                  <ChevronDown size={15} />
                </button>
                {ovMetricMenuOpen && (
                  <div className="rf-tfa-create-menu" style={{ left: '48px', top: '44px' }}>
                    {(Object.keys(metricLabelMap) as OverviewMetricKey[]).map(m => (
                      <button
                        key={m}
                        type="button"
                        className="rf-tfa-create-item"
                        onClick={() => {
                          setOvMetric(m);
                          setOvMetricMenuOpen(false);
                        }}
                      >
                        <span>{metricLabelMap[m]}</span>
                        {ovMetric === m && <Check size={14} style={{ marginLeft: 'auto' }} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', position: 'relative' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--rf-slate-200)' }}>Split by</span>
                <button
                  type="button"
                  className="rf-tfa-ov-pill-select"
                  onClick={() => setOvSplitMenuOpen(v => !v)}
                >
                  <span>{ovSplitBy}</span>
                  <ChevronDown size={15} />
                </button>
                {ovSplitMenuOpen && (
                  <div className="rf-tfa-create-menu" style={{ right: 0, top: '44px' }}>
                    {(['No Split', 'Category', 'Post Type'] as const).map(sp => (
                      <button
                        key={sp}
                        type="button"
                        className="rf-tfa-create-item"
                        onClick={() => {
                          setOvSplitBy(sp);
                          setOvSplitMenuOpen(false);
                        }}
                      >
                        <span>{sp}</span>
                        {ovSplitBy === sp && <Check size={14} style={{ marginLeft: 'auto' }} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="rf-tfa-chart-box">
              <svg viewBox="0 0 900 245" width="100%" style={{ display: 'block', overflow: 'visible' }} role="img" aria-label="Performance over time line chart">
                <defs>
                  <pattern id="rfHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                    <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(148, 163, 184, 0.25)" strokeWidth="2" />
                  </pattern>
                </defs>

                {/* Hatched unavailable zone on far right */}
                <rect x="835" y="10" width="55" height="190" fill="url(#rfHatch)" />

                {/* Y-axis horizontal gridlines & labels */}
                {yTicks.map((tick, idx) => {
                  const y = 196 - (idx / (yTicks.length - 1)) * 178;
                  return (
                    <g key={tick + '-' + idx}>
                      <line x1="42" y1={y} x2="890" y2={y} stroke="rgba(148, 163, 184, 0.18)" strokeWidth="1" />
                      <text x="6" y={y + 4} fontSize="11" fill="var(--rf-slate-400)">
                        {tick}
                      </text>
                    </g>
                  );
                })}

                {/* Axes */}
                <line x1="42" y1="10" x2="42" y2="196" stroke="var(--rf-slate-300)" strokeWidth="1.2" />
                <line x1="42" y1="196" x2="890" y2="196" stroke="var(--rf-slate-300)" strokeWidth="1.2" />

                {/* Line */}
                <polyline
                  fill="none"
                  stroke="#0F2E1E"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={chartPoints}
                />

                {/* X-axis dates */}
                {CHART_DATES.map((d, idx) => {
                  const x = 64 + (idx / (CHART_DATES.length - 1)) * 740;
                  return (
                    <text key={d} x={x} y="216" fontSize="11" fill="var(--rf-slate-400)" textAnchor="middle">
                      {d}
                    </text>
                  );
                })}
              </svg>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--rf-slate-400)', marginTop: '0.25rem' }}>
                <span>Real-time data unavailable</span>
                <span style={{ display: 'inline-block', width: '28px', height: '10px', background: 'repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(148,163,184,0.35) 3px, rgba(148,163,184,0.35) 5px)' }} />
              </div>
            </div>

            <div className="rf-tfa-chart-legend">
              <div style={{ fontWeight: 700, color: 'var(--rf-cream)' }}>Metrics</div>
              <div style={{ fontWeight: 700, color: 'var(--rf-cream)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <span>Total {metricLabelMap[ovMetric].toLowerCase()}</span>
                <Info size={13} />
              </div>
            </div>
            <div className="rf-tfa-chart-legend" style={{ borderTop: 'none', marginTop: 0 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', color: 'var(--rf-cream)' }}>
                <span style={{ width: '16px', height: '3px', background: '#0F2E1E', borderRadius: '2px', display: 'inline-block' }} />
                <span>Total</span>
                <Info size={13} color="var(--rf-slate-400)" />
              </div>
              <div style={{ fontWeight: 600, color: 'var(--rf-cream)' }}>{activeMetricTotal.toLocaleString()}</div>
            </div>
          </section>

          {/* Top Posts Table (Screenshots 4 & 5) */}
          <section aria-label="Top Job Posts Table" style={{ marginBottom: '2.75rem' }}>
            <h2 className="rf-tfa-main-title" style={{ marginBottom: '0.2rem' }}>Top Job Posts</h2>
            <p className="rf-tfa-ov-sub" style={{ marginBottom: '0.9rem' }}>
              Displays up to 50 posts based on the sorted metric
            </p>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--rf-slate-200)' }}>Sort by</span>
                <button
                  type="button"
                  className="rf-tfa-ov-pill-select"
                  onClick={() =>
                    setSortBy(prev =>
                      prev === 'impressions' ? 'engagement' : prev === 'engagement' ? 'saves' : 'impressions'
                    )
                  }
                >
                  <span>{sortBy === 'impressions' ? 'Impressions' : sortBy === 'engagement' ? 'Engagements' : 'Saves'}</span>
                  <ChevronDown size={15} />
                </button>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84375rem', color: 'var(--rf-slate-200)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={ovOnlyRecent30}
                    onChange={e => setOvOnlyRecent30(e.target.checked)}
                  />
                  <span>Posts created in the last 30 days</span>
                </label>
              </div>

              <span style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <span>{RANGE_SPANS[dateRange]}</span>
                <Info size={13} />
              </span>
            </div>

            <div className="rf-tfa-table-wrap">
              <table className="rf-tfa-table">
                <thead>
                  <tr>
                    <th>Post</th>
                    <th>Type</th>
                    <th>Source</th>
                    <th>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <ArrowDown size={13} />
                        <span>Total {sortBy === 'impressions' ? 'impressions' : sortBy === 'engagement' ? 'engagements' : 'saves'}</span>
                      </span>
                    </th>
                    <th style={{ textAlign: 'right' }} />
                  </tr>
                </thead>
                <tbody>
                  {overviewPosts.map(post => (
                    <tr key={post.id}>
                      <td>
                        <button
                          type="button"
                          onClick={() => setFocusedPostId(post.id)}
                          style={{
                            appearance: 'none',
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            color: 'var(--rf-cream)',
                            fontWeight: 500,
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <img src={post.thumb} alt={post.title} style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }} />
                          <span>{post.title}</span>
                        </button>
                      </td>
                      <td>{post.type}</td>
                      <td>{post.source}</td>
                      <td style={{ fontWeight: 600 }}>{post[sortBy].toLocaleString()}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="rf-tfa-promote-btn"
                          onClick={() =>
                            showToast(
                              'Boost queued',
                              `"${post.title}" has been queued for Refeir Pro Feed Boost.`,
                              'SUCCESS'
                            )
                          }
                        >
                          Promote
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ textAlign: 'right', fontSize: '0.8125rem', fontWeight: 700, color: 'var(--rf-cream)', marginTop: '0.65rem' }}>
              {overviewPosts.length} rows
            </div>
          </section>

          {/* Top Collections / Boards (Screenshots 6 & 7) */}
          <section aria-label="Top Collections">
            <h2 className="rf-tfa-main-title" style={{ marginBottom: '0.75rem' }}>Top Collections</h2>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--rf-slate-200)' }}>Sort by</span>
                <span className="rf-tfa-ov-pill-select" style={{ cursor: 'default' }}>
                  <span>Impressions</span>
                  <ChevronDown size={15} />
                </span>
              </div>
              <span style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <span>{RANGE_SPANS[dateRange]}</span>
                <Info size={13} />
              </span>
            </div>

            <div className="rf-tfa-boards-grid">
              {COLLECTIONS.map(col => (
                <button
                  key={col.id}
                  type="button"
                  className="rf-tfa-board-card"
                  onClick={() =>
                    showToast(
                      col.name,
                      `${col.impressions.toLocaleString()} impressions • ${col.engagements} engagements • ${col.saves} saves`,
                      'INFO'
                    )
                  }
                >
                  <div className="rf-tfa-board-collage">
                    <img src={col.images[0]} alt={col.name} className="rf-tfa-board-img-main" />
                    <img src={col.images[1]} alt="" className="rf-tfa-board-img-sub" />
                    <img src={col.images[2]} alt="" className="rf-tfa-board-img-sub" />
                    <div className="rf-tfa-board-overlay">
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{col.impressions}</div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Impressions</div>
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{col.engagements}</div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Engagements</div>
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{col.postClicks}</div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Post clicks</div>
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{col.outboundClicks}</div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Outbound clicks</div>
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{col.saves}</div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Saves</div>
                      </div>
                    </div>
                  </div>
                  <div className="rf-tfa-board-meta">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--rf-cream)' }}>{col.name}</div>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)' }}>{col.postsCount} Posts</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--rf-cream)' }}>{formatCompact(col.impressions)}</div>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)' }}>Impressions</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
              <button
                type="button"
                aria-label="Previous"
                onClick={() => setBoardPage(p => Math.max(0, p - 1))}
                style={{ border: 'none', background: 'transparent', color: 'var(--rf-slate-400)', cursor: 'pointer' }}
              >
                <ChevronLeft size={16} />
              </button>
              {[0, 1, 2].map(dot => (
                <span
                  key={dot}
                  onClick={() => setBoardPage(dot)}
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    background: boardPage === dot ? 'var(--rf-cream)' : 'var(--rf-slate-500)',
                  }}
                />
              ))}
              <button
                type="button"
                aria-label="Next"
                onClick={() => setBoardPage(p => Math.min(2, p + 1))}
                style={{ border: 'none', background: 'transparent', color: 'var(--rf-slate-400)', cursor: 'pointer' }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </section>

          {/* Footer (Screenshot 7) */}
          <div className="rf-tfa-ov-footer">
            <p style={{ margin: '0 0 1.5rem', fontSize: '0.8125rem', color: 'var(--rf-slate-300)' }}>
              The data reported on this page is an estimate. Some charts require a minimum number of users to display.
            </p>
            <div style={{ textAlign: 'center', fontSize: '0.8125rem', color: 'var(--rf-slate-300)', lineHeight: 1.7 }}>
              <div>Daily data is recorded in UTC.</div>
              <div>
                More questions?{' '}
                <button
                  type="button"
                  className="rf-tfa-inline-link"
                  style={{ fontWeight: 700, color: 'var(--rf-cream)', textDecoration: 'none' }}
                  onClick={() => onNavigate('/help')}
                >
                  Get help.
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ==================================================================
           SUMMARY VIEW (Screenshots 1–4 from first batch)
           ================================================================== */
        <>
          {/* Heading + Date Range Dropdown */}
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

          {/* Main Rounded Container: Your Job Feed */}
          <section className="rf-tfa-main-card" aria-label="Your Job Feed Analytics">
            <div className="rf-tfa-main-head">
              <h2 className="rf-tfa-main-title">Your Job Feed</h2>
              <div className="rf-tfa-main-actions">
                <button
                  type="button"
                  className="rf-tfa-view-link"
                  onClick={() => openPostOverview(null)}
                >
                  <span>View Analytics</span>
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
                      <div className="rf-tfa-metric-val">{formatCompact(summaryTotals.impressions)}</div>
                    </div>
                    <span className={`rf-tfa-delta ${deltas.impressions.up ? 'is-up' : 'is-down'}`}>
                      {deltas.impressions.up ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                      {deltas.impressions.pct}%
                    </span>
                  </div>

                  <div className="rf-tfa-metric-row">
                    <div>
                      <div className="rf-tfa-metric-label">Engagement</div>
                      <div className="rf-tfa-metric-val">{formatCompact(summaryTotals.engagement)}</div>
                    </div>
                    <span className={`rf-tfa-delta ${deltas.engagement.up ? 'is-up' : 'is-down'}`}>
                      {deltas.engagement.up ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                      {deltas.engagement.pct}%
                    </span>
                  </div>

                  <div className="rf-tfa-metric-row">
                    <div>
                      <div className="rf-tfa-metric-label">Saves</div>
                      <div className="rf-tfa-metric-val">{formatCompact(summaryTotals.saves)}</div>
                    </div>
                    <span className={`rf-tfa-delta ${deltas.saves.up ? 'is-up' : 'is-down'}`}>
                      {deltas.saves.up ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                      {deltas.saves.pct}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Panel: Top Job Posts (clicking any opens its Overview!) */}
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
                  {topThreePosts.map(post => (
                    <button
                      key={post.id}
                      type="button"
                      className="rf-tfa-post-row"
                      onClick={() => openPostOverview(post.id)}
                      title="Open Overview for this post"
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
          </section>

          {/* Grow Your Reach */}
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

          {/* Get More Insights */}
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
