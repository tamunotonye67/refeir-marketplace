import React from 'react';
import { Briefcase, CheckCircle2, MapPin, ShieldCheck, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import '../../styles/talent-welcome-splash.css';

interface TalentProfileWelcomeSplashProps {
  onStartSetup: () => void;
  openProjectsCount?: number;
}

const LEFT_PORTRAIT_URL = '/images/talent-welcome-closeup.jpg';

const PORTRAIT_URL =
  'https://images.unsplash.com/photo-1507152832244-10d45c7eda57?auto=format&fit=crop&w=700&q=80';

export const TalentProfileWelcomeSplash: React.FC<TalentProfileWelcomeSplashProps> = ({
  onStartSetup,
  openProjectsCount
}) => {
  const { currentUser } = useAuth();
  const displayCount =
    openProjectsCount && openProjectsCount > 1100
      ? openProjectsCount.toLocaleString()
      : '1,100';

  const previewName =
    currentUser?.first_name && currentUser.first_name !== 'New'
      ? `${currentUser.first_name} ${currentUser.last_name || ''}`.trim()
      : 'Tunde Adeyemi';
  const previewCity = currentUser?.city || 'Lagos';
  const previewCountry = currentUser?.country || 'Nigeria';

  return (
    <section
      className="rf-tws-wrap"
      aria-label="Create your talent profile on Refeir"
    >
      <div className="rf-tws-bg" aria-hidden="true" />

      <div className="rf-tws-grid">
        {/* Left Card: Talent Portrait (alternate camera angle) */}
        <div className="rf-tws-card rf-tws-photo-card">
          <img
            src={LEFT_PORTRAIT_URL}
            alt="Smiling software engineer on Refeir"
          />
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

        {/* Right Card: Frosted Talent Profile Preview */}
        <div className="rf-tws-card rf-tws-preview-card" aria-hidden="true">
          <img
            src={PORTRAIT_URL}
            alt=""
            className="rf-tws-preview-bg"
          />
          <div className="rf-tws-preview-scrim" />

          <div className="rf-tws-preview-frame">
            <span className="rf-tws-preview-star">
              <Star size={13} strokeWidth={2} />
            </span>

            <div className="rf-tws-preview-avatar">
              <img src={PORTRAIT_URL} alt="" />
            </div>

            <div className="rf-tws-preview-badges">
              <span className="rf-tws-preview-shield">
                <ShieldCheck size={12} strokeWidth={2.5} />
              </span>
              <span className="rf-tws-preview-avail">
                <CheckCircle2 size={11} strokeWidth={2.2} />
                available
              </span>
            </div>

            <div className="rf-tws-preview-role">
              Fullstack Software Developer
            </div>

            <div className="rf-tws-preview-name">{previewName}</div>

            <div className="rf-tws-preview-meta">
              <span className="rf-tws-preview-meta-row">
                <MapPin size={10} strokeWidth={2.1} />
                {previewCity} ({previewCountry})
              </span>
              <span className="rf-tws-preview-meta-row">
                <Briefcase size={10} strokeWidth={2.1} />
                {previewCountry} +3
              </span>
            </div>

            <div className="rf-tws-preview-rate">$93/h</div>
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
