import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  LayoutGrid,
  List,
  MailCheck,
  MessageSquare,
  Plus,
  Rocket,
  ShieldCheck,
  Smartphone,
  Star,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';

interface ClientHomeViewProps {
  onNavigate: (path: string) => void;
}

const INVITE_TALENT_CARDS = [
  {
    id: 'inv-1',
    name: 'Mst Rexona A.',
    initials: 'MR',
    avatarBg: 'linear-gradient(135deg, #065f46, #10b981)',
    location: 'Lagos, Nigeria',
    boosted: true,
    openForWork: true,
    headline: 'Logo Design | Flyer & Brochure Design | Social media post design',
    rate: '$5',
    earned: '$1K+',
    jobs: '61',
    jobsLabel: 'Jobs',
    tier: 'Top Rated',
    tierColor: '#2563eb',
    jobSuccess: '100% Job Success',
    rating: '4.6 (25)',
    response: 'Avg. response: 0-4h',
  },
  {
    id: 'inv-2',
    name: 'Mohamed Imran A.',
    initials: 'MI',
    avatarBg: 'linear-gradient(135deg, #1e293b, #475569)',
    location: 'Nairobi, Kenya',
    boosted: false,
    openForWork: false,
    headline: 'Professional Graphic Designer | Flyers, Brochures & Social Media',
    rate: '$7',
    earned: '$1K+',
    jobs: '2',
    jobsLabel: 'Jobs',
    tier: '',
    tierColor: '',
    jobSuccess: '',
    rating: '5.0 (1)',
    response: 'Avg. response: 0-4h',
  },
  {
    id: 'inv-3',
    name: 'Haseeb A.',
    initials: 'HA',
    avatarBg: 'linear-gradient(135deg, #0f172a, #1e3a8a)',
    location: 'Accra, Ghana',
    boosted: true,
    openForWork: true,
    headline: 'Graphic Designer, Logo, Brand Identity, Flyers & Brochure Design',
    rate: '$5',
    earned: '$92',
    jobs: '1',
    jobsLabel: 'Job',
    tier: '',
    tierColor: '',
    jobSuccess: 'Consulting available',
    consulting: true,
    rating: '5.0 (1)',
    response: '',
  },
  {
    id: 'inv-4',
    name: 'Khurram S.',
    initials: 'KS',
    avatarBg: 'linear-gradient(135deg, #b45309, #f59e0b)',
    location: 'Kigali, Rwanda',
    boosted: true,
    openForWork: true,
    headline: 'Graphic Designer | Brand Identity, Brochure & Logo Specialist',
    rate: '$7',
    earned: '$500+',
    jobs: '8',
    jobsLabel: 'Jobs',
    tier: 'Rising Talent',
    tierColor: '#16a34a',
    jobSuccess: '',
    rating: '5.0 (5)',
    response: 'Avg. response: 0-4h',
  },
];

