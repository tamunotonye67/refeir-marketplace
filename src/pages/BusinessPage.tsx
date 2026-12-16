import React, { useState } from 'react';
import {
  Briefcase,
  ShieldCheck,
  Users,
  Globe2,
  CheckCircle2,
  ArrowRight,
  Lock,
  Layers,
  Award,
  TrendingUp,
  Clock,
  Compass,
  FileText,
  ChevronDown,
  Check,
  Star
} from 'lucide-react';
import '../styles/business-enterprise.css';

interface BusinessPageProps {
  onNavigate: (path: string) => void;
}

const FAQS = [
  {
    q: 'How does Refeir ensure candidate quality without endless interviewing?',
    a: 'We tap local industry Tech Scouts—active senior leads and CTOs across Lagos, Nairobi, Cape Town, Cairo, and Kigali—who personally endorse talent they have worked with. You receive a curated shortlist of 3 pre-screened candidates within 48 hours instead of reviewing hundreds of unvetted proposals.'
  },
  {
    q: 'How does the Trust Vault Escrow protect our enterprise budget?',
    a: 'Milestone funds are deposited securely into Trust Vault Escrow prior to sprint kick-off. Funds are only disbursed when your engineering leadership reviews and approves code commits, deliverables, and pull requests. If milestone criteria are not satisfied, revisions are mandatory or funds remain protected.'
  },
  {
    q: 'Can we hire contractors full-time or convert them to direct permanent employees?',
    a: 'Yes. Refeir supports a seamless contract-to-hire model. After an agreed milestone period (typically 6 months), enterprises can transition contractors to direct full-time contracts or use our Employer-of-Record (EOR) partner rails with zero friction.'
  },
  {
    q: 'How does Refeir handle cross-border IP assignment and contractor tax compliance?',
    a: 'Every engagement includes a comprehensive, enforceable Intellectual Property Assignment agreement and Non-Disclosure Agreement before any work starts. Refeir manages contractor classification, W-8BEN compliance, and provides consolidated monthly tax invoices in USD, EUR, or GBP.'
  },
  {
    q: 'What time-zone overlap can our team expect?',
    a: 'African tech hubs operate between GMT and GMT+3. This provides 5 to 8 hours of daily real-time working overlap with London, Berlin, Amsterdam, and Paris, and 4 to 6 hours of morning overlap with US East Coast (New York, Boston).'
  }
];

