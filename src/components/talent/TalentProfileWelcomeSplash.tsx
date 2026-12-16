import React, { useEffect, useState } from 'react';
import { Briefcase, CheckCircle2, MapPin, ShieldCheck, Star } from 'lucide-react';
import '../../styles/talent-welcome-splash.css';

interface TalentProfileWelcomeSplashProps {
  onStartSetup: () => void;
  openProjectsCount?: number;
}

interface ShowcaseTalent {
  id: string;
  name: string;
  role: string;
  city: string;
  country: string;
  rate: string;
  leftImg: string;
  rightImg: string;
}

const SHOWCASE_TALENTS: ShowcaseTalent[] = [
  {
    id: 'amara',
    name: 'Amara Okafor',
    role: 'Fullstack Software Developer',
    city: 'Lagos',
    country: 'Nigeria',
    rate: '$93/hr',
    leftImg: '/images/talent-welcome-closeup.jpg',
    rightImg: '/images/talent-welcome-1-right.jpg'
  },
  {
    id: 'tunde',
    name: 'Tunde Adeyemi',
    role: 'Senior Product Designer',
    city: 'Nairobi',
    country: 'Kenya',
    rate: '$85/hr',
    leftImg: '/images/talent-welcome-2-left.jpg',
    rightImg: '/images/talent-welcome-2-right.jpg'
  },
  {
    id: 'zainab',
    name: 'Zainab Bello',
    role: 'AI & Cloud Architect',
    city: 'Accra',
    country: 'Ghana',
    rate: '$110/hr',
    leftImg: '/images/talent-welcome-3-left.jpg',
    rightImg: '/images/talent-welcome-3-right.jpg'
  }
];

const ROTATING_SUB_ITEMS = [
  { label: 'open projects', offset: 0 },
  { label: 'active gigs', offset: 24 },
  { label: 'live roles', offset: 48 },
  { label: 'client briefs', offset: 65 },
  { label: 'remote jobs', offset: 90 }
];

const ROTATING_SUB_LABELS = ROTATING_SUB_ITEMS.map(item => item.label);

