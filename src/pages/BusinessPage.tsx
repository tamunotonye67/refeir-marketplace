import React, { useEffect, useRef, useState } from 'react';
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
import { useAuth } from '../context/AuthContext';
import '../styles/business-enterprise.css';

interface BusinessPageProps {
  onNavigate: (path: string) => void;
}

const FAQS = [
  {
    q: 'How do I know the engineers are actually good?',
    a: "Senior engineers and tech leads we trust across Lagos, Nairobi, Cape Town, Cairo, and Kigali vouch for people they've worked with directly. Instead of reading hundreds of resumes, you get 3 strong matches in 48 hours."
  },
  {
    q: 'How is my money kept safe?',
    a: "You fund each milestone up front, and we hold it safely in escrow. We only pay out once you've checked the work and signed off on it."
  },
  {
    q: 'Can I hire someone full-time later?',
    a: "Yes. Start with a contract, and if it's a great fit, you can bring them onto your full-time team anytime—we'll help handle the paperwork."
  },
  {
    q: 'What about contracts, IP, and taxes?',
    a: 'We take care of it. Every hire starts with a clear IP agreement and NDA, plus we handle local tax forms and send you one simple monthly invoice in USD, EUR, or GBP.'
  },
  {
    q: 'Will our working hours overlap?',
    a: 'Yes. Most engineers work between GMT and GMT+3, giving you 5–8 hours of live overlap with Europe and the UK, and 4–6 hours each morning with the US East Coast.'
  }
];

