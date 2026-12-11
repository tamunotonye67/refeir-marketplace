import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  LayoutGrid,
  List,
  MailCheck,
  MessageSquare,
  MoreHorizontal,
  Plus,
  ShieldCheck,
  Smartphone,
  Star,
  User,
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
  const [overviewMenuOpen, setOverviewMenuOpen] = useState(false);
  const [isPrivatePost, setIsPrivatePost] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const firstJob = jobsList.find(j => j.client_id === currentUser?.id) || jobsList[0];
  const jobTitle = firstJob?.title || 'Graphic Designer for Brand Identity & Social Assets';

  const updateCarouselArrows = () => {
    const el = carouselRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateCarouselArrows();
    window.addEventListener('resize', updateCarouselArrows);
    return () => window.removeEventListener('resize', updateCarouselArrows);
  }, []);

  const scrollCarousel = (direction: 'left' | 'right') => {
    const el = carouselRef.current;
    if (!el) return;
    const step = Math.max(270, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction === 'right' ? step : -step, behavior: 'smooth' });
  };

  const greetingPrefix = (() => {
    try {
      const lastLogout = localStorage.getItem('refeir_last_logout_at');
      if (lastLogout && Date.now() - Number(lastLogout) <= 30 * 60 * 1000) {
        return 'Welcome back';
      }
    } catch {
      // ignore storage access issues
    }
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'Good morning';
    if (hour >= 12 && hour < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <div
      style={{
        maxWidth: '1160px',
        margin: '0 auto',
        padding: 'clamp(2rem, 3.5vw, 3.25rem) 1rem 3.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '2.25rem',
        color: 'var(--rf-cream)',
      }}
    >
      {/* Welcome Header + Last steps before you can hire */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2.1rem' }}>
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
            {greetingPrefix}, {currentUser?.first_name || 'Tamunotonye'}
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
          <h2 style={{ margin: 0, fontSize: 'clamp(1.35rem, 2.8vw, 1.82rem)', fontWeight: 650, color: 'var(--rf-cream)' }}>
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
                borderRadius: '16px',
                padding: '1.45rem 1.55rem',
                minHeight: '152px',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '1rem',
                minWidth: 0,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: 0 }}>
                <span style={{ fontSize: '0.84rem', color: 'var(--rf-slate-400)', fontWeight: 500 }}>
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
                    fontSize: '1.16rem',
                    fontWeight: 600,
                    color: 'var(--rf-cream)',
                    textDecoration: 'underline',
                    textUnderlineOffset: '3px',
                    cursor: 'pointer',
                  }}
                >
                  Add a billing method
                </button>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.86rem', lineHeight: 1.45, color: 'var(--rf-slate-400)' }}>
                  This can increase your hiring speed by up to 3x. There&apos;s no cost until you hire.
                </p>
              </div>
              <div
                style={{
                  color: '#108a00',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  paddingTop: '0.1rem',
                }}
              >
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 2.5L4.5 5.8V11.4C4.5 16.3 7.7 20.8 12 22C16.3 20.8 19.5 16.3 19.5 11.4V5.8L12 2.5Z"
                    stroke="#108a00"
                    strokeWidth="1.75"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12 7.2V16.8M14.3 9.4C14.3 8.4 13.3 7.8 12 7.8C10.7 7.8 9.7 8.4 9.7 9.4C9.7 10.4 10.7 10.9 12 11.2C13.3 11.5 14.3 12 14.3 13.1C14.3 14.1 13.3 14.8 12 14.8C10.7 14.8 9.7 14.1 9.7 13.1"
                    stroke="#108a00"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            {/* Card 2: Email address verified */}
            <div
              style={{
                background: 'var(--rf-bg-deep)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: '16px',
                padding: '1.45rem 1.55rem',
                minHeight: '152px',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '1rem',
                minWidth: 0,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', minWidth: 0 }}>
                <span style={{ fontSize: '0.84rem', color: 'var(--rf-slate-400)', fontWeight: 500 }}>
                  Required to hire
                </span>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.12rem', fontWeight: 600, color: 'var(--rf-slate-400)' }}>
                  <CheckCircle2 size={19} color="#108a00" />
                  <span>Email address verified</span>
                </div>
              </div>
              <div
                style={{
                  color: '#108a00',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  paddingTop: '0.1rem',
                }}
              >
                <MailCheck size={30} strokeWidth={1.7} />
              </div>
            </div>

            {/* Card 3: Phone number verified */}
            <div
              style={{
                background: 'var(--rf-bg-deep)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: '16px',
                padding: '1.45rem 1.55rem',
                minHeight: '152px',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '1rem',
                minWidth: 0,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', minWidth: 0 }}>
                <span style={{ fontSize: '0.84rem', color: 'var(--rf-slate-400)', fontWeight: 500 }}>
                  Required to publish a job
                </span>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.12rem', fontWeight: 600, color: 'var(--rf-slate-400)' }}>
                  <CheckCircle2 size={19} color="#108a00" />
                  <span>Phone number verified</span>
                </div>
              </div>
              <div
                style={{
                  color: '#108a00',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  paddingTop: '0.1rem',
                }}
              >
                <Smartphone size={30} strokeWidth={1.7} />
              </div>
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
          <h2 style={{ margin: 0, fontSize: 'clamp(1.35rem, 2.8vw, 1.82rem)', fontWeight: 650, color: 'var(--rf-cream)' }}>
            Overview
          </h2>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              background: 'var(--rf-bg-deep)',
              border: '1px solid var(--rf-navy-border)',
              borderRadius: '999px',
              padding: '0.25rem',
              maxWidth: '100%',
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
                padding: '0.48rem clamp(1.5rem, 4vw, 2.35rem)',
                minWidth: 'clamp(74px, 18vw, 96px)',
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
                padding: '0.48rem clamp(1.5rem, 4vw, 2.35rem)',
                minWidth: 'clamp(74px, 18vw, 96px)',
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
            display: 'flex',
            flexDirection: overviewMode === 'LIST' ? 'column' : 'row',
            flexWrap: 'wrap',
            gap: '1.25rem',
            alignItems: 'stretch',
          }}
        >
        {/* Active Job Summary Card */}
        {overviewMode === 'LIST' ? (
          <div
            style={{
              flex: '1 1 100%',
              maxWidth: '100%',
              background: 'var(--rf-bg-card)',
              border: '1px solid var(--rf-navy-border)',
              borderRadius: '20px',
              padding: '1.25rem 1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem 1.35rem',
              minWidth: 0,
              position: 'relative',
            }}
          >
            {/* Avatar + Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flex: '1 1 200px', minWidth: 0 }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  background: '#cbd5e1',
                  color: '#64748b',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <User size={22} strokeWidth={1.7} />
              </div>
              <h2
                style={{
                  margin: 0,
                  fontSize: '0.92rem',
                  fontWeight: 500,
                  color: 'var(--rf-cream)',
                  lineHeight: 1.38,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {jobTitle}
              </h2>
            </div>

            {/* Status + Created */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0, flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: '#1e3a8a',
                  background: '#dbeafe',
                  padding: '0.24rem 0.65rem',
                  borderRadius: '6px',
                  whiteSpace: 'nowrap',
                }}
              >
                Open job post
              </span>
              <span style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)', lineHeight: 1.25 }}>
                Created 12 hours ago
              </span>
            </div>

            {/* 4 Metrics Inline */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1.15rem',
                flexWrap: 'wrap',
                textAlign: 'center',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', whiteSpace: 'nowrap' }}>Invited</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.84rem', fontWeight: 500, whiteSpace: 'nowrap' }}>
                  <Briefcase size={14} color="var(--rf-slate-400)" style={{ flexShrink: 0 }} /> 0/30
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', whiteSpace: 'nowrap' }}>Proposals</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.84rem', fontWeight: 500, whiteSpace: 'nowrap' }}>
                  <Users size={14} color="var(--rf-slate-400)" style={{ flexShrink: 0 }} /> 12 (12 new)
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', whiteSpace: 'nowrap' }}>Messaged</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.84rem', fontWeight: 500, whiteSpace: 'nowrap' }}>
                  <MessageSquare size={14} color="var(--rf-slate-400)" style={{ flexShrink: 0 }} /> 0
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', whiteSpace: 'nowrap' }}>Hired</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.84rem', fontWeight: 500, whiteSpace: 'nowrap' }}>
                  <UserCheck size={14} color="var(--rf-slate-400)" style={{ flexShrink: 0 }} /> 0/1
                </span>
              </div>
            </div>

            {/* Review proposals pill + Three dots circle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0 }}>
              <button
                type="button"
                onClick={() => onNavigate('/hiring')}
                style={{
                  border: 0,
                  borderRadius: '999px',
                  background: '#108a00',
                  color: '#ffffff',
                  padding: '0.58rem 1.35rem',
                  fontFamily: 'inherit',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Review proposals
              </button>
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  aria-label="Job post actions"
                  onClick={() => setOverviewMenuOpen(v => !v)}
                  style={{
                    width: '38px',
                    height: '38px',
                    border: '1px solid var(--rf-navy-border)',
                    background: overviewMenuOpen ? 'rgba(148, 163, 184, 0.16)' : 'transparent',
                    color: 'var(--rf-cream)',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'background 0.15s ease',
                  }}
                >
                  <MoreHorizontal size={18} />
                </button>
                {overviewMenuOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 6px)',
                      right: 0,
                      width: '215px',
                      maxWidth: 'calc(100vw - 2rem)',
                      background: 'var(--rf-bg-card)',
                      border: '1px solid var(--rf-navy-border)',
                      borderRadius: '14px',
                      boxShadow: '0 14px 36px rgba(15, 23, 42, 0.16)',
                      padding: '0.55rem 0.45rem',
                      zIndex: 25,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.1rem',
                    }}
                  >
                    {[
                      { label: 'View proposals', action: () => onNavigate('/hiring') },
                      { label: isPrivatePost ? 'Make public' : 'Make private', action: () => setIsPrivatePost(v => !v) },
                      { label: 'Upgrade to Featured', action: () => onNavigate('/hiring') },
                      { label: 'View job posting', action: () => onNavigate('/hiring') },
                      { label: 'Reuse posting', action: () => onNavigate('/post-job') },
                      { label: 'Edit posting', action: () => onNavigate('/post-job') },
                      { label: 'Close posting', action: () => onNavigate('/hiring') },
                    ].map(item => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          setOverviewMenuOpen(false);
                          item.action();
                        }}
                        style={{
                          border: 0,
                          background: 'transparent',
                          color: 'var(--rf-cream)',
                          padding: '0.6rem 0.85rem',
                          borderRadius: '8px',
                          fontFamily: 'inherit',
                          fontSize: '0.92rem',
                          fontWeight: 500,
                          textAlign: 'left',
                          cursor: 'pointer',
                        }}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
        <div
          style={{
            flex: '1 1 340px',
            maxWidth: '410px',
            minHeight: '340px',
            background: 'var(--rf-bg-card)',
            border: '1px solid var(--rf-navy-border)',
            borderRadius: '20px',
            padding: '1.6rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '1.25rem',
            minWidth: 0,
            position: 'relative',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            {/* Top row: Avatar + Title + Three dots */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem', minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: '#cbd5e1',
                    color: '#64748b',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <User size={22} strokeWidth={1.7} />
                </div>
                <h2
                  style={{
                    margin: '0.15rem 0 0',
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    color: 'var(--rf-cream)',
                    lineHeight: 1.4,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {jobTitle}
                </h2>
              </div>

              <div style={{ position: 'relative', flexShrink: 0 }}>
                <button
                  type="button"
                  aria-label="Job post actions"
                  onClick={() => setOverviewMenuOpen(v => !v)}
                  style={{
                    width: '36px',
                    height: '36px',
                    border: 0,
                    background: overviewMenuOpen ? 'rgba(148, 163, 184, 0.16)' : 'transparent',
                    color: 'var(--rf-cream)',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'background 0.15s ease',
                  }}
                >
                  <MoreHorizontal size={20} />
                </button>
                {overviewMenuOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 6px)',
                      right: 0,
                      width: '215px',
                      maxWidth: 'calc(100vw - 2rem)',
                      background: 'var(--rf-bg-card)',
                      border: '1px solid var(--rf-navy-border)',
                      borderRadius: '14px',
                      boxShadow: '0 14px 36px rgba(15, 23, 42, 0.16)',
                      padding: '0.55rem 0.45rem',
                      zIndex: 25,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.1rem',
                    }}
                  >
                    {[
                      { label: 'View proposals', action: () => onNavigate('/hiring') },
                      { label: isPrivatePost ? 'Make public' : 'Make private', action: () => setIsPrivatePost(v => !v) },
                      { label: 'Upgrade to Featured', action: () => onNavigate('/hiring') },
                      { label: 'View job posting', action: () => onNavigate('/hiring') },
                      { label: 'Reuse posting', action: () => onNavigate('/post-job') },
                      { label: 'Edit posting', action: () => onNavigate('/post-job') },
                      { label: 'Close posting', action: () => onNavigate('/hiring') },
                    ].map(item => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          setOverviewMenuOpen(false);
                          item.action();
                        }}
                        style={{
                          border: 0,
                          background: 'transparent',
                          color: 'var(--rf-cream)',
                          padding: '0.6rem 0.85rem',
                          borderRadius: '8px',
                          fontFamily: 'inherit',
                          fontSize: '0.92rem',
                          fontWeight: 500,
                          textAlign: 'left',
                          cursor: 'pointer',
                        }}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Status row */}
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem' }}>
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: '#1e3a8a',
                  background: '#dbeafe',
                  padding: '0.22rem 0.6rem',
                  borderRadius: '6px',
                }}
              >
                Open job post
              </span>
              <span style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)' }}>Created 12 hours ago</span>
            </div>

            {/* 4 Metrics Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '0.35rem',
                textAlign: 'center',
                padding: '0.35rem 0',
                flexWrap: 'nowrap',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem', minWidth: 0 }}>
                <span style={{ fontSize: 'clamp(0.72rem, 2vw, 0.8rem)', color: 'var(--rf-slate-400)', whiteSpace: 'nowrap' }}>Invited</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: 'clamp(0.76rem, 2.2vw, 0.86rem)', fontWeight: 500, whiteSpace: 'nowrap' }}>
                  <Briefcase size={14} color="var(--rf-slate-400)" style={{ flexShrink: 0 }} /> 0/30
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem', minWidth: 0 }}>
                <span style={{ fontSize: 'clamp(0.72rem, 2vw, 0.8rem)', color: 'var(--rf-slate-400)', whiteSpace: 'nowrap' }}>Proposals</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: 'clamp(0.76rem, 2.2vw, 0.86rem)', fontWeight: 500, whiteSpace: 'nowrap' }}>
                  <Users size={14} color="var(--rf-slate-400)" style={{ flexShrink: 0 }} /> 12 (12 new)
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem', minWidth: 0 }}>
                <span style={{ fontSize: 'clamp(0.72rem, 2vw, 0.8rem)', color: 'var(--rf-slate-400)', whiteSpace: 'nowrap' }}>Messaged</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: 'clamp(0.76rem, 2.2vw, 0.86rem)', fontWeight: 500, whiteSpace: 'nowrap' }}>
                  <MessageSquare size={14} color="var(--rf-slate-400)" style={{ flexShrink: 0 }} /> 0
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem', minWidth: 0 }}>
                <span style={{ fontSize: 'clamp(0.72rem, 2vw, 0.8rem)', color: 'var(--rf-slate-400)', whiteSpace: 'nowrap' }}>Hired</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: 'clamp(0.76rem, 2.2vw, 0.86rem)', fontWeight: 500, whiteSpace: 'nowrap' }}>
                  <UserCheck size={14} color="var(--rf-slate-400)" style={{ flexShrink: 0 }} /> 0/1
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/hiring')}
            style={{
              width: '100%',
              border: 0,
              borderRadius: '999px',
              background: '#108a00',
              color: '#ffffff',
              padding: '0.72rem 1.25rem',
              fontFamily: 'inherit',
              fontSize: '0.94rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Review proposals
          </button>
        </div>
        )}

        {/* + Post a job Card (Grid view only) */}
        {overviewMode === 'GRID' && (
          <button
            type="button"
            onClick={() => onNavigate('/post-job')}
            style={{
              flex: '1 1 280px',
              background: 'var(--rf-bg-card)',
              border: '1px solid var(--rf-navy-border)',
              borderRadius: '20px',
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
              minHeight: '340px',
            }}
          >
            <Plus size={18} />
            <span>Post a job</span>
          </button>
        )}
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
            <h2 style={{ margin: '0 0 0.3rem', fontSize: 'clamp(1.35rem, 2.8vw, 1.82rem)', fontWeight: 650, color: 'var(--rf-cream)' }}>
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
            onScroll={updateCarouselArrows}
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

          {canScrollLeft && (
            <>
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: '88px',
                  maxWidth: '22%',
                  background: 'linear-gradient(to right, var(--rf-bg-base) 28%, transparent 100%)',
                  pointerEvents: 'none',
                  zIndex: 2,
                }}
              />
              <button
                type="button"
                aria-label="Scroll talent left"
                onClick={() => scrollCarousel('left')}
                style={{
                  position: 'absolute',
                  left: '0.25rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  zIndex: 3,
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  border: '1px solid var(--rf-navy-border)',
                  background: 'var(--rf-bg-card)',
                  color: 'var(--rf-cream)',
                  boxShadow: '0 4px 14px rgba(15, 23, 42, 0.14)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <ArrowLeft size={21} strokeWidth={1.9} />
              </button>
            </>
          )}

          {canScrollRight && (
            <>
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 0,
                  bottom: 0,
                  width: '88px',
                  maxWidth: '22%',
                  background: 'linear-gradient(to left, var(--rf-bg-base) 28%, transparent 100%)',
                  pointerEvents: 'none',
                  zIndex: 2,
                }}
              />
              <button
                type="button"
                aria-label="Scroll talent right"
                onClick={() => scrollCarousel('right')}
                style={{
                  position: 'absolute',
                  right: '0.25rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  zIndex: 3,
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  border: '1px solid var(--rf-navy-border)',
                  background: 'var(--rf-bg-card)',
                  color: 'var(--rf-cream)',
                  boxShadow: '0 4px 14px rgba(15, 23, 42, 0.14)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <ArrowRight size={21} strokeWidth={1.9} />
              </button>
            </>
          )}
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
          <h2 style={{ margin: 0, fontSize: 'clamp(1.35rem, 2.8vw, 1.82rem)', fontWeight: 650, color: 'var(--rf-cream)' }}>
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
            padding: '2.35rem 2.25rem',
            minHeight: '190px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', flex: '1 1 260px', minWidth: 0 }}>
            <span style={{ fontSize: 'clamp(0.84rem, 1.5vw, 0.92rem)', fontWeight: 500, color: 'var(--rf-slate-400)' }}>
              Get started
            </span>
            <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2.3vw, 1.62rem)', fontWeight: 600, color: 'var(--rf-cream)', lineHeight: 1.3 }}>
              Get started and connect with talent to get work done
            </h3>
            <div style={{ marginTop: '0.45rem' }}>
              <button
                type="button"
                onClick={() => onNavigate('/help')}
                style={{
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: '999px',
                  background: 'transparent',
                  color: '#108a00',
                  padding: '0.56rem 1.3rem',
                  fontFamily: 'inherit',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Learn more
              </button>
            </div>
          </div>

          {/* Rocket Launch Illustration */}
          <svg width="156" height="156" viewBox="0 0 120 120" fill="none" aria-hidden="true" style={{ flexShrink: 0, maxWidth: '100%' }}>
            <defs>
              <linearGradient id="rfRocketBody" x1="50" y1="20" x2="96" y2="66" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ec4899" />
                <stop offset="55%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
              <linearGradient id="rfHand" x1="40" y1="55" x2="80" y2="105" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fdba74" />
                <stop offset="100%" stopColor="#ea580c" />
              </linearGradient>
            </defs>
            <circle cx="42" cy="86" r="14" fill="#f1f5f9" />
            <circle cx="32" cy="76" r="10" fill="#e2e8f0" />
            <circle cx="52" cy="95" r="11" fill="#e2e8f0" />
            <path d="M54 68C58 58 76 32 98 22C90 44 64 62 54 68Z" fill="url(#rfRocketBody)" />
            <path d="M52 54L40 50L50 64Z" fill="#db2777" />
            <path d="M68 70L72 82L58 72Z" fill="#7c3aed" />
            <circle cx="75" cy="45" r="6" fill="#fef08a" stroke="#ffffff" strokeWidth="2" />
            <path d="M56 72C52 84 56 98 68 102C78 105 84 96 82 82C80 72 72 64 64 66Z" fill="url(#rfHand)" />
          </svg>
        </div>

        {/* 3 Resource Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
            gap: '1.15rem',
          }}
        >
          {/* Resource Card 1 */}
          <button
            type="button"
            onClick={() => onNavigate('/wallet')}
            style={{
              background: 'var(--rf-bg-card)',
              border: '1px solid var(--rf-navy-border)',
              borderRadius: '16px',
              padding: '1.75rem 1.5rem',
              minHeight: '168px',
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', minWidth: 0 }}>
              <span style={{ fontSize: 'clamp(0.82rem, 1.5vw, 0.88rem)', fontWeight: 500, color: 'var(--rf-slate-400)' }}>
                Payments
              </span>
              <span style={{ fontSize: 'clamp(1.12rem, 2.1vw, 1.28rem)', fontWeight: 600, color: 'var(--rf-cream)', lineHeight: 1.32 }}>
                Everything you need to know about payments
              </span>
            </div>
            <svg width="106" height="94" viewBox="0 0 88 78" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
              <rect x="24" y="16" width="38" height="24" rx="4" transform="rotate(-14 24 16)" fill="#ec4899" opacity="0.85" />
              <path d="M54 34V25C54 18.9249 58.9249 14 65 14C71.0751 14 76 18.9249 76 25V34" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
              <rect x="48" y="34" width="34" height="32" rx="6" fill="#d97706" />
              <circle cx="65" cy="48" r="3.5" fill="#1e293b" />
              <rect x="63.5" y="50" width="3" height="8" rx="1.5" fill="#1e293b" />
              <rect x="10" y="38" width="44" height="28" rx="5" fill="#10b981" />
              <rect x="10" y="45" width="44" height="6" fill="#047857" />
              <rect x="15" y="56" width="12" height="4" rx="2" fill="#bef264" />
            </svg>
          </button>

          {/* Resource Card 2 */}
          <button
            type="button"
            onClick={() => onNavigate('/wallet?tab=transactions')}
            style={{
              background: 'var(--rf-bg-card)',
              border: '1px solid var(--rf-navy-border)',
              borderRadius: '16px',
              padding: '1.75rem 1.5rem',
              minHeight: '168px',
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', minWidth: 0 }}>
              <span style={{ fontSize: 'clamp(0.82rem, 1.5vw, 0.88rem)', fontWeight: 500, color: 'var(--rf-slate-400)' }}>
                Payments
              </span>
              <span style={{ fontSize: 'clamp(1.12rem, 2.1vw, 1.28rem)', fontWeight: 600, color: 'var(--rf-cream)', lineHeight: 1.32 }}>
                How to set up your preferred billing method
              </span>
            </div>
            <svg width="106" height="94" viewBox="0 0 88 78" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
              <rect x="24" y="18" width="46" height="30" rx="5" transform="rotate(14 24 18)" fill="#a78bfa" />
              <rect x="12" y="32" width="48" height="32" rx="5" fill="#22c55e" />
              <rect x="12" y="40" width="48" height="7" fill="#15803d" />
              <rect x="18" y="53" width="14" height="5" rx="2" fill="#bbf7d0" />
            </svg>
          </button>

          {/* Resource Card 3 */}
          <button
            type="button"
            onClick={() => onNavigate('/help')}
            style={{
              background: 'var(--rf-bg-card)',
              border: '1px solid var(--rf-navy-border)',
              borderRadius: '16px',
              padding: '1.75rem 1.5rem',
              minHeight: '168px',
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', minWidth: 0 }}>
              <span style={{ fontSize: 'clamp(0.82rem, 1.5vw, 0.88rem)', fontWeight: 500, color: 'var(--rf-slate-400)' }}>
                Trust &amp; safety
              </span>
              <span style={{ fontSize: 'clamp(1.12rem, 2.1vw, 1.28rem)', fontWeight: 600, color: 'var(--rf-cream)', lineHeight: 1.32 }}>
                Keep yourself and others safe on Refeir
              </span>
            </div>
            <svg width="114" height="100" viewBox="0 0 96 84" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
              <circle cx="48" cy="42" r="22" fill="#86efac" />
              <path d="M36 30C42 26 54 28 58 36C62 44 54 56 44 56C36 56 30 48 32 38Z" fill="#22c55e" />
              <circle cx="24" cy="44" r="10" fill="#ec4899" />
              <circle cx="24" cy="33" r="6" fill="#facc15" />
              <rect x="28" y="42" width="18" height="12" rx="2" fill="#e2e8f0" />
              <circle cx="68" cy="24" r="7" fill="#ef4444" />
              <circle cx="68" cy="23" r="3" fill="#fde047" />
              <circle cx="76" cy="46" r="7" fill="#ef4444" />
              <circle cx="76" cy="45" r="3" fill="#fde047" />
              <circle cx="48" cy="68" r="7" fill="#ef4444" />
              <circle cx="48" cy="67" r="3" fill="#fde047" />
            </svg>
          </button>
        </div>
      </section>
    </div>
  );
};
