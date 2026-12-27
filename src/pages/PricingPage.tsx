import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Briefcase,
  Compass,
  Building2,
  ShieldCheck,
  Zap,
  TrendingUp,
  Award,
  Users,
  Rocket,
  FileText,
  Clock,
  Lock,
} from 'lucide-react';
import { RefeirProModal } from '../components/common/RefeirProModal';
import '../styles/pricing.css';

interface PricingPageProps {
  onNavigate: (path: string) => void;
}

type Role = 'SCOUT' | 'TALENT' | 'CLIENT';
type Channel = 'SCOUT' | 'DIRECT' | 'PROPOSAL';
type Currency = 'USD' | 'NGN' | 'KES' | 'GHS';

const CURRENCIES: Record<Currency, { symbol: string; rate: number; label: string }> = {
  USD: { symbol: '$', rate: 1, label: 'USD ($)' },
  NGN: { symbol: '₦', rate: 1550, label: 'NGN (₦)' },
  KES: { symbol: 'KSh ', rate: 130, label: 'KES (KSh)' },
  GHS: { symbol: 'GH₵ ', rate: 15, label: 'GHS (GH₵)' }
};

interface RoleTierCard {
  name: string;
  desc: string;
  cta: string;
  lead: string;
  features: string[];
  priceBig: string;
  priceUnit: string;
  example?: string;
  popular?: boolean;
  isPro: boolean;
  actionType: 'NAVIGATE' | 'PRO_MODAL';
  path?: string;
}

interface RoleDeckConfig {
  label: string;
  headline: string;
  subtitle: string;
  altPrompt: string;
  altLinkLabel: string;
  altTarget: Role;
  cards: [RoleTierCard, RoleTierCard];
}

