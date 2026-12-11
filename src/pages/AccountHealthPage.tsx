import React, { useMemo } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Mail,
  Phone,
  UserCheck,
  CreditCard,
  FileText,
  User,
  Users,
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
        path: '/settings?tab=my-info',
      },
      {
        id: 'billing',
        icon: <CreditCard size={18} />,
        title: isClient ? 'Billing method on file' : 'Payout method on file',
        desc: isClient
          ? 'Add a card or bank account so you can fund contracts and escrow without delays.'
          : 'Add a payout method so you get paid as soon as work is approved.',
        done: isClient ? !!currentUser.client_onboarding_completed : !!currentUser.talent_onboarding_completed || !!currentUser.scout_onboarding_completed,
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

  if (!currentUser) return null;

  const done = checks.filter(c => c.done).length;
  const pct = Math.round((done / checks.length) * 100);
  const tone = pct >= 80 ? 'good' : pct >= 50 ? 'fair' : 'poor';
  const toneLabel = pct >= 80 ? 'Excellent' : pct >= 50 ? 'Good, can improve' : 'Needs attention';
  const remaining = checks.filter(c => !c.done);

  const R = 52;
  const C = 2 * Math.PI * R;

  return (
    <div className="rf-ah">
      <header className="rf-ah-header">
        <h1 className="rf-ah-title">Account health</h1>
        <p className="rf-ah-sub">
          A quick view of how secure and trusted your account is, plus what to do next to improve it.
        </p>
      </header>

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
    </div>
  );
};
