import React, { useEffect, useRef, useState } from 'react';
import { Job } from '../../types';
import { CountryFlag } from '../common/CountryFlag';
import { formatLocalizedMoney } from '../../data/currencies';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../context/AuthContext';
import {
  AlertCircle,
  Award,
  BadgeCheck,
  Bookmark,
  ChevronRight,
  Star,
  ThumbsDown,
  Timer
} from 'lucide-react';

export type JobReaction = 'like' | 'dislike';

const DISLIKE_REASONS = [
  'Just not interested',
  'Vague description',
  'Unrealistic expectations',
  'Too many applicants',
  'Job posted too long ago',
  'Poor reviews about the client',
  "Doesn't match skills",
  'I am overqualified',
  'Budget too low',
  'Not in my preferred location'
];

interface JobCardProps {
  job: Job;
  onSelect: (job: Job) => void;
  isPinned?: boolean;
  onTogglePin?: (jobId: string) => void;
  isInvited?: boolean;
  onDeclineInvite?: (jobId: string) => void;
  reaction?: JobReaction;
  onReact?: (jobId: string, reaction: JobReaction, reason?: string) => void;
}

function formatTimeAgo(iso: string): string {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return 'Posted recently';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Posted just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `Posted ${mins} minute${mins === 1 ? '' : 's'} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Posted ${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `Posted ${days} day${days === 1 ? '' : 's'} ago`;
  const months = Math.floor(days / 30);
  return `Posted ${months} month${months === 1 ? '' : 's'} ago`;
}

function resolveExperienceLevel(job: Job): 'Beginner' | 'Intermediate' | 'Expert' {
  if (job.experience_level) return job.experience_level;
  if (/senior|lead|architect|principal|staff|enterprise/i.test(job.title)) return 'Expert';
  if (/junior|entry|beginner|intern/i.test(job.title)) return 'Beginner';
  return 'Intermediate';
}

function formatProposalsRange(count: number): string {
  if (count < 5) return 'Fewer than 5';
  if (count <= 10) return '5 to 10';
  if (count <= 15) return '10 to 15';
  if (count <= 20) return '15 to 20';
  if (count <= 50) return '20 to 50';
  return '50+';
}

function resolveEstimatedTime(job: Job): string {
  if (job.estimated_time) return job.estimated_time;
  const d = (job.deadline || '').toLowerCase();
  if (d.includes('3 day') || d.includes('5 day') || d.includes('week')) return 'Less than 1 week';
  if (d.includes('14') || d.includes('2 week') || d.includes('21')) return '1 to 4 weeks';
  if (d.includes('30') || d.includes('month')) return '1 to 3 months';
  return '1 to 4 weeks';
}

export const JobCard: React.FC<JobCardProps> = ({
  job,
  onSelect,
  isPinned = false,
  onTogglePin,
  isInvited = false,
  onDeclineInvite,
  reaction,
  onReact
}) => {
  const { getClientScorecard } = useMarketplace();
  const { currentUser } = useAuth();
  const scorecard = getClientScorecard(job.client_id, job.client_name);
  const activeRole = currentUser?.active_role;
  const canReact = activeRole === 'SCOUT' || activeRole === 'TALENT' || !activeRole;

  const [showDislikeMenu, setShowDislikeMenu] = useState(false);
  const dislikeRef = useRef<HTMLDivElement>(null);
  const [canScrollSkillsRight, setCanScrollSkillsRight] = useState(false);
  const skillsRef = useRef<HTMLDivElement>(null);

  const updateSkillsScroll = () => {
    const el = skillsRef.current;
    if (!el) return;
    setCanScrollSkillsRight(el.scrollWidth - el.clientWidth - el.scrollLeft > 4);
  };

  useEffect(() => {
    updateSkillsScroll();
    window.addEventListener('resize', updateSkillsScroll);
    return () => window.removeEventListener('resize', updateSkillsScroll);
  }, [job.skills]);

  useEffect(() => {
    if (!showDislikeMenu) return;
    const handleOutside = (e: MouseEvent) => {
      if (dislikeRef.current && !dislikeRef.current.contains(e.target as Node)) {
        setShowDislikeMenu(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowDislikeMenu(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [showDislikeMenu]);

  const postedAgo = formatTimeAgo(job.created_at);
  const jobLevel = resolveExperienceLevel(job);
  const estTime = resolveEstimatedTime(job);
  const isHiringNow =
    job.hiring_now !== undefined
      ? job.hiring_now
      : job.status === 'OPEN' && /(urgent|immediate|asap|today|now|^[1-5]\s*day)/i.test(job.deadline || '');
  const proposalsLabel = formatProposalsRange(job.proposals_count);
  const rateLabel =
    job.job_type === 'HOURLY'
      ? job.hourly_rate_min && job.hourly_rate_max
        ? `Hourly: ${formatLocalizedMoney(job.hourly_rate_min, currentUser?.country)} - ${formatLocalizedMoney(job.hourly_rate_max, currentUser?.country)}`
        : `Hourly: ${formatLocalizedMoney(job.hourly_rate_min || job.budget, currentUser?.country)}/hr`
      : `Fixed-price: ${formatLocalizedMoney(job.budget, currentUser?.country)}`;
  const isPaymentVerified =
    job.payment_verified !== undefined
      ? job.payment_verified
      : scorecard.pays_on_time_percentage >= 80;

  return (
    <article
      className="rf-jc"
      role="button"
      tabIndex={0}
      onClick={() => onSelect(job)}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(job);
        }
      }}
    >
      {job.is_featured && (
        <div className="rf-jc-featured-tab">
          <Award size={14} />
          <span>Featured</span>
        </div>
      )}
      <div className="rf-jc-top">
        <div className="rf-jc-top-row">
          <span className="rf-jc-posted">{postedAgo}</span>
          <div className="rf-jc-top-right" onClick={e => e.stopPropagation()}>
            {isHiringNow && (
              <div className="rf-jc-hiring-pill">
                <div
                  className="rf-jc-hiring-trigger"
                  tabIndex={0}
                  aria-label="Hiring Now: Client is online and actively hiring."
                >
                  <Timer size={15} className="rf-jc-hiring-icon" />
                  <span>Hiring Now</span>
                  <div className="rf-jc-hiring-tooltip" role="tooltip">
                    Client is online and actively hiring.
                  </div>
                </div>
                <button
                  type="button"
                  className="rf-jc-apply-pill"
                  onClick={() => onSelect(job)}
                >
                  {activeRole === 'SCOUT'
                    ? 'Refer talent'
                    : activeRole === 'AGENCY'
                      ? 'Pitch team'
                      : 'Apply now'}
                </button>
              </div>
            )}

            <div className={isHiringNow ? 'rf-jc-actions-mobile-only' : 'rf-jc-actions-always'}>
              {canReact && onReact && (
                <div className="rf-jc-dislike-wrap" ref={dislikeRef}>
                  <button
                    type="button"
                    onClick={() => {
                      if (reaction === 'dislike') {
                        onReact(job.id, 'dislike');
                        setShowDislikeMenu(false);
                      } else {
                        setShowDislikeMenu(v => !v);
                      }
                    }}
                    className={`rf-jc-react-btn ${reaction === 'dislike' || showDislikeMenu ? 'is-disliked' : ''}`}
                    aria-pressed={reaction === 'dislike'}
                    aria-expanded={showDislikeMenu}
                    aria-haspopup="menu"
                    aria-label={`Thumbs down ${job.title}`}
                    title="Not interested"
                  >
                    <ThumbsDown size={14} />
                  </button>

                  {showDislikeMenu && (
                    <>
                      <div
                        className="rf-jc-dislike-backdrop"
                        onClick={() => setShowDislikeMenu(false)}
                        aria-hidden="true"
                      />
                      <div className="rf-jc-dislike-menu" role="menu" aria-label="Not interested reasons">
                        <div className="rf-jc-dislike-handle" aria-hidden="true" />
                        {DISLIKE_REASONS.map(reason => (
                          <button
                            key={reason}
                            type="button"
                            role="menuitem"
                            className="rf-jc-dislike-item"
                            onClick={() => {
                              onReact(job.id, 'dislike', reason);
                              setShowDislikeMenu(false);
                            }}
                          >
                            {reason}
                          </button>
                        ))}
                        <p className="rf-jc-dislike-note">
                          The client will not be notified. Your feedback helps us improve job search.
                        </p>
                      </div>
                    </>
                  )}
                </div>
              )}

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
        </div>

        <div className="rf-jc-pills">
          {isHiringNow && <span className="rf-jc-pill is-accent rf-jc-hiring-badge-mobile">Hiring now</span>}
          <span className="rf-jc-pill is-invite">Proposals: {proposalsLabel}</span>
          {isInvited && <span className="rf-jc-pill is-invite">Invited</span>}
        </div>
      </div>

      <h3 className="rf-jc-title">{job.title}</h3>

      <div className="rf-jc-specs">
        <span>{rateLabel}</span>
        <span aria-hidden="true">•</span>
        <span>Level: {jobLevel}</span>
        <span aria-hidden="true">•</span>
        <span>Est. Time: {estTime}</span>
        {job.hours_per_week && (
          <>
            <span aria-hidden="true">•</span>
            <span>{job.hours_per_week}</span>
          </>
        )}
      </div>

      <p className="rf-jc-desc">{job.description}</p>

      <div className="rf-jc-skills-wrap">
        <div
          ref={skillsRef}
          className="rf-jc-skills"
          onScroll={updateSkillsScroll}
          onClick={e => e.stopPropagation()}
        >
          {job.skills.map(s => (
            <span key={s} className="rf-jc-skill">
              {s}
            </span>
          ))}
        </div>

        {canScrollSkillsRight && (
          <div className="rf-jc-skills-more-wrap">
            <button
              type="button"
              className="rf-jc-skills-more-btn"
              onClick={e => {
                e.stopPropagation();
                skillsRef.current?.scrollBy({ left: 160, behavior: 'smooth' });
              }}
              aria-label="Scroll to more skills"
              title="More skills"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>

      <div className="rf-jc-foot">
        <div className="rf-jc-meta">
          <span className={`rf-jc-verified ${isPaymentVerified ? '' : 'is-unverified'}`}>
            {isPaymentVerified ? <BadgeCheck size={14} /> : <AlertCircle size={14} />}
            <span>{isPaymentVerified ? 'Payment verified' : 'Payment unverified'}</span>
          </span>
          <CountryFlag countryIsoOrName={job.client_country} />
          <span className="rf-jc-rating">
            <Star size={12} fill="#F4B942" color="#F4B942" />
            <span>{scorecard.overall_rating}</span>
          </span>
        </div>

        {isInvited && onDeclineInvite && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={e => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => onDeclineInvite(job.id)}
              className="rf-btn rf-btn-ghost rf-btn-sm"
            >
              Decline
            </button>
          </div>
        )}
      </div>
    </article>
  );
};