export const ClientHomeView: React.FC<ClientHomeViewProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { jobsList } = useMarketplace();
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [invitedIds, setInvitedIds] = useState<string[]>([]);
  const [overviewMode, setOverviewMode] = useState<'GRID' | 'LIST'>('GRID');

  const firstJob = jobsList.find(j => j.client_id === currentUser?.id) || jobsList[0];
  const jobTitle = firstJob?.title || 'Graphic Designer for Brand Identity & Social Assets';

  const scrollCarousel = (direction: 'left' | 'right') => {
    const el = carouselRef.current;
    if (!el) return;
    const step = Math.max(270, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction === 'right' ? step : -step, behavior: 'smooth' });
  };

  return (
    <div
      style={{
        maxWidth: '1160px',
        margin: '0 auto',
        padding: '1.5rem 1rem 3rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '2.25rem',
        color: 'var(--rf-cream)',
      }}
    >
      {/* Welcome Header + Last steps before you can hire */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.85rem',
          }}
        >
          <h1 style={{ margin: 0, fontSize: 'clamp(1.25rem, 2.5vw, 1.6rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
            Welcome back, {currentUser?.first_name || 'Tamunotonye'}
          </h1>
          <button
            type="button"
            onClick={() => onNavigate('/post-job')}
            style={{
              border: 0,
              borderRadius: '999px',
              background: '#108a00',
              color: '#ffffff',
              padding: '0.55rem 1.15rem',
              fontFamily: 'inherit',
              fontSize: '0.88rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              cursor: 'pointer',
            }}
          >
            <Plus size={16} />
            <span>Post a job</span>
          </button>
        </div>

        <section style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <h2 style={{ margin: 0, fontSize: 'clamp(1.25rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
            Last steps before you can hire
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
              gap: '1rem',
            }}
          >
            {/* Card 1: Add a billing method */}
            <div
              style={{
                background: 'var(--rf-bg-card)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: '14px',
                padding: '1.15rem 1.25rem',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '0.85rem',
                minWidth: 0,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', minWidth: 0 }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', fontWeight: 500 }}>
                  Required to hire
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('/wallet')}
                  style={{
                    border: 0,
                    background: 'transparent',
                    padding: 0,
                    textAlign: 'left',
                    fontFamily: 'inherit',
                    fontSize: '1.05rem',
                    fontWeight: 600,
                    color: 'var(--rf-cream)',
                    textDecoration: 'underline',
                    textUnderlineOffset: '3px',
                    cursor: 'pointer',
                  }}
                >
                  Add a billing method
                </button>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', lineHeight: 1.4, color: 'var(--rf-slate-400)' }}>
                  This can increase your hiring speed by up to 3x. There&apos;s no cost until you hire.
                </p>
              </div>
              <ShieldCheck size={32} strokeWidth={1.5} color="var(--rf-cream)" style={{ flexShrink: 0, opacity: 0.85 }} />
            </div>

            {/* Card 2: Email address verified */}
            <div
              style={{
                background: 'var(--rf-bg-deep)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: '14px',
                padding: '1.15rem 1.25rem',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '0.85rem',
                minWidth: 0,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', minWidth: 0 }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', fontWeight: 500 }}>
                  Required to hire
                </span>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '1rem', fontWeight: 600, color: 'var(--rf-slate-400)' }}>
                  <CheckCircle2 size={17} color="#108a00" />
                  <span>Email address verified</span>
                </div>
              </div>
              <MailCheck size={32} strokeWidth={1.5} color="var(--rf-cream)" style={{ flexShrink: 0, opacity: 0.75 }} />
            </div>

            {/* Card 3: Phone number verified */}
            <div
              style={{
                background: 'var(--rf-bg-deep)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: '14px',
                padding: '1.15rem 1.25rem',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '0.85rem',
                minWidth: 0,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', minWidth: 0 }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', fontWeight: 500 }}>
                  Required to publish a job
                </span>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '1rem', fontWeight: 600, color: 'var(--rf-slate-400)' }}>
                  <CheckCircle2 size={17} color="#108a00" />
                  <span>Phone number verified</span>
                </div>
              </div>
              <Smartphone size={32} strokeWidth={1.5} color="var(--rf-cream)" style={{ flexShrink: 0, opacity: 0.75 }} />
            </div>
          </div>
        </section>
      </div>

      {/* Overview Header + Latest Job Post Summary + Post a Job Card */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <h2 style={{ margin: 0, fontSize: 'clamp(1.25rem, 2.5vw, 1.55rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
            Overview
          </h2>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              background: 'var(--rf-bg-deep)',
              border: '1px solid var(--rf-navy-border)',
              borderRadius: '999px',
              padding: '0.2rem',
            }}
          >
            <button
              type="button"
              aria-label="Overview grid view"
              onClick={() => setOverviewMode('GRID')}
              style={{
                border: 0,
                borderRadius: '999px',
                background: overviewMode === 'GRID' ? 'var(--rf-bg-card)' : 'transparent',
                color: overviewMode === 'GRID' ? 'var(--rf-cream)' : 'var(--rf-slate-400)',
                padding: '0.35rem 0.9rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              aria-label="Overview list view"
              onClick={() => setOverviewMode('LIST')}
              style={{
                border: 0,
                borderRadius: '999px',
                background: overviewMode === 'LIST' ? 'var(--rf-bg-card)' : 'transparent',
                color: overviewMode === 'LIST' ? 'var(--rf-cream)' : 'var(--rf-slate-400)',
                padding: '0.35rem 0.9rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <List size={16} />
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              overviewMode === 'LIST' ? '1fr' : 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: '1.15rem',
            alignItems: 'stretch',
          }}
        >
        {/* Active Job Summary Card */}
        <div
          style={{
            background: 'var(--rf-bg-card)',
            border: '1px solid var(--rf-navy-border)',
            borderRadius: '16px',
            padding: '1.35rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '1.1rem',
            minWidth: 0,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  color: '#108a00',
                  background: 'rgba(16, 138, 0, 0.12)',
                  padding: '0.18rem 0.55rem',
                  borderRadius: '999px',
                }}
              >
                Open job post
              </span>
              <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)' }}>Posted recently</span>
            </div>
            <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600, color: 'var(--rf-cream)', lineHeight: 1.35 }}>
              {jobTitle}
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: '0.5rem',
              textAlign: 'center',
              padding: '0.35rem 0',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)' }}>Invited</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.84rem', fontWeight: 600 }}>
                <Briefcase size={13} color="var(--rf-slate-400)" /> 0/30
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)' }}>Proposals</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.84rem', fontWeight: 600 }}>
                <Users size={13} color="var(--rf-slate-400)" /> 11 (11 new)
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)' }}>Messaged</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.84rem', fontWeight: 600 }}>
                <MessageSquare size={13} color="var(--rf-slate-400)" /> 0
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)' }}>Hired</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.84rem', fontWeight: 600 }}>
                <UserCheck size={13} color="var(--rf-slate-400)" /> 0/1
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => onNavigate('/hiring')}
              style={{
                border: 0,
                background: 'transparent',
                padding: 0,
                color: '#108a00',
                fontFamily: 'inherit',
                fontSize: '0.84rem',
                fontWeight: 500,
                textDecoration: 'underline',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                cursor: 'pointer',
              }}
            >
              <Award size={15} />
              <span>Feature this job to attract top talent</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/hiring')}
              style={{
                width: '100%',
                border: 0,
                borderRadius: '999px',
                background: '#108a00',
                color: '#ffffff',
                padding: '0.68rem 1.25rem',
                fontFamily: 'inherit',
                fontSize: '0.92rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Review proposals
            </button>
          </div>
        </div>

        {/* + Post a job Card */}
        <button
          type="button"
          onClick={() => onNavigate('/post-job')}
          style={{
            background: 'var(--rf-bg-card)',
            border: '1px solid var(--rf-navy-border)',
            borderRadius: '16px',
            padding: '2rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.55rem',
            color: 'var(--rf-cream)',
            fontFamily: 'inherit',
            fontSize: '1rem',
            fontWeight: 600,
            cursor: 'pointer',
            minHeight: '215px',
          }}
        >
          <Plus size={18} />
          <span>Post a job</span>
        </button>
        </div>
      </div>

      {/* Invite these talent to get 2x faster responses */}
      <section>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 0.3rem', fontSize: 'clamp(1.25rem, 2.5vw, 1.55rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
              Invite these talent to get 2x faster responses
            </h2>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--rf-slate-400)' }}>
              They&apos;re open for work and ready to go. Matches are based on your most recent job post in Graphic Design.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/marketplace')}
            style={{
              border: 0,
              background: 'transparent',
              padding: 0,
              color: '#108a00',
              fontFamily: 'inherit',
              fontSize: '0.9rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              cursor: 'pointer',
            }}
          >
            <span>View more talent</span>
            <ArrowRight size={16} />
          </button>
        </div>

        <div style={{ position: 'relative' }}>
          <div
            ref={carouselRef}
            className="rf-hide-scrollbar"
            style={{
              display: 'flex',
              gap: '1rem',
              overflowX: 'auto',
              scrollSnapType: 'x mandatory',
              padding: '0.15rem 0.2rem 0.4rem',
              scrollbarWidth: 'none',
            }}
          >
            {INVITE_TALENT_CARDS.map(card => {
              const isInvited = invitedIds.includes(card.id);
              return (
                <div
                  key={card.id}
                  style={{
                    flex: '0 0 min(295px, calc(100% - 1.5rem))',
                    scrollSnapAlign: 'start',
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '14px',
                    padding: '1.1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '0.85rem',
                    minWidth: 0,
                  }}
                >
                  {/* Header: Avatar + Name + Verified + Location */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                      <div
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          background: card.avatarBg,
                          color: '#ffffff',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: '0.82rem',
                        }}
                      >
                        {card.initials}
                      </div>
                      <span
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '9px',
                          height: '9px',
                          borderRadius: '50%',
                          background: card.openForWork ? '#10b981' : '#94a3b8',
                          border: '2px solid var(--rf-bg-card)',
                        }}
                      />
                    </div>

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          {card.name}
                        </span>
                        <CheckCircle2 size={14} fill="#2563eb" color="#ffffff" />
                        <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {card.location}
                        </span>
                      </div>

                      {(card.boosted || card.openForWork) && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginTop: '0.2rem', fontSize: '0.74rem', color: 'var(--rf-slate-400)' }}>
                          {card.boosted && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                              <Zap size={11} /> Boosted
                            </span>
                          )}
                          {card.openForWork && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                              <Zap size={11} /> Open for work
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Headline */}
                  <div
                    style={{
                      fontSize: '0.82rem',
                      lineHeight: 1.4,
                      color: 'var(--rf-cream)',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      minHeight: '2.3em',
                    }}
                  >
                    {card.headline}
                  </div>

                  {/* 3-column metrics box */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                      border: '1px solid var(--rf-navy-border)',
                      borderRadius: '10px',
                      padding: '0.55rem 0.25rem',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ borderRight: '1px solid var(--rf-navy-border)', padding: '0 0.25rem' }}>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--rf-cream)' }}>{card.rate}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--rf-slate-400)' }}>Per hour</div>
                    </div>
                    <div style={{ borderRight: '1px solid var(--rf-navy-border)', padding: '0 0.25rem' }}>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--rf-cream)' }}>{card.earned}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--rf-slate-400)' }}>Earned</div>
                    </div>
                    <div style={{ padding: '0 0.25rem' }}>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--rf-cream)' }}>{card.jobs}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--rf-slate-400)' }}>{card.jobsLabel}</div>
                    </div>
                  </div>

                  {/* Trust & Rating rows */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', minHeight: '42px', justifyContent: 'center' }}>
                    {(card.tier || card.jobSuccess) && (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.76rem' }}>
                        {card.tier ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                            <span
                              style={{
                                width: '16px',
                                height: '16px',
                                borderRadius: '50%',
                                background: card.tierColor,
                                color: '#ffffff',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Award size={10} />
                            </span>
                            {card.tier}
                          </span>
                        ) : (
                          <span />
                        )}
                        {card.jobSuccess && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--rf-slate-400)' }}>
                            {card.consulting ? <Calendar size={12} /> : <Award size={12} color="#2563eb" />}
                            <span>{card.jobSuccess}</span>
                          </span>
                        )}
                      </div>
                    )}

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.76rem', color: 'var(--rf-slate-400)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--rf-cream)', fontWeight: 600 }}>
                        <Star size={13} fill="#f97316" color="#f97316" />
                        <span>{card.rating}</span>
                      </span>
                      {card.response && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Clock size={12} />
                          <span>{card.response}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Invite to job CTA */}
                  <button
                    type="button"
                    onClick={() =>
                      setInvitedIds(prev =>
                        prev.includes(card.id) ? prev.filter(id => id !== card.id) : [...prev, card.id]
                      )
                    }
                    style={{
                      width: '100%',
                      border: '1.5px solid #108a00',
                      borderRadius: '999px',
                      background: isInvited ? '#108a00' : 'transparent',
                      color: isInvited ? '#ffffff' : '#108a00',
                      padding: '0.52rem 1rem',
                      fontFamily: 'inherit',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {isInvited ? 'Invited' : 'Invite to job'}
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            aria-label="Scroll talent right"
            onClick={() => scrollCarousel('right')}
            style={{
              position: 'absolute',
              right: '-0.4rem',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 3,
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              border: '1px solid var(--rf-navy-border)',
              background: 'var(--rf-bg-card)',
              color: 'var(--rf-cream)',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.14)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </section>

      {/* Help and resources */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <h2 style={{ margin: 0, fontSize: 'clamp(1.25rem, 2.5vw, 1.55rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
            Help and resources
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('/help')}
            style={{
              border: 0,
              background: 'transparent',
              padding: 0,
              color: '#108a00',
              fontFamily: 'inherit',
              fontSize: '0.9rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              cursor: 'pointer',
            }}
          >
            <span>View all resources</span>
            <ArrowRight size={16} />
          </button>
        </div>

        {/* Get started banner */}
        <div
          style={{
            background: 'var(--rf-bg-card)',
            border: '1px solid var(--rf-navy-border)',
            borderRadius: '16px',
            padding: '1.65rem 1.75rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', maxWidth: '58ch', flex: '1 1 260px' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--rf-slate-400)' }}>
              Get started
            </span>
            <h3 style={{ margin: 0, fontSize: 'clamp(1.1rem, 2.2vw, 1.35rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
              Get started and connect with talent to get work done
            </h3>
            <div style={{ marginTop: '0.35rem' }}>
              <button
                type="button"
                onClick={() => onNavigate('/help')}
                style={{
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: '999px',
                  background: 'transparent',
                  color: '#108a00',
                  padding: '0.48rem 1.05rem',
                  fontFamily: 'inherit',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Learn more
              </button>
            </div>
          </div>

          <div
            style={{
              width: '84px',
              height: '84px',
              borderRadius: '20px',
              background: 'rgba(16, 138, 0, 0.1)',
              color: '#108a00',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Rocket size={38} strokeWidth={1.7} />
          </div>
        </div>

        {/* 3 Resource Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',
            gap: '1rem',
          }}
        >
          {[
            {
              category: 'Payments',
              title: 'Everything you need to know about payments',
              path: '/wallet',
              icon: ShieldCheck,
              accent: '#108a00',
              bg: 'rgba(16, 138, 0, 0.1)',
            },
            {
              category: 'Payments',
              title: 'How to set up your preferred billing method',
              path: '/wallet?tab=transactions',
              icon: Zap,
              accent: '#2563eb',
              bg: 'rgba(37, 99, 235, 0.1)',
            },
            {
              category: 'Trust & safety',
              title: 'Keep yourself and others safe on Refeir',
              path: '/help',
              icon: Users,
              accent: '#d97706',
              bg: 'rgba(217, 119, 6, 0.1)',
            },
          ].map(res => {
            const Icon = res.icon;
            return (
              <button
                key={res.title}
                type="button"
                onClick={() => onNavigate(res.path)}
                style={{
                  background: 'var(--rf-bg-card)',
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: '16px',
                  padding: '1.35rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  textAlign: 'left',
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  minWidth: 0,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', minWidth: 0 }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--rf-slate-400)' }}>
                    {res.category}
                  </span>
                  <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--rf-cream)', lineHeight: 1.35 }}>
                    {res.title}
                  </span>
                </div>
                <div
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '14px',
                    background: res.bg,
                    color: res.accent,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={28} strokeWidth={1.8} />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
