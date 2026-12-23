import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Check,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ChevronRight,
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
  HelpCircle,
  Lightbulb,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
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
  const { servicesList, projectsList } = useMarketplace();
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [showScoreInfoModal, setShowScoreInfoModal] = useState(false);
  const [enforcementTab, setEnforcementTab] = useState<'VIOLATIONS' | 'APPEALS'>('VIOLATIONS');
  const [activeHelpModal, setActiveHelpModal] = useState<'STANDING' | 'ACCESS' | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowProfileDrawer(false);
        setShowScoreInfoModal(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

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

    let hasCover = false;
    let savedRate = Boolean(currentUser.talent_starting_rate);
    try {
      hasCover = Boolean(localStorage.getItem(`refeir_profile_cover_${currentUser.id}`));
      const extRaw = localStorage.getItem(`refeir_profile_ext_${currentUser.id}`);
      if (extRaw) {
        const parsed = JSON.parse(extRaw);
        if (parsed?.hourlyRateUsd) savedRate = true;
      }
    } catch {}

    const ownWorkCount =
      projectsList.filter(p => (isClient ? p.client_id === currentUser.id : p.talent_id === currentUser.id)).length +
      servicesList.filter(s => s.talent_id === currentUser.id).length;

    const payoutReady = isClient
      ? Boolean(currentUser.client_onboarding_completed)
      : Boolean(currentUser.talent_onboarding_completed || currentUser.scout_onboarding_completed);

    const rawSteps: ProfileStep[] = [
      {
        id: 'cover',
        label: 'Add a profile cover image or video',
        done: hasCover,
        path: profilePath,
      },
      {
        id: 'work',
        label: isClient ? 'Post your first project brief' : 'Add 4 pieces of work to your profile',
        done: isClient ? ownWorkCount >= 1 : ownWorkCount >= 4,
        path: isClient ? '/post-job' : profilePath,
      },
      {
        id: 'rate',
        label: isClient ? 'Add your project budget & billing setup' : 'Add your rate',
        done: isClient ? Boolean(currentUser.client_billing_currency && payoutReady) : savedRate,
        path: isClient ? '/settings?tab=billing' : profilePath,
      },
      {
        id: 'social',
        label: 'Add a social link',
        done: Boolean(
          currentUser.portfolio_url ||
            currentUser.linkedin_url ||
            currentUser.github_url ||
            currentUser.twitter_url
        ),
        path: profilePath,
      },
      {
        id: 'verify-payout',
        label: isClient
          ? 'Verify identity & add a billing method'
          : 'Verify identity & add a payout account',
        done: rank >= 3 && payoutReady,
        path: rank < 3 ? '/verification' : '/settings?tab=billing',
      },
      {
        id: 'one-liner',
        label: isClient ? 'Add your company headline' : 'Add a profile one-liner',
        done: isClient ? Boolean(currentUser.company_name?.trim()) : Boolean(currentUser.headline?.trim()),
        path: profilePath,
      },
      {
        id: 'photo',
        label: 'Add a clear profile photo',
        done: Boolean(currentUser.avatar_url),
        path: profilePath,
      },
      {
        id: 'bio',
        label: isClient ? 'Select company industry' : 'Write your profile bio',
        done: isClient ? Boolean(currentUser.company_industry?.trim()) : Boolean(currentUser.bio?.trim()),
        path: profilePath,
      },
      {
        id: 'skills',
        label: isClient ? 'Specify your hiring scope' : 'Add at least 3 core skills',
        done: isClient
          ? Boolean(currentUser.client_hiring_scope?.trim())
          : (currentUser.skills?.length || 0) >= 3,
        path: profilePath,
      },
    ];

    // Show incomplete steps first, followed by completed steps
    return [...rawSteps.filter(s => !s.done), ...rawSteps.filter(s => s.done)];
  }, [currentUser, projectsList, servicesList]);

  if (!currentUser) return null;

  if (currentUser.active_role === 'TALENT') {
    const fullName = `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim() || 'Refeir Talent';
    const initials = fullName
      .split(' ')
      .map(p => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    return (
      <div className="rf-container" style={{ maxWidth: '1120px', padding: '2rem 0 5rem' }}>
        <h1 style={{ margin: '0 0 0.35rem', fontFamily: 'var(--rf-font-display)', fontSize: 'clamp(1.6rem, 3vw, 2.05rem)', fontWeight: 700, color: 'var(--rf-cream)', letterSpacing: '-0.02em' }}>
          Account health
        </h1>
        <p style={{ margin: '0 0 1.75rem', fontSize: '0.90625rem', color: 'var(--rf-slate-200)' }}>
          Manage your account access and stay on track with Refeir&apos;s Trust &amp; Safety guidelines
        </p>

        {/* Top 2-Column Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
            gap: '1.25rem',
            marginBottom: '1.5rem',
          }}
        >
          {/* Platform access */}
          <div
            style={{
              background: 'var(--rf-bg-card)',
              border: '1px solid var(--rf-bg-card-border)',
              borderRadius: '16px',
              padding: '1.5rem',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '1.25rem',
            }}
          >
            <div style={{ minWidth: 0, flex: 1, position: 'relative' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.6rem' }}>
                <span>Platform access</span>
                <button
                  type="button"
                  aria-label="About platform access"
                  onClick={() => setActiveHelpModal(prev => (prev === 'ACCESS' ? null : 'ACCESS'))}
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'inline-grid', placeItems: 'center', color: 'var(--rf-slate-300)' }}
                >
                  <HelpCircle size={16} />
                </button>
              </div>

              {activeHelpModal === 'ACCESS' && (
                <div
                  role="tooltip"
                  style={{
                    position: 'absolute',
                    top: '-1.5rem',
                    left: '175px',
                    zIndex: 35,
                    width: 'min(calc(100vw - 2.5rem), 285px)',
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-bg-card-border)',
                    borderRadius: '14px',
                    padding: '1.15rem 1.25rem',
                    boxShadow: '0 18px 40px -10px rgba(15, 23, 42, 0.2)',
                    fontSize: '0.84375rem',
                    color: 'var(--rf-cream)',
                    lineHeight: 1.55,
                  }}
                >
                  <p style={{ margin: '0 0 0.85rem' }}>
                    Platform access refers to your ability to use key features on Refeir. Access may be restricted due to issues related to Trust &amp; Safety guidelines.
                  </p>
                  <p style={{ margin: 0 }}>
                    <strong>Note:</strong> Resolving a Platform access issue doesn&apos;t automatically improve your Account Standing.
                  </p>
                </div>
              )}
              <p style={{ margin: '0 0 1.25rem', fontSize: '0.875rem', color: 'var(--rf-slate-200)', lineHeight: 1.55 }}>
                Your account currently has full platform access. Continue to follow Trust &amp; Safety policies to maintain uninterrupted access.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/help/trust-and-safety')}
                style={{
                  appearance: 'none',
                  border: 'none',
                  borderRadius: '10px',
                  background: '#108a00',
                  color: '#FFFFFF',
                  padding: '0.65rem 1.25rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Learn about our policies
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
              {currentUser.avatar_url ? (
                <img
                  src={currentUser.avatar_url}
                  alt={fullName}
                  style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--rf-bg-card-border)' }}
                />
              ) : (
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: 'var(--rf-bg-deep)',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    color: 'var(--rf-cream)',
                  }}
                >
                  {initials}
                </div>
              )}
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  padding: '0.2rem 0.6rem',
                  borderRadius: '9999px',
                  background: 'rgba(16, 138, 0, 0.1)',
                  color: '#108a00',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}
              >
                <CheckCircle2 size={12} />
                <span>Full Access</span>
              </span>
            </div>
          </div>

          {/* Account standing */}
          <div
            style={{
              background: 'var(--rf-bg-card)',
              border: '1px solid var(--rf-bg-card-border)',
              borderRadius: '16px',
              padding: '1.5rem',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '1.25rem',
            }}
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)', marginBottom: '0.6rem' }}>
                <span>Account standing</span>
                <button
                  type="button"
                  aria-label="About account standing"
                  onClick={() => setActiveHelpModal('STANDING')}
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'inline-grid', placeItems: 'center', color: 'var(--rf-slate-300)' }}
                >
                  <HelpCircle size={16} />
                </button>
              </div>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--rf-slate-200)', lineHeight: 1.55 }}>
                Based on your enforcement history, your account is in good standing and meets our guidelines. Continue following best practices to maintain your status and avoid future enforcement.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }}>
              <svg width="96" height="68" viewBox="0 0 96 68" aria-label="Account standing gauge: Good">
                <defs>
                  <linearGradient id="rfStandingArc" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#16A34A" />
                    <stop offset="50%" stopColor="#FACC15" />
                    <stop offset="100%" stopColor="#EF4444" />
                  </linearGradient>
                </defs>
                <path
                  d="M 14 54 A 34 34 0 1 1 82 54"
                  fill="none"
                  stroke="url(#rfStandingArc)"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <polygon points="48,40 24,52 48,47" fill="var(--rf-cream)" />
                <circle cx="48" cy="43" r="4.5" fill="var(--rf-cream)" />
              </svg>
              <span
                style={{
                  padding: '0.18rem 0.7rem',
                  borderRadius: '9999px',
                  background: 'rgba(16, 138, 0, 0.1)',
                  color: '#108a00',
                  fontSize: '0.78125rem',
                  fontWeight: 600,
                }}
              >
                Good
              </span>
            </div>
          </div>
        </div>

        {/* Enforcement history */}
        <div
          style={{
            background: 'var(--rf-bg-card)',
            border: '1px solid var(--rf-bg-card-border)',
            borderRadius: '16px',
            padding: '1.5rem',
            marginBottom: '1.5rem',
          }}
        >
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.25rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
            Enforcement history
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', borderBottom: '1px solid var(--rf-bg-card-border)', marginBottom: '1.25rem' }}>
            <button
              type="button"
              onClick={() => setEnforcementTab('VIOLATIONS')}
              style={{
                appearance: 'none',
                background: 'none',
                border: 'none',
                borderBottom: enforcementTab === 'VIOLATIONS' ? '2.5px solid var(--rf-cream)' : '2.5px solid transparent',
                padding: '0.6rem 0.1rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.90625rem',
                fontWeight: 600,
                color: enforcementTab === 'VIOLATIONS' ? 'var(--rf-cream)' : 'var(--rf-slate-300)',
                cursor: 'pointer',
              }}
            >
              <span>Policy violations</span>
              <span style={{ padding: '0.1rem 0.45rem', borderRadius: '9999px', background: 'var(--rf-bg-deep)', fontSize: '0.75rem' }}>0</span>
            </button>

            <button
              type="button"
              onClick={() => setEnforcementTab('APPEALS')}
              style={{
                appearance: 'none',
                background: 'none',
                border: 'none',
                borderBottom: enforcementTab === 'APPEALS' ? '2.5px solid var(--rf-cream)' : '2.5px solid transparent',
                padding: '0.6rem 0.1rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.90625rem',
                fontWeight: 600,
                color: enforcementTab === 'APPEALS' ? 'var(--rf-cream)' : 'var(--rf-slate-300)',
                cursor: 'pointer',
              }}
            >
              <span>Submitted appeals</span>
              <span style={{ padding: '0.1rem 0.45rem', borderRadius: '9999px', background: 'var(--rf-bg-deep)', fontSize: '0.75rem' }}>0</span>
            </button>
          </div>

          {enforcementTab === 'VIOLATIONS' ? (
            <div
              style={{
                borderRadius: '14px',
                background: 'var(--rf-bg-deep)',
                padding: '3.25rem 1.5rem',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  background: 'rgba(16, 138, 0, 0.12)',
                  color: '#108a00',
                  display: 'inline-grid',
                  placeItems: 'center',
                  marginBottom: '1rem',
                }}
              >
                <ShieldCheck size={28} />
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--rf-cream)', maxWidth: '380px', margin: '0 auto', lineHeight: 1.4 }}>
                You don&apos;t have any policy violations. Thanks for following Refeir&apos;s guidelines.
              </div>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '540px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--rf-bg-card-border)', textAlign: 'left', fontSize: '0.84375rem', color: 'var(--rf-cream)' }}>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 500 }}>Appeal ID</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 500 }}>Date</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 500 }}>Status</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 500 }}>Last updated</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 500 }}>Next step</th>
                  </tr>
                </thead>
              </table>
              <div style={{ padding: '2rem 0.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--rf-slate-300)' }}>
                No submitted appeals.
              </div>
            </div>
          )}
        </div>

        {/* Trust & Safety tips banner */}
        <div
          style={{
            borderRadius: '16px',
            background: '#0D4B3E',
            color: '#FFFFFF',
            padding: '2rem clamp(1.5rem, 4vw, 2.5rem)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.5rem',
          }}
        >
          <div style={{ maxWidth: '540px' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'rgba(255,255,255,0.88)', marginBottom: '0.45rem' }}>
              Trust &amp; Safety tips
            </div>
            <h3 style={{ margin: '0 0 1.25rem', fontSize: 'clamp(1.2rem, 2.4vw, 1.5rem)', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.3 }}>
              Learn how to maintain full access, improve your account standing, and avoid policy violations.
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('/trust-safety')}
              style={{
                appearance: 'none',
                border: 'none',
                borderRadius: '10px',
                background: '#FFFFFF',
                color: '#0D4B3E',
                padding: '0.65rem 1.25rem',
                fontSize: '0.875rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              See best practices
            </button>
          </div>

          <div
            style={{
              width: '92px',
              height: '92px',
              borderRadius: '20px',
              background: 'rgba(255, 255, 255, 0.12)',
              display: 'grid',
              placeItems: 'center',
              color: '#FCD34D',
              flexShrink: 0,
            }}
          >
            <Lightbulb size={44} />
          </div>
        </div>

        {/* About account standing modal */}
        {activeHelpModal === 'STANDING' && (
          <div className="rf-modal-backdrop" onClick={() => setActiveHelpModal(null)}>
            <div
              className="rf-modal-content"
              role="dialog"
              aria-modal="true"
              aria-label={activeHelpModal === 'STANDING' ? 'About account standing' : 'About platform access'}
              onClick={e => e.stopPropagation()}
              style={{
                maxWidth: '640px',
                width: 'min(calc(100vw - 1.5rem), 640px)',
                padding: '2rem',
                borderRadius: '18px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: 'var(--rf-cream)' }}>
                  {activeHelpModal === 'STANDING' ? 'About account standing' : 'About platform access'}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveHelpModal(null)}
                  aria-label="Close"
                  style={{ background: 'none', border: 'none', color: 'var(--rf-slate-300)', cursor: 'pointer' }}
                >
                  <X size={20} />
                </button>
              </div>

              {activeHelpModal === 'STANDING' ? (
                <>
                  <p style={{ margin: '0 0 1rem', fontSize: '0.9375rem', color: 'var(--rf-cream)', lineHeight: 1.55 }}>
                    Account standing reflects overall compliance with Refeir&apos;s policies, based on recent activity and any history of policy violations.
                  </p>
                  <p style={{ margin: '0 0 1.5rem', fontSize: '0.84375rem', color: 'var(--rf-slate-300)', lineHeight: 1.55 }}>
                    <strong>Note:</strong> Resolving a single violation doesn&apos;t always restore good account standing, as your status may still be affected by the severity or frequency of other past violations.
                  </p>

                  <h3 style={{ margin: '0 0 0.85rem', fontSize: '1.15rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    Standing statuses:
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.875rem', color: 'var(--rf-slate-200)', lineHeight: 1.5 }}>
                    {[
                      { color: '#16A34A', title: 'Good:', text: 'Your account is in good standing. You have no recent policy violations.' },
                      { color: '#EAB308', title: 'At risk:', text: 'Your account has one or more minor policy violations. You still have full access, but continued violations can result in your account being blocked.' },
                      { color: '#F97316', title: 'High risk:', text: 'Your account has multiple or serious policy violations. You still have access. Further violations can result in your account being permanently blocked.' },
                      { color: '#B91C1C', title: 'Blocked:', text: 'Your account has exceeded the threshold for serious or multiple policy violations and is currently blocked.' },
                    ].map(item => (
                      <div key={item.title} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                        <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: item.color, marginTop: '6px', flexShrink: 0 }} />
                        <span>
                          <strong style={{ color: 'var(--rf-cream)' }}>{item.title}</strong> {item.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p style={{ margin: 0, fontSize: '0.9375rem', color: 'var(--rf-slate-200)', lineHeight: 1.6 }}>
                  Platform access indicates whether your account can submit proposals, publish services, message clients, and withdraw earnings without restrictions. Maintaining verified identity and following Refeir&apos;s Trust &amp; Safety policies keeps your account on Full Access.
                </p>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.75rem' }}>
                <button
                  type="button"
                  onClick={() => setActiveHelpModal(null)}
                  style={{
                    appearance: 'none',
                    border: 'none',
                    borderRadius: '10px',
                    background: '#108a00',
                    color: '#FFFFFF',
                    padding: '0.6rem 1.35rem',
                    fontSize: '0.90625rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Got it
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const isClient = currentUser.active_role === 'CLIENT';
  const done = checks.filter(c => c.done).length;
  const pct = Math.round((done / checks.length) * 100);
  const tone = pct >= 80 ? 'good' : pct >= 50 ? 'fair' : 'poor';
  const toneLabel = pct >= 80 ? 'Excellent' : pct >= 50 ? 'Good, can improve' : 'Needs attention';
  const remaining = checks.filter(c => !c.done);

  const profileDone = profileSteps.filter(s => s.done).length;
  const profilePct = profileSteps.length > 0 ? Math.round((profileDone / profileSteps.length) * 100) : 0;
  const nextIncompleteStep = profileSteps.find(s => !s.done);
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

          <button
            type="button"
            className="rf-ah-hero-gauge"
            onClick={() => setShowProfileDrawer(true)}
            aria-label={`Profile completion ${profilePct}%. Open checklist`}
          >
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
          </button>
        </div>
      </section>

      {/* Profile Completion & Score Insights Card */}
      <section className="rf-ah-card rf-ah-completion-card">
        <button
          type="button"
          className="rf-ah-completion-top"
          onClick={() => setShowProfileDrawer(true)}
          aria-expanded={showProfileDrawer}
        >
          <div className="rf-ah-completion-meta">
            <div className="rf-ah-completion-label-row">
              <span className="rf-ah-completion-label">Profile completion</span>
              <span className="rf-ah-impact-badge">HIGH IMPACT</span>
            </div>
            <div className="rf-ah-completion-pct">{profilePct}%</div>
          </div>

          <div className="rf-ah-completion-bar-wrap">
            <div
              className="rf-ah-completion-track"
              role="progressbar"
              aria-valuenow={profilePct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="rf-ah-completion-fill"
                style={{ width: `${Math.max(profilePct > 0 ? 6 : 0, profilePct)}%` }}
              />
            </div>
            <span className="rf-ah-completion-chevron" aria-hidden="true">
              <ChevronRight size={16} />
            </span>
          </div>
        </button>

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
            onClick={() => {
              if (profilePct < 100) {
                setShowProfileDrawer(true);
              } else {
                onNavigate(isClient ? '/settings?tab=my-info' : '/account/profile');
              }
            }}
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
      {/* Profile Completion Slide-Over Drawer */}
      {showProfileDrawer && (
        <div
          className="rf-ah-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Profile completion checklist"
          onClick={() => setShowProfileDrawer(false)}
        >
          <aside className="rf-ah-drawer" onClick={e => e.stopPropagation()}>
            <div className="rf-ah-drawer-top">
              <button
                type="button"
                className="rf-ah-modal-close"
                aria-label="Close drawer"
                onClick={() => setShowProfileDrawer(false)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="rf-ah-drawer-head">
              <span className="rf-ah-impact-badge">HIGH IMPACT</span>
              <h2 className="rf-ah-drawer-title">Profile completion</h2>
              <div className="rf-ah-drawer-pct">{profilePct}%</div>
              <div
                className="rf-ah-completion-track"
                style={{ width: '100%' }}
                role="progressbar"
                aria-valuenow={profilePct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="rf-ah-completion-fill"
                  style={{ width: `${Math.max(profilePct > 0 ? 6 : 0, profilePct)}%` }}
                />
              </div>
            </div>

            <hr className="rf-ah-drawer-hr" />

            <p className="rf-ah-drawer-desc">
              Complete the steps below to improve your profile. Appearing in Discover also requires
              qualifying work or services, a positive review, earnings, or an expert badge.
            </p>

            <button
              type="button"
              className="rf-ah-drawer-cta"
              onClick={() => {
                setShowProfileDrawer(false);
                onNavigate(
                  nextIncompleteStep?.path ||
                    (isClient ? '/settings?tab=my-info' : '/account/profile')
                );
              }}
            >
              {nextIncompleteStep ? nextIncompleteStep.label : 'View your complete profile'}
            </button>

            <div className="rf-ah-drawer-steps">
              {profileSteps.map(step => (
                <button
                  key={step.id}
                  type="button"
                  className={`rf-ah-drawer-step ${step.done ? 'is-done' : ''}`}
                  onClick={() => {
                    setShowProfileDrawer(false);
                    onNavigate(step.path);
                  }}
                >
                  <span className="rf-ah-drawer-step-left">
                    {step.done ? (
                      <span className="rf-ah-drawer-check" aria-hidden="true">
                        <Check size={14} strokeWidth={2.5} />
                      </span>
                    ) : (
                      <span className="rf-ah-drawer-circle" aria-hidden="true" />
                    )}
                    <span>{step.label}</span>
                  </span>
                  {!step.done && <ChevronRight size={16} className="rf-ah-drawer-arrow" />}
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

