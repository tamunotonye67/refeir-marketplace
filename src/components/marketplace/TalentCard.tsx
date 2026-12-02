import React from 'react';
import { TalentProfile } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { CountryFlag } from '../common/CountryFlag';
import { formatLocalizedMoney } from '../../data/currencies';
import { Briefcase, CheckCircle2, Eye, Share2, Star } from 'lucide-react';
import '../../styles/talent-card.css';

interface TalentCardProps {
  talent: TalentProfile;
  onSelect: (talent: TalentProfile) => void;
  onRefer: (talent: TalentProfile) => void;
}

export const TalentCard: React.FC<TalentCardProps> = ({
  talent,
  onSelect,
  onRefer
}) => {
  const { currentUser } = useAuth();
  const activeRole = currentUser?.active_role;

  return (
    <article className="rf-tc">
      {/* Header: Avatar, Name, Verified, Pro pill, Location + Rating */}
      <div className="rf-tc-head">
        <img
          src={talent.avatar_url}
          alt={talent.full_name}
          className="rf-tc-avatar"
        />

        <div className="rf-tc-identity">
          <div className="rf-tc-name-row">
            <div className="rf-tc-name-wrap">
              <h3 onClick={() => onSelect(talent)} className="rf-tc-name">
                {talent.full_name}
              </h3>
              {talent.verification_status === 'PROFESSION_VERIFIED' && (
                <span title="Verified Professional" className="rf-tc-verified">
                  <CheckCircle2 size={15} />
                </span>
              )}
            </div>

            {(talent.is_pro || talent.is_featured) && (
              <span className="rf-tc-pro">Pro</span>
            )}
          </div>

          <div className="rf-tc-meta">
            <CountryFlag countryIsoOrName={talent.country_name} />
            <span className="rf-tc-dot" aria-hidden="true">•</span>
            <span className="rf-tc-rating">
              <Star size={13} fill="#FDB022" color="#FDB022" />
              <span>{talent.rating}</span>
              <span className="rf-tc-reviews">({talent.reviews_count})</span>
            </span>
          </div>
        </div>
      </div>

      {/* Headline & Bio */}
      <div className="rf-tc-body">
        <h4 onClick={() => onSelect(talent)} className="rf-tc-headline">
          {talent.headline}
        </h4>
        <p className="rf-tc-bio">{talent.bio}</p>
      </div>

      {/* Skills */}
      <div className="rf-tc-skills">
        {talent.skills.slice(0, 4).map(skill => (
          <span key={skill} className="rf-tc-skill">
            {skill}
          </span>
        ))}
      </div>

      {/* Footer: Starting Price + Actions */}
      <div className="rf-tc-foot">
        <div className="rf-tc-price-wrap">
          <div className="rf-tc-price-label">From</div>
          <div className="rf-tc-price">{formatLocalizedMoney(talent.starting_price, currentUser?.country, true)}</div>
        </div>

        <div className="rf-tc-actions">
          {activeRole === 'CLIENT' ? (
            <>
              <button
                type="button"
                onClick={() => onSelect(talent)}
                className="rf-btn rf-btn-primary rf-btn-sm"
                title="Hire this talent"
              >
                <Briefcase size={13} />
                <span>Hire</span>
              </button>
              <button
                type="button"
                onClick={() => onSelect(talent)}
                className="rf-tc-icon-btn"
                title="View profile"
                aria-label="View profile"
              >
                <Eye size={15} />
              </button>
            </>
          ) : activeRole === 'SCOUT' ? (
            <>
              <button
                type="button"
                onClick={() => onRefer(talent)}
                className="rf-btn rf-btn-mint rf-btn-sm"
                title="Refer this talent and earn commission"
              >
                <Share2 size={13} />
                <span>Refer ({talent.referral_percentage}%)</span>
              </button>
              <button
                type="button"
                onClick={() => onSelect(talent)}
                className="rf-tc-icon-btn"
                title="View profile"
                aria-label="View profile"
              >
                <Eye size={15} />
              </button>
            </>
          ) : activeRole === 'TALENT' ? (
            <button
              type="button"
              onClick={() => onSelect(talent)}
              className="rf-btn rf-btn-secondary rf-btn-sm"
            >
              <Eye size={14} />
              <span>View profile</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onSelect(talent)}
                className="rf-btn rf-btn-primary rf-btn-sm"
              >
                <span>Hire</span>
              </button>
              <button
                type="button"
                onClick={() => onRefer(talent)}
                className="rf-btn rf-btn-mint rf-btn-sm"
                title="Refer this talent"
              >
                <span>Refer ({talent.referral_percentage}%)</span>
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
};
