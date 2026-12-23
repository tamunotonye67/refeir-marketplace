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
  Eye,
  Globe2,
  HelpCircle,
  Info,
  LayoutGrid,
  List,
  MessageSquare,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Tablet,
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
    title: 'Boost Your Services & Profile Visibility with Refeir Pro',
    duration: '20m',
    bg: '#EDE9FE',
    pills: ['Targeting', 'Skills', 'Escrow', 'Boost'],
    summary:
      'Learn how to structure your service listings with high-intent client keywords, clear milestone pricing, and Pro visibility boosts.',
  },
  {
    id: 'guide-2',
    title: 'Getting Started with Service & Profile Impressions',
    duration: '30m',
    bg: '#EFE7DA',
    pills: ['Search Rank', 'Client Views'],
    summary:
      'Understand how Refeir surfaces your services and profile to verified clients in Nigeria, Kenya, Ghana, South Africa, and the diaspora.',
  },
  {
    id: 'guide-3',
    title: 'Optimizing Service Packages & Portfolio Previews',
    duration: '23m',
    bg: '#C5DB9B',
    pills: ['Case Study', 'Live Demo'],
    summary:
      'Compare case-study thumbnails, milestone packages, and portfolio walkthroughs to maximize client saves and shortlist rates.',
  },
  {
    id: 'guide-4',
    title: 'Converting Profile Views into Escrow Contracts',
    duration: '10m',
    bg: '#F8D4FA',
    pills: ['Hook', 'Scope', 'Trust'],
    summary:
      'Turn profile viewers into funded USD or local-currency milestones using clear deliverables and fast response times.',
  },
];

interface ProfileViewerItem {
  id: string;
  name: string;
  role: 'CLIENT' | 'SCOUT';
  headline: string;
  location: string;
  viewedTarget: string;
  isServiceView: boolean;
  timeAgo: string;
  avatar: string;
}

const PROFILE_VIEWERS: ProfileViewerItem[] = [
  {
    id: 'pv-1',
    name: 'David Kamau',
    role: 'CLIENT',
    headline: 'VP Engineering · PaySwift Africa',
    location: 'Nairobi, Kenya',
    viewedTarget: 'Viewed your service: Senior React & Next.js Fintech Checkout Architecture',
    isServiceView: true,
    timeAgo: '2h ago',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'pv-2',
    name: 'Tariq Al-Mansoor',
    role: 'SCOUT',
    headline: 'Fintech Talent Scout · Refeir Verified',
    location: 'London, UK',
    viewedTarget: 'Viewed your profile & portfolio',
    isServiceView: false,
    timeAgo: '5h ago',
    avatar: 'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'pv-3',
    name: 'Tunde Bakare',
    role: 'CLIENT',
    headline: 'Founder · KudiFlow Technologies',
    location: 'Lagos, Nigeria',
    viewedTarget: 'Viewed your service: M-Pesa, Paystack & Cross-Border Escrow API Integration',
    isServiceView: true,
    timeAgo: 'Yesterday',
    avatar: 'https://images.unsplash.com/photo-1507152832244-10d45c7eda57?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'pv-4',
    name: 'Kwame Boateng',
    role: 'SCOUT',
    headline: 'Senior Technical Recruiter',
    location: 'Accra, Ghana',
    viewedTarget: 'Viewed your profile & verified credentials',
    isServiceView: false,
    timeAgo: '2 days ago',
    avatar: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=160&q=80',
  },
];

const CHART_SERIES_RATIO = [0.42, 0.48, 0.72, 0.56, 0.68, 0.52, 0.5, 0.34, 0.33, 0.61, 0.67, 0.74, 0.63, 0.4, 0.46, 0.44, 0.69, 0.59, 0.71, 0.6, 0.66, 0.57, 0.43, 0.89, 0.58, 0.96, 0.47, 0.54, 0.38];
const CHART_DATES = ['Nov 21', 'Nov 25', 'Nov 29', 'Dec 3', 'Dec 7', 'Dec 11', 'Dec 15', 'Dec 19'];

