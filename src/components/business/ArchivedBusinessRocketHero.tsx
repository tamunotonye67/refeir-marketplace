import React from 'react';
import { ArrowRight, Star, TrendingUp } from 'lucide-react';

interface ArchivedBusinessRocketHeroProps {
  onStartHiring: () => void;
  onBrowseTalent: () => void;
}

/**
 * Preserved 3D Rocket Hero ("Hire great engineers in just 48 hours")
 * Stored here until the user specifies where to re-introduce it.
 */
export const ArchivedBusinessRocketHero: React.FC<ArchivedBusinessRocketHeroProps> = ({
  onStartHiring,
  onBrowseTalent,
}) => {
  return (
    <div className="rf-bz-hero">
      <div className="rf-bz-hero-copy">
        <div className="rf-bz-eyebrow-text">Refeir for Business</div>
        <h1 className="rf-bz-title">
          Hire <span className="rf-bz-title-accent">great engineers</span> in just 48 hours
        </h1>
        <div className="rf-bz-subtitle">
          Top African developers and designers, ready to join your team. You only pay when you&apos;re happy with the work.
        </div>
        <div className="rf-bz-hero-actions">
          <button type="button" className="rf-bz-btn-primary" onClick={onStartHiring}>
            <span>Start hiring</span>
            <span className="rf-bz-btn-circle" aria-hidden="true">
              <ArrowRight size={14} strokeWidth={2.5} />
            </span>
          </button>
          <button type="button" className="rf-bz-btn-ghost" onClick={onBrowseTalent}>
            <span>Browse talent</span>
            <span className="rf-bz-btn-circle-soft" aria-hidden="true">
              <ArrowRight size={14} strokeWidth={2.5} />
            </span>
          </button>
        </div>
      </div>

      <div className="rf-bz-hero-rocket-stage">
        <div className="rf-bz-rocket-blob" aria-hidden="true" />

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

        <div className="rf-bz-stat-card rf-bz-stat-top">
          <div className="rf-bz-stat-copy">
            <strong>48h</strong>
            <span>Shortlist SLA</span>
          </div>
          <span className="rf-bz-stat-icon" aria-hidden="true">
            <TrendingUp size={15} strokeWidth={2.4} />
          </span>
        </div>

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
  );
};