const ROLE_PRICING_DECKS: Record<Role, RoleDeckConfig> = {
  CLIENT: {
    label: 'Clients',
    headline: 'Flexible pricing that scales with your business',
    subtitle:
      "Access scout-vetted African talent for one-time milestones or ongoing projects. It's free to get started—pay only when you fund escrow.",
    altPrompt: 'Looking to work or refer?',
    altLinkLabel: 'Join as talent',
    altTarget: 'TALENT',
    cards: [
      {
        name: 'Free',
        desc: 'Hire for occasional, project-based work',
        cta: 'Get started for free',
        lead: 'Free includes:',
        features: [
          'Marketplace access—vetted talent across Africa',
          'Talent profiles—portfolios, ratings, and work history',
          'Hiring tools—proposals, referrals, and milestone terms',
          'Project workspace—messages, deliverables, and status',
          'Trust Vault escrow—only pay for approved milestones',
        ],
        priceBig: '5%',
        priceUnit: 'escrow protection fee',
        example: 'For example, a $100 milestone costs $105 in total with zero monthly retainer.',
        isPro: false,
        actionType: 'NAVIGATE',
        path: '/marketplace',
      },
      {
        name: 'Business Pro',
        desc: 'Hire for complex, ongoing work at scale',
        cta: 'Get started with Pro',
        lead: 'Everything in Free, plus:',
        popular: true,
        features: [
          'Curated shortlists—scout-vetted talent in 24–48 hours',
          'Expert-Vetted talent—priority access to top African specialists',
          'Refrica AI hiring—automated scopes and brief matching',
          'Consolidated multi-currency billing (USD, NGN, KES, GHS)',
          'Zero dispute administration fees on Trust Vault',
        ],
        priceBig: '$49',
        priceUnit: '/ month · 5% escrow fee',
        example: 'Unlock team seats, priority mediation, and curated scout shortlists.',
        isPro: true,
        actionType: 'PRO_MODAL',
      },
    ],
  },
  TALENT: {
    label: 'Talent',
    headline: 'Grow your freelance business your way',
    subtitle:
      'Find jobs, win more clients through trusted referrals, and get paid reliably via Trust Vault—start free, upgrade plans when you’re ready.',
    altPrompt: 'Looking to hire?',
    altLinkLabel: 'Join as a client',
    altTarget: 'CLIENT',
    cards: [
      {
        name: 'Free',
        desc: 'Best for talent getting started on Refeir',
        cta: 'Get started today',
        lead: 'Free includes:',
        features: [
          'Find opportunities fast—open projects updated in real time',
          'Showcase your portfolio—highlight your best work to win clients',
          'All-in-one workspace—manage proposals, messages, and milestones',
          'Trust Vault protection—get paid reliably for approved work',
          'Keep 95% on direct project proposals and 90% on scout referrals',
        ],
        priceBig: '$0',
        priceUnit: '/ month',
        isPro: false,
        actionType: 'NAVIGATE',
        path: '/dashboard/talent',
      },
      {
        name: 'Talent Pro',
        desc: 'Perfect for experts ready to grow their business',
        cta: 'Get started today',
        lead: 'Everything in Free, plus:',
        popular: true,
        features: [
          'Get 50 Refeir Credits each month—apply to more projects',
          'Receive personalized job alerts—discover relevant briefs faster',
          'Unlock profile & proposal analytics—see who viewed your services',
          'Pay 0% platform fee on direct client invitations',
          'Featured placement in client search results across Africa',
        ],
        priceBig: '$19.99',
        priceUnit: '/ month',
        isPro: true,
        actionType: 'PRO_MODAL',
      },
    ],
  },
  SCOUT: {
    label: 'Scouts',
    headline: 'Earn reliably from your trusted network',
    subtitle:
      'Refer vetted African professionals to live client briefs and earn 10% on every approved milestone—start free, upgrade when you scale.',
    altPrompt: 'Looking to hire?',
    altLinkLabel: 'Join as a client',
    altTarget: 'CLIENT',
    cards: [
      {
        name: 'Free',
        desc: 'Best for scouts starting to refer talent',
        cta: 'Get started today',
        lead: 'Free includes:',
        features: [
          'Earn 10% commission on every approved milestone',
          '0% platform fee on standard referral rates up to 10%',
          'Shareable referral links with automatic attribution',
          'Automatic Trust Vault payout on milestone approval',
          'Multi-currency withdrawals in USD, NGN, KES, or GHS',
        ],
        priceBig: '$0',
        priceUnit: '/ month',
        example: '2% Airfee applies only to custom referral rates above 10%.',
        isPro: false,
        actionType: 'NAVIGATE',
        path: '/dashboard/scout',
      },
      {
        name: 'Scout Pro',
        desc: 'Built for active scouts & talent connectors',
        cta: 'Get started today',
        lead: 'Everything in Free, plus:',
        popular: true,
        features: [
          'Monthly Airfee waiver tokens—keep more on custom referral rates',
          'Refrica AI matching—pair top talent to open briefs faster',
          'Link telemetry & conversion analytics on every referral',
          'Priority referral review and faster escrow payout speed',
          'Verified Scout Pro badge on your public profile',
        ],
        priceBig: '$14.99',
        priceUnit: '/ month',
        isPro: true,
        actionType: 'PRO_MODAL',
      },
    ],
  },
};

interface RefeirOneBenefit {
  icon: React.ReactNode;
  text: string;
}

interface RefeirOneGroup {
  title: string;
  items: RefeirOneBenefit[];
}

interface RefeirOneTier {
  id: string;
  name: string;
  role: Role;
  monthlyUsd: number;
  annualMonthlyUsd: number;
  popular?: boolean;
  cta: string;
  note: string;
  lead: string;
  groups: RefeirOneGroup[];
}