const AUDIENCE_INTERESTS = [
  { name: 'Fintech & Payments', affinity: '3.36x', reachPct: 16.4, reachCount: '1.64K', standout: false, thumb: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=100&q=80' },
  { name: 'SaaS Engineering', affinity: '1.86x', reachPct: 35.6, reachCount: '3.56K', standout: false, thumb: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=100&q=80' },
  { name: 'Product Design', affinity: '1.71x', reachPct: 45.5, reachCount: '4.55K', standout: true, thumb: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=100&q=80' },
  { name: 'AI & Automation', affinity: '1.54x', reachPct: 44.9, reachCount: '4.49K', standout: false, thumb: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=100&q=80' },
  { name: 'Mobile Apps', affinity: '1.45x', reachPct: 58.2, reachCount: '5.82K', standout: false, thumb: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=100&q=80' },
  { name: 'E-Commerce', affinity: '1.28x', reachPct: 50.5, reachCount: '5.05K', standout: false, thumb: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=100&q=80' },
  { name: 'Cloud & DevOps', affinity: '1.26x', reachPct: 55.8, reachCount: '5.58K', standout: false, thumb: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=100&q=80' },
  { name: 'Startup Growth', affinity: '1.25x', reachPct: 66.3, reachCount: '6.63K', standout: false, thumb: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=100&q=80' },
];

const AUDIENCE_AGE_BARS = [
  { label: '18-24', pctText: '40.7%', heightPct: 86 },
  { label: '25-34', pctText: '42.9%', heightPct: 92 },
  { label: '35-44', pctText: '8.5%', heightPct: 24 },
  { label: '45-49', pctText: '<5%', heightPct: 14 },
  { label: '50-54', pctText: '<5%', heightPct: 14 },
  { label: '55-64', pctText: '<5%', heightPct: 14 },
  { label: '65+', pctText: '<5%', heightPct: 14 },
];

const AUDIENCE_LOCATIONS = [
  { rank: 1, country: 'Nigeria', pct: '30.1%' },
  { rank: 2, country: 'United Kingdom', pct: '26.4%' },
  { rank: 3, country: 'Kenya', pct: '16.9%' },
  { rank: 4, country: 'United States', pct: '6.4%' },
  { rank: 5, country: 'Ghana', pct: '6.0%' },
  { rank: 6, country: 'South Africa', pct: '4.8%' },
  { rank: 7, country: 'Rwanda', pct: '3.2%' },
  { rank: 8, country: 'Egypt', pct: '2.7%' },
  { rank: 9, country: 'Canada', pct: '2.1%' },
  { rank: 10, country: 'Germany', pct: '1.4%' },
];

const AUDIENCE_DEVICES = [
  { rank: 1, name: 'Web', pct: 64.3, kind: 'web' as const },
  { rank: 2, name: 'Android Mobile', pct: 44.3, kind: 'phone' as const },
  { rank: 3, name: 'iPhone', pct: 21.6, kind: 'phone' as const },
  { rank: 4, name: 'Mobile Web', pct: 11.5, kind: 'web' as const },
  { rank: 5, name: 'Android Tablet', pct: 3.3, kind: 'tablet' as const },
  { rank: 6, name: 'iPad', pct: 2.2, kind: 'tablet' as const },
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

  const [viewMode, setViewMode] = useState<'summary' | 'overview' | 'audience'>('summary');
  const [focusedPostId, setFocusedPostId] = useState<string | null>(null);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);

  // Audience Insights controls
  const [audTab, setAudTab] = useState<'talent' | 'all' | 'compare'>('talent');
  const [audScope, setAudScope] = useState<'total' | 'engaged'>('total');
  const [audScopeMenuOpen, setAudScopeMenuOpen] = useState(false);
  const [showAllInterests, setShowAllInterests] = useState(false);
  const [showAllCountries, setShowAllCountries] = useState(false);
  const [viewerFilter, setViewerFilter] = useState<'ALL' | 'CLIENT' | 'SCOUT' | 'SERVICES'>('ALL');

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
                ? 'You are previewing Talent Pro Service & Profile Analytics with live interactive demo data.'
                : 'Upgrade to Refeir Pro to see who viewed your profile, service impressions, and client saves.'}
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
                My Services
              </button>
              <span>•</span>
              <button
                type="button"
                className="rf-tfa-inline-link"
                onClick={() => onNavigate('/account/profile')}
              >
                My Profile
              </button>
            </div>
          </div>
        </div>

        <div className="rf-tfa-score-box">
          <div className="rf-tfa-score-label">Profile & Service Score</div>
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
        <div className="rf-tfa-pro-bento">
          <div className="rf-tfa-pro-hero">
            <div>
              <span className="rf-tfa-pro-chip">
                <ShieldCheck size={13} />
                <span>Refeir Talent Pro</span>
              </span>
              <h1 style={{ margin: '0.85rem 0 0.5rem', fontSize: 'clamp(1.375rem, 2.5vw, 1.75rem)', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.2 }}>
                See who viewed your profile &amp; services
              </h1>
              <p style={{ margin: 0, fontSize: '0.9375rem', color: 'rgba(255, 255, 255, 0.8)', lineHeight: 1.55 }}>
                Unlock full service impressions, client &amp; scout profile views, audience demographics, and 90-day performance trends.
              </p>
            </div>

            <ul className="rf-tfa-pro-list">
              <li>
                <Eye size={16} color="#A3F55B" />
                <span>Full list of Clients &amp; Scouts who viewed your profile</span>
              </li>
              <li>
                <TrendingUp size={16} color="#A3F55B" />
                <span>Service impressions, saves, and outbound click trends</span>
              </li>
              <li>
                <Globe2 size={16} color="#A3F55B" />
                <span>Audience location, device &amp; interest insights with CSV export</span>
              </li>
            </ul>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button type="button" className="rf-btn rf-btn-primary" onClick={() => setShowProModal(true)}>
                <span>Upgrade to Talent Pro</span>
                <ArrowRight size={15} />
              </button>
              <button
                type="button"
                className="rf-btn"
                style={{ background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.22)' }}
                onClick={() => setDemoEnabled(true)}
              >
                Preview Pro Demo
              </button>
            </div>
          </div>

          <div className="rf-tfa-pro-preview">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
                <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--rf-cream)' }}>
                  Recent Profile &amp; Service Viewers
                </span>
                <span className="rf-tfa-viewer-badge">4 this week</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {PROFILE_VIEWERS.slice(0, 3).map(v => (
                  <div key={v.id} className="rf-tfa-pro-blur-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', minWidth: 0 }}>
                      <img src={v.avatar} alt="" className="rf-tfa-viewer-avatar" style={{ width: '36px', height: '36px', filter: 'blur(3px)' }} />
                      <div className="rf-tfa-pro-blur-text">
                        <div style={{ fontWeight: 700, fontSize: '0.84375rem', color: 'var(--rf-cream)' }}>{v.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--rf-slate-300)' }}>{v.headline}</div>
                      </div>
                    </div>
                    <span className="rf-tfa-viewer-badge">{v.role === 'CLIENT' ? 'Client' : 'Scout'}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-300)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--rf-bg-card-border)', paddingTop: '0.85rem' }}>
              <span>Service impressions (30d)</span>
              <strong style={{ color: 'var(--rf-cream)', fontSize: '0.9375rem' }}>{formatCompact(summaryTotals.impressions)}</strong>
            </div>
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

          {/* Top Services Table */}
          <section aria-label="Top Services Table" style={{ marginBottom: '2.75rem' }}>
            <h2 className="rf-tfa-main-title" style={{ marginBottom: '0.2rem' }}>Top Services</h2>
            <p className="rf-tfa-ov-sub" style={{ marginBottom: '0.9rem' }}>
              Displays up to 50 services based on the sorted metric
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
                  <span>Services updated in the last 30 days</span>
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
                    <th>Service</th>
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
                  onClick={() => {
                    setSelectedCollectionId(col.id);
                    setViewMode('audience');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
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
      ) : viewMode === 'audience' ? (
        /* ==================================================================
           AUDIENCE INSIGHTS VIEW (Matches Screenshots 2–8)
           ================================================================== */
        <div>
          <button
            type="button"
            className="rf-tfa-back-btn"
            onClick={() => setViewMode('overview')}
          >
            <ArrowLeft size={16} />
            <span>
              Back to Overview
              {selectedCollectionId
                ? ` • ${COLLECTIONS.find(c => c.id === selectedCollectionId)?.name || ''}`
                : ''}
            </span>
          </button>

          {/* Top Tabs */}
          <div className="rf-tfa-aud-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={audTab === 'talent'}
              className={`rf-tfa-aud-tab ${audTab === 'talent' ? 'is-active' : ''}`}
              onClick={() => setAudTab('talent')}
            >
              {displayName}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={audTab === 'all'}
              className={`rf-tfa-aud-tab ${audTab === 'all' ? 'is-active' : ''}`}
              onClick={() => setAudTab('all')}
            >
              All Refeir clients
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={audTab === 'compare'}
              className={`rf-tfa-aud-tab ${audTab === 'compare' ? 'is-active' : ''}`}
              onClick={() => setAudTab('compare')}
            >
              Compare
            </button>
          </div>

          {/* Scope Dropdown + Export CSV */}
          <div className="rf-tfa-aud-controls">
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem', position: 'relative' }}>
              <span style={{ fontSize: '0.9375rem', color: 'var(--rf-cream)' }}>You are viewing insights for</span>
              <button
                type="button"
                className="rf-tfa-ov-pill-select is-blue"
                onClick={() => setAudScopeMenuOpen(v => !v)}
              >
                <span>{audScope === 'total' ? 'Your total audience' : 'Your engaged audience'}</span>
                <ChevronDown size={15} />
              </button>

              {audScopeMenuOpen && (
                <div className="rf-tfa-create-menu" style={{ left: '190px', top: '44px', width: '230px' }}>
                  <button
                    type="button"
                    className="rf-tfa-create-item"
                    onClick={() => {
                      setAudScope('total');
                      setAudScopeMenuOpen(false);
                    }}
                  >
                    <span>Your total audience</span>
                    {audScope === 'total' && <Check size={14} style={{ marginLeft: 'auto' }} />}
                  </button>
                  <button
                    type="button"
                    className="rf-tfa-create-item"
                    onClick={() => {
                      setAudScope('engaged');
                      setAudScopeMenuOpen(false);
                    }}
                  >
                    <span>Your engaged audience</span>
                    {audScope === 'engaged' && <Check size={14} style={{ marginLeft: 'auto' }} />}
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              className="rf-tfa-promote-btn"
              onClick={() => {
                const csv = [
                  'Interest,Affinity,AudienceReach,Count',
                  ...AUDIENCE_INTERESTS.map(i => `"${i.name}",${i.affinity},${i.reachPct}%,${i.reachCount}`),
                ].join('\n');
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'refeir-audience-insights.csv';
                a.click();
                URL.revokeObjectURL(url);
                showToast('CSV exported', 'Audience insights exported to refeir-audience-insights.csv.', 'SUCCESS');
              }}
            >
              Export CSV
            </button>
          </div>

          {/* Audience Summary Card (Screenshots 2 & 3) */}
          <section className="rf-tfa-aud-card" aria-label="Audience summary">
            <h2 className="rf-tfa-main-title">Audience summary</h2>
            <div className="rf-tfa-aud-kpis">
              <div>
                <div className="rf-tfa-perf-label">Audience size in last 30 days <Info size={13} /></div>
                <div className="rf-tfa-aud-kpi-val">
                  {audTab === 'all' ? '142K' : audScope === 'total' ? '10K' : '2.4K'}
                </div>
              </div>
              <div>
                <div className="rf-tfa-perf-label">Audience growth over time <Info size={13} /></div>
                <div className="rf-tfa-aud-kpi-val" style={{ color: '#16A34A', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                  <ArrowUp size={18} />
                  <span>{audScope === 'total' ? '8100%' : '3420%'}</span>
                </div>
              </div>
              <div>
                <div className="rf-tfa-perf-label">Top age group <Info size={13} /></div>
                <div className="rf-tfa-aud-kpi-val">25-34</div>
              </div>
            </div>

            <svg viewBox="0 0 900 220" width="100%" style={{ display: 'block', overflow: 'visible' }} role="img" aria-label="Audience growth area chart">
              <defs>
                <linearGradient id="rfAudGreenGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#66BB2A" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#2E7D32" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[
                { label: '0', y: 185 },
                { label: '1.25K', y: 142 },
                { label: '2.5K', y: 99 },
                { label: '3.75K', y: 56 },
                { label: '5K', y: 14 },
              ].map(t => (
                <g key={t.label}>
                  <line x1="48" y1={t.y} x2="890" y2={t.y} stroke="rgba(148, 163, 184, 0.2)" strokeWidth="1" />
                  <text x="4" y={t.y + 4} fontSize="11" fill="var(--rf-slate-400)">{t.label}</text>
                </g>
              ))}
              <path
                d="M48,185 L520,185 L560,180 L610,184 L645,171 L675,184 L700,152 L720,92 L732,126 L744,44 L754,96 L766,46 L782,118 L796,86 L812,112 L826,102 L840,178 L875,183 L890,185 L890,185 L48,185 Z"
                fill="url(#rfAudGreenGrad)"
              />
              <polyline
                fill="none"
                stroke="#2E7D32"
                strokeWidth="2.4"
                strokeLinejoin="round"
                points="48,185 520,185 560,180 610,184 645,171 675,184 700,152 720,92 732,126 744,44 754,96 766,46 782,118 796,86 812,112 826,102 840,178 875,183 890,185"
              />
              {[
                { label: 'Jun 2025', x: 75 },
                { label: 'Dec 2025', x: 335 },
                { label: 'Jun 2026', x: 615 },
                { label: 'Nov 2026', x: 870 },
              ].map(d => (
                <text key={d.label} x={d.x} y="206" fontSize="11" fill="var(--rf-slate-400)" textAnchor="middle">
                  {d.label}
                </text>
              ))}
            </svg>
          </section>

          {/* Audience Interests Card (Screenshots 3 & 5) */}
          <section className="rf-tfa-aud-card" aria-label="Audience interests">
            <h2 className="rf-tfa-main-title" style={{ marginBottom: '0.25rem' }}>Audience interests</h2>
            <p className="rf-tfa-ov-sub">
              See what your audience is uniquely interested in so you can make more informed decisions around targeting, creative, and more.
            </p>

            <div className="rf-tfa-table-wrap">
              <table className="rf-tfa-table">
                <thead>
                  <tr>
                    <th>Interests</th>
                    <th>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <span>Affinity</span>
                        <ArrowDown size={13} />
                        <Info size={13} />
                      </span>
                    </th>
                    <th>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <span>Audience reach</span>
                        <Info size={13} />
                      </span>
                    </th>
                    <th />
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {(showAllInterests ? AUDIENCE_INTERESTS : AUDIENCE_INTERESTS.slice(0, 5)).map(item => (
                    <tr key={item.name}>
                      <td>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600 }}>
                          <img src={item.thumb} alt="" style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover' }} />
                          <span>{item.name}</span>
                        </div>
                      </td>
                      <td>
                        <strong>{item.affinity}</strong> <span style={{ color: 'var(--rf-slate-300)' }}>likely to engage</span>
                      </td>
                      <td>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
                          <div className="rf-tfa-progress-track">
                            <div className="rf-tfa-progress-fill" style={{ width: `${item.reachPct}%` }} />
                          </div>
                          <span><strong>{item.reachPct}%</strong> of your audience</span>
                          <strong style={{ marginLeft: '0.5rem' }}>({item.reachCount})</strong>
                        </div>
                      </td>
                      <td>
                        {item.standout && <span className="rf-tfa-standout-pill">Standout audience</span>}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <ChevronRight size={15} color="var(--rf-slate-400)" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              className="rf-tfa-back-btn"
              style={{ marginTop: '0.85rem', marginBottom: 0, color: 'var(--rf-cream)' }}
              onClick={() => setShowAllInterests(v => !v)}
            >
              <span>{showAllInterests ? 'Show fewer categories' : 'View all 8 categories'}</span>
              {showAllInterests ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
            </button>
          </section>

          {/* Demographics Card (Screenshots 6, 7, 8) */}
          <section className="rf-tfa-aud-card" aria-label="Demographics">
            <h2 className="rf-tfa-main-title" style={{ marginBottom: '0.25rem' }}>Demographics</h2>
            <p className="rf-tfa-ov-sub" style={{ marginBottom: 0 }}>
              Who makes up this audience - age, gender, and geographic distribution based on the last 30 days of engagement.
            </p>

            {/* Age & Gender */}
            <div className="rf-tfa-demo-split">
              <div>
                <h3 className="rf-tfa-panel-title">Age</h3>
                <div className="rf-tfa-demo-sub">
                  <span>The age distribution of this audience</span>
                  <Info size={13} />
                </div>

                <div className="rf-tfa-age-bars">
                  {AUDIENCE_AGE_BARS.map(bar => (
                    <div key={bar.label} className="rf-tfa-age-col">
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--rf-cream)' }}>{bar.pctText}</span>
                      <div className="rf-tfa-age-bar" style={{ height: `${bar.heightPct}%` }} />
                    </div>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '0.5rem', marginTop: '0.45rem', textAlign: 'center', fontSize: '0.75rem', color: 'var(--rf-slate-300)' }}>
                  {AUDIENCE_AGE_BARS.map(bar => (
                    <span key={bar.label}>{bar.label}</span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="rf-tfa-panel-title">Gender</h3>
                <div className="rf-tfa-demo-sub">
                  <span>The gender distribution of this audience</span>
                  <Info size={13} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
                  <div style={{ textAlign: 'right', fontSize: '0.84375rem', lineHeight: 1.4 }}>
                    <div style={{ marginBottom: '0.85rem' }}>
                      <strong>26.0%</strong>
                      <div style={{ color: 'var(--rf-slate-300)' }}>Female</div>
                    </div>
                    <div>
                      <strong>6.6%</strong>
                      <div style={{ color: 'var(--rf-slate-300)' }}>Unspecified</div>
                    </div>
                  </div>

                  <svg width="144" height="144" viewBox="0 0 144 144" aria-label="Gender donut chart">
                    <circle cx="72" cy="72" r="52" fill="none" stroke="#DCFCE7" strokeWidth="22" />
                    <circle
                      cx="72"
                      cy="72"
                      r="52"
                      fill="none"
                      stroke="#66BB2A"
                      strokeWidth="22"
                      strokeDasharray="220 327"
                      strokeDashoffset="-80"
                    />
                    <circle
                      cx="72"
                      cy="72"
                      r="52"
                      fill="none"
                      stroke="#2E7D32"
                      strokeWidth="22"
                      strokeDasharray="85 327"
                      strokeDashoffset="165"
                    />
                  </svg>

                  <div style={{ fontSize: '0.84375rem', lineHeight: 1.4 }}>
                    <strong>67.4%</strong>
                    <div style={{ color: 'var(--rf-slate-300)' }}>Male</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Location & Device */}
            <div className="rf-tfa-demo-split" style={{ marginTop: '2.5rem' }}>
              <div>
                <h3 className="rf-tfa-panel-title">Location</h3>
                <div className="rf-tfa-demo-sub">
                  <span>The top locations for this audience</span>
                  <Info size={13} />
                </div>

                <table className="rf-tfa-table" style={{ minWidth: 0, marginTop: '0.75rem' }}>
                  <thead>
                    <tr>
                      <th />
                      <th>Country</th>
                      <th>% of audience reach</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(showAllCountries ? AUDIENCE_LOCATIONS : AUDIENCE_LOCATIONS.slice(0, 6)).map(loc => (
                      <tr key={loc.country}>
                        <td style={{ width: '28px', color: 'var(--rf-slate-400)' }}>{loc.rank}</td>
                        <td style={{ fontWeight: 500 }}>{loc.country}</td>
                        <td style={{ fontWeight: 600 }}>{loc.pct}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <button
                  type="button"
                  className="rf-tfa-back-btn"
                  style={{ marginTop: '0.75rem', marginBottom: 0, color: 'var(--rf-cream)' }}
                  onClick={() => setShowAllCountries(v => !v)}
                >
                  <span>{showAllCountries ? 'Show fewer countries' : 'View all 10 countries'}</span>
                  {showAllCountries ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                </button>
              </div>

              <div>
                <h3 className="rf-tfa-panel-title">Device</h3>
                <div className="rf-tfa-demo-sub">
                  <span>The devices used by this audience</span>
                  <Info size={13} />
                </div>

                <table className="rf-tfa-table" style={{ minWidth: 0, marginTop: '0.75rem' }}>
                  <thead>
                    <tr>
                      <th />
                      <th>Device</th>
                      <th>% of audience reach</th>
                    </tr>
                  </thead>
                  <tbody>
                    {AUDIENCE_DEVICES.map(dev => (
                      <tr key={dev.name}>
                        <td style={{ width: '28px', color: 'var(--rf-slate-400)' }}>{dev.rank}</td>
                        <td>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500 }}>
                            {dev.kind === 'web' ? (
                              <Globe2 size={15} />
                            ) : dev.kind === 'phone' ? (
                              <Smartphone size={15} />
                            ) : (
                              <Tablet size={15} />
                            )}
                            <span>{dev.name}</span>
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
                            <div className="rf-tfa-progress-track">
                              <div className="rf-tfa-progress-fill" style={{ width: `${dev.pct}%` }} />
                            </div>
                            <span style={{ fontWeight: 600 }}>{dev.pct}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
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

          {/* Main Rounded Container: Your Services & Profile */}
          <section className="rf-tfa-main-card" aria-label="Your Services and Profile Analytics">
            <div className="rf-tfa-main-head">
              <h2 className="rf-tfa-main-title">Your Services & Profile</h2>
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
                      <span>Create a new service</span>
                    </button>
                    <button
                      type="button"
                      className="rf-tfa-create-item"
                      onClick={() => {
                        setCreateMenuOpen(false);
                        onNavigate('/account/profile');
                      }}
                    >
                      <TrendingUp size={15} />
                      <span>Update your profile</span>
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
                      <div className="rf-tfa-metric-label">Service impressions</div>
                      <div className="rf-tfa-metric-val">{formatCompact(summaryTotals.impressions)}</div>
                    </div>
                    <span className={`rf-tfa-delta ${deltas.impressions.up ? 'is-up' : 'is-down'}`}>
                      {deltas.impressions.up ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                      {deltas.impressions.pct}%
                    </span>
                  </div>

                  <div className="rf-tfa-metric-row">
                    <div>
                      <div className="rf-tfa-metric-label">Profile views</div>
                      <div className="rf-tfa-metric-val">{Math.round(summaryTotals.impressions * 0.14)}</div>
                    </div>
                    <span className={`rf-tfa-delta ${deltas.audience.up ? 'is-up' : 'is-down'}`}>
                      {deltas.audience.up ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                      {deltas.audience.pct}%
                    </span>
                  </div>

                  <div className="rf-tfa-metric-row">
                    <div>
                      <div className="rf-tfa-metric-label">Engagement & Inquiries</div>
                      <div className="rf-tfa-metric-val">{formatCompact(summaryTotals.engagement)}</div>
                    </div>
                    <span className={`rf-tfa-delta ${deltas.engagement.up ? 'is-up' : 'is-down'}`}>
                      {deltas.engagement.up ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                      {deltas.engagement.pct}%
                    </span>
                  </div>

                  <div className="rf-tfa-metric-row">
                    <div>
                      <div className="rf-tfa-metric-label">Saves & Shortlists</div>
                      <div className="rf-tfa-metric-val">{formatCompact(summaryTotals.saves)}</div>
                    </div>
                    <span className={`rf-tfa-delta ${deltas.saves.up ? 'is-up' : 'is-down'}`}>
                      {deltas.saves.up ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                      {deltas.saves.pct}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Panel: Top Services (clicking any opens its Overview!) */}
              <div className="rf-tfa-panel">
                <div className="rf-tfa-panel-head">
                  <button
                    type="button"
                    className="rf-tfa-sort-btn"
                    onClick={() => setSortMenuOpen(v => !v)}
                    aria-expanded={sortMenuOpen}
                  >
                    <span>Top Services</span>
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
                      title="Open Overview for this service"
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

          {/* LinkedIn-Style: Who Viewed Your Profile & Services */}
          <section className="rf-tfa-viewers-card" aria-label="Who viewed your profile and services">
            <div className="rf-tfa-main-head" style={{ marginBottom: '0.5rem' }}>
              <div>
                <h2 className="rf-tfa-main-title" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Eye size={18} color="var(--rf-green)" />
                  <span>Who viewed your profile & services</span>
                </h2>
                <p className="rf-tfa-ov-sub" style={{ margin: '0.25rem 0 0' }}>
                  Verified clients and scouts who recently inspected your profile or service listings.
                </p>
              </div>

              <div className="rf-reviews-filters" style={{ marginTop: 0 }}>
                {(
                  [
                    { id: 'ALL', label: 'All viewers' },
                    { id: 'CLIENT', label: 'Clients' },
                    { id: 'SCOUT', label: 'Scouts' },
                    { id: 'SERVICES', label: 'Service views' },
                  ] as const
                ).map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`rf-reviews-filter-btn ${viewerFilter === tab.id ? 'is-active' : ''}`}
                    onClick={() => setViewerFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rf-tfa-viewers-list">
              {PROFILE_VIEWERS.filter(v => {
                if (viewerFilter === 'CLIENT') return v.role === 'CLIENT';
                if (viewerFilter === 'SCOUT') return v.role === 'SCOUT';
                if (viewerFilter === 'SERVICES') return v.isServiceView;
                return true;
              }).map(viewer => (
                <div key={viewer.id} className="rf-tfa-viewer-row">
                  <div className="rf-tfa-viewer-left">
                    <img src={viewer.avatar} alt={viewer.name} className="rf-tfa-viewer-avatar" />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.45rem' }}>
                        <strong style={{ fontSize: '0.9375rem', color: 'var(--rf-cream)' }}>{viewer.name}</strong>
                        <span className="rf-tfa-viewer-badge">{viewer.role === 'CLIENT' ? 'Client' : 'Scout'}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)' }}>• {viewer.timeAgo}</span>
                      </div>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--rf-slate-200)', marginTop: '2px' }}>
                        {viewer.headline} · {viewer.location}
                      </div>
                      <div style={{ fontSize: '0.78125rem', color: 'var(--rf-green)', fontWeight: 600, marginTop: '3px' }}>
                        {viewer.viewedTarget}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="rf-btn rf-btn-secondary rf-btn-sm"
                    style={{ gap: '0.4rem', flexShrink: 0 }}
                    onClick={() => onNavigate('/messages')}
                  >
                    <MessageSquare size={14} />
                    <span>Message</span>
                  </button>
                </div>
              ))}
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
        defaultRole="TALENT"
      />
    </div>
  );
};