export const TalentProfileWelcomeSplash: React.FC<TalentProfileWelcomeSplashProps> = ({
  onStartSetup,
  openProjectsCount
}) => {
  const baseCount =
    openProjectsCount && openProjectsCount > 1100 ? openProjectsCount : 1100;

  const [activeIndex, setActiveIndex] = useState(0);
  const [labelIndex, setLabelIndex] = useState(0);
  const [animatedCount, setAnimatedCount] = useState(0);
  const currentCountRef = React.useRef(0);

  const targetCount = baseCount + ROTATING_SUB_ITEMS[labelIndex].offset;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      currentCountRef.current = targetCount;
      setAnimatedCount(targetCount);
      return;
    }

    let frameId = 0;
    const fromCount = currentCountRef.current;
    const duration = fromCount === 0 ? 1100 : 750;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = Math.round(fromCount + (targetCount - fromCount) * eased);
      currentCountRef.current = nextValue;
      setAnimatedCount(nextValue);
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [targetCount]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex(prev => (prev + 1) % SHOWCASE_TALENTS.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const labelTimer = window.setInterval(() => {
      setLabelIndex(prev => (prev + 1) % ROTATING_SUB_LABELS.length);
    }, 2600);
    return () => window.clearInterval(labelTimer);
  }, []);

  const displayCount = animatedCount.toLocaleString();

  const currentTalent = SHOWCASE_TALENTS[activeIndex];

  return (
    <section
      className="rf-tws-wrap"
      aria-label="Create your talent profile on Refeir"
    >
      <div className="rf-tws-bg" aria-hidden="true" />

      <div className="rf-tws-grid">
        {/* Left Card: Synchronized Close-up Talent Portrait */}
        <div className="rf-tws-card rf-tws-photo-card">
          {SHOWCASE_TALENTS.map((item, idx) => (
            <img
              key={item.id}
              src={item.leftImg}
              alt={`${item.name} — ${item.role}`}
              className={`rf-tws-slide-img ${idx === activeIndex ? 'is-active' : ''}`}
            />
          ))}
        </div>

        {/* Center Card: Headline, Open Projects Count & Primary CTA */}
        <div className="rf-tws-card rf-tws-cta-card">
          <h1 className="rf-tws-cta-title">
            Land new projects easily and conveniently
          </h1>

          <div className="rf-tws-cta-sub">
            <span className="rf-tws-plus-pair" aria-hidden="true">
              <span>+</span>
              <span>+</span>
            </span>
            <span className="rf-tws-cta-sub-text">
              <span>Currently over</span>
              <span className="rf-tws-count-num">{displayCount}</span>
              <span className="rf-tws-rotator" aria-live="polite">
                {ROTATING_SUB_LABELS.map((label, idx) => (
                  <span
                    key={label}
                    className={`rf-tws-rotator-item ${idx === labelIndex ? 'is-active' : ''}`}
                    aria-hidden={idx !== labelIndex}
                  >
                    {label}
                  </span>
                ))}
              </span>
            </span>
            <span className="rf-tws-plus-pair" aria-hidden="true">
              <span>+</span>
              <span>+</span>
            </span>
          </div>

          <button
            type="button"
            className="rf-tws-cta-btn"
            onClick={onStartSetup}
          >
            Create profile for free now
          </button>
        </div>

        {/* Right Card: Frosted Talent Profile Preview (same person, different angle & posture) */}
        <div className="rf-tws-card rf-tws-preview-card" aria-hidden="true">
          {SHOWCASE_TALENTS.map((item, idx) => (
            <img
              key={item.id}
              src={item.rightImg}
              alt=""
              className={`rf-tws-preview-bg rf-tws-slide-img ${idx === activeIndex ? 'is-active' : ''}`}
            />
          ))}
          <div className="rf-tws-preview-scrim" />

          <div className="rf-tws-preview-frame">
            <span className="rf-tws-preview-star">
              <Star size={13} strokeWidth={2} />
            </span>

            <div className="rf-tws-preview-avatar">
              {SHOWCASE_TALENTS.map((item, idx) => (
                <img
                  key={item.id}
                  src={item.rightImg}
                  alt=""
                  className={`rf-tws-avatar-slide ${idx === activeIndex ? 'is-active' : ''}`}
                />
              ))}
            </div>

            <div key={currentTalent.id} className="rf-tws-preview-swap">
              <div className="rf-tws-preview-badges">
                <span className="rf-tws-preview-shield">
                  <ShieldCheck size={12} strokeWidth={2.5} />
                </span>
                <span className="rf-tws-preview-avail">
                  <CheckCircle2 size={11} strokeWidth={2.2} />
                  Available
                </span>
              </div>

              <div className="rf-tws-preview-role">{currentTalent.role}</div>

              <div className="rf-tws-preview-name">{currentTalent.name}</div>

              <div className="rf-tws-preview-meta">
                <span className="rf-tws-preview-meta-row">
                  <MapPin size={10} strokeWidth={2.1} />
                  {currentTalent.city} ({currentTalent.country})
                </span>
                <span className="rf-tws-preview-meta-row">
                  <Briefcase size={10} strokeWidth={2.1} />
                  {currentTalent.country} +3
                </span>
              </div>

              <div className="rf-tws-preview-rate">{currentTalent.rate}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="rf-tws-divider" aria-hidden="true" />

      {/* Bottom Statement & Value Props */}
      <div className="rf-tws-footer">
        <h2 className="rf-tws-headline">
          The freelancing platform where work adapts to people, not the other way around.
        </h2>

        <ul className="rf-tws-perks">
          <li className="rf-tws-perk">
            <span>Free profile</span>
          </li>
          <li className="rf-tws-perk-sep" aria-hidden="true" />
          <li className="rf-tws-perk">
            <span>0% commission fees</span>
          </li>
          <li className="rf-tws-perk-sep" aria-hidden="true" />
          <li className="rf-tws-perk">
            <span>User-friendly interface</span>
          </li>
        </ul>
      </div>
    </section>
  );
};
