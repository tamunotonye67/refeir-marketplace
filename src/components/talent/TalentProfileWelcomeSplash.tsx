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

export const TalentProfileWelcomeSplash: React.FC<TalentProfileWelcomeSplashProps> = ({
  onStartSetup,
  openProjectsCount
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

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

  const displayCount =
    openProjectsCount && openProjectsCount > 1100
      ? openProjectsCount.toLocaleString()
      : '1,100';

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
            <span>Currently over {displayCount} open projects</span>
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
            <span className="rf-tws-slash" aria-hidden="true">/</span>
            <span>Free profile</span>
          </li>
          <li className="rf-tws-perk">
            <span className="rf-tws-slash" aria-hidden="true">/</span>
            <span>0% commission fees</span>
          </li>
          <li className="rf-tws-perk">
            <span className="rf-tws-slash" aria-hidden="true">/</span>
            <span>User-friendly interface</span>
          </li>
        </ul>
      </div>
    </section>
  );
};
