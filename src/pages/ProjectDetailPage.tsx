import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { createMoney, formatLocalizedMoney } from '../data/currencies';
import { Service, TalentProfile } from '../types';
import {
  Award,
  BadgeCheck,
  Briefcase,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Compass,
  ExternalLink,
  Flag,
  Globe,
  Home,
  Info,
  Layers,
  Link2,
  Mail,
  MapPin,
  PlayCircle,
  Send,
  Share2,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';

interface ProjectDetailPageProps {
  projectId: string;
  onNavigate: (path: string) => void;
  onHire?: (talent: TalentProfile, service?: Service) => void;
}

type TierKey = 'starter' | 'standard' | 'advanced';

interface TierConfig {
  key: TierKey;
  label: string;
  offerTitle: string;
  offerSubtitle: string;
  priceUsd: number;
  deliveryDays: number;
  revisions: number;
  concepts: number;
  backSpine: boolean;
  sourceFiles: boolean;
  mockup3d: boolean;
  jacketCover: boolean;
  audiobookCover: boolean;
}

const FEATURE_TOOLTIPS: Record<string, string> = {
  'Number of Revisions': 'The number of revisions the professional will complete.',
  'Number of Design Concepts': 'The number of design concepts the professional will include.',
  'Back & Spine Designs': 'The professional will design artwork for the back cover and spine.',
  'Source Files': 'The professional will include the source files.',
  '3D Mockup': 'The professional will create a 3D mockup of your design.',
  'Jacket Cover': 'The professional will design a jacket cover.',
  'Audiobook Cover (ACX)': 'The professional will create an audiobook version of cover art for audiobook platforms.',
  'Additional Revision': 'Add one extra round of revisions after initial delivery.',
  'Additional Design Concept': 'Add an extra original concept direction to choose from.',
  'Source File': 'Receive fully editable native source files upon completion.',
};

const CATALOG_NAV_ITEMS = [
  'Design',
  'Video & Audio',
  'Development & IT',
  'Marketing',
  'Writing & Translation',
  'More',
];

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  projectId,
  onNavigate,
  onHire,
}) => {
  const { currentUser } = useAuth();
  const { servicesList, talentList } = useMarketplace();
  const { showToast } = useNotification();

  const service = useMemo(() => {
    return servicesList.find(s => s.id === projectId) || servicesList[0];
  }, [servicesList, projectId]);

  const matchedTalent = useMemo(() => {
    if (!service) return undefined;
    return talentList.find(t => t.id === service.talent_id) || talentList[0];
  }, [talentList, service]);

  const isOwnAccount =
    !currentUser ||
    currentUser.active_role === 'TALENT' ||
    currentUser.active_role === 'AGENCY' ||
    currentUser.active_role === 'SCOUT';

  const displayAuthor =
    currentUser && (currentUser.active_role === 'TALENT' || currentUser.active_role === 'AGENCY')
      ? `${currentUser.first_name} ${currentUser.last_name?.charAt(0) || ''}.`
      : service?.talent_name || 'Tamunotonye T.';
  const firstName = displayAuthor.split(/\s+/)[0] || 'Tamunotonye';

  const basePriceUsd = service?.price?.amount_minor ? Math.round(service.price.amount_minor / 100) : 53;
  const baseDays = service?.delivery_days || 4;

  const tiers: TierConfig[] = useMemo(
    () => [
      {
        key: 'starter',
        label: 'Starter',
        offerTitle: 'Bronze Offer',
        offerSubtitle: 'Get amazing deliverables with clear milestone scope.',
        priceUsd: basePriceUsd,
        deliveryDays: baseDays,
        revisions: 2,
        concepts: 2,
        backSpine: true,
        sourceFiles: false,
        mockup3d: true,
        jacketCover: false,
        audiobookCover: false,
      },
      {
        key: 'standard',
        label: 'Standard',
        offerTitle: 'Beta Offer',
        offerSubtitle: 'Get everything in the Bronze offer and more.',
        priceUsd: Math.round(basePriceUsd * 1.55),
        deliveryDays: baseDays + 1,
        revisions: 2,
        concepts: 2,
        backSpine: true,
        sourceFiles: false,
        mockup3d: true,
        jacketCover: false,
        audiobookCover: true,
      },
      {
        key: 'advanced',
        label: 'Advanced',
        offerTitle: 'Etherium Offer',
        offerSubtitle: 'Get everything in Beta offer and more. The full package.',
        priceUsd: basePriceUsd * 2,
        deliveryDays: baseDays + 1,
        revisions: 3,
        concepts: 2,
        backSpine: true,
        sourceFiles: true,
        mockup3d: true,
        jacketCover: true,
        audiobookCover: true,
      },
    ],
    [basePriceUsd, baseDays]
  );

  const [selectedTierKey, setSelectedTierKey] = useState<TierKey>('starter');
  const activeTier = tiers.find(t => t.key === selectedTierKey) || tiers[0];

  const galleryImages = useMemo(
    () => [
      service?.image_url ||
        'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=900&q=80',
    ],
    [service]
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [hoveredTooltip, setHoveredTooltip] = useState<string | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);
  const [bioExpanded, setBioExpanded] = useState(false);
  const [showRequirements, setShowRequirements] = useState(false);
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [portfolioPage, setPortfolioPage] = useState(1);
  const [showHowItWorksModal, setShowHowItWorksModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareTier, setShareTier] = useState<TierKey>('starter');
  const [showUnhappyPopover, setShowUnhappyPopover] = useState(false);

  const deliveryDateLabel = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + activeTier.deliveryDays);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }, [activeTier.deliveryDays]);

  const localTime = useMemo(
    () =>
      new Date().toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
      }),
    []
  );

  const copyProjectLink = () => {
    try {
      navigator.clipboard?.writeText(window.location.href);
    } catch {}
    showToast('Project link copied', 'Share this Refeir Project Catalog link.', 'SUCCESS');
  };

  const renderTooltipLabel = (label: string, idPrefix: string) => {
    const tip = FEATURE_TOOLTIPS[label];
    const tipId = `${idPrefix}-${label}`;
    const isOpen = hoveredTooltip === tipId;
    if (!tip) return <span>{label}</span>;
    return (
      <span
        style={{ position: 'relative', display: 'inline-block' }}
        onMouseEnter={() => setHoveredTooltip(tipId)}
        onMouseLeave={() => setHoveredTooltip(null)}
        onClick={() => setHoveredTooltip(prev => (prev === tipId ? null : tipId))}
      >
        <span
          style={{
            borderBottom: '1px dotted var(--rf-muted)',
            cursor: 'help',
            paddingBottom: 1,
          }}
        >
          {label}
        </span>
        {isOpen && (
          <span
            role="tooltip"
            style={{
              position: 'absolute',
              bottom: 'calc(100% + 10px)',
              left: 0,
              width: 'min(260px, calc(100vw - 3rem))',
              background: 'var(--rf-bg-card)',
              border: '1px solid var(--rf-navy-border)',
              borderRadius: 10,
              padding: '0.85rem 1rem',
              boxShadow: '0 12px 30px rgba(0,0,0,0.16)',
              color: 'var(--rf-cream)',
              fontSize: '0.84rem',
              lineHeight: 1.45,
              zIndex: 50,
              pointerEvents: 'none',
            }}
          >
            {tip}
            <span
              style={{
                position: 'absolute',
                bottom: -6,
                left: 28,
                width: 10,
                height: 10,
                background: 'var(--rf-bg-card)',
                borderRight: '1px solid var(--rf-navy-border)',
                borderBottom: '1px solid var(--rf-navy-border)',
                transform: 'rotate(45deg)',
              }}
            />
          </span>
        )}
      </span>
    );
  };

  const faqs = [
    {
      q: `What is your experience in ${service?.category || 'this service'}?`,
      a: `Over 10 years of hands-on production experience delivering high-trust brand, product, and visual work for startups and global teams.`,
    },
    {
      q: 'How do you ensure that the deliverable reflects the essence of my brief?',
      a: 'Every project starts with a structured discovery brief, reference moodboard alignment, and milestone check-ins before final export.',
    },
    {
      q: 'What is your turnaround time for completing this project?',
      a: `Initial concepts are delivered within ${activeTier.deliveryDays} days for the ${activeTier.label} tier, with revisions completed promptly after feedback.`,
    },
    {
      q: 'Do you provide stock assets or custom illustrations?',
      a: 'Yes, licensed commercial assets or custom vector illustrations can be included depending on the selected tier and your brand guidelines.',
    },
    {
      q: 'How do we initiate this project on Refeir?',
      a: 'Select your preferred tier on the right and click Continue to fund the escrow milestone safely. Work begins as soon as you submit your project brief.',
    },
  ];

  const similarProjects = servicesList.filter(s => s.id !== service?.id).slice(0, 3);

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '4rem', background: 'var(--rf-bg-page)' }}>
      {/* Top Project Catalog Sub-Nav */}
      <div
        style={{
          borderBottom: '1px solid var(--rf-navy-border)',
          background: 'var(--rf-bg-card)',
        }}
      >
        <div
          className="rf-container"
          style={{
            maxWidth: 1180,
            padding: '0.7rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1.35rem',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            onClick={() => onNavigate('/project-catalog')}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              color: 'var(--rf-cream)',
              fontWeight: 600,
              fontSize: '0.92rem',
              cursor: 'pointer',
              paddingRight: '0.9rem',
              borderRight: '1px solid var(--rf-navy-border)',
            }}
          >
            Project Catalog
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem', flexWrap: 'wrap' }}>
            {CATALOG_NAV_ITEMS.map(item => (
              <button
                key={item}
                type="button"
                onClick={() => onNavigate('/project-catalog')}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: 'var(--rf-muted)',
                  fontSize: '0.84rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="rf-container" style={{ maxWidth: 1180, padding: '1.35rem 1.25rem 0' }}>
        {/* Breadcrumb + Share */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
            marginBottom: '1rem',
          }}
        >
          <nav
            aria-label="Breadcrumb"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              flexWrap: 'wrap',
              fontSize: '0.84rem',
              color: 'var(--rf-muted)',
            }}
          >
            <button
              type="button"
              onClick={() => onNavigate('/')}
              aria-label="Home"
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: 'var(--rf-muted)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <Home size={14} />
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onNavigate('/project-catalog')}
              style={{ background: 'none', border: 'none', padding: 0, color: 'var(--rf-muted)', cursor: 'pointer', fontSize: '0.84rem' }}
            >
              {service?.category || 'Design & Creative'}
            </button>
            <span>/</span>
            <span style={{ color: 'var(--rf-cream)', fontWeight: 500 }}>
              {service?.skills?.[0] || 'Project Package'}
            </span>
          </nav>

          <button
            type="button"
            onClick={() => setShowShareModal(true)}
            style={{
              background: 'none',
              border: 'none',
              color: '#108a00',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
            }}
          >
            <Share2 size={15} />
            <span>Share</span>
          </button>
        </div>

        {/* Two-Column Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) minmax(290px, 360px)',
            gap: '2rem',
            alignItems: 'start',
          }}
          className="rf-proj-detail-grid"
        >
          {/* Left Main Column */}
          <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            {/* Title & Author */}
            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: 'clamp(1.55rem, 3vw, 2.05rem)',
                  fontWeight: 600,
                  lineHeight: 1.24,
                  color: 'var(--rf-cream)',
                }}
              >
                {service?.title || 'You will get a high-impact deliverable tailored to your brand.'}
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginTop: '0.85rem' }}>
                <div style={{ position: 'relative', width: 28, height: 28, flexShrink: 0 }}>
                  <img
                    src={
                      matchedTalent?.avatar_url ||
                      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80'
                    }
                    alt={displayAuthor}
                    style={{ width: '100%', height: '100%', borderRadius: '9999px', objectFit: 'cover' }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: -1,
                      left: -1,
                      width: 8,
                      height: 8,
                      borderRadius: '9999px',
                      background: '#108a00',
                      border: '1.5px solid var(--rf-bg-page)',
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/profile?view=public')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: '#108a00',
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  {displayAuthor}
                </button>
              </div>
            </div>

            {/* Hero Image + Thumbnails */}
            <div>
              <div
                style={{
                  borderRadius: 14,
                  overflow: 'hidden',
                  border: '1px solid var(--rf-navy-border)',
                  background: 'var(--rf-bg-card)',
                  aspectRatio: '16 / 10',
                }}
              >
                <img
                  src={galleryImages[activeImageIdx]}
                  alt={service?.title || 'Project preview'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                {galleryImages.map((img, idx) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    style={{
                      width: 96,
                      height: 66,
                      borderRadius: 8,
                      overflow: 'hidden',
                      padding: 0,
                      border:
                        activeImageIdx === idx
                          ? '2px solid #108a00'
                          : '1px solid var(--rf-navy-border)',
                      opacity: activeImageIdx === idx ? 1 : 0.65,
                      cursor: 'pointer',
                      background: 'var(--rf-bg-card)',
                    }}
                  >
                    <img
                      src={img}
                      alt={`Preview ${idx + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Let a pro handle the details Callout */}
            <div
              style={{
                background: 'var(--rf-bg-elevated)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: 14,
                padding: '1.35rem 1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1.25rem',
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 14,
                  background: 'rgba(16, 138, 0, 0.1)',
                  border: '1px solid rgba(16, 138, 0, 0.22)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#108a00',
                  flexShrink: 0,
                }}
              >
                <Layers size={30} />
              </div>
              <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                <div style={{ fontSize: '1.08rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  Let a pro handle the details
                </div>
                <p style={{ margin: '0.35rem 0 0.85rem', fontSize: '0.9rem', color: 'var(--rf-muted)', lineHeight: 1.5 }}>
                  Buy{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('/project-catalog')}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: '#108a00',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                      fontSize: 'inherit',
                      fontWeight: 500,
                    }}
                  >
                    {service?.skills?.[0] || service?.category || 'Design'}
                  </button>{' '}
                  services from {firstName}, priced and ready to go.
                </p>
                <button
                  type="button"
                  onClick={() => setShowHowItWorksModal(true)}
                  style={{
                    border: '1.5px solid #108a00',
                    borderRadius: 8,
                    background: 'transparent',
                    color: '#108a00',
                    padding: '0.45rem 0.95rem',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                  }}
                >
                  <span>How it works</span>
                  <PlayCircle size={16} />
                </button>
              </div>
            </div>

            {/* Project details */}
            <section style={{ paddingTop: '0.25rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                Project details
              </h2>
              <p
                style={{
                  margin: '0.85rem 0 0',
                  fontSize: '0.94rem',
                  lineHeight: 1.65,
                  color: 'var(--rf-slate-300)',
                }}
              >
                {service?.description ||
                  'You will get a polished, high-trust deliverable crafted with precision. Every milestone includes structured reviews, clean source exports, and clear communication from kickoff to final sign-off.'}
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                  gap: '1.25rem',
                  marginTop: '1.35rem',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--rf-cream)' }}>
                    Specialty
                  </div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--rf-muted)', marginTop: '0.35rem', lineHeight: 1.5 }}>
                    {(service?.skills || ['Brand Identity', 'UI/UX', 'Digital Media']).join(', ')}
                  </div>
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--rf-cream)' }}>
                    Design Style
                  </div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--rf-muted)', marginTop: '0.35rem', lineHeight: 1.5 }}>
                    Modern, Clean &amp; Commercial
                  </div>
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--rf-cream)' }}>
                    File Format
                  </div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--rf-muted)', marginTop: '0.35rem', lineHeight: 1.5 }}>
                    FIG, AI, PDF, PNG, SVG, PSD
                  </div>
                </div>
              </div>
            </section>

            {/* What's included */}
            <section id="whats-included">
              <h2 style={{ margin: '0 0 1rem', fontSize: '1.45rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                What&rsquo;s included
              </h2>
              <div
                style={{
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: 12,
                  overflow: 'visible',
                  background: 'var(--rf-bg-card)',
                }}
              >
                <div style={{ overflowX: 'auto' }}>
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      fontSize: '0.88rem',
                      minWidth: 520,
                    }}
                  >
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--rf-navy-border)' }}>
                        <th style={{ textAlign: 'left', padding: '0.95rem 1.15rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          Service Tiers
                        </th>
                        {tiers.map(t => (
                          <th key={t.key} style={{ textAlign: 'center', padding: '0.95rem 0.75rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                            <div style={{ fontSize: '0.84rem', color: 'var(--rf-muted)' }}>{t.label}</div>
                            <div style={{ fontSize: '1.05rem', fontWeight: 600, marginTop: '0.15rem' }}>
                              {formatLocalizedMoney(createMoney(t.priceUsd, 'USD'), currentUser?.country)}
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { label: 'Delivery Time', vals: tiers.map(t => `${t.deliveryDays} days`), shaded: true },
                        { label: 'Number of Revisions', vals: tiers.map(t => String(t.revisions)), shaded: false },
                        { label: 'Number of Design Concepts', vals: tiers.map(t => String(t.concepts)), shaded: true },
                        { label: 'Back & Spine Designs', vals: tiers.map(t => t.backSpine), shaded: false },
                        { label: 'Source Files', vals: tiers.map(t => t.sourceFiles), shaded: true },
                        { label: '3D Mockup', vals: tiers.map(t => t.mockup3d), shaded: false },
                        { label: 'Jacket Cover', vals: tiers.map(t => t.jacketCover), shaded: true },
                        { label: 'Audiobook Cover (ACX)', vals: tiers.map(t => t.audiobookCover), shaded: false },
                      ].map(row => (
                        <tr
                          key={row.label}
                          style={{
                            background: row.shaded ? 'var(--rf-bg-elevated)' : 'transparent',
                          }}
                        >
                          <td style={{ padding: '0.78rem 1.15rem', color: 'var(--rf-cream)' }}>
                            {renderTooltipLabel(row.label, 'table')}
                          </td>
                          {row.vals.map((val, idx) => (
                            <td key={idx} style={{ textAlign: 'center', padding: '0.78rem 0.75rem', color: 'var(--rf-cream)' }}>
                              {typeof val === 'boolean' ? (
                                val ? (
                                  <Check size={16} color="#108a00" style={{ display: 'inline-block' }} />
                                ) : (
                                  <span style={{ color: 'var(--rf-muted)' }}>-</span>
                                )
                              ) : (
                                val
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Optional add-ons */}
                <div
                  style={{
                    borderTop: '1px solid var(--rf-navy-border)',
                    padding: '1.15rem',
                    display: 'grid',
                    gridTemplateColumns: 'minmax(160px, 210px) minmax(0, 1fr)',
                    gap: '1rem',
                    alignItems: 'start',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--rf-cream)' }}>
                      Optional add-ons
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--rf-muted)', marginTop: '0.2rem' }}>
                      You can add these on the next page.
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.88rem' }}>
                    {[
                      { label: 'Additional Revision', price: 30 },
                      { label: 'Additional Design Concept', price: 35 },
                      { label: 'Source File', price: 30 },
                      { label: 'Jacket Cover', price: 25 },
                      { label: 'Audiobook Cover (ACX)', price: 20 },
                    ].map(addon => (
                      <div key={addon.label} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                        <span style={{ color: 'var(--rf-cream)' }}>
                          {renderTooltipLabel(addon.label, 'addon')}
                        </span>
                        <span style={{ fontWeight: 500, color: 'var(--rf-cream)' }}>
                          +{formatLocalizedMoney(createMoney(addon.price, 'USD'), currentUser?.country)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Portfolio */}
            <section>
              <h2 style={{ margin: '0 0 1rem', fontSize: '1.45rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                Portfolio
              </h2>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '1rem',
                }}
              >
                {[
                  {
                    title: 'Cross-Border Cargo & Escrow Platform',
                    img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
                  },
                  {
                    title: 'Pan-African Fintech Design System',
                    img: 'https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=600&q=80',
                  },
                  {
                    title: 'Brand Identity & Product Launch Kit',
                    img: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=600&q=80',
                  },
                ].map(item => (
                  <div key={item.title}>
                    <div
                      style={{
                        borderRadius: 10,
                        overflow: 'hidden',
                        aspectRatio: '4 / 3',
                        border: '1px solid var(--rf-navy-border)',
                      }}
                    >
                      <img
                        src={item.img}
                        alt={item.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('/profile?view=public')}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        marginTop: '0.5rem',
                        color: '#108a00',
                        fontSize: '0.86rem',
                        fontWeight: 500,
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      {item.title}
                    </button>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.35rem', marginTop: '0.85rem' }}>
                <button
                  type="button"
                  onClick={() => setPortfolioPage(p => Math.max(1, p - 1))}
                  disabled={portfolioPage === 1}
                  aria-label="Previous portfolio page"
                  style={{ background: 'none', border: 'none', color: portfolioPage === 1 ? 'var(--rf-muted)' : 'var(--rf-cream)', cursor: portfolioPage === 1 ? 'default' : 'pointer', padding: 4 }}
                >
                  <ChevronLeft size={16} />
                </button>
                {[1, 2, 3, 4].map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPortfolioPage(p)}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '9999px',
                      border: portfolioPage === p ? '1px solid var(--rf-cream)' : 'none',
                      background: 'transparent',
                      color: 'var(--rf-cream)',
                      fontWeight: portfolioPage === p ? 600 : 400,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPortfolioPage(p => Math.min(4, p + 1))}
                  disabled={portfolioPage === 4}
                  aria-label="Next portfolio page"
                  style={{ background: 'none', border: 'none', color: portfolioPage === 4 ? 'var(--rf-muted)' : 'var(--rf-cream)', cursor: portfolioPage === 4 ? 'default' : 'pointer', padding: 4 }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </section>

            {/* Frequently asked questions */}
            <section>
              <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.45rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                Frequently asked questions
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {faqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={faq.q} style={{ borderBottom: '1px solid var(--rf-navy-border)' }}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        style={{
                          width: '100%',
                          background: 'none',
                          border: 'none',
                          padding: '0.9rem 0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '1rem',
                          textAlign: 'left',
                          color: 'var(--rf-cream)',
                          fontSize: '0.92rem',
                          fontWeight: 500,
                          cursor: 'pointer',
                        }}
                      >
                        <span>{faq.q}</span>
                        {isOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                      </button>
                      {isOpen && (
                        <p style={{ margin: '0 0 0.9rem', fontSize: '0.88rem', lineHeight: 1.55, color: 'var(--rf-muted)' }}>
                          {faq.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() =>
                  showToast('Project reported', 'Thank you. Our trust & safety team will review this listing.', 'INFO')
                }
                style={{
                  marginTop: '1rem',
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: '#108a00',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                }}
              >
                <Flag size={14} />
                <span>Report this project</span>
              </button>
            </section>

            {/* About Author Card */}
            <section
              style={{
                background: 'var(--rf-bg-elevated)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: 14,
                padding: '1.4rem 1.5rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    About {firstName}
                  </h2>
                  <BadgeCheck size={18} color="#2563eb" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => onNavigate('/profile?view=public')}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: '#108a00',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    <span>View profile</span>
                    <ExternalLink size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/profile?view=public')}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: '#108a00',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    <span>View portfolio</span>
                    <ExternalLink size={14} />
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '1rem' }}>
                <div style={{ position: 'relative', width: 64, height: 64, flexShrink: 0 }}>
                  <img
                    src={
                      matchedTalent?.avatar_url ||
                      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=180&q=80'
                    }
                    alt={displayAuthor}
                    style={{ width: '100%', height: '100%', borderRadius: '9999px', objectFit: 'cover' }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: 2,
                      left: 2,
                      width: 12,
                      height: 12,
                      borderRadius: '9999px',
                      background: '#108a00',
                      border: '2px solid var(--rf-bg-elevated)',
                    }}
                  />
                </div>
                <div style={{ fontWeight: 600, fontSize: '1.08rem', lineHeight: 1.35, color: 'var(--rf-cream)' }}>
                  {matchedTalent?.headline || 'Senior Product & Brand Designer | Pan-African Digital Systems'}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.86rem',
                  color: 'var(--rf-muted)',
                  marginTop: '1.15rem',
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--rf-navy-border)',
                }}
              >
                <MapPin size={15} />
                <span>
                  {matchedTalent?.city || currentUser?.city || 'Lagos'}, {matchedTalent?.country_name || currentUser?.country || 'Nigeria'} &ndash; {localTime} local time
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem 1.1rem', marginTop: '0.9rem', fontSize: '0.84rem', color: 'var(--rf-cream)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Briefcase size={15} color="#108a00" />
                  <span>10+ Years of experience</span>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Award size={15} color="#0284c7" />
                  <span>Certified Refeir Specialist</span>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Globe size={15} color="#108a00" />
                  <span>Worked internationally</span>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Compass size={15} color="#0284c7" />
                  <span>Milestone-driven delivery</span>
                </span>
              </div>

              <p style={{ margin: '0.9rem 0 0', fontSize: '0.88rem', lineHeight: 1.55, color: 'var(--rf-muted)' }}>
                {bioExpanded
                  ? matchedTalent?.bio ||
                    'I help ambitious startups and global teams ship standout visual identities, high-converting product interfaces, and publication-ready creative assets with clear communication and reliable milestone delivery.'
                  : (
                      matchedTalent?.bio ||
                      'I help ambitious startups and global teams ship standout visual identities, high-converting product interfaces, and publication-ready creative assets...'
                    ).slice(0, 165)}
                {!bioExpanded && '... '}
                <button
                  type="button"
                  onClick={() => setBioExpanded(v => !v)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: '#108a00',
                    fontWeight: 600,
                    fontSize: '0.86rem',
                    cursor: 'pointer',
                  }}
                >
                  {bioExpanded ? 'less' : 'more'}
                </button>
              </p>
            </section>

            {/* Steps for completing your project */}
            <section>
              <h2 style={{ margin: '0 0 1.25rem', fontSize: '1.45rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                Steps for completing your project
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
                {/* Step 1 */}
                <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'flex-start' }}>
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '9999px',
                      border: '1.5px solid #108a00',
                      color: '#108a00',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    1
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: '0.95rem', color: 'var(--rf-cream)' }}>
                      After purchasing the project, send requirements so {firstName} can start the project.
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--rf-muted)', marginTop: '0.25rem' }}>
                      Delivery time starts when {firstName} receives requirements from you.
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowRequirements(v => !v)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        marginTop: '0.5rem',
                        color: '#108a00',
                        fontSize: '0.86rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                      }}
                    >
                      <span>View requirements</span>
                      {showRequirements ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                    {showRequirements && (
                      <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.15rem', fontSize: '0.84rem', color: 'var(--rf-muted)', lineHeight: 1.6 }}>
                        <li>Brand name, tagline, and target audience overview</li>
                        <li>Preferred color palette, typography, or reference examples</li>
                        <li>Required dimensions and output formats</li>
                      </ul>
                    )}
                  </div>
                </div>

                {/* Step 2 */}
                <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'flex-start' }}>
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '9999px',
                      border: '1.5px solid #108a00',
                      color: '#108a00',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    2
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: '0.95rem', color: 'var(--rf-cream)' }}>
                      {firstName} works on your project following the steps below.
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--rf-muted)', marginTop: '0.25rem' }}>
                      Revisions may occur after the delivery date.
                    </div>
                    <div
                      style={{
                        marginTop: '0.85rem',
                        background: 'var(--rf-bg-elevated)',
                        border: '1px solid var(--rf-navy-border)',
                        borderRadius: 12,
                        padding: '1rem 1.15rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.85rem',
                      }}
                    >
                      {[
                        {
                          title: 'Review of Past Projects & Alignment',
                          desc: 'I share relevant portfolio samples upon request so we align on visual style, quality, and creative direction.',
                        },
                        {
                          title: 'Clarity of Concept and Expectations',
                          desc: 'My process covers understanding your audience, creating initial concepts, incorporating feedback, and refining until sign-off.',
                        },
                        ...(showAllSteps
                          ? [
                              {
                                title: 'Final Production & Source Handoff',
                                desc: 'Print-ready and web-optimized exports packaged cleanly in your Refeir project workspace.',
                              },
                            ]
                          : []),
                      ].map(step => (
                        <div key={step.title} style={{ display: 'flex', gap: '0.65rem', alignItems: 'flex-start' }}>
                          <Check size={16} color="#108a00" style={{ marginTop: 2, flexShrink: 0 }} />
                          <div>
                            <div style={{ fontWeight: 500, fontSize: '0.88rem', color: 'var(--rf-cream)' }}>
                              {step.title}
                            </div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--rf-muted)', marginTop: '0.2rem', lineHeight: 1.5 }}>
                              {step.desc}
                            </div>
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => setShowAllSteps(v => !v)}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          color: '#108a00',
                          fontSize: '0.84rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          alignSelf: 'flex-start',
                        }}
                      >
                        <span>{showAllSteps ? 'Show less' : 'Show all'}</span>
                        {showAllSteps ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Step 3 */}
                <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'flex-start' }}>
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '9999px',
                      border: '1.5px solid #108a00',
                      color: '#108a00',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    3
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: '0.95rem', color: 'var(--rf-cream)' }}>
                      Review the work, release payment, and leave feedback to {firstName}.
                    </div>
                    <div style={{ position: 'relative', display: 'inline-block', marginTop: '0.35rem' }}>
                      <button
                        type="button"
                        onClick={() => setShowUnhappyPopover(v => !v)}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          color: '#108a00',
                          fontSize: '0.86rem',
                          fontWeight: 500,
                          textDecoration: showUnhappyPopover ? 'underline' : 'none',
                          cursor: 'pointer',
                        }}
                      >
                        What if I&rsquo;m not happy with the work?
                      </button>

                      {showUnhappyPopover && (
                        <div
                          role="dialog"
                          aria-label="Payment protection details"
                          style={{
                            position: 'absolute',
                            top: 'calc(100% + 10px)',
                            left: 0,
                            width: 'min(330px, calc(100vw - 3rem))',
                            background: 'var(--rf-bg-card)',
                            border: '1px solid var(--rf-navy-border)',
                            borderRadius: 12,
                            padding: '1rem 1.15rem',
                            boxShadow: '0 12px 32px rgba(0,0,0,0.16)',
                            zIndex: 40,
                          }}
                        >
                          <div
                            style={{
                              position: 'absolute',
                              top: -6,
                              left: '42%',
                              width: 11,
                              height: 11,
                              background: 'var(--rf-bg-card)',
                              borderLeft: '1px solid var(--rf-navy-border)',
                              borderTop: '1px solid var(--rf-navy-border)',
                              transform: 'rotate(45deg)',
                            }}
                          />
                          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
                            <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.5, color: 'var(--rf-cream)' }}>
                              {firstName} gets paid when you approve the work. If you are dissatisfied, you can request a refund.
                            </p>
                            <button
                              type="button"
                              onClick={() => setShowUnhappyPopover(false)}
                              aria-label="Close"
                              style={{
                                background: 'none',
                                border: 'none',
                                color: 'var(--rf-cream)',
                                cursor: 'pointer',
                                padding: 2,
                                flexShrink: 0,
                              }}
                            >
                              <X size={18} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* More projects from Author */}
            <section>
              <h2 style={{ margin: '0 0 1rem', fontSize: '1.45rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                More projects from {firstName}
              </h2>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '1rem',
                }}
              >
                {[
                  {
                    title: 'Design Consultation',
                    price: 23,
                    img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
                  },
                  {
                    title: 'Video & Audio Consultation',
                    price: 10,
                    img: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=600&q=80',
                  },
                ].map(card => (
                  <div
                    key={card.title}
                    onClick={() => onNavigate('/messages')}
                    style={{
                      border: '1px solid var(--rf-navy-border)',
                      borderRadius: 12,
                      overflow: 'hidden',
                      background: 'var(--rf-bg-card)',
                      cursor: 'pointer',
                    }}
                  >
                    <img
                      src={card.img}
                      alt={card.title}
                      style={{ width: '100%', height: 145, objectFit: 'cover', display: 'block' }}
                    />
                    <div style={{ padding: '0.9rem 1rem' }}>
                      <div style={{ fontWeight: 500, fontSize: '0.95rem', color: 'var(--rf-cream)', textDecoration: 'underline' }}>
                        {card.title}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.55rem', fontSize: '0.84rem', color: 'var(--rf-muted)' }}>
                        <span>Video meeting</span>
                        <span style={{ color: 'var(--rf-cream)', fontWeight: 600 }}>
                          from {formatLocalizedMoney(createMoney(card.price, 'USD'), currentUser?.country)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.75rem', paddingTop: '0.65rem', borderTop: '1px solid var(--rf-navy-border)' }}>
                        <img
                          src={
                            matchedTalent?.avatar_url ||
                            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80'
                          }
                          alt={displayAuthor}
                          style={{ width: 28, height: 28, borderRadius: '9999px', objectFit: 'cover' }}
                        />
                        <span style={{ fontSize: '0.84rem', color: 'var(--rf-cream)' }}>{displayAuthor}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* People like you also viewed */}
            {similarProjects.length > 0 && (
              <section>
                <h2 style={{ margin: '0 0 1rem', fontSize: '1.45rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  People like you also viewed
                </h2>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                    gap: '1rem',
                  }}
                >
                  {similarProjects.map(item => (
                    <div
                      key={item.id}
                      onClick={() => onNavigate(`/project-catalog/${item.id}`)}
                      style={{
                        border: '1px solid var(--rf-navy-border)',
                        borderRadius: 12,
                        overflow: 'hidden',
                        background: 'var(--rf-bg-card)',
                        cursor: 'pointer',
                      }}
                    >
                      <img
                        src={item.image_url}
                        alt={item.title}
                        style={{ width: '100%', height: 140, objectFit: 'cover', display: 'block' }}
                      />
                      <div style={{ padding: '0.85rem 1rem' }}>
                        <div
                          style={{
                            fontWeight: 500,
                            fontSize: '0.9rem',
                            color: 'var(--rf-cream)',
                            textDecoration: 'underline',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {item.title}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.55rem', fontSize: '0.82rem', color: 'var(--rf-muted)' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Clock size={13} />
                            <span>{item.delivery_days} day delivery</span>
                          </span>
                          <span style={{ color: 'var(--rf-cream)', fontWeight: 600 }}>
                            From {formatLocalizedMoney(item.price, currentUser?.country)}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.7rem', paddingTop: '0.6rem', borderTop: '1px solid var(--rf-navy-border)' }}>
                          <span style={{ fontSize: '0.82rem', color: 'var(--rf-cream)' }}>{item.talent_name}</span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.82rem', color: 'var(--rf-cream)' }}>
                            <Star size={13} fill="#FDB022" color="#FDB022" />
                            <span>5.0</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Sticky Tier Card + Payment Protection */}
          <aside style={{ position: 'sticky', top: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div
              style={{
                background: 'var(--rf-bg-card)',
                border: '1px solid var(--rf-navy-border)',
                borderRadius: 14,
                padding: '1.35rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--rf-cream)' }}>
                  Select service tier
                </span>
                <a
                  href="#whats-included"
                  style={{
                    color: '#108a00',
                    fontSize: '0.84rem',
                    fontWeight: 500,
                    textDecoration: 'none',
                  }}
                >
                  Compare tiers
                </a>
              </div>

              {/* 3 Tier Radio Options */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: '0.5rem',
                  marginTop: '1rem',
                  paddingBottom: '1rem',
                  borderBottom: '1px solid var(--rf-navy-border)',
                }}
              >
                {tiers.map(t => {
                  const selected = t.key === selectedTierKey;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setSelectedTierKey(t.key)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: '0.25rem 0',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.35rem',
                        cursor: 'pointer',
                      }}
                    >
                      <span
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: '9999px',
                          border: selected ? '2px solid #108a00' : '1.5px solid var(--rf-muted)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {selected && (
                          <span
                            style={{
                              width: 10,
                              height: 10,
                              borderRadius: '9999px',
                              background: '#108a00',
                            }}
                          />
                        )}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--rf-muted)', fontWeight: selected ? 600 : 400 }}>
                        {t.label}
                      </span>
                      <span style={{ fontSize: '1.02rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        {formatLocalizedMoney(createMoney(t.priceUsd, 'USD'), currentUser?.country)}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Tier Offer Details */}
              <div style={{ marginTop: '1rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  {activeTier.offerTitle}
                </h3>
                <p style={{ margin: '0.3rem 0 0.9rem', fontSize: '0.86rem', color: 'var(--rf-muted)', lineHeight: 1.45 }}>
                  {activeTier.offerSubtitle}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.58rem', fontSize: '0.88rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--rf-cream)' }}>
                    <span>Delivery Time</span>
                    <span>{activeTier.deliveryDays} days</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--rf-cream)' }}>
                    <span>{renderTooltipLabel('Number of Revisions', 'side')}</span>
                    <span>{activeTier.revisions}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--rf-cream)' }}>
                    <span>{renderTooltipLabel('Number of Design Concepts', 'side')}</span>
                    <span>{activeTier.concepts}</span>
                  </div>
                  {activeTier.backSpine && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--rf-cream)' }}>
                      <span>{renderTooltipLabel('Back & Spine Designs', 'side')}</span>
                      <Check size={16} color="#108a00" />
                    </div>
                  )}
                  {activeTier.sourceFiles && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--rf-cream)' }}>
                      <span>{renderTooltipLabel('Source Files', 'side')}</span>
                      <Check size={16} color="#108a00" />
                    </div>
                  )}
                  {activeTier.mockup3d && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--rf-cream)' }}>
                      <span>{renderTooltipLabel('3D Mockup', 'side')}</span>
                      <Check size={16} color="#108a00" />
                    </div>
                  )}
                  {activeTier.jacketCover && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--rf-cream)' }}>
                      <span>{renderTooltipLabel('Jacket Cover', 'side')}</span>
                      <Check size={16} color="#108a00" />
                    </div>
                  )}
                  {activeTier.audiobookCover && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--rf-cream)' }}>
                      <span>{renderTooltipLabel('Audiobook Cover (ACX)', 'side')}</span>
                      <Check size={16} color="#108a00" />
                    </div>
                  )}
                </div>

                {/* Delivery Date */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.6rem',
                    marginTop: '1rem',
                    paddingTop: '0.9rem',
                    borderTop: '1px solid var(--rf-navy-border)',
                    fontSize: '0.84rem',
                  }}
                >
                  <Clock size={16} style={{ marginTop: 2, flexShrink: 0, color: 'var(--rf-cream)' }} />
                  <div>
                    <div style={{ fontWeight: 500, color: 'var(--rf-cream)' }}>
                      {activeTier.deliveryDays} days delivery &mdash; {deliveryDateLabel}
                    </div>
                    <div style={{ color: 'var(--rf-muted)', marginTop: '0.2rem' }}>
                      Revisions may occur after this date.
                    </div>
                  </div>
                </div>

                {/* Purchase Notice + Continue CTA */}
                {isOwnAccount && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.45rem',
                      marginTop: '0.95rem',
                      fontSize: '0.78rem',
                      color: 'var(--rf-muted)',
                      lineHeight: 1.4,
                    }}
                  >
                    <Info size={15} color="#ca8a04" style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>
                      Sorry, you cannot purchase projects in Project Catalog using{' '}
                      <button
                        type="button"
                        onClick={() => onNavigate('/settings')}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          color: 'var(--rf-cream)',
                          textDecoration: 'underline',
                          cursor: 'pointer',
                          fontSize: 'inherit',
                        }}
                      >
                        this account
                      </button>
                      .
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={isOwnAccount}
                  onClick={() => {
                    if (matchedTalent && onHire) {
                      onHire(matchedTalent, service);
                    } else {
                      onNavigate('/messages');
                    }
                  }}
                  style={{
                    width: '100%',
                    marginTop: '0.85rem',
                    padding: '0.7rem 1rem',
                    borderRadius: 9999,
                    border: 'none',
                    background: isOwnAccount ? 'var(--rf-bg-elevated)' : '#108a00',
                    color: isOwnAccount ? 'var(--rf-muted)' : '#ffffff',
                    fontWeight: 600,
                    fontSize: '0.92rem',
                    cursor: isOwnAccount ? 'not-allowed' : 'pointer',
                  }}
                >
                  Continue ({formatLocalizedMoney(createMoney(activeTier.priceUsd, 'USD'), currentUser?.country)})
                </button>
              </div>
            </div>

            {/* Refeir Payment Protection */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '0.35rem 0.25rem' }}>
              <ShieldCheck size={22} color="var(--rf-cream)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.94rem', color: 'var(--rf-cream)' }}>
                  Refeir Payment Protection
                </div>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.83rem', color: 'var(--rf-muted)', lineHeight: 1.45 }}>
                  Fund the project upfront. {firstName} gets paid once you are satisfied with the work.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* How it works Modal */}
      {showHowItWorksModal && (
        <div
          className="rf-ws-modal-backdrop"
          onClick={() => setShowHowItWorksModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="rf-ws-modal"
            onClick={e => e.stopPropagation()}
            style={{ width: 'min(100%, 480px)', maxWidth: 'calc(100vw - 1.5rem)', borderRadius: 14, padding: '1.5rem' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                How Refeir Project Catalog works
              </h3>
              <button
                type="button"
                onClick={() => setShowHowItWorksModal(false)}
                aria-label="Close"
                style={{ background: 'none', border: 'none', color: 'var(--rf-cream)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>
            <ol style={{ margin: '1rem 0 0', paddingLeft: '1.25rem', color: 'var(--rf-muted)', fontSize: '0.9rem', lineHeight: 1.65 }}>
              <li>Choose a fixed-scope tier (Starter, Standard, or Advanced) with transparent pricing.</li>
              <li>Fund the milestone in Refeir Escrow and submit your project requirements.</li>
              <li>Review the delivery, request included revisions, and release payment only when satisfied.</li>
            </ol>
          </div>
        </div>
      )}

      {/* Share Project Modal */}
      {showShareModal && (
        <div
          className="rf-ws-modal-backdrop"
          onClick={() => setShowShareModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-project-modal-title"
        >
          <div
            className="rf-ws-modal"
            onClick={e => e.stopPropagation()}
            style={{
              width: 'min(100%, 540px)',
              maxWidth: 'calc(100vw - 1.5rem)',
              borderRadius: 16,
              padding: '1.75rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                aria-label="Close"
                style={{ background: 'none', border: 'none', color: 'var(--rf-cream)', cursor: 'pointer', padding: 2 }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <div
                style={{
                  width: 68,
                  height: 54,
                  borderRadius: 12,
                  background: 'rgba(16, 138, 0, 0.1)',
                  border: '1px solid rgba(16, 138, 0, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#108a00',
                  marginBottom: '1rem',
                }}
              >
                <Send size={26} />
              </div>

              <h3
                id="share-project-modal-title"
                style={{ margin: 0, fontSize: 'clamp(1.25rem, 2.5vw, 1.5rem)', fontWeight: 600, color: 'var(--rf-cream)' }}
              >
                Share this project with others
              </h3>
              <p style={{ margin: '0.45rem 0 0', fontSize: '0.88rem', color: 'var(--rf-muted)', lineHeight: 1.5 }}>
                Spread the word about this Refeir project on your social media accounts.
              </p>
            </div>

            <div style={{ marginTop: '1.35rem' }}>
              <label
                htmlFor="share-project-tier-select"
                style={{ display: 'block', fontSize: '0.86rem', fontWeight: 500, color: 'var(--rf-cream)', marginBottom: '0.4rem' }}
              >
                Shared Project Tier
              </label>
              <select
                id="share-project-tier-select"
                value={shareTier}
                onChange={e => setShareTier(e.target.value as TierKey)}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.85rem',
                  borderRadius: 8,
                  border: '1px solid var(--rf-navy-border)',
                  background: 'var(--rf-bg-card)',
                  color: 'var(--rf-cream)',
                  fontSize: '0.9rem',
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                }}
              >
                <option value="starter">Starter</option>
                <option value="standard">Standard</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            {/* 4 Circular Green-Outlined Social Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
              {(() => {
                const shareUrl = `${window.location.href.split('?')[0]}?tier=${shareTier}`;
                const encodedUrl = encodeURIComponent(shareUrl);
                const encodedTitle = encodeURIComponent(service?.title || 'Refeir Project');
                const btnStyle: React.CSSProperties = {
                  width: 38,
                  height: 38,
                  borderRadius: '9999px',
                  border: '1.5px solid #108a00',
                  background: 'transparent',
                  color: '#108a00',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                };
                return (
                  <>
                    <button
                      type="button"
                      style={btnStyle}
                      aria-label="Share on Facebook"
                      onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, '_blank', 'noopener,noreferrer')}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      style={btnStyle}
                      aria-label="Share on LinkedIn"
                      onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, '_blank', 'noopener,noreferrer')}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      style={btnStyle}
                      aria-label="Share on X"
                      onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`, '_blank', 'noopener,noreferrer')}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      style={btnStyle}
                      aria-label="Copy project link"
                      onClick={() => {
                        try {
                          navigator.clipboard?.writeText(shareUrl);
                        } catch {}
                        showToast('Project link copied', `Copied ${shareTier} tier link to clipboard.`, 'SUCCESS');
                        setShowShareModal(false);
                      }}
                    >
                      <Link2 size={16} />
                    </button>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .rf-proj-detail-grid {
            grid-template-columns: minmax(0, 1fr) !important;
          }
        }
      `}</style>
    </div>
  );
};