const REFEIR_ONE_TIERS: RefeirOneTier[] = [
  {
    id: 'one-pro',
    name: 'One Pro',
    role: 'SCOUT',
    monthlyUsd: 7,
    annualMonthlyUsd: 5.5,
    cta: 'Get One Pro',
    note: 'Includes Talent & Scout starter Pro access',
    lead: 'Our introductory Pro plan:',
    groups: [
      {
        title: 'Marketplace Benefits',
        items: [
          { icon: <Award size={15} />, text: 'Verified Refeir One badge on profile' },
          { icon: <TrendingUp size={15} />, text: 'Higher ranking in Talent & Service search' },
          { icon: <Zap size={15} />, text: '15 bonus Refeir Credits every month' },
          { icon: <Briefcase size={15} />, text: 'Custom profile handle & portfolio showcase' },
        ],
      },
      {
        title: 'Scout & Analytics Benefits',
        items: [
          { icon: <Compass size={15} />, text: '2 Airfee waiver tokens per month' },
          { icon: <FileText size={15} />, text: 'Core link telemetry & click tracking' },
        ],
      },
    ],
  },
  {
    id: 'one-premium',
    name: 'One Premium',
    role: 'TALENT',
    monthlyUsd: 25,
    annualMonthlyUsd: 20,
    popular: true,
    cta: 'Get One Premium',
    note: 'Unlocks Talent Pro + Scout Pro + Refrica AI',
    lead: 'Everything in One Pro, and:',
    groups: [
      {
        title: 'Talent & Agency Benefits',
        items: [
          { icon: <Rocket size={15} />, text: 'Featured placement in client search results' },
          { icon: <Users size={15} />, text: 'Profile Viewers & Service Impression Analytics' },
          { icon: <Zap size={15} />, text: '50 bonus Refeir Credits every month' },
          { icon: <Clock size={15} />, text: 'Priority dispatch for Refeir Desk briefs' },
        ],
      },
      {
        title: 'Scout & Refrica AI Benefits',
        items: [
          { icon: <Compass size={15} />, text: '5 Airfee waiver tokens per month' },
          { icon: <TrendingUp size={15} />, text: 'Refrica AI proposal & brief matching assistant' },
          { icon: <Check size={15} />, text: 'Priority referral review & payout speed' },
        ],
      },
    ],
  },
  {
    id: 'one-super',
    name: 'One Super',
    role: 'CLIENT',
    monthlyUsd: 49,
    annualMonthlyUsd: 39,
    cta: 'Get One Super',
    note: 'Full Talent, Scout, Agency & Client Pro access',
    lead: 'Everything in One Premium, and:',
    groups: [
      {
        title: 'Multi-Role & Client Benefits',
        items: [
          { icon: <Building2 size={15} />, text: 'Switch seamlessly across Talent, Scout, Agency & Client' },
          { icon: <Clock size={15} />, text: 'Refeir Desk Pro: 24-hour curated talent shortlists' },
          { icon: <ShieldCheck size={15} />, text: 'Zero dispute administration fees on Trust Vault' },
          { icon: <Users size={15} />, text: 'Team seats & agency client roster management' },
        ],
      },
      {
        title: 'AI & Priority Benefits',
        items: [
          { icon: <Rocket size={15} />, text: 'Unlimited Refrica AI scopes & pitch drafts' },
          { icon: <TrendingUp size={15} />, text: 'Real-time audience & conversion funnel insights' },
        ],
      },
    ],
  },
  {
    id: 'one-ultra',
    name: 'One Ultra',
    role: 'CLIENT',
    monthlyUsd: 99,
    annualMonthlyUsd: 79,
    cta: 'Get One Ultra',
    note: 'Enterprise multi-seat & concierge access',
    lead: 'Everything in One Super, and:',
    groups: [
      {
        title: 'Enterprise & Concierge Benefits',
        items: [
          { icon: <Award size={15} />, text: 'Dedicated hiring & scouting partner' },
          { icon: <Lock size={15} />, text: 'Custom NDA, IP & consolidated Trust Vault invoicing' },
          { icon: <Rocket size={15} />, text: 'Earliest access to new Refeir & Refrica AI tools' },
          { icon: <ShieldCheck size={15} />, text: 'VIP 2-hour Trust & Safety and payout support' },
        ],
      },
    ],
  },
];

const CHANNELS: { key: Channel; label: string }[] = [
  { key: 'SCOUT', label: 'Scout referral' },
  { key: 'DIRECT', label: 'Direct hire' },
  { key: 'PROPOSAL', label: 'Talent proposal' }
];

