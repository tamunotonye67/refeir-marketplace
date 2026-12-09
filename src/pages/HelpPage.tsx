import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  Compass,
  CreditCard,
  FileText,
  HelpCircle,
  KeyRound,
  Layers,
  Lock,
  MessageCircle,
  Rocket,
  Scale,
  Search,
  ShieldCheck,
  Ticket,
  UserCheck,
  Wallet,
  X
} from 'lucide-react';
import { HelpCenterHeader } from '../components/common/HelpCenterHeader';
import '../styles/two-factor.css';

interface HelpPageProps {
  onNavigate?: (path: string) => void;
}

export type HelpRoleCategory = 'ALL' | 'TALENT' | 'AGENCY' | 'CLIENT' | 'SCOUT' | 'PRO';

export interface HelpTopicArticle {
  title: string;
  summary: string;
  steps?: string[];
  tips?: string;
  actionUrl?: string;
  actionLabel?: string;
}

export interface HelpCategorySection {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  path: string;
}

type AccountTab = 'TALENT' | 'AGENCY' | 'SCOUT' | 'CLIENT';

const ACCOUNT_CARDS: Record<AccountTab, HelpCategorySection[]> = {
  TALENT: [
    {
      id: 'get-started',
      title: 'Get Started',
      icon: <Rocket size={22} />,
      description: 'How Refeir Works, Getting Started, 5% Fee & Protection',
      path: '/why-refeir'
    },
    {
      id: 'build-profile',
      title: 'Build Your Profile',
      icon: <UserCheck size={22} />,
      description: 'Portfolio, Skills, Verification, Availability & Visibility',
      path: '/account/profile'
    },
    {
      id: 'find-project',
      title: 'Find a Project',
      icon: <FileText size={22} />,
      description: 'Search Briefs, Send Proposals, Boost Bids, Accept Offers',
      path: '/jobs'
    },
    {
      id: 'start-working',
      title: 'Start Working',
      icon: <Briefcase size={22} />,
      description: 'Messages, Milestones, Active Contracts, Client Feedback',
      path: '/orders'
    },
    {
      id: 'get-paid',
      title: 'Get Paid',
      icon: <Wallet size={22} />,
      description: 'NGN, GHS, KES & USD Payouts, Payout Methods, Earnings',
      path: '/wallet'
    },
    {
      id: 'payment-issues',
      title: 'Payment Issues',
      icon: <CreditCard size={22} />,
      description: 'Milestone Releases, Escrow Timing, Dispute Resolution',
      path: '/disputes'
    },
    {
      id: 'account',
      title: 'Account & 2FA',
      icon: <KeyRound size={22} />,
      description: 'Account Settings, Two-Step Verification Reset, Identity',
      path: '/help/two-step-reset'
    },
    {
      id: 'refeir-pro',
      title: 'Refeir Pro',
      icon: <Award size={22} />,
      description: 'Bid Insights, Priority Alerts, Refeir Credits & Perks',
      path: '/pricing'
    },
    {
      id: 'trust-safety',
      title: 'Trust & Safety',
      icon: <ShieldCheck size={22} />,
      description: 'Terms of Service, Escrow Security, Scam Prevention',
      path: '/trust-safety'
    },
    {
      id: 'service-catalog',
      title: 'My Services',
      icon: <Layers size={22} />,
      description: 'Pre-packaged services & fixed-price offerings',
      path: '/my-services'
    },
    {
      id: 'faqs',
      title: 'FAQs',
      icon: <HelpCircle size={22} />,
      description: 'Common Questions & Quick Solutions',
      path: '#faqs'
    }
  ],
  AGENCY: [
    {
      id: 'agency-start',
      title: 'Get Started',
      icon: <Rocket size={22} />,
      description: 'How It Works, Getting Started, 5% Fee & Protection',
      path: '/why-refeir'
    },
    {
      id: 'build-agency',
      title: 'Build Your Agency',
      icon: <Building2 size={22} />,
      description: 'Agency Settings, Edit Profile, Team Roster, Stats',
      path: '/account/profile'
    },
    {
      id: 'agency-find-project',
      title: 'Find a Project',
      icon: <FileText size={22} />,
      description: 'Search Briefs, Pitch Team Proposals, Accept Offers',
      path: '/jobs'
    },
    {
      id: 'agency-start-working',
      title: 'Start Working',
      icon: <Briefcase size={22} />,
      description: 'Messages, Milestones, Contracts, Feedback',
      path: '/orders'
    },
    {
      id: 'agency-get-paid',
      title: 'Get Paid',
      icon: <Wallet size={22} />,
      description: 'NGN, GHS, KES & USD Payouts, Reports, Earnings',
      path: '/wallet'
    },
    {
      id: 'agency-payment-issues',
      title: 'Payment Issues',
      icon: <CreditCard size={22} />,
      description: 'Escrow Timing, Disputes, Refunds',
      path: '/disputes'
    },
    {
      id: 'agency-account',
      title: 'Account',
      icon: <KeyRound size={22} />,
      description: 'Account Settings, 2FA Reset, Agency Verification',
      path: '/help/two-step-reset'
    },
    {
      id: 'agency-pro',
      title: 'Refeir Pro',
      icon: <Award size={22} />,
      description: 'Priority Enterprise Briefs & Proposal Insights',
      path: '/pricing'
    },
    {
      id: 'agency-safety',
      title: 'Trust & Safety',
      icon: <ShieldCheck size={22} />,
      description: 'Terms of Service, Escrow Security, Personal Data',
      path: '/trust-safety'
    },
    {
      id: 'agency-catalog',
      title: 'Service Catalog',
      icon: <Layers size={22} />,
      description: 'Pre-packaged agency services & retainers',
      path: '/my-services'
    },
    {
      id: 'agency-faqs',
      title: 'FAQs',
      icon: <HelpCircle size={22} />,
      description: 'Common Questions, Quick Solutions',
      path: '#faqs'
    }
  ],
  SCOUT: [
    {
      id: 'scout-intro',
      title: 'Get Started',
      icon: <Compass size={22} />,
      description: 'How Scouting Works, 10% Lifetime Referral Commission',
      path: '/scouts'
    },
    {
      id: 'scout-profile',
      title: 'Build Your Scout Profile',
      icon: <UserCheck size={22} />,
      description: 'Scout Settings, Verification, Bio & Stats',
      path: '/account/profile'
    },
    {
      id: 'refer-talent',
      title: 'Find Briefs to Refer',
      icon: <FileText size={22} />,
      description: 'Search Open Briefs & Match Vetted Specialists',
      path: '/jobs'
    },
    {
      id: 'scout-links',
      title: 'Scout Links & QR',
      icon: <Layers size={22} />,
      description: 'Generate, Share & Track /r/ Referral Links',
      path: '/scout-links'
    },
    {
      id: 'client-intros',
      title: 'Client Introductions',
      icon: <Briefcase size={22} />,
      description: 'Introduce Hiring Managers & Earn Airfee Tokens',
      path: '/introductions'
    },
    {
      id: 'scout-get-paid',
      title: 'Get Paid',
      icon: <Wallet size={22} />,
      description: '10% Commission Payouts in NGN, GHS, KES & USD',
      path: '/wallet'
    },
    {
      id: 'telemetry',
      title: 'Link Analytics',
      icon: <Rocket size={22} />,
      description: 'Track Clicks, Conversions & Placement Telemetry',
      path: '/telemetry'
    },
    {
      id: 'scout-account',
      title: 'Account',
      icon: <KeyRound size={22} />,
      description: 'Account Settings, 2FA Reset, Identity Verification',
      path: '/help/two-step-reset'
    },
    {
      id: 'scout-safety',
      title: 'Trust & Safety',
      icon: <ShieldCheck size={22} />,
      description: 'Transparent Disclosure, Terms & Compliance',
      path: '/trust-safety'
    },
    {
      id: 'scout-dashboard',
      title: 'Scout Dashboard',
      icon: <Ticket size={22} />,
      description: 'Active Referrals, Airfee Hub & Pipeline',
      path: '/dashboard/scout'
    },
    {
      id: 'scout-faqs',
      title: 'FAQs',
      icon: <HelpCircle size={22} />,
      description: 'Common Questions, Quick Solutions',
      path: '#faqs'
    }
  ],
  CLIENT: [
    {
      id: 'client-start',
      title: 'Get Started',
      icon: <Rocket size={22} />,
      description: 'How It Works, Getting Started, Trust Vault Escrow',
      path: '/why-refeir'
    },
    {
      id: 'discover-talent',
      title: 'Find Talent & Agencies',
      icon: <Search size={22} />,
      description: 'Post a Job, Browse Vetted African Specialists',
      path: '/marketplace'
    },
    {
      id: 'make-hire',
      title: 'Make a Hire',
      icon: <UserCheck size={22} />,
      description: 'Evaluate Proposals, Interview Specialists, Send an Offer',
      path: '/dashboard/client'
    },
    {
      id: 'manage-contracts',
      title: 'Manage Your Project',
      icon: <Briefcase size={22} />,
      description: 'Contracts, Milestone Approvals, Feedback',
      path: '/orders'
    },
    {
      id: 'pay-for-work',
      title: 'Pay for Work',
      icon: <Wallet size={22} />,
      description: 'Billing, Fund Escrow, Reports, Invoices, Disputes',
      path: '/wallet'
    },
    {
      id: 'service-options',
      title: 'Service Options',
      icon: <Compass size={22} />,
      description: 'Direct Hire, Refeir Pro, Refeir Desk Concierge',
      path: '/scout-sourcing'
    },
    {
      id: 'client-account',
      title: 'Account',
      icon: <KeyRound size={22} />,
      description: 'Account Settings, 2FA Reset, Company Profile',
      path: '/help/two-step-reset'
    },
    {
      id: 'refunds-disputes',
      title: 'Disputes & Refunds',
      icon: <Scale size={22} />,
      description: '72-Hour Escrow Mediation & Refund Requests',
      path: '/disputes'
    },
    {
      id: 'client-safety',
      title: 'Trust & Safety',
      icon: <Lock size={22} />,
      description: 'Terms of Service, Online Safety, Personal Data',
      path: '/trust-safety'
    },
    {
      id: 'project-catalog',
      title: 'Project Catalog',
      icon: <Layers size={22} />,
      description: 'Pre-packaged services & fixed-price briefs',
      path: '/project-catalog'
    },
    {
      id: 'client-faqs',
      title: 'FAQs',
      icon: <HelpCircle size={22} />,
      description: 'Common Questions, Quick Solutions',
      path: '#faqs'
    }
  ]
};

