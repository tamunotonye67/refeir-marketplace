import React from 'react';
import { Job } from '../../types';
import { CountryFlag } from '../common/CountryFlag';
import { formatMoney } from '../../data/currencies';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../context/AuthContext';
import { ArrowRight, Bookmark, Star, Users } from 'lucide-react';

interface JobCardProps {
  job: Job;
  onSelect: (job: Job) => void;
  isPinned?: boolean;
  onTogglePin?: (jobId: string) => void;
  isInvited?: boolean;
  onDeclineInvite?: (jobId: string) => void;
}

export const JobCard: React.FC<JobCardProps> = ({
  job,
  onSelect,
  isPinned = false,
  onTogglePin,
  isInvited = false,
  onDeclineInvite
}) => {
  const { getClientScorecard } = useMarketplace();
  const { currentUser } = useAuth();
  const scorecard = getClientScorecard(job.client_id, job.client_name);
  const isTalent = currentUser?.active_role === 'TALENT';

  return (
    <article className="rf-jc">
      <div className="rf-jc-top">
        <div className="rf-jc-pills">
          <span className="rf-jc-pill is-accent">{job.category}</span>
          <span className="rf-jc-pill">{job.country_preference}</span>
          {isInvited && <span className="rf-jc-pill is-invite">Invited</span>}
        </div>

        <div className="rf-jc-top-right">
          <div className="rf-jc-budget">
            <div className="rf-jc-budget-label">Fixed budget</div>
            <div className="rf-jc-budget-val">{formatMoney(job.budget)}</div>
          </div>

          {onTogglePin && (
            <button
              type="button"
              onClick={() => onTogglePin(job.id)}
              className={`rf-jc-pin-btn ${isPinned ? 'is-pinned' : ''}`}
              aria-pressed={isPinned}
              aria-label={isPinned ? `Unpin ${job.title}` : `Pin ${job.title}`}
              title={isPinned ? 'Remove from pinned jobs' : 'Pin job'}
            >
              <Bookmark size={15} fill={isPinned ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>
      </div>

      <h3 onClick={() => onSelect(job)} className="rf-jc-title">
        {job.title}
      </h3>

      <div className="rf-jc-client">
        <span className="rf-jc-client-name">{job.client_name}</span>
        <span aria-hidden="true">•</span>
        <span className="rf-jc-rating">
          <Star size={12} fill="#F4B942" color="#F4B942" />
          <span>{scorecard.overall_rating}</span>
        </span>
        <span aria-hidden="true">•</span>
        <span className="rf-jc-ontime">{scorecard.pays_on_time_percentage}% on-time payer</span>
      </div>

      <p className="rf-jc-desc">{job.description}</p>

      <div className="rf-jc-skills">
        {job.skills.map(s => (
          <span key={s} className="rf-jc-skill">
            {s}
          </span>
        ))}
      </div>

      <div className="rf-jc-foot">
        <div className="rf-jc-meta">
          <CountryFlag countryIsoOrName={job.client_country} />
          <span className="rf-jc-proposals">
            <Users size={14} />
            <span>{job.proposals_count} proposals</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {isInvited && onDeclineInvite && (
            <button
              type="button"
              onClick={() => onDeclineInvite(job.id)}
              className="rf-btn rf-btn-ghost rf-btn-sm"
            >
              Decline
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelect(job)}
            className="rf-btn rf-btn-secondary rf-btn-sm"
          >
            <span>{isTalent ? 'Submit proposal' : 'View job'}</span>
            <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </article>
  );
};