const FAQS = [
  {
    q: 'How does a scout referral work on a $1,000 milestone?',
    a: 'The client funds $1,050 into escrow ($1,000 milestone + 5% marketplace fee). When the work is approved, the talent receives $900 and the referring scout earns $100.'
  },
  {
    q: 'What happens when a client hires talent directly?',
    a: 'On a $1,000 milestone, the client pays $1,050. The talent receives $900 on approval, and Refeir retains a 10% direct hire fee plus the 5% client fee.'
  },
  {
    q: 'What if talent wins work through their own proposal?',
    a: 'When talent applies directly to an open project and wins, they keep 95% of the milestone ($950 on a $1,000 milestone) while the client pays the standard 5% fee.'
  },
  {
    q: 'When are funds released from escrow?',
    a: 'Clients fund each milestone upfront. Money is held in escrow while work is in progress and released to the talent and scout as soon as the client approves the deliverable.'
  },
  {
    q: 'Do I need a Pro plan to use Refeir?',
    a: 'No. Joining, posting projects, referring talent, and winning work are free. Pro plans are optional monthly upgrades and can be canceled anytime.'
  }
];

const PRESETS = [500, 1000, 2500, 5000, 10000];

export const PricingPage: React.FC<PricingPageProps> = ({ onNavigate }) => {
  const [activePricingRole, setActivePricingRole] = useState<Role>('CLIENT');
  const [showProModal, setShowProModal] = useState(false);
  const [proRole, setProRole] = useState<Role>('TALENT');
  const [milestoneAmount, setMilestoneAmount] = useState<number>(1000);
  const [channel, setChannel] = useState<Channel>('SCOUT');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'ANNUAL'>('MONTHLY');
  const [oneCarouselIndex, setOneCarouselIndex] = useState<number>(0);

  const activeDeck = ROLE_PRICING_DECKS[activePricingRole];

  const openProModalForRole = (role: Role) => {
    setProRole(role);
    setShowProModal(true);
  };

  const formatCur = (valUsd: number) => {
    const cfg = CURRENCIES[currency];
    return `${cfg.symbol}${Math.round(valUsd * cfg.rate).toLocaleString()}`;
  };

  const clientTotal = Math.round(milestoneAmount * 1.05);
  let scoutAmount = 0;
  let talentAmount = Math.round(milestoneAmount * 0.9);
  let talentPercent = 90;
  let platformTotal = Math.round(milestoneAmount * 0.05);
  let platformNote = '5% client fee';

  if (channel === 'SCOUT') {
    scoutAmount = Math.round(milestoneAmount * 0.1);
  } else if (channel === 'DIRECT') {
    platformTotal = Math.round(milestoneAmount * 0.15);
    platformNote = '5% client + 10% direct';
  } else {
    talentPercent = 95;
    talentAmount = Math.round(milestoneAmount * 0.95);
    platformTotal = Math.round(milestoneAmount * 0.1);
    platformNote = '5% client + 5% talent';
  }

  return (
    <div className="rf-pr-page">
      {/* Segmented Role Switcher + Centered Hero */}
      <section className="rf-pr-hero-centered">
        <div className="rf-pr-role-switcher" role="tablist" aria-label="Pricing by role">
          {(['CLIENT', 'TALENT', 'SCOUT'] as Role[]).map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={activePricingRole === r}
              className={`rf-pr-role-tab${activePricingRole === r ? ' is-active' : ''}`}
              onClick={() => setActivePricingRole(r)}
            >
              {ROLE_PRICING_DECKS[r].label}
            </button>
          ))}
        </div>

        <h1 className="rf-pr-title-lg">{activeDeck.headline}</h1>
        <p className="rf-pr-subtitle-centered">{activeDeck.subtitle}</p>
        <p className="rf-pr-alt-link">
          {activeDeck.altPrompt}{' '}
          <button type="button" onClick={() => setActivePricingRole(activeDeck.altTarget)}>
            {activeDeck.altLinkLabel}
          </button>
        </p>
      </section>

      {/* 2-Card Free vs Pro Comparison */}
      <section className="rf-pr-two-wrap">
        {/* Subtle Flat Stepped-Arch Backdrop with Whisper-Soft Diagonal Pattern */}
        <div className="rf-pr-arch-backdrop" aria-hidden="true">
          <svg
            className="rf-pr-arch-svg"
            viewBox="0 0 1440 340"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Soft radial glow concentrated gently behind the gap between the two cards */}
              <radialGradient id="rfPrArchGlow" cx="50%" cy="98%" r="48%" fx="50%" fy="98%">
                <stop offset="0%" stopColor="var(--pr-arch-glow, #E4F2E2)" stopOpacity="0.88" />
                <stop offset="48%" stopColor="var(--pr-arch-mid, #F1F6F1)" stopOpacity="0.58" />
                <stop offset="82%" stopColor="var(--pr-arch-edge, #F7F8F8)" stopOpacity="0.24" />
                <stop offset="100%" stopColor="var(--pr-arch-edge, #F7F8F8)" stopOpacity="0" />
              </radialGradient>

              <pattern
                id="rfPrArchStripes"
                width="16"
                height="16"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(42)"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="16"
                  stroke="var(--pr-arch-stripe, rgba(46, 125, 50, 0.04))"
                  strokeWidth="1"
                />
              </pattern>

              {/* Vertical fade so the top edge dissolves seamlessly into white (never a sharp dome) */}
              <linearGradient id="rfPrArchTopFade" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="white" stopOpacity="0" />
                <stop offset="28%" stopColor="white" stopOpacity="0.35" />
                <stop offset="68%" stopColor="white" stopOpacity="0.92" />
                <stop offset="100%" stopColor="white" stopOpacity="1" />
              </linearGradient>

              <linearGradient id="rfPrArchStrokeFade" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="white" stopOpacity="0" />
                <stop offset="45%" stopColor="white" stopOpacity="0.1" />
                <stop offset="72%" stopColor="white" stopOpacity="0.7" />
                <stop offset="100%" stopColor="white" stopOpacity="0.9" />
              </linearGradient>

              <mask id="rfPrArchFillMask">
                <rect x="0" y="0" width="1440" height="340" fill="url(#rfPrArchTopFade)" />
              </mask>

              <mask id="rfPrArchStrokeMask">
                <rect x="0" y="0" width="1440" height="340" fill="url(#rfPrArchStrokeFade)" />
              </mask>

              <path
                id="rfPrArchShape"
                d="M 0,339 L 0,292 L 70,292 Q 100,292 108,262 Q 116,232 146,232 L 154,232 Q 190,145 340,78 Q 520,10 720,10 Q 920,10 1100,78 Q 1250,145 1286,232 L 1294,232 Q 1324,232 1332,262 Q 1340,292 1370,292 L 1440,292 L 1440,339 Z"
              />
            </defs>

            <use href="#rfPrArchShape" fill="url(#rfPrArchGlow)" mask="url(#rfPrArchFillMask)" />
            <use
              href="#rfPrArchShape"
              fill="url(#rfPrArchStripes)"
              mask="url(#rfPrArchFillMask)"
            />
            <use
              href="#rfPrArchShape"
              fill="none"
              stroke="var(--pr-arch-stroke, rgba(15, 23, 42, 0.065))"
              strokeWidth="1"
              mask="url(#rfPrArchStrokeMask)"
            />
            <line
              x1="0"
              y1="339"
              x2="1440"
              y2="339"
              stroke="var(--pr-arch-stroke, rgba(15, 23, 42, 0.06))"
              strokeWidth="1"
            />
          </svg>
        </div>

        <div className="rf-pr-two-grid">
          {activeDeck.cards.map((card) => (
            <article
              key={card.name}
              className={`rf-pr-tier-card${card.isPro ? ' is-pro' : ''}`}
            >
              {card.popular && <span className="rf-pr-popular-ribbon">Popular</span>}

              <h2 className="rf-pr-tier-title">{card.name}</h2>
              <p className="rf-pr-tier-desc">{card.desc}</p>

              <button
                type="button"
                className={`rf-pr-tier-cta${card.isPro ? ' is-pro' : ''}`}
                onClick={() => {
                  if (card.actionType === 'PRO_MODAL') {
                    openProModalForRole(activePricingRole);
                  } else {
                    onNavigate(card.path || '/marketplace');
                  }
                }}
              >
                {card.cta}
              </button>

              <div className="rf-pr-tier-lead">{card.lead}</div>

              <ul className="rf-pr-tier-list">
                {card.features.map((f) => (
                  <li key={f}>
                    <Check size={16} strokeWidth={2.25} className="rf-pr-check" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="rf-pr-tier-foot">
                <div className="rf-pr-tier-price-row">
                  <span className="rf-pr-tier-price-big">{card.priceBig}</span>
                  <span className="rf-pr-tier-price-unit">{card.priceUnit}</span>
                </div>
                {card.example && <p className="rf-pr-tier-example">{card.example}</p>}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Fee Calculator */}
      <section id="rf-pr-calculator" className="rf-pr-section">
        <div className="rf-pr-head">
          <h2 className="rf-pr-h2">Fee calculator</h2>
          <p className="rf-pr-sub">See the exact payout breakdown for any milestone.</p>
        </div>

        <div className="rf-pr-calc">
          <div className="rf-pr-calc-left">
            <label className="rf-pr-label">Hiring type</label>
            <div className="rf-pr-tabs" role="tablist">
              {CHANNELS.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  role="tab"
                  aria-selected={channel === c.key}
                  className={channel === c.key ? 'is-active' : ''}
                  onClick={() => setChannel(c.key)}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="rf-pr-amount-head">
              <label className="rf-pr-label" htmlFor="rf-pr-range">
                Milestone amount
              </label>
              <select
                className="rf-pr-select"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                aria-label="Currency"
              >
                {(Object.keys(CURRENCIES) as Currency[]).map((c) => (
                  <option key={c} value={c}>
                    {CURRENCIES[c].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="rf-pr-amount-val">{formatCur(milestoneAmount)}</div>

            <input
              id="rf-pr-range"
              type="range"
              min={200}
              max={10000}
              step={50}
              value={milestoneAmount}
              onChange={(e) => setMilestoneAmount(Number(e.target.value))}
              className="rf-pr-range"
            />

            <div className="rf-pr-presets">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={milestoneAmount === p ? 'is-active' : ''}
                  onClick={() => setMilestoneAmount(p)}
                >
                  {formatCur(p)}
                </button>
              ))}
            </div>
          </div>

          <div className="rf-pr-calc-right">
            <div className="rf-pr-row">
              <span>Client pays <em>(milestone + 5%)</em></span>
              <strong>{formatCur(clientTotal)}</strong>
            </div>
            <div className="rf-pr-row">
              <span>Talent receives <em>({talentPercent}%)</em></span>
              <strong className="is-green">{formatCur(talentAmount)}</strong>
            </div>
            <div className="rf-pr-row">
              <span>Scout earns {channel === 'SCOUT' && <em>(10%)</em>}</span>
              <strong>{scoutAmount > 0 ? formatCur(scoutAmount) : '—'}</strong>
            </div>
            <div className="rf-pr-row">
              <span>Refeir fee <em>({platformNote})</em></span>
              <strong>{formatCur(platformTotal)}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Refeir One — Unified Multi-Role Subscription */}
      <section className="rf-pr-section rf-one-section" id="refeir-one">
        <div className="rf-one-shell">
          <div className="rf-one-topbar">
            <div className="rf-one-brand-icons" aria-label="Included workspaces">
              <span className="rf-one-role-dot" title="Talent">
                <Briefcase size={15} />
              </span>
              <span className="rf-one-role-dot" title="Scout">
                <Compass size={15} />
              </span>
              <span className="rf-one-role-dot" title="Agency">
                <Building2 size={15} />
              </span>
              <span className="rf-one-role-dot" title="Client">
                <ShieldCheck size={15} />
              </span>
            </div>

            <div className="rf-one-heading-wrap">
              <h2 className="rf-one-title">Refeir One</h2>
              <p className="rf-one-subtitle">
                One membership across Talent, Scout, Agency &amp; Client workspaces
              </p>
            </div>

            <div className="rf-one-billing-wrap">
              <div className="rf-one-billing-toggle" role="tablist" aria-label="Billing interval">
                <button
                  type="button"
                  role="tab"
                  aria-selected={billingCycle === 'MONTHLY'}
                  className={`rf-one-billing-btn${billingCycle === 'MONTHLY' ? ' is-active' : ''}`}
                  onClick={() => setBillingCycle('MONTHLY')}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={billingCycle === 'ANNUAL'}
                  className={`rf-one-billing-btn${billingCycle === 'ANNUAL' ? ' is-active' : ''}`}
                  onClick={() => setBillingCycle('ANNUAL')}
                >
                  Annual
                  <span className="rf-one-save-pill">-20%</span>
                </button>
              </div>
            </div>
          </div>

          <div className="rf-one-carousel-wrap">
            {oneCarouselIndex > 0 && (
              <button
                type="button"
                className="rf-one-nav-btn is-prev"
                aria-label="Previous Refeir One plans"
                onClick={() => setOneCarouselIndex(0)}
              >
                <ChevronLeft size={18} />
              </button>
            )}

            <div className="rf-one-viewport">
              <div
                className="rf-one-track"
                style={{
                  '--rf-one-index': oneCarouselIndex,
                } as React.CSSProperties}
              >
                {REFEIR_ONE_TIERS.map((tier) => {
                  const unitUsd =
                    billingCycle === 'ANNUAL' ? tier.annualMonthlyUsd : tier.monthlyUsd;
                  return (
                    <article
                      key={tier.id}
                      className={`rf-one-card${tier.popular ? ' is-popular' : ''}`}
                    >
                      <div className="rf-one-card-head">
                        <h3 className="rf-one-tier-name">{tier.name}</h3>
                        {tier.popular && (
                          <span className="rf-one-popular-badge">Most popular</span>
                        )}
                      </div>

                      <div className="rf-one-price-line">
                        <span className="rf-one-price-amt">{formatCur(unitUsd)}</span>
                        <span className="rf-one-price-unit">/month</span>
                      </div>

                      <button
                        type="button"
                        className={`rf-one-cta${tier.popular ? ' is-popular' : ''}`}
                        onClick={() => openProModalForRole(tier.role)}
                      >
                        {tier.cta}
                      </button>
                      <p className="rf-one-cta-note">{tier.note}</p>

                      <div className="rf-one-tier-lead">{tier.lead}</div>

                      {tier.groups.map((grp) => (
                        <div key={grp.title} className="rf-one-group">
                          <div className="rf-one-group-title">{grp.title}</div>
                          <ul className="rf-one-benefits">
                            {grp.items.map((item) => (
                              <li key={item.text} className="rf-one-benefit-item">
                                <span className="rf-one-benefit-icon">{item.icon}</span>
                                <span>{item.text}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </article>
                  );
                })}
              </div>
            </div>

            {oneCarouselIndex < 1 && (
              <button
                type="button"
                className="rf-one-nav-btn is-next"
                aria-label="Next Refeir One plans"
                onClick={() => setOneCarouselIndex(1)}
              >
                <ChevronRight size={18} />
              </button>
            )}
          </div>

          <p className="rf-one-disclaimer">
            Prices shown do not include applicable taxes or fees. Refeir One subscriptions auto-renew until canceled. Cancel anytime from Account Settings at least 24 hours prior to renewal. Local NGN, KES, GHS, and USD billing supported.
          </p>
        </div>
      </section>

      {/* Enterprise Split Card with Photo */}
      <section className="rf-pr-section">
        <div className="rf-pr-enterprise">
          <div className="rf-pr-enterprise-text">
            <h2 className="rf-pr-h2">Hiring a full team?</h2>
            <p className="rf-pr-sub">
              Refeir Business gives you scout-vetted shortlists in 48 hours, consolidated invoicing, and dedicated account management.
            </p>
            <div>
              <button
                type="button"
                className="rf-pr-btn is-primary"
                onClick={() => onNavigate('/business')}
              >
                Explore Refeir Business <ArrowRight size={16} />
              </button>
            </div>
          </div>
          <div className="rf-pr-enterprise-photo">
            <img
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80"
              alt="Engineering team working together"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="rf-pr-section">
        <div className="rf-pr-head">
          <h2 className="rf-pr-h2">Frequently asked questions</h2>
        </div>

        <div className="rf-pr-faq">
          {FAQS.map((item, i) => {
            const open = openFaq === i;
            return (
              <div key={item.q} className={`rf-pr-faq-item${open ? ' is-open' : ''}`}>
                <button
                  type="button"
                  className="rf-pr-faq-q"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? null : i)}
                >
                  <span>{item.q}</span>
                  <ChevronDown size={18} className="rf-pr-faq-icon" />
                </button>
                {open && <div className="rf-pr-faq-a">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </section>

      <RefeirProModal
        isOpen={showProModal}
        onClose={() => setShowProModal(false)}
        defaultRole={proRole}
      />
    </div>
  );
};

export default PricingPage;
