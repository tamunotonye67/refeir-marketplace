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

const CORE_PLANS = [
  {
    key: 'client',
    name: 'Clients',
    desc: 'Hire vetted talent with every milestone protected in escrow.',
    price: '5%',
    unit: 'marketplace fee per milestone',
    cta: 'Start hiring',
    path: '/marketplace',
    highlight: false,
    features: [
      'Post projects for free',
      'Escrow-protected milestone payments',
      'Curated referrals from verified scouts',
      'Pay in USD, NGN, KES, or GHS'
    ]
  },
  {
    key: 'scout',
    name: 'Scouts',
    desc: 'Refer skilled talent from your network and earn on every milestone.',
    price: '0%',
    unit: 'platform fee on standard referrals',
    cta: 'Start referring',
    path: '/dashboard/scout',
    highlight: true,
    features: [
      'Earn 10% on every milestone delivered',
      '0% fee on referral rates up to 10%',
      '2% Airfee on custom rates above 10% (waived with token)',
      'Automatic payout from escrow on approval'
    ]
  },
  {
    key: 'talent',
    name: 'Talent',
    desc: 'Win work through trusted referrals and get paid on time.',
    price: '10%',
    unit: 'scout commission on referred work',
    cta: 'Create profile',
    path: '/dashboard/talent',
    highlight: false,
    features: [
      'Free profile — no monthly subscription required',
      'Milestone funds locked in escrow before work starts',
      'Keep 95% on direct project proposals',
      'Fast local and cross-border withdrawals'
    ]
  }
];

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
    id: 'one-plus',
    name: 'One Plus',
    role: 'SCOUT',
    monthlyUsd: 7,
    annualMonthlyUsd: 5.5,
    cta: 'Get One Plus',
    note: 'Includes Talent & Scout starter access',
    lead: 'Our introductory plan:',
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
          { icon: <FileText size={15} />, text: 'Basic link telemetry & click tracking' },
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
    lead: 'Everything in One Plus, and:',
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
  const [showProModal, setShowProModal] = useState(false);
  const [proRole, setProRole] = useState<Role>('TALENT');
  const [milestoneAmount, setMilestoneAmount] = useState<number>(1000);
  const [channel, setChannel] = useState<Channel>('SCOUT');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'ANNUAL'>('MONTHLY');
  const [oneCarouselIndex, setOneCarouselIndex] = useState<number>(0);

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
      {/* Clean Split Hero */}
      <section className="rf-pr-hero">
        <div className="rf-pr-hero-text">
          <h1 className="rf-pr-title">Simple, transparent pricing</h1>
          <p className="rf-pr-subtitle">
            Free to join. No monthly retainers required. You only pay a small fee when milestones are funded and delivered through escrow.
          </p>
          <div className="rf-pr-hero-actions">
            <button
              type="button"
              className="rf-pr-btn is-primary"
              onClick={() => onNavigate('/marketplace')}
            >
              Get started
            </button>
            <button
              type="button"
              className="rf-pr-btn"
              onClick={() => {
                const el = document.getElementById('rf-pr-calculator');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Estimate fees
            </button>
          </div>
        </div>

        <div className="rf-pr-hero-photo">
          <img
            src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80"
            alt="Professionals collaborating in a workspace"
          />
        </div>
      </section>

      {/* Core Marketplace Plans */}
      <section className="rf-pr-section">
        <div className="rf-pr-head">
          <h2 className="rf-pr-h2">Core marketplace fees</h2>
          <p className="rf-pr-sub">Pay per milestone. Every project is protected by escrow.</p>
        </div>

        <div className="rf-pr-grid">
          {CORE_PLANS.map((plan) => (
            <div
              key={plan.key}
              className={`rf-pr-card${plan.highlight ? ' is-highlight' : ''}`}
            >
              <div className="rf-pr-card-top">
                <h3 className="rf-pr-card-title">{plan.name}</h3>
                {plan.highlight && <span className="rf-pr-tag">Most popular</span>}
              </div>
              <p className="rf-pr-card-desc">{plan.desc}</p>

              <div className="rf-pr-price">
                <span className="rf-pr-price-num">{plan.price}</span>
                <span className="rf-pr-price-unit">{plan.unit}</span>
              </div>

              <button
                type="button"
                className={`rf-pr-btn is-full${plan.highlight ? ' is-primary' : ''}`}
                onClick={() => onNavigate(plan.path)}
              >
                {plan.cta}
              </button>

              <ul className="rf-pr-list">
                {plan.features.map((f) => (
                  <li key={f}>
                    <Check size={16} strokeWidth={2.25} className="rf-pr-check" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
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