const QUICK_FAQS = [
  {
    q: 'How does Refeir Trust Vault milestone escrow protect both Clients and Talent?',
    a: 'Clients fund each milestone upfront into Trust Vault escrow. Funds are held securely and released to the Talent or Agency only after deliverables are approved—with a transparent 5% fee and 72-hour dispute mediation if needed.',
    path: '/pay-protection'
  },
  {
    q: 'How do Scouts earn 10% referral commissions and Airfee Tokens?',
    a: 'Scouts share tracked /r/ referral links for vetted talent or introduce hiring managers via Client Intro links. When a referred contract completes in escrow, the Scout earns 10% commission plus monthly Airfee Token perks.',
    path: '/scouts'
  },
  {
    q: 'What are Refeir Credits and how does Refeir Pro work?',
    a: 'Refeir Credits let Talent and Agencies submit proposals and boost visibility on high-demand briefs. Refeir Pro unlocks bid insights, priority alerts, and bonus credits.',
    path: '/pricing'
  },
  {
    q: 'What if I lose access to my two-step verification method when logging in?',
    a: 'Use "Try another method" on the login verification prompt to switch between Authenticator App, Refeir App Notification, SMS, or Email—or click "Start form" to submit a manual Two-step Verification Reset request.',
    path: '/help/two-step-reset'
  }
];