export const BusinessPage: React.FC<BusinessPageProps> = ({ onNavigate }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const scrollToIntake = () => {
    onNavigate('/business/start');
  };

  return (
    <div className="rf-bz-page">
      {/* Hero with 3D Rocket & Floating Metric Cards */}
      <section className="rf-bz-hero-wrap">
        <div className="rf-bz-hero-bg" aria-hidden="true" />
        <div className="rf-bz-hero">
          <div className="rf-bz-hero-copy">
            <div className="rf-bz-eyebrow-text">Refeir for Business</div>
            <h1 className="rf-bz-title">
              Hire <span className="rf-bz-title-accent">great engineers</span> in just 48 hours
            </h1>
            <div className="rf-bz-subtitle">
              Top African developers and designers, ready to join your team. You only pay when you're happy with the work.
            </div>
            <div className="rf-bz-hero-actions">
              <button type="button" className="rf-bz-btn-primary" onClick={scrollToIntake}>
                <span>Talk to us</span>
                <span className="rf-bz-btn-circle" aria-hidden="true">
                  <ArrowRight size={14} strokeWidth={2.5} />
                </span>
              </button>
              <button type="button" className="rf-bz-btn-ghost" onClick={() => onNavigate('/marketplace')}>
                <span>Browse talent</span>
                <span className="rf-bz-btn-circle-soft" aria-hidden="true">
                  <ArrowRight size={14} strokeWidth={2.5} />
                </span>
              </button>
            </div>
          </div>

          <div className="rf-bz-hero-rocket-stage">
            <div className="rf-bz-rocket-blob" aria-hidden="true" />

            {/* Subtle curved arrow doodle */}
            <svg
              className="rf-bz-rocket-doodle"
              viewBox="0 0 90 90"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 64 C24 58, 36 68, 34 78 C32 85, 22 80, 26 68 C31 53, 52 38, 72 20"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M62 20 L73 19 L71 30"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <img
              src="/images/business-hero-rocket.png"
              alt="Refeir for Business — Rapid team deployment rocket"
              className="rf-bz-rocket-img"
            />

            {/* Floating Stat Card: Top Left */}
            <div className="rf-bz-stat-card rf-bz-stat-top">
              <div className="rf-bz-stat-copy">
                <strong>48h</strong>
                <span>Shortlist SLA</span>
              </div>
              <span className="rf-bz-stat-icon" aria-hidden="true">
                <TrendingUp size={15} strokeWidth={2.4} />
              </span>
            </div>

            {/* Floating Stat Card: Middle Right */}
            <div className="rf-bz-stat-card rf-bz-stat-right">
              <div className="rf-bz-stat-copy">
                <strong>Top 1%</strong>
                <span>Scout-vetted</span>
              </div>
              <span className="rf-bz-stat-icon" aria-hidden="true">
                <Users size={15} strokeWidth={2.4} />
              </span>
            </div>

            {/* Floating Stat Card: Bottom */}
            <div className="rf-bz-stat-card rf-bz-stat-bottom">
              <span className="rf-bz-stat-icon-star" aria-hidden="true">
                <Star size={16} fill="currentColor" strokeWidth={2} />
              </span>
              <div className="rf-bz-stat-copy">
                <strong>98%</strong>
                <span>Client Satisfaction</span>
              </div>
            </div>
          </div>
        </div>

        {/* Trusted by Leading Brands Bar */}
        <div className="rf-bz-brands-bar" aria-label="Trusted by leading brands">
          <div className="rf-bz-brands-label">
            Trusted by<br />leading brands
          </div>
          <div className="rf-bz-brands-divider" aria-hidden="true" />
          <div className="rf-bz-brands-logos">
            {/* Amazon */}
            <svg className="rf-bz-brand-svg" viewBox="0 0 100 32" aria-label="Amazon">
              <text x="50" y="19" textAnchor="middle" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="800" fontSize="17" fill="#111827" letterSpacing="-0.5">amazon</text>
              <path d="M26 23 C40 29, 60 29, 73 22" stroke="#F59E0B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              <path d="M69 20 L74 22 L71 26" stroke="#F59E0B" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {/* Dribbble */}
            <svg className="rf-bz-brand-svg" viewBox="0 0 100 32" aria-label="Dribbble">
              <text x="50" y="21" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="18" fill="#111827">dribbble</text>
            </svg>
            {/* HubSpot */}
            <svg className="rf-bz-brand-svg" viewBox="0 0 104 32" aria-label="HubSpot">
              <text x="52" y="21" textAnchor="middle" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="800" fontSize="16" fill="#1F2937" letterSpacing="-0.3">
                HubSp<tspan fill="#FF7A59">o</tspan>t
              </text>
            </svg>
            {/* Notion */}
            <svg className="rf-bz-brand-svg" viewBox="0 0 104 32" aria-label="Notion">
              <rect x="12" y="6" width="18" height="19" rx="3" fill="none" stroke="#111827" strokeWidth="2" />
              <path d="M17 20 V11 L25 20 V11" stroke="#111827" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <text x="62" y="21" textAnchor="middle" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="700" fontSize="15" fill="#111827">Notion</text>
            </svg>
            {/* Netflix */}
            <svg className="rf-bz-brand-svg" viewBox="0 0 100 32" aria-label="Netflix">
              <text x="50" y="21" textAnchor="middle" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="16" fill="#E50914" letterSpacing="0.6">NETFLIX</text>
            </svg>
            {/* Zoom */}
            <svg className="rf-bz-brand-svg" viewBox="0 0 92 32" aria-label="Zoom">
              <text x="46" y="21" textAnchor="middle" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="800" fontSize="18" fill="#2D8CFF" letterSpacing="-0.6">zoom</text>
            </svg>
          </div>
        </div>
      </section>

      {/* Our Services / Solutions */}
      <section className="rf-bz-solutions-section">
        <div className="rf-bz-section-head">
          <div className="rf-bz-kicker">What you get</div>
          <h2 className="rf-bz-h2">Everything you need to hire with confidence</h2>
        </div>

        <div className="rf-bz-solutions-grid">
          {[
            {
              key: 'talent',
              tone: 'is-mint',
              title: 'Hand-picked talent',
              text: 'Only the top 1%, tested and ready to work.',
              onClick: scrollToIntake
            },
            {
              key: 'escrow',
              tone: 'is-blue',
              title: 'Safe payments',
              text: 'Your money is held safely until the work is done.',
              onClick: scrollToIntake
            },
            {
              key: 'endorse',
              tone: 'is-purple',
              title: 'Real reviews',
              text: 'Every hire is vouched for by people they worked with.',
              onClick: () => onNavigate('/marketplace')
            },
            {
              key: 'billing',
              tone: 'is-amber',
              title: 'One simple bill',
              text: 'One invoice a month, no matter where your team lives.',
              onClick: scrollToIntake
            }
          ].map((card) => (
            <div key={card.key} className={`rf-bz-solution-card ${card.tone}`}>
              <div className="rf-bz-solution-visual">
                <img
                  src={`/images/bz-service-${card.key}.png`}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                />
              </div>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
              <button type="button" className="rf-bz-solution-link" onClick={card.onClick}>
                Learn more <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Results That Speak for Themselves */}
      <section className="rf-bz-results-section" aria-label="Results that speak for themselves">
        <div className="rf-bz-results-banner">
          <div className="rf-bz-results-copy">
            <h2>
              Results That Speak{' '}
              <span className="is-accent">for Themselves</span>
            </h2>
            <p>Real numbers from teams hiring engineers on Refeir.</p>
            <button
              type="button"
              className="rf-bz-results-btn"
              onClick={() => onNavigate('/marketplace')}
            >
              <span>Browse talent</span>
              <ArrowRight size={15} strokeWidth={2.4} />
            </button>
          </div>

          <div className="rf-bz-results-stats">
            <div className="rf-bz-result-stat">
              <span className="rf-bz-result-icon" aria-hidden="true">
                <Users size={18} strokeWidth={2.2} />
              </span>
              <strong>150+</strong>
              <span>Happy Teams</span>
            </div>
            <div className="rf-bz-result-stat">
              <span className="rf-bz-result-icon" aria-hidden="true">
                <Briefcase size={18} strokeWidth={2.2} />
              </span>
              <strong>320+</strong>
              <span>Projects Done</span>
            </div>
            <div className="rf-bz-result-stat">
              <span className="rf-bz-result-icon" aria-hidden="true">
                <TrendingUp size={18} strokeWidth={2.2} />
              </span>
              <strong>95%</strong>
              <span>Success Rate</span>
            </div>
            <div className="rf-bz-result-stat">
              <span className="rf-bz-result-icon" aria-hidden="true">
                <Star size={18} fill="currentColor" strokeWidth={2} />
              </span>
              <strong>48h</strong>
              <span>Match Speed</span>
            </div>
          </div>
        </div>
      </section>

      {/* Our Process: A Simple 4-Step Process */}
      <section className="rf-bz-process-section">
        <div className="rf-bz-section-head">
          <div className="rf-bz-kicker">Our Process</div>
          <h2 className="rf-bz-h2">A Simple 4-Step Process</h2>
          <div className="rf-bz-section-sub">
            Go from job brief to working with vetted engineers in four quick steps.
          </div>
        </div>

        <div className="rf-bz-process-grid">
          <div className="rf-bz-process-step">
            <div className="rf-bz-step-tile">
              <span className="rf-bz-step-num">01</span>
              <svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
                <circle cx="24" cy="24" r="13" fill="#FFFFFF" stroke="#475569" strokeWidth="2.5" />
                <rect x="17" y="25" width="3.5" height="6" rx="1" fill="#22C55E" />
                <rect x="22.2" y="21" width="3.5" height="10" rx="1" fill="#16A34A" />
                <rect x="27.4" y="17" width="3.5" height="14" rx="1" fill="#15803D" />
                <path d="M33.5 33.5 L44 44" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </div>
            <h3>Tell us what you need</h3>
            <p>Share your role, tech stack, and timeline in two minutes.</p>
          </div>

          <div className="rf-bz-process-arrow" aria-hidden="true">
            <span className="rf-bz-process-dash" />
            <ArrowRight size={16} />
          </div>

          <div className="rf-bz-process-step">
            <div className="rf-bz-step-tile">
              <span className="rf-bz-step-num">02</span>
              <svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
                <rect x="12" y="12" width="32" height="22" rx="3" fill="#FFFFFF" stroke="#334155" strokeWidth="2.2" />
                <path d="M9 12 H47" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M28 34 V43 M20 43 L28 37 L36 43" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="21" cy="20" r="2.2" fill="#22C55E" />
                <circle cx="34" cy="20" r="2.2" fill="#3B82F6" />
                <circle cx="28" cy="27" r="2.2" fill="#F59E0B" />
                <path d="M21 20 L28 27 L34 20" stroke="#64748B" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <h3>Meet your shortlist</h3>
            <p>Review hand-picked engineers matched to your team.</p>
          </div>

          <div className="rf-bz-process-arrow" aria-hidden="true">
            <span className="rf-bz-process-dash" />
            <ArrowRight size={16} />
          </div>

          <div className="rf-bz-process-step">
            <div className="rf-bz-step-tile">
              <span className="rf-bz-step-num">03</span>
              <svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
                <path d="M38 14 C30 14 22 21 19 30 L26 37 C35 34 42 26 42 18 Z" fill="#FFFFFF" stroke="#334155" strokeWidth="2.2" strokeLinejoin="round" />
                <path d="M19 30 L13 31 L16 37 L20 35" fill="#22C55E" stroke="#334155" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M26 37 L25 43 L19 40 L21 36" fill="#22C55E" stroke="#334155" strokeWidth="1.8" strokeLinejoin="round" />
                <circle cx="32" cy="24" r="3.5" fill="#818CF8" stroke="#334155" strokeWidth="1.8" />
                <path d="M15 39 L10 44" stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round" />
              </svg>
            </div>
            <h3>Start working</h3>
            <p>Kick off within 48 hours with safe milestone payments.</p>
          </div>

          <div className="rf-bz-process-arrow" aria-hidden="true">
            <span className="rf-bz-process-dash" />
            <ArrowRight size={16} />
          </div>

          <div className="rf-bz-process-step">
            <div className="rf-bz-step-tile">
              <span className="rf-bz-step-num">04</span>
              <svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
                <rect x="13" y="33" width="5.5" height="10" rx="1.5" fill="#3B82F6" />
                <rect x="21.5" y="28" width="5.5" height="15" rx="1.5" fill="#22C55E" />
                <rect x="30" y="23" width="5.5" height="20" rx="1.5" fill="#3B82F6" />
                <rect x="38.5" y="17" width="5.5" height="26" rx="1.5" fill="#16A34A" />
                <path d="M13 28 L25 21 L33 23 L44 12" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M39 12 H44 V17" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3>Scale with ease</h3>
            <p>Add more talent anytime with one simple monthly bill.</p>
          </div>
        </div>
      </section>

      {/* Split Testimonial + CTA Banner */}
      <section className="rf-bz-quote-cta-section">
        <div className="rf-bz-quote-cta-banner">
          <div className="rf-bz-quote-side">
            <img
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80"
              alt="David Osei, CTO at PayFlow"
              className="rf-bz-quote-avatar"
            />
            <div className="rf-bz-quote-body">
              <span className="rf-bz-quote-mark" aria-hidden="true">&ldquo;</span>
              <blockquote>
                Refeir matched us with two senior engineers in two days. They shipped our new release ahead of schedule.
              </blockquote>
              <div className="rf-bz-quote-author">
                <strong>&ndash; David Osei</strong>
                <span>CTO, PayFlow Africa</span>
              </div>
            </div>
          </div>

          <div className="rf-bz-cta-side">
            <h3>Ready to Build Your Team?</h3>
            <p>Let&rsquo;s get your first shortlist ready today.</p>
            <button type="button" className="rf-bz-cta-side-btn" onClick={scrollToIntake}>
              <span>Get your free shortlist</span>
              <span className="rf-bz-btn-circle" aria-hidden="true">
                <ArrowRight size={14} strokeWidth={2.5} />
              </span>
            </button>
            <svg className="rf-bz-cta-doodle" viewBox="0 0 64 48" fill="none" aria-hidden="true">
              <path d="M52 10 C56 22, 40 34, 14 34" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M21 28 L12 34 L20 40" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="rf-bz-section">
        <div className="rf-bz-section-head">
          <div className="rf-bz-kicker">FAQ</div>
          <h2 className="rf-bz-h2">Frequently asked questions</h2>
        </div>
        <div className="rf-bz-faq">
          {FAQS.map((item, i) => {
            const open = openFaq === i;
            return (
              <div key={item.q} className={`rf-bz-faq-item${open ? ' is-open' : ''}`}>
                <button
                  type="button"
                  className="rf-bz-faq-q"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? null : i)}
                >
                  <span>{item.q}</span>
                  <ChevronDown size={18} className="rf-bz-faq-icon" />
                </button>
                {open && <div className="rf-bz-faq-a">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default BusinessPage;
