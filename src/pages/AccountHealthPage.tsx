import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Mail,
  Phone,
  UserCheck,
  CreditCard,
  FileText,
  User,
  Users,
  X,
  TrendingUp,
  Award,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../styles/account-health.css';

interface AccountHealthPageProps {
  onNavigate: (path: string) => void;
}

interface HealthCheck {
  id: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  done: boolean;
  actionLabel: string;
  path: string;
}

interface ProfileStep {
  id: string;
  label: string;
  done: boolean;
  path: string;
}

const STATUS_RANK: Record<string, number> = {
  UNVERIFIED: 0,
  REJECTED: 0,
  EMAIL_VERIFIED: 1,
  PHONE_VERIFIED: 2,
  IDENTITY_VERIFIED: 3,
  PROFESSION_VERIFIED: 4,
};

export const AccountHealthPage: React.FC<AccountHealthPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const [showProfileSteps, setShowProfileSteps] = useState(false);
  const [showScoreInfoModal, setShowScoreInfoModal] = useState(false);

  const checks = useMemo<HealthCheck[]>(() => {
    if (!currentUser) return [];
    const rank = STATUS_RANK[currentUser.verification_status] ?? 0;
    const isClient = currentUser.active_role === 'CLIENT';
    const list: HealthCheck[] = [
      {
        id: 'email',
        icon: <Mail size={18} />,
        title: 'Email verified',
        desc: 'Confirm your email so we can send receipts, contract updates and security alerts.',
        done: rank >= 1,
        actionLabel: 'Verify email',
        path: '/settings?tab=security',
      },
      {
        id: 'phone',
        icon: <Phone size={18} />,
        title: 'Phone number verified',
        desc: 'A verified phone number adds a second layer of protection and speeds up payouts and billing checks.',
        done: rank >= 2,
        actionLabel: 'Add phone',
        path: '/settings?tab=my-info',
      },
      {
        id: 'identity',
        icon: <UserCheck size={18} />,
        title: 'Identity verified',
        desc: 'Verified accounts build trust with talent and unlock higher spending limits.',
        done: rank >= 3,
        actionLabel: 'Verify identity',
        path: '/verification',
      },
      {
        id: 'profile',
        icon: <User size={18} />,
        title: isClient ? 'Company profile complete' : 'Profile complete',
        desc: isClient
          ? 'Add your company name, industry and size so talent knows who they are working with.'
          : 'Add a headline, bio and skills so clients can find and trust you.',
        done: isClient
          ? !!(currentUser.company_name && currentUser.company_industry)
          : !!(currentUser.headline && currentUser.bio),
        actionLabel: 'Complete profile',
        path: isClient ? '/settings?tab=my-info' : '/account/profile',
      },
      {
        id: 'billing',
        icon: <CreditCard size={18} />,
        title: isClient ? 'Billing method on file' : 'Payout method on file',
        desc: isClient
          ? 'Add a card or bank account so you can fund contracts and escrow without delays.'
          : 'Add a payout method so you get paid as soon as work is approved.',
        done: isClient
          ? !!currentUser.client_onboarding_completed
          : !!currentUser.talent_onboarding_completed || !!currentUser.scout_onboarding_completed,
        actionLabel: isClient ? 'Add billing method' : 'Add payout method',
        path: '/settings?tab=billing',
      },
      {
        id: 'tax',
        icon: <FileText size={18} />,
        title: 'Tax information submitted',
        desc: 'Keep your tax details up to date to stay compliant and avoid withholding surprises.',
        done: !!(currentUser.tax_country && currentUser.tax_id_number),
        actionLabel: 'Add tax info',
        path: '/settings?tab=tax',
      },
    ];
    return list;
  }, [currentUser]);

  const profileSteps = useMemo<ProfileStep[]>(() => {
    if (!currentUser) return [];
    const rank = STATUS_RANK[currentUser.verification_status] ?? 0;
    const isClient = currentUser.active_role === 'CLIENT';
    const profilePath = isClient ? '/settings?tab=my-info' : '/account/profile';
    return [
      { id: 'photo', label: 'Add a clear profile photo', done: !!currentUser.avatar_url, path: profilePath },
      {
        id: 'headline',
        label: isClient ? 'Add company name' : 'Write a clear headline',
        done: isClient ? !!currentUser.company_name?.trim() : !!currentUser.headline?.trim(),
        path: profilePath,
      },
      {
        id: 'bio',
        label: isClient ? 'Select your industry' : 'Complete your profile bio',
        done: isClient ? !!currentUser.company_industry?.trim() : !!currentUser.bio?.trim(),
        path: profilePath,
      },
      {
        id: 'skills',
        label: isClient ? 'Specify your hiring scope' : 'Add at least 3 core skills',
        done: isClient
          ? !!currentUser.client_hiring_scope?.trim()
          : (currentUser.skills?.length || 0) >= 3,
        path: profilePath,
      },
      {
        id: 'links',
        label: 'Connect portfolio or social links',
        done: !!(
          currentUser.portfolio_url ||
          currentUser.linkedin_url ||
          currentUser.github_url ||
          currentUser.twitter_url
        ),
        path: profilePath,
      },
      {
        id: 'location',
        label: 'Confirm country and city',
        done: !!(currentUser.country && currentUser.city),
        path: '/settings?tab=my-info',
      },
      { id: 'email', label: 'Verify your email address', done: rank >= 1, path: '/settings?tab=security' },
      { id: 'identity', label: 'Complete identity verification', done: rank >= 3, path: '/verification' },
      {
        id: 'onboarding',
        label: isClient ? 'Finish billing setup' : 'Complete rate and availability',
        done: !!(
          currentUser.talent_onboarding_completed ||
          currentUser.scout_onboarding_completed ||
          currentUser.agency_onboarding_completed ||
          currentUser.client_onboarding_completed
        ),
        path: isClient ? '/settings?tab=billing' : profilePath,
      },
    ];
  }, [currentUser]);

  if (!currentUser) return null;

  const isClient = currentUser.active_role === 'CLIENT';
  const done = checks.filter(c => c.done).length;
  const pct = Math.round((done / checks.length) * 100);
  const tone = pct >= 80 ? 'good' : pct >= 50 ? 'fair' : 'poor';
  const toneLabel = pct >= 80 ? 'Excellent' : pct >= 50 ? 'Good, can improve' : 'Needs attention';
  const remaining = checks.filter(c => !c.done);

  const profileDone = profileSteps.filter(s => s.done).length;
  const profilePct = profileSteps.length > 0 ? Math.round((profileDone / profileSteps.length) * 100) : 0;
  const discoveryScore = currentUser.is_pro ? Math.round(pct * 0.55 + profilePct * 0.45) : 0;

  const initials =
    `${currentUser.first_name?.charAt(0) || ''}${currentUser.last_name?.charAt(0) || ''}`.toUpperCase() ||
    'R';
  const displayName = `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim() || 'Refeir Member';

  // Ring math for account health
  const R = 52;
  const C = 2 * Math.PI * R;

  // Horseshoe 270-deg arc gauge math for hero avatar
  const HR = 69;
  const HC = 2 * Math.PI * HR;
  const arcTotal = HC * 0.75;
  const arcFilled = (arcTotal * profilePct) / 100;

  return (
    <div className="rf-ah">
      <header className="rf-ah-header">
        <h1 className="rf-ah-title">Account health</h1>
        <p className="rf-ah-sub">
          A quick view of how secure and trusted your account is, plus what to do next to improve it.
        </p>
      </header>

      {/* Discovery Score & Pro Insights Hero Banner */}
      <section className="rf-ah-hero-banner" aria-label="Discovery reputation score">
        <div className="rf-ah-hero-bg" aria-hidden="true" />
        <div className="rf-ah-hero-inner">
          <div className="rf-ah-hero-left">
            <div className="rf-ah-hero-pts-row">
              <span className="rf-ah-hero-pts-num">{discoveryScore}</span>
              <span className="rf-ah-hero-pts-unit">pts</span>
            </div>
            <p className="rf-ah-hero-desc">
              {currentUser.is_pro
                ? 'Your Pro reputation ranking is active with live visibility insights across Refeir.'
                : 'Go PRO to unlock your ranking and get detailed insights to improve your reputation'}
            </p>
            <div className="rf-ah-hero-actions">
              <button
                type="button"
                className="rf-ah-pro-btn"
                onClick={() => onNavigate('/settings?tab=membership')}
              >
                <span className="rf-ah-pro-tag">PRO</span>
                <span>{currentUser.is_pro ? 'Pro Active' : 'Upgrade'}</span>
              </button>
              <button
                type="button"
                className="rf-ah-hero-why"
                onClick={() => setShowScoreInfoModal(true)}
              >
                Why is this score important?
              </button>
            </div>
          </div>

          <div className="rf-ah-hero-gauge" aria-label={`Profile completion ${profilePct}%`}>
            <svg viewBox="0 0 164 164" className="rf-ah-hero-arc-svg" aria-hidden="true">
              <circle
                cx="82"
                cy="82"
                r={HR}
                className="rf-ah-hero-arc-track"
                strokeDasharray={`${arcTotal} ${HC}`}
                transform="rotate(135 82 82)"
              />
              {profilePct > 0 && (
                <circle
                  cx="82"
                  cy="82"
                  r={HR}
                  className="rf-ah-hero-arc-fill"
                  strokeDasharray={`${arcFilled} ${HC}`}
                  transform="rotate(135 82 82)"
                />
              )}
            </svg>
            <div className="rf-ah-hero-avatar">
              {currentUser.avatar_url ? (
                <img src={currentUser.avatar_url} alt={displayName} />
              ) : (
                <span>{initials}</span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Profile Completion & Score Insights Card */}
      <section className="rf-ah-card rf-ah-completion-card">
        <button
          type="button"
          className="rf-ah-completion-top"
          onClick={() => setShowProfileSteps(v => !v)}
          aria-expanded={showProfileSteps}
        >
          <div className="rf-ah-completion-meta">
            <div className="rf-ah-completion-label-row">
              <span className="rf-ah-completion-label">Profile completion</span>
              <span className="rf-ah-impact-badge">HIGH IMPACT</span>
            </div>
            <div className="rf-ah-completion-pct">{profilePct}%</div>
          </div>

          <div className="rf-ah-completion-bar-wrap">
            <div className="rf-ah-completion-track" role="progressbar" aria-valuenow={profilePct} aria-valuemin={0} aria-valuemax={100}>
              <div
                className="rf-ah-completion-fill"
                style={{ width: `${Math.max(profilePct > 0 ? 6 : 0, profilePct)}%` }}
              />
            </div>
            <span className="rf-ah-completion-chevron" aria-hidden="true">
              {showProfileSteps ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </span>
          </div>
        </button>

        {showProfileSteps && (
          <ul className="rf-ah-step-list">
            {profileSteps.map(step => (
              <li key={step.id} className={`rf-ah-step-row ${step.done ? 'is-done' : ''}`}>
                <span className="rf-ah-step-left">
                  <CheckCircle2 size={15} className={step.done ? 'is-done' : ''} />
                  <span>{step.label}</span>
                </span>
                {!step.done ? (
                  <button type="button" className="rf-ah-link" onClick={() => onNavigate(step.path)}>
                    Add <ArrowRight size={13} style={{ display: 'inline', verticalAlign: '-2px' }} />
                  </button>
                ) : (
                  <span className="rf-ah-step-done-txt">Completed</span>
                )}
              </li>
            ))}
          </ul>
        )}

        <div className="rf-ah-completion-body">
          <h2 className="rf-ah-completion-heading">
            {profilePct >= 100
              ? 'Your profile unlocks full score insights'
              : 'Complete your profile to unlock score insights'}
          </h2>
          <p className="rf-ah-completion-sub">
            {profilePct >= 100
              ? 'Every profile benchmark is met — keep your verification and projects fresh.'
              : 'Review your remaining steps to improve your profile.'}
          </p>
          <button
            type="button"
            className="rf-ah-complete-btn"
            onClick={() => onNavigate(isClient ? '/settings?tab=my-info' : '/account/profile')}
          >
            Complete profile
          </button>
        </div>
      </section>

      <section className="rf-ah-card rf-ah-score">
        <div className="rf-ah-ring" aria-hidden="true">
          <svg viewBox="0 0 120 120" width="120" height="120">
            <circle cx="60" cy="60" r={R} className="rf-ah-ring-bg" />
            <circle
              cx="60"
              cy="60"
              r={R}
              className={`rf-ah-ring-fg is-${tone}`}
              strokeDasharray={C}
              strokeDashoffset={C - (C * pct) / 100}
              transform="rotate(-90 60 60)"
            />
          </svg>
          <span className="rf-ah-ring-val">{pct}%</span>
        </div>
        <div className="rf-ah-score-body">
          <span className={`rf-ah-pill is-${tone}`}>
            <ShieldCheck size={14} /> {toneLabel}
          </span>
          <h2 className="rf-ah-score-title">
            {done} of {checks.length} checks complete
          </h2>
          <p className="rf-ah-score-sub">
            {remaining.length === 0
              ? 'Your account is fully verified and in great standing.'
              : `Complete ${remaining.length} more ${remaining.length === 1 ? 'step' : 'steps'} to reach full account health.`}
          </p>
        </div>
      </section>

      <section className="rf-ah-card">
        <h2 className="rf-ah-section-title">Health checklist</h2>
        <ul className="rf-ah-list">
          {checks.map(c => (
            <li key={c.id} className={`rf-ah-item ${c.done ? 'is-done' : ''}`}>
              <span className="rf-ah-item-icon">{c.icon}</span>
              <div className="rf-ah-item-body">
                <span className="rf-ah-item-title">{c.title}</span>
                <span className="rf-ah-item-desc">{c.desc}</span>
              </div>
              {c.done ? (
                <span className="rf-ah-status is-done">
                  <CheckCircle2 size={16} /> Done
                </span>
              ) : (
                <button type="button" className="rf-ah-action" onClick={() => onNavigate(c.path)}>
                  {c.actionLabel} <ArrowRight size={14} />
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="rf-ah-card">
        <h2 className="rf-ah-section-title">Account standing</h2>
        <div className="rf-ah-stats">
          <div className="rf-ah-stat">
            <CheckCircle2 size={18} className="rf-ah-stat-ok" />
            <div>
              <span className="rf-ah-stat-label">Policy violations</span>
              <span className="rf-ah-stat-val">None</span>
            </div>
          </div>
          <div className="rf-ah-stat">
            <AlertCircle size={18} className="rf-ah-stat-ok" />
            <div>
              <span className="rf-ah-stat-label">Open disputes</span>
              <button type="button" className="rf-ah-link" onClick={() => onNavigate('/disputes')}>
                View disputes
              </button>
            </div>
          </div>
          <div className="rf-ah-stat">
            <Users size={18} className="rf-ah-stat-ok" />
            <div>
              <span className="rf-ah-stat-label">Team access</span>
              <button type="button" className="rf-ah-link" onClick={() => onNavigate('/settings?tab=teams')}>
                Manage teams
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Score Importance Explainer Modal */}
      {showScoreInfoModal && (
        <div
          className="rf-ah-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Why your discovery score is important"
          onClick={() => setShowScoreInfoModal(false)}
        >
          <div className="rf-ah-modal" onClick={e => e.stopPropagation()}>
            <div className="rf-ah-modal-head">
              <h2 className="rf-ah-modal-title">Why is this score important?</h2>
              <button
                type="button"
                className="rf-ah-modal-close"
                aria-label="Close modal"
                onClick={() => setShowScoreInfoModal(false)}
              >
                <X size={18} />
              </button>
            </div>
            <p className="rf-ah-modal-desc">
              Your Discovery Score combines account security checks, identity verification, and
              profile completeness to signal marketplace trust across Refeir.
            </p>
            <div className="rf-ah-modal-points">
              <div className="rf-ah-modal-point">
                <TrendingUp size={17} />
                <div>
                  <strong>Higher search ranking</strong>
                  <span>Complete, verified profiles appear higher in client &amp; Scout searches.</span>
                </div>
              </div>
              <div className="rf-ah-modal-point">
                <ShieldCheck size={17} />
                <div>
                  <strong>Faster client confidence</strong>
                  <span>Verified identity, payout, and tax details speed up contract approvals.</span>
                </div>
              </div>
              <div className="rf-ah-modal-point">
                <Award size={17} />
                <div>
                  <strong>Pro reputation insights</strong>
                  <span>Refeir Pro unlocks point breakdowns and category benchmarking.</span>
                </div>
              </div>
            </div>
            <div className="rf-ah-modal-foot">
              <button
                type="button"
                className="rf-ah-complete-btn"
                onClick={() => setShowScoreInfoModal(false)}
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