export const HelpPage: React.FC<HelpPageProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<AccountTab>('TALENT');
  const [searchQuery, setSearchQuery] = useState('');
  const [heroDraft, setHeroDraft] = useState('');
  const [isHeroFocused, setIsHeroFocused] = useState(false);
  const [showFaqs, setShowFaqs] = useState(false);
  const heroInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setHeroDraft(searchQuery);
  }, [searchQuery]);

  const go = (path: string) => {
    if (path === '#faqs') {
      setShowFaqs(true);
      setTimeout(() => {
        document.getElementById('rf-hc-faqs')?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
      return;
    }
    if (onNavigate) onNavigate(path);
  };

  const allCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = ACCOUNT_CARDS[activeTab];
    if (!q) return list;
    const acrossAll = (Object.values(ACCOUNT_CARDS).flat() as HelpCategorySection[]).filter(
      (item, idx, arr) => arr.findIndex(x => x.title === item.title && x.path === item.path) === idx
    );
    return acrossAll.filter(
      c => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
    );
  }, [activeTab, searchQuery]);

  const matchingFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return QUICK_FAQS;
    return QUICK_FAQS.filter(
      f => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div className="rf-hc">
      <HelpCenterHeader
        onNavigate={go}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="rf-hc-container">
        {/* Hero Banner */}
        <section className="rf-hc-hero" aria-label="Refeir Help Center Search">
          <div className="rf-hc-hero-eyebrow">Help Center</div>
          <h1 className="rf-hc-hero-title">Let’s sort it out quickly.</h1>
          <p className="rf-hc-hero-sub">
            Search guides, policies, and answers on Refeir Help
          </p>

          <form
            className={`rf-hc-search-pill ${isHeroFocused || heroDraft.length > 0 ? 'is-active' : ''}`}
            onSubmit={e => {
              e.preventDefault();
              setSearchQuery(heroDraft);
              setShowFaqs(true);
            }}
          >
            <div className="rf-hc-search-pill-inner">
              <input
                ref={heroInputRef}
                type="text"
                className="rf-hc-search-input"
                placeholder="Search Articles"
                value={heroDraft}
                onChange={e => setHeroDraft(e.target.value)}
                onFocus={() => setIsHeroFocused(true)}
                onBlur={() => setIsHeroFocused(false)}
                aria-label="Search Help Center articles"
              />
              {heroDraft.length > 0 && (
                <button
                  type="button"
                  className="rf-hc-search-clear"
                  onClick={() => {
                    setHeroDraft('');
                    if (searchQuery) setSearchQuery('');
                    heroInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
              <button type="submit" className="rf-hc-search-btn" aria-label="Search">
                <Search size={18} />
              </button>
            </div>
          </form>

          <div className="rf-hc-popular">
            <span>Popular:</span>
            {['refeir credits', 'escrow', 'get paid', 'scout 10%', '2fa'].map(term => (
              <button
                key={term}
                type="button"
                className="rf-hc-pop-chip"
                onClick={() => {
                  setSearchQuery(term);
                  setShowFaqs(true);
                }}
              >
                {term}
              </button>
            ))}
          </div>
        </section>

        {/* Account Type Tabs */}
        <section aria-label="Personalized service categories">
          <h2 className="rf-hc-section-title">
            Choose an account type for personalized service
          </h2>

          <div className="rf-hc-tabs" role="tablist" aria-label="Account type">
            {(
              [
                { id: 'TALENT', label: 'Talent' },
                { id: 'AGENCY', label: 'Agency' },
                { id: 'SCOUT', label: 'Scout' },
                { id: 'CLIENT', label: 'Client' }
              ] as { id: AccountTab; label: string }[]
            ).map(tab => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`rf-hc-tab ${activeTab === tab.id ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearchQuery('');
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {allCards.length > 0 ? (
            <div className="rf-hc-grid">
              {allCards.map(card => (
                <button
                  key={`${activeTab}-${card.id}`}
                  type="button"
                  className="rf-hc-card"
                  onClick={() => go(card.path)}
                >
                  <div className="rf-hc-card-icon">{card.icon}</div>
                  <h3 className="rf-hc-card-title">{card.title}</h3>
                  <p className="rf-hc-card-desc">{card.description}</p>
                </button>
              ))}
            </div>
          ) : (
            <div style={{ padding: '1.5rem 0', color: '#64748b', fontSize: '0.95rem' }}>
              No topic cards matched &ldquo;{searchQuery}&rdquo;.{' '}
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{
                  border: 0,
                  background: 'transparent',
                  color: '#108a00',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                Clear search
              </button>
            </div>
          )}
        </section>

        {/* Quick Answers & Contact */}
        {(showFaqs || searchQuery.trim().length > 0) && (
          <section id="rf-hc-faqs" className="rf-hc-results" aria-label="Quick answers">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <h2 className="rf-hc-section-title" style={{ margin: 0 }}>
                Frequently Asked Questions
              </h2>
              <button
                type="button"
                className="rf-tsr-login-btn"
                onClick={() => go('/contact')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <MessageCircle size={15} />
                <span>Contact Support</span>
              </button>
            </div>

            <div style={{ display: 'grid', gap: '0.9rem' }}>
              {matchingFaqs.map(faq => (
                <div
                  key={faq.q}
                  className="rf-hc-card"
                  style={{ cursor: 'pointer' }}
                  onClick={() => go(faq.path)}
                >
                  <h3 className="rf-hc-card-title" style={{ fontSize: '0.98rem' }}>
                    {faq.q}
                  </h3>
                  <p className="rf-hc-card-desc">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