export const BusinessPage: React.FC<BusinessPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const handleBrowseTalent = () => {
    if (!currentUser) {
      onNavigate('/signup?role=CLIENT&skipRole=1&redirect=/marketplace');
      return;
    }
    onNavigate('/marketplace');
  };

  const resultsRef = useRef<HTMLDivElement | null>(null);
  const [resultsVisible, setResultsVisible] = useState(false);
  const [resultCounts, setResultCounts] = useState({
    teams: 0,
    projects: 0,
    success: 0,
    hours: 0
  });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setResultsVisible(true);
      setResultCounts({ teams: 150, projects: 320, success: 95, hours: 48 });
      return;
    }

    let frameId = 0;
    let started = false;

    const runCountUp = () => {
      if (started) return;
      started = true;
      setResultsVisible(true);
      const duration = 1150;
      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        setResultCounts({
          teams: Math.round(150 * eased),
          projects: Math.round(320 * eased),
          success: Math.round(95 * eased),
          hours: Math.round(48 * eased)
        });
        if (progress < 1) {
          frameId = window.requestAnimationFrame(tick);
        }
      };

      frameId = window.requestAnimationFrame(tick);
    };

    const target = resultsRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      runCountUp();
      return () => window.cancelAnimationFrame(frameId);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          runCountUp();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(target);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frameId);
    };
  }, []);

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
                <span>Start hiring</span>
                <span className="rf-bz-btn-circle" aria-hidden="true">
                  <ArrowRight size={14} strokeWidth={2.5} />
                </span>
              </button>
              <button type="button" className="rf-bz-btn-ghost" onClick={handleBrowseTalent}>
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

            <div className="rf-bz-rocket-wrap">
              <img
                src="/images/business-hero-rocket.png"
                alt="Refeir for Business — Rapid team deployment rocket"
                className="rf-bz-rocket-img"
              />
              <span className="rf-bz-rocket-porthole-glint" aria-hidden="true" />
            </div>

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
                <span>Refeir-vetted</span>
              </div>
              <span className="rf-bz-stat-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M12 2.25 4.5 5.4v6.1c0 4.95 3.2 9.52 7.5 10.75 4.3-1.23 7.5-5.8 7.5-10.75V5.4L12 2.25zm4.18 7.82-4.72 4.72a.95.95 0 0 1-1.34 0l-2.3-2.3a.95.95 0 1 1 1.34-1.34l1.63 1.63 4.05-4.05a.95.95 0 0 1 1.34 1.34z" />
                </svg>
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
            {/* Flutterwave */}
            <div className="rf-bz-brand-item" aria-label="Flutterwave">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 6C4 6 8 4 12 8C16 12 20 10 20 10" stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M4 12C4 12 8 10 12 14C16 18 20 16 20 16" stroke="#FB7185" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M4 18C4 18 8 16 12 20C16 24 20 22 20 22" stroke="#10B981" strokeWidth="2.6" strokeLinecap="round" />
              </svg>
              <span>flutterwave</span>
            </div>

            {/* PostGlee */}
            <div className="rf-bz-brand-item" aria-label="PostGlee">
              <img
                src="/postglee-favicon.png"
                alt=""
                aria-hidden="true"
                className="rf-bz-brand-img"
              />
              <span>PostGlee</span>
            </div>

            {/* Chipper Cash */}
            <div className="rf-bz-brand-item" aria-label="Chipper Cash">
              <svg width="25" height="25" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="#7C3AED" />
                <path d="M2 17L12 22L22 17" stroke="#A78BFA" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M2 12L12 17L22 12" stroke="#6D28D9" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Chipper</span>
            </div>

            {/* GAMAT Fx */}
            <div className="rf-bz-brand-item" aria-label="GAMAT Fx">
              <img
                src="/gamatfx-logo.svg"
                alt=""
                aria-hidden="true"
                className="rf-bz-brand-img"
              />
              <span>
                GAMAT <span style={{ color: '#dc3545' }}>Fx</span>
              </span>
            </div>

            {/* BarterBay */}
            <div className="rf-bz-brand-item" aria-label="BarterBay">
              <svg width="25" height="25" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5.5 4H13C16.8 4 19.5 6.5 19.5 10C19.5 11 19.2 11.8 18.5 12.5H12L9.5 8L5.5 4Z" fill="#16A34A" />
                <path d="M5.5 20H13.5C17.2 20 20 17.5 20 14C20 13 19.6 12.2 18.8 11.5H12.5L9.5 16L5.5 20Z" fill="#0D9488" />
                <path d="M3 10.5H15M15 10.5L12 8" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M15 13.5H3M3 13.5L6 16" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>BarterBay</span>
            </div>

            {/* Betamind */}
            <div className="rf-bz-brand-item" aria-label="Betamind">
              <svg width="25" height="25" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <defs>
                  <mask id="rf-bz-betamind-mask">
                    <rect width="24" height="24" fill="white" />
                    <path d="M4 14.5C8 12.5 16 11.5 20 9.5" stroke="black" strokeWidth="2.5" strokeLinecap="round" />
                  </mask>
                </defs>
                <g transform="rotate(-30 12 12)" mask="url(#rf-bz-betamind-mask)">
                  <circle cx="8.5" cy="12" r="5.5" fill="#2563EB" />
                  <circle cx="15.5" cy="12" r="5.5" fill="#06B6D4" />
                </g>
              </svg>
              <span>Betamind</span>
            </div>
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
              onClick: handleBrowseTalent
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
              onClick={handleBrowseTalent}
            >
              <span>Browse talent</span>
              <ArrowRight size={15} strokeWidth={2.4} />
            </button>
          </div>

          <div
            className={`rf-bz-results-stats${resultsVisible ? ' is-visible' : ''}`}
            ref={resultsRef}
          >
            <div className="rf-bz-result-stat">
              <span className="rf-bz-result-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                  <circle cx="12" cy="7.5" r="3.2" />
                  <path d="M5.5 19.5c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5v.5h-13v-.5z" />
                  <circle cx="5.8" cy="9.5" r="2.2" opacity="0.85" />
                  <path d="M1.5 19.2c0-2.2 1.7-3.8 4-4-.6.9-1 2.1-1 3.5v.8h-3v-.3z" opacity="0.85" />
                  <circle cx="18.2" cy="9.5" r="2.2" opacity="0.85" />
                  <path d="M22.5 19.2c0-2.2-1.7-3.8-4-4 .6.9 1 2.1 1 3.5v.8h3v-.3z" opacity="0.85" />
                </svg>
              </span>
              <strong>{resultCounts.teams}+</strong>
              <span>Happy Teams</span>
            </div>
            <div className="rf-bz-result-stat">
              <span className="rf-bz-result-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor">
                  <path d="M9 3.5A1.5 1.5 0 0 0 7.5 5v1H4a2 2 0 0 0-2 2v3.5h20V8a2 2 0 0 0-2-2h-3.5V5A1.5 1.5 0 0 0 15 3.5H9zm0 1.5h6v1H9V5z" />
                  <path d="M2 13v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6h-8v1.2a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V13H2z" />
                </svg>
              </span>
              <strong>{resultCounts.projects}+</strong>
              <span>Projects Done</span>
            </div>
            <div className="rf-bz-result-stat">
              <span className="rf-bz-result-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor">
                  <rect x="3" y="15" width="3.5" height="6" rx="1" />
                  <rect x="8.5" y="12" width="3.5" height="9" rx="1" />
                  <rect x="14" y="13.5" width="3.5" height="7.5" rx="1" />
                  <rect x="19" y="10" width="3.5" height="11" rx="1" />
                  <path d="M3.5 11.8a1.1 1.1 0 0 1-.2-1.5l4.2-4.2a1.1 1.1 0 0 1 1.5 0l3.2 2.9 5.3-5.3H15a1 1 0 1 1 0-2h5.2a1 1 0 0 1 1 1V8a1 1 0 1 1-2 0V5.4l-6.1 6.1a1.1 1.1 0 0 1-1.5 0L8.4 8.6l-3.4 3.4a1.1 1.1 0 0 1-1.5-.2z" />
                </svg>
              </span>
              <strong>{resultCounts.success}%</strong>
              <span>Success Rate</span>
            </div>
            <div className="rf-bz-result-stat">
              <span className="rf-bz-result-icon" aria-hidden="true">
                <Star size={18} fill="currentColor" strokeWidth={2} />
              </span>
              <strong>{resultCounts.hours}h</strong>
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
              <span className="rf-bz-quote-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <path d="M10 7.5A4.5 4.5 0 0 0 5.5 12v1.25c0 .97.78 1.75 1.75 1.75H9a1.5 1.5 0 0 1 1.5 1.5v2A1.5 1.5 0 0 1 9 20H6.5A4.5 4.5 0 0 1 2 15.5V12a8 8 0 0 1 8-8v3.5zm12 0A4.5 4.5 0 0 0 17.5 12v1.25c0 .97.78 1.75 1.75 1.75H21a1.5 1.5 0 0 1 1.5 1.5v2A1.5 1.5 0 0 1 21 20h-2.5A4.5 4.5 0 0 1 14 15.5V12a8 8 0 0 1 8-8v3.5z" />
                </svg>
              </span>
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

      {/* FAQ (Left) + Stay Ahead Newsletter & Lifestyle Portrait (Right) */}
      <section className="rf-bz-section rf-bz-faq-split-section">
        <div className="rf-bz-faq-split">
          <div className="rf-bz-faq-col">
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
          </div>

          <div className="rf-bz-newsletter-col" aria-label="Newsletter signup">
            <div className="rf-bz-ledge-figure">
              <img
                src="/images/business-eyeglasses-ledge.png"
                alt="Tech lead wearing eyeglasses resting his hands on the Stay Ahead card"
                loading="lazy"
              />
            </div>

            <div className="rf-bz-newsletter-spotlight">
              <div className="rf-bz-spotlight-body">
                <div className="rf-bz-newsletter-left">
                  <div className="rf-bz-newsletter-icon" aria-hidden="true">
                    <svg viewBox="0 0 56 56" fill="none">
                      <defs>
                        <linearGradient id="bzEnvBg" x1="6" y1="12" x2="50" y2="44" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#65c82a" />
                          <stop offset="100%" stopColor="#2e7d32" />
                        </linearGradient>
                      </defs>
                      <rect x="6" y="13" width="44" height="30" rx="6" fill="url(#bzEnvBg)" />
                      <path
                        d="M8 15 L28 31 L48 15"
                        stroke="#ffffff"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M8 41 L21 29 M48 41 L35 29"
                        stroke="rgba(255,255,255,0.45)"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <div className="rf-bz-newsletter-copy">
                    <h3>Stay Ahead on Hiring</h3>
                    <p>Practical tips on building remote engineering teams—sent straight to your inbox.</p>
                  </div>
                </div>

                {newsletterSubscribed ? (
                  <div className="rf-bz-newsletter-done">
                    <CheckCircle2 size={18} />
                    <span>You&rsquo;re subscribed!</span>
                  </div>
                ) : (
                  <form
                    className="rf-bz-newsletter-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newsletterEmail.trim()) return;
                      setNewsletterSubscribed(true);
                    }}
                  >
                    <input
                      type="email"
                      className="rf-bare-input"
                      placeholder="Enter your email"
                      aria-label="Enter your email"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      required
                    />
                    <button type="submit" className="rf-bz-newsletter-btn">
                      <span>Subscribe</span>
                      <span className="rf-bz-newsletter-btn-circle" aria-hidden="true">
                        <ArrowRight size={13} strokeWidth={2.5} />
                      </span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BusinessPage;
