import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileSignature,
  Globe,
  Heart,
  History,
  MoreHorizontal,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Tag,
  TrendingUp,
  UserCheck,
  X,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

interface ClientTalentsPageProps {
  onNavigate: (path: string) => void;
}

type TalentsSection =
  | 'DISCOVER'
  | 'SAVED_TALENT'
  | 'SAVED_PROJECTS'
  | 'YOUR_HIRES'
  | 'COMPANY_HIRES'
  | 'DIRECT_CONTRACTS'
  | 'RECENTLY_VIEWED';

const SECTION_META: Record<
  TalentsSection,
  { title: string; subtitle: string; emptyLine: string; ctaLabel: string; ctaPath: string }
> = {
  DISCOVER: {
    title: 'Discover',
    subtitle: 'Tailored talent matches to help you hire the right person faster',
    emptyLine: '',
    ctaLabel: 'Find Talent',
    ctaPath: '/marketplace',
  },
  SAVED_TALENT: {
    title: 'Saved talent',
    subtitle: "Look up people you've saved",
    emptyLine: "You haven't saved anyone yet. Start saving to help you remember talent that caught your eye.",
    ctaLabel: 'Find Talent',
    ctaPath: '/marketplace',
  },
  SAVED_PROJECTS: {
    title: 'Saved projects',
    subtitle: 'Ready-to-buy projects to help you get work done fast',
    emptyLine: "You haven't saved any projects yet. Explore ready-to-buy services from vetted African specialists.",
    ctaLabel: 'Browse Services',
    ctaPath: '/marketplace',
  },
  YOUR_HIRES: {
    title: 'Your hires',
    subtitle: 'Freelancers and agencies you have hired',
    emptyLine: "You don't have any hires yet. Post a job or invite top-rated talent to get started.",
    ctaLabel: 'Post a Job',
    ctaPath: '/post-job',
  },
  COMPANY_HIRES: {
    title: 'Company hires',
    subtitle: "Explore your company's hires",
    emptyLine: 'No one at your company has hired anyone yet. Add teammates to help you hire faster.',
    ctaLabel: 'Add Teammates to Company',
    ctaPath: '/settings',
  },
  DIRECT_CONTRACTS: {
    title: 'Direct contracts',
    subtitle: 'Escrow-protected contracts with your own network',
    emptyLine: 'No direct contracts yet. Create a direct contract with any talent in seconds.',
    ctaLabel: 'Create Direct Contract',
    ctaPath: '/orders?tab=direct',
  },
  RECENTLY_VIEWED: {
    title: 'Recently viewed',
    subtitle: 'Profiles you recently checked out',
    emptyLine: 'You have not viewed any talent profiles in this session yet.',
    ctaLabel: 'Discover Talent',
    ctaPath: '/marketplace',
  },
};

export const ClientTalentsPage: React.FC<ClientTalentsPageProps> = ({ onNavigate }) => {
  const getInitialSection = (): TalentsSection => {
    try {
      const tab = new URLSearchParams(window.location.search).get('tab');
      if (tab === 'discover') return 'DISCOVER';
      if (tab === 'hired') return 'YOUR_HIRES';
      if (tab === 'company') return 'COMPANY_HIRES';
      if (tab === 'direct') return 'DIRECT_CONTRACTS';
      if (tab === 'recent') return 'RECENTLY_VIEWED';
      if (tab === 'projects') return 'SAVED_PROJECTS';
      return 'SAVED_TALENT';
    } catch {
      return 'SAVED_TALENT';
    }
  };

  const { servicesList, talentList } = useMarketplace();
  const [activeSection, setActiveSection] = useState<TalentsSection>(getInitialSection);
  const [customLists, setCustomLists] = useState<string[]>([]);
  const [activeCustomList, setActiveCustomList] = useState<string | null>(null);
  const [creatingList, setCreatingList] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [savedProjectSearch, setSavedProjectSearch] = useState('');
  const [removedProjectIds, setRemovedProjectIds] = useState<string[]>([]);
  const [projectPageSize, setProjectPageSize] = useState(25);
  const [expandedBioIds, setExpandedBioIds] = useState<string[]>([]);
  const [expandedCategory, setExpandedCategory] = useState<string>('Accounting & Consulting');
  const [savedDiscoverIds, setSavedDiscoverIds] = useState<string[]>([]);
  const projectsCarouselRef = useRef<HTMLDivElement | null>(null);
  const recentCarouselRef = useRef<HTMLDivElement | null>(null);
  const checkoutCarouselRef = useRef<HTMLDivElement | null>(null);

  const scrollProjectsCarousel = (direction: 'left' | 'right') => {
    const el = projectsCarouselRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction === 'right' ? step : -step, behavior: 'smooth' });
  };

  const scrollRecentCarousel = (direction: 'left' | 'right') => {
    const el = recentCarouselRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction === 'right' ? step : -step, behavior: 'smooth' });
  };

  const scrollCheckoutCarousel = (direction: 'left' | 'right') => {
    const el = checkoutCarouselRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction === 'right' ? step : -step, behavior: 'smooth' });
  };

  const savedProjects = useMemo(() => {
    const base =
      servicesList.length > 0
        ? servicesList.slice(0, 1).map(s => ({
            id: s.id,
            title: s.title,
            priceLabel: 'From $53.00',
            deliveryLabel: `${s.delivery_days || 4} day delivery`,
            talentName: s.talent_name || 'Tamunotonye T.',
            avatarUrl: s.talent_avatar || '',
            thumbUrl: '',
          }))
        : [
            {
              id: 'saved-proj-1',
              title: 'You will get a fantastic book cover design that catches the eyes of your audience.',
              priceLabel: 'From $53.00',
              deliveryLabel: '4 day delivery',
              talentName: 'Tamunotonye T.',
              avatarUrl: '',
              thumbUrl: '',
            },
          ];

    const q = savedProjectSearch.trim().toLowerCase();
    return base
      .filter(p => !removedProjectIds.includes(p.id))
      .filter(p => (!q ? true : `${p.title} ${p.talentName}`.toLowerCase().includes(q)));
  }, [servicesList, savedProjectSearch, removedProjectIds]);

  useEffect(() => {
    const sync = () => setActiveSection(getInitialSection());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const selectSection = (sec: TalentsSection) => {
    setActiveCustomList(null);
    setActiveSection(sec);
  };

  const meta = activeCustomList
    ? {
        title: activeCustomList,
        subtitle: `Talent saved to "${activeCustomList}"`,
        emptyLine: `You haven't added anyone to "${activeCustomList}" yet. Save talent from the marketplace to organize your shortlist.`,
        ctaLabel: 'Find Talent',
        ctaPath: '/marketplace',
      }
    : SECTION_META[activeSection];

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    if (!customLists.includes(trimmed)) {
      setCustomLists(prev => [...prev, trimmed]);
    }
    setActiveCustomList(trimmed);
    setNewListName('');
    setCreatingList(false);
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 72px)',
        background: 'var(--rf-navy)',
        color: 'var(--rf-cream)',
        padding: 'clamp(1.25rem, 3vw, 2.25rem) clamp(1rem, 3vw, 2.5rem) 3.5rem',
      }}
    >
      <div className="rf-talents-layout">
        {/* Left Sidebar */}
        <aside style={{ minWidth: 0, maxWidth: '100%' }}>
          <nav aria-label="Talents navigation" style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <button
              type="button"
              onClick={() => selectSection('DISCOVER')}
              style={{
                border: 0,
                background: !activeCustomList && activeSection === 'DISCOVER' ? 'var(--rf-bg-deep)' : 'transparent',
                color: 'var(--rf-cream)',
                padding: '0.55rem 0.75rem',
                borderRadius: '10px',
                fontFamily: 'inherit',
                fontSize: '0.92rem',
                fontWeight: !activeCustomList && activeSection === 'DISCOVER' ? 600 : 500,
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Globe size={16} strokeWidth={1.8} />
              <span>Discover</span>
            </button>

            {(
              [
                { id: 'YOUR_HIRES', label: 'Your hires', icon: Briefcase },
                { id: 'COMPANY_HIRES', label: 'Company hires', icon: Building2 },
                { id: 'DIRECT_CONTRACTS', label: 'Direct contracts', icon: FileSignature },
                { id: 'RECENTLY_VIEWED', label: 'Recently viewed', icon: History },
              ] as const
            ).map(item => {
              const Icon = item.icon;
              const isActive = !activeCustomList && activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSection(item.id)}
                  style={{
                    border: 0,
                    background: isActive ? 'var(--rf-bg-deep)' : 'transparent',
                    color: 'var(--rf-cream)',
                    padding: '0.55rem 0.75rem',
                    borderRadius: '10px',
                    fontFamily: 'inherit',
                    fontSize: '0.92rem',
                    fontWeight: isActive ? 600 : 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <Icon size={16} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Your lists */}
          <div style={{ marginTop: '1.6rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 0.75rem',
                marginBottom: '0.6rem',
              }}
            >
              <span style={{ fontSize: '0.98rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                Your lists
              </span>
              <button
                type="button"
                aria-label="Create new list"
                onClick={() => setCreatingList(v => !v)}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  border: '1.5px solid #108a00',
                  background: 'transparent',
                  color: '#108a00',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Plus size={15} />
              </button>
            </div>

            {creatingList && (
              <form
                onSubmit={handleCreateList}
                style={{
                  display: 'flex',
                  gap: '0.4rem',
                  padding: '0 0.5rem 0.65rem',
                }}
              >
                <input
                  type="text"
                  value={newListName}
                  onChange={e => setNewListName(e.target.value)}
                  placeholder="List name"
                  aria-label="New list name"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: '0.4rem 0.6rem',
                    borderRadius: '8px',
                    border: '1px solid var(--rf-navy-border)',
                    background: 'var(--rf-bg-card)',
                    color: 'var(--rf-cream)',
                    fontSize: '16px',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    border: 0,
                    borderRadius: '8px',
                    background: '#108a00',
                    color: '#ffffff',
                    padding: '0.4rem 0.65rem',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Add
                </button>
              </form>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <button
                type="button"
                onClick={() => selectSection('SAVED_TALENT')}
                style={{
                  border: 0,
                  background: !activeCustomList && activeSection === 'SAVED_TALENT' ? 'var(--rf-bg-deep)' : 'transparent',
                  color: 'var(--rf-cream)',
                  padding: '0.58rem 0.75rem',
                  borderRadius: '10px',
                  fontFamily: 'inherit',
                  fontSize: '0.92rem',
                  fontWeight: !activeCustomList && activeSection === 'SAVED_TALENT' ? 600 : 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <Heart size={15} fill={!activeCustomList && activeSection === 'SAVED_TALENT' ? 'currentColor' : 'none'} />
                <span>Saved talent</span>
              </button>

              <button
                type="button"
                onClick={() => selectSection('SAVED_PROJECTS')}
                style={{
                  border: 0,
                  background: !activeCustomList && activeSection === 'SAVED_PROJECTS' ? 'var(--rf-bg-deep)' : 'transparent',
                  color: 'var(--rf-cream)',
                  padding: '0.58rem 0.75rem',
                  borderRadius: '10px',
                  fontFamily: 'inherit',
                  fontSize: '0.92rem',
                  fontWeight: !activeCustomList && activeSection === 'SAVED_PROJECTS' ? 600 : 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <Tag size={15} />
                <span>Saved projects</span>
              </button>

              {customLists.map(name => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setActiveCustomList(name)}
                  style={{
                    border: 0,
                    background: activeCustomList === name ? 'var(--rf-bg-deep)' : 'transparent',
                    color: 'var(--rf-cream)',
                    padding: '0.58rem 0.75rem',
                    borderRadius: '10px',
                    fontFamily: 'inherit',
                    fontSize: '0.92rem',
                    fontWeight: activeCustomList === name ? 600 : 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <Heart size={15} />
                  <span>{name}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <section style={{ minWidth: 0, maxWidth: '100%' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1.5rem',
            }}
          >
            <div>
              <h1
                style={{
                  margin: '0 0 0.3rem',
                  fontSize: 'clamp(1.45rem, 1.2rem + 0.9vw, 1.85rem)',
                  fontWeight: 600,
                  letterSpacing: '-0.02em',
                }}
              >
                {meta.title}
              </h1>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--rf-slate-400)' }}>
                {meta.subtitle}
              </p>
            </div>

            {!activeCustomList && activeSection === 'COMPANY_HIRES' && (
              <button
                type="button"
                disabled
                style={{
                  border: 0,
                  borderRadius: '999px',
                  background: '#e2e8f0',
                  color: '#94a3b8',
                  fontFamily: 'inherit',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  padding: '0.52rem 1.2rem',
                  cursor: 'not-allowed',
                }}
              >
                Share list
              </button>
            )}
          </div>

          {!activeCustomList && activeSection === 'DISCOVER' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2.4rem' }}>
              {/* 1. Talent skilled in Graphic Design */}
              <div>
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
                    <h2 style={{ margin: '0 0 0.2rem', fontSize: '1.25rem', fontWeight: 600 }}>
                      Talent skilled in Graphic Design
                    </h2>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--rf-slate-400)' }}>
                      Based on your{' '}
                      <button
                        type="button"
                        onClick={() => onNavigate('/post-job')}
                        style={{
                          border: 0,
                          background: 'transparent',
                          padding: 0,
                          color: 'var(--rf-cream)',
                          textDecoration: 'underline',
                          cursor: 'pointer',
                          font: 'inherit',
                        }}
                      >
                        job post
                      </button>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/marketplace')}
                    style={{
                      border: '1px solid var(--rf-navy-border)',
                      borderRadius: '999px',
                      background: 'var(--rf-bg-card)',
                      color: 'var(--rf-cream)',
                      padding: '0.45rem 0.95rem',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      cursor: 'pointer',
                    }}
                  >
                    <Search size={14} />
                    <span>See more like this</span>
                  </button>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 215px), 1fr))',
                    gap: '0.95rem',
                  }}
                >
                  {(talentList.length >= 3
                    ? talentList.slice(0, 3).map((t, i) => ({
                        id: t.id,
                        name: t.full_name,
                        headline: t.headline,
                        avatarUrl: t.avatar_url || '',
                        rate: '$10.00/hr',
                        earned: i === 0 ? '$20 earned' : i === 1 ? '$700+ earned' : '$30K+ earned',
                        badge: i === 2 ? '100% Job Success' : '',
                      }))
                    : [
                        { id: 'd-1', name: 'Dominick O.', headline: 'Copywriter | Academic Writer', avatarUrl: '', rate: '$10.00/hr', earned: '$20 earned', badge: '' },
                        { id: 'd-2', name: 'Adnan K.', headline: 'Graphic Design Expert / Logo', avatarUrl: '', rate: '$10.00/hr', earned: '$700+ earned', badge: '' },
                        { id: 'd-3', name: 'Ana N.', headline: 'eCommerce Assistant / Brand', avatarUrl: '', rate: '$10.00/hr', earned: '$30K+ earned', badge: '100% Job Success' },
                      ]
                  ).map(card => {
                    const isSaved = savedDiscoverIds.includes(card.id);
                    return (
                      <div
                        key={card.id}
                        style={{
                          background: 'var(--rf-bg-card)',
                          border: '1px solid var(--rf-navy-border)',
                          borderRadius: '14px',
                          padding: '1rem',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.8rem',
                          minWidth: 0,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                          <div
                            style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '50%',
                              background: '#ecfdf5',
                              color: '#108a00',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '0.9rem',
                              overflow: 'hidden',
                              flexShrink: 0,
                            }}
                          >
                            {card.avatarUrl ? (
                              <img src={card.avatarUrl} alt={card.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              card.name.charAt(0).toUpperCase()
                            )}
                          </div>
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <button
                              type="button"
                              onClick={() => onNavigate(`/talent/${card.id}`)}
                              style={{
                                border: 0,
                                background: 'transparent',
                                padding: 0,
                                textAlign: 'left',
                                fontFamily: 'inherit',
                                fontSize: '0.9rem',
                                fontWeight: 600,
                                color: '#108a00',
                                cursor: 'pointer',
                                display: 'block',
                                maxWidth: '100%',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {card.name}
                            </button>
                            <div
                              style={{
                                fontSize: '0.78rem',
                                color: 'var(--rf-slate-400)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {card.headline}
                            </div>
                          </div>
                          <button
                            type="button"
                            aria-label="Save talent"
                            onClick={() =>
                              setSavedDiscoverIds(prev =>
                                prev.includes(card.id) ? prev.filter(x => x !== card.id) : [...prev, card.id]
                              )
                            }
                            style={{
                              border: 0,
                              background: 'transparent',
                              color: isSaved ? '#108a00' : 'var(--rf-cream)',
                              cursor: 'pointer',
                              padding: '0.15rem',
                              flexShrink: 0,
                            }}
                          >
                            <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />
                          </button>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                          <span style={{ fontWeight: 600 }}>{card.rate}</span>
                          <span style={{ color: 'var(--rf-slate-400)' }}>{card.earned}</span>
                        </div>
                        {card.badge && (
                          <div style={{ fontSize: '0.76rem', color: 'var(--rf-slate-300)', fontWeight: 500 }}>
                            {card.badge}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. Recently viewed */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    marginBottom: '1rem',
                  }}
                >
                  <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>Recently viewed</h2>
                  <button
                    type="button"
                    onClick={() => selectSection('RECENTLY_VIEWED')}
                    style={{
                      border: '1px solid var(--rf-navy-border)',
                      borderRadius: '999px',
                      background: 'var(--rf-bg-card)',
                      color: 'var(--rf-cream)',
                      padding: '0.45rem 0.95rem',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      cursor: 'pointer',
                    }}
                  >
                    <Search size={14} />
                    <span>See all recently viewed</span>
                  </button>
                </div>

                <div style={{ position: 'relative' }}>
                  <button
                    type="button"
                    aria-label="Scroll recently viewed left"
                    onClick={() => scrollRecentCarousel('left')}
                    style={{
                      position: 'absolute',
                      left: '-0.45rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      zIndex: 3,
                      width: '34px',
                      height: '34px',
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
                    <ChevronLeft size={17} />
                  </button>

                  <div
                    ref={recentCarouselRef}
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
                    {(talentList.length >= 2
                      ? talentList.slice(0, 2).map((t, i) => ({
                          id: `drv-${t.id}`,
                          name: t.full_name,
                          headline: t.headline,
                          avatarUrl: t.avatar_url || '',
                          rate: i === 0 ? '$15.00/hr' : '$10.00/hr',
                          earned: i === 0 ? '$86 earned' : '$1.4k earned',
                          skills: i === 0 ? ['Brand Identity', 'UI/UX', 'Figma'] : ['Full Stack', 'React', 'Node.js'],
                          rating: i === 0 ? '5.0' : '4.9',
                          viewedLabel: i === 0 ? 'Viewed 2h ago' : 'Viewed yesterday',
                        }))
                      : [
                          {
                            id: 'drv-1',
                            name: 'Amaka Nwosu',
                            headline: 'Senior Product Designer & Design Systems',
                            avatarUrl: '',
                            rate: '$15.00/hr',
                            earned: '$86 earned',
                            skills: ['Brand Identity', 'UI/UX', 'Figma'],
                            rating: '5.0',
                            viewedLabel: 'Viewed 2h ago',
                          },
                          {
                            id: 'drv-2',
                            name: 'Kwame Mensah',
                            headline: 'Senior Full Stack & Cloud Systems',
                            avatarUrl: '',
                            rate: '$10.00/hr',
                            earned: '$1.4k earned',
                            skills: ['Full Stack', 'React', 'Node.js'],
                            rating: '4.9',
                            viewedLabel: 'Viewed yesterday',
                          },
                        ]
                    ).map(card => {
                      const isSaved = savedDiscoverIds.includes(card.id);
                      return (
                        <div
                          key={card.id}
                          style={{
                            flex: '0 0 min(275px, calc(100% - 1.5rem))',
                            scrollSnapAlign: 'start',
                            background: 'var(--rf-bg-card)',
                            border: '1px solid var(--rf-navy-border)',
                            borderRadius: '14px',
                            padding: '1rem',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            gap: '0.85rem',
                            minWidth: 0,
                          }}
                        >
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                              <div style={{ position: 'relative', flexShrink: 0 }}>
                                <div
                                  style={{
                                    width: '44px',
                                    height: '44px',
                                    borderRadius: '50%',
                                    background: '#ecfdf5',
                                    color: '#108a00',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 700,
                                    overflow: 'hidden',
                                  }}
                                >
                                  {card.avatarUrl ? (
                                    <img src={card.avatarUrl} alt={card.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                  ) : (
                                    card.name.charAt(0).toUpperCase()
                                  )}
                                </div>
                                <span
                                  style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '10px',
                                    height: '10px',
                                    borderRadius: '50%',
                                    background: '#10b981',
                                    border: '2px solid var(--rf-bg-card)',
                                  }}
                                />
                              </div>

                              <div style={{ minWidth: 0, flex: 1 }}>
                                <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#108a00', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {card.name}
                                </div>
                                <div style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {card.headline}
                                </div>
                              </div>

                              <button
                                type="button"
                                aria-label={isSaved ? 'Remove saved talent' : 'Save talent'}
                                onClick={() =>
                                  setSavedDiscoverIds(prev =>
                                    prev.includes(card.id) ? prev.filter(id => id !== card.id) : [...prev, card.id]
                                  )
                                }
                                style={{
                                  border: 0,
                                  background: 'transparent',
                                  color: isSaved ? '#ef4444' : 'var(--rf-cream)',
                                  padding: '0.15rem',
                                  cursor: 'pointer',
                                  flexShrink: 0,
                                }}
                              >
                                <Heart size={16} fill={isSaved ? '#ef4444' : 'none'} />
                              </button>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                              <span style={{ fontWeight: 600, color: 'var(--rf-cream)' }}>{card.rate}</span>
                              <span style={{ color: 'var(--rf-slate-400)' }}>{card.earned}</span>
                            </div>

                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                              {card.skills.map(skill => (
                                <span
                                  key={skill}
                                  style={{
                                    fontSize: '0.72rem',
                                    padding: '0.18rem 0.55rem',
                                    borderRadius: '999px',
                                    background: 'var(--rf-bg-deep)',
                                    border: '1px solid var(--rf-navy-border)',
                                    color: 'var(--rf-slate-300)',
                                  }}
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div
                            style={{
                              paddingTop: '0.6rem',
                              borderTop: '1px solid var(--rf-navy-border)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              fontSize: '0.75rem',
                              color: 'var(--rf-slate-400)',
                            }}
                          >
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Star size={12} fill="#eab308" color="#eab308" />
                              <strong style={{ color: 'var(--rf-cream)' }}>{card.rating}</strong>
                            </span>
                            <span>{card.viewedLabel}</span>
                          </div>
                        </div>
                      );
                    })}

                    {/* Video & Audio Consultation Card */}
                    {(() => {
                      const consultId = 'drv-consultation';
                      const isSaved = savedDiscoverIds.includes(consultId);
                      const hostTalent = talentList[0];
                      const hostName = hostTalent?.full_name || 'Amaka Nwosu';
                      const hostAvatar = hostTalent?.avatar_url || '';
                      return (
                        <div
                          style={{
                            flex: '0 0 min(275px, calc(100% - 1.5rem))',
                            scrollSnapAlign: 'start',
                            background: 'var(--rf-bg-card)',
                            border: '1px solid var(--rf-navy-border)',
                            borderRadius: '14px',
                            overflow: 'hidden',
                            display: 'flex',
                            flexDirection: 'column',
                            minWidth: 0,
                          }}
                        >
                          <div
                            style={{
                              height: '132px',
                              position: 'relative',
                              overflow: 'hidden',
                              background: 'var(--rf-bg-deep)',
                            }}
                          >
                            <img
                              src="/images/consultation-preview.jpg"
                              alt="Video & Audio Consultation"
                              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            />
                            <div
                              style={{
                                position: 'absolute',
                                inset: 0,
                                background: 'linear-gradient(to top, rgba(15, 23, 42, 0.45) 0%, rgba(15, 23, 42, 0) 50%)',
                                pointerEvents: 'none',
                              }}
                            />
                            <span
                              style={{
                                position: 'absolute',
                                left: '0.6rem',
                                bottom: '0.55rem',
                                background: 'rgba(15, 23, 42, 0.72)',
                                backdropFilter: 'blur(6px)',
                                color: '#ffffff',
                                fontSize: '0.7rem',
                                fontWeight: 600,
                                padding: '0.2rem 0.55rem',
                                borderRadius: '999px',
                              }}
                            >
                              1:1 Consultation
                            </span>
                            <button
                              type="button"
                              aria-label={isSaved ? 'Remove saved consultation' : 'Save consultation'}
                              onClick={() =>
                                setSavedDiscoverIds(prev =>
                                  prev.includes(consultId) ? prev.filter(id => id !== consultId) : [...prev, consultId]
                                )
                              }
                              style={{
                                position: 'absolute',
                                top: '0.55rem',
                                right: '0.55rem',
                                width: '30px',
                                height: '30px',
                                borderRadius: '50%',
                                border: 0,
                                background: '#ffffff',
                                color: isSaved ? '#ef4444' : '#0f172a',
                                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.16)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <Heart size={14} fill={isSaved ? '#ef4444' : 'none'} />
                            </button>
                          </div>

                          <div style={{ padding: '0.75rem 0.9rem 0.65rem', display: 'flex', flexDirection: 'column', gap: '0.45rem', flex: 1 }}>
                            <button
                              type="button"
                              onClick={() => selectSection('RECENTLY_VIEWED')}
                              style={{
                                border: 0,
                                background: 'transparent',
                                padding: 0,
                                textAlign: 'left',
                                fontFamily: 'inherit',
                                fontSize: '0.86rem',
                                fontWeight: 600,
                                color: 'var(--rf-cream)',
                                textDecoration: 'underline',
                                textUnderlineOffset: '2px',
                                cursor: 'pointer',
                              }}
                            >
                              Video &amp; Audio Consultation
                            </button>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--rf-slate-400)' }}>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                <Clock size={12} /> 3 day delivery
                              </span>
                              <span style={{ color: 'var(--rf-cream)', fontWeight: 600 }}>From $10</span>
                            </div>
                          </div>

                          <div
                            style={{
                              padding: '0.55rem 0.9rem',
                              borderTop: '1px solid var(--rf-navy-border)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '0.5rem',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
                              <div style={{ position: 'relative', flexShrink: 0 }}>
                                <div
                                  style={{
                                    width: '28px',
                                    height: '28px',
                                    borderRadius: '50%',
                                    background: '#ecfdf5',
                                    color: '#108a00',
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    overflow: 'hidden',
                                  }}
                                >
                                  {hostAvatar ? (
                                    <img src={hostAvatar} alt={hostName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                  ) : (
                                    hostName.charAt(0).toUpperCase()
                                  )}
                                </div>
                                <span
                                  style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '8px',
                                    height: '8px',
                                    borderRadius: '50%',
                                    background: '#10b981',
                                    border: '1.5px solid var(--rf-bg-card)',
                                  }}
                                />
                              </div>
                              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--rf-cream)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {hostName}
                              </span>
                            </div>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.2rem',
                                fontSize: '0.68rem',
                                fontWeight: 600,
                                color: '#2563eb',
                                background: 'rgba(37, 99, 235, 0.1)',
                                padding: '0.12rem 0.45rem',
                                borderRadius: '999px',
                                flexShrink: 0,
                              }}
                            >
                              <Award size={10} />
                              Top Rated
                            </span>
                          </div>
                        </div>
                      );
                    })()}

                    {/* 4th peeking card for carousel depth */}
                    {(() => {
                      const extraId = 'drv-extra';
                      const isSaved = savedDiscoverIds.includes(extraId);
                      return (
                        <div
                          style={{
                            flex: '0 0 min(275px, calc(100% - 1.5rem))',
                            scrollSnapAlign: 'start',
                            background: 'var(--rf-bg-card)',
                            border: '1px solid var(--rf-navy-border)',
                            borderRadius: '14px',
                            padding: '1rem',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            gap: '0.85rem',
                            minWidth: 0,
                          }}
                        >
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                              <div style={{ position: 'relative', flexShrink: 0 }}>
                                <div
                                  style={{
                                    width: '44px',
                                    height: '44px',
                                    borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
                                    color: '#ffffff',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 700,
                                  }}
                                >
                                  ZN
                                </div>
                                <span
                                  style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '10px',
                                    height: '10px',
                                    borderRadius: '50%',
                                    background: '#10b981',
                                    border: '2px solid var(--rf-bg-card)',
                                  }}
                                />
                              </div>
                              <div style={{ minWidth: 0, flex: 1 }}>
                                <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#108a00', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  Zainab N.
                                </div>
                                <div style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  Motion Designer &amp; Brand Strategist
                                </div>
                              </div>
                              <button
                                type="button"
                                aria-label={isSaved ? 'Remove saved talent' : 'Save talent'}
                                onClick={() =>
                                  setSavedDiscoverIds(prev =>
                                    prev.includes(extraId) ? prev.filter(id => id !== extraId) : [...prev, extraId]
                                  )
                                }
                                style={{
                                  border: 0,
                                  background: 'transparent',
                                  color: isSaved ? '#ef4444' : 'var(--rf-cream)',
                                  padding: '0.15rem',
                                  cursor: 'pointer',
                                  flexShrink: 0,
                                }}
                              >
                                <Heart size={16} fill={isSaved ? '#ef4444' : 'none'} />
                              </button>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                              <span style={{ fontWeight: 600, color: 'var(--rf-cream)' }}>$24.00/hr</span>
                              <span style={{ color: 'var(--rf-slate-400)' }}>$3.2k earned</span>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                              {['Motion', 'After Effects', 'Branding'].map(skill => (
                                <span
                                  key={skill}
                                  style={{
                                    fontSize: '0.72rem',
                                    padding: '0.18rem 0.55rem',
                                    borderRadius: '999px',
                                    background: 'var(--rf-bg-deep)',
                                    border: '1px solid var(--rf-navy-border)',
                                    color: 'var(--rf-slate-300)',
                                  }}
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div
                            style={{
                              paddingTop: '0.6rem',
                              borderTop: '1px solid var(--rf-navy-border)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              fontSize: '0.75rem',
                              color: 'var(--rf-slate-400)',
                            }}
                          >
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Star size={12} fill="#eab308" color="#eab308" />
                              <strong style={{ color: 'var(--rf-cream)' }}>4.9</strong>
                            </span>
                            <span>Viewed 3 days ago</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <button
                    type="button"
                    aria-label="Scroll recently viewed right"
                    onClick={() => scrollRecentCarousel('right')}
                    style={{
                      position: 'absolute',
                      right: '-0.45rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      zIndex: 3,
                      width: '34px',
                      height: '34px',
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
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>

              {/* 3. Talent to check out */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    marginBottom: '1rem',
                  }}
                >
                  <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>Talent to check out</h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('/marketplace')}
                    style={{
                      border: '1px solid var(--rf-navy-border)',
                      borderRadius: '999px',
                      background: 'var(--rf-bg-card)',
                      color: 'var(--rf-cream)',
                      padding: '0.45rem 0.95rem',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      cursor: 'pointer',
                    }}
                  >
                    <Search size={14} />
                    <span>See more like this</span>
                  </button>
                </div>

                <div style={{ position: 'relative' }}>
                  <button
                    type="button"
                    aria-label="Scroll talent to check out left"
                    onClick={() => scrollCheckoutCarousel('left')}
                    style={{
                      position: 'absolute',
                      left: '-0.45rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      zIndex: 3,
                      width: '34px',
                      height: '34px',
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
                    <ChevronLeft size={17} />
                  </button>

                  <div
                    ref={checkoutCarouselRef}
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
                    {[
                      {
                        id: 'tco-1',
                        name: 'Eslam M.',
                        initials: 'EM',
                        avatarBg: 'linear-gradient(135deg, #334155, #64748b)',
                        ringColor: '#d946ef',
                        headline: 'Documentary & Storytelling...',
                        rate: '$20.00/hr',
                        earned: '$4K+ earned',
                        jobSuccess: '100% Job Success',
                        topRatedPlus: false,
                      },
                      {
                        id: 'tco-2',
                        name: 'Kostyantyn B.',
                        initials: 'KB',
                        avatarBg: 'linear-gradient(135deg, #0f172a, #1e3a8a)',
                        ringColor: 'transparent',
                        headline: 'Video Editor & Motion Desi...',
                        rate: '$50.00/hr',
                        earned: '',
                        jobSuccess: '100% Job Success',
                        topRatedPlus: true,
                      },
                      {
                        id: 'tco-3',
                        name: 'Chris G.',
                        initials: 'CG',
                        avatarBg: 'linear-gradient(135deg, #475569, #94a3b8)',
                        ringColor: '#f97316',
                        headline: 'Top Rated UI/UX Designer |...',
                        rate: '$15.00/hr',
                        earned: '$10K+ earned',
                        jobSuccess: '100% Job Success',
                        topRatedPlus: false,
                      },
                      {
                        id: 'tco-4',
                        name: 'Sanusi S.',
                        initials: 'SS',
                        avatarBg: 'linear-gradient(135deg, #065f46, #10b981)',
                        ringColor: '#10b981',
                        headline: 'Product / UIUX Designer...',
                        rate: '$25.00/hr',
                        earned: '$1K+ earned',
                        jobSuccess: '100% Job Success',
                        topRatedPlus: true,
                      },
                    ].map(card => {
                      const isSaved = savedDiscoverIds.includes(card.id);
                      return (
                        <div
                          key={card.id}
                          style={{
                            flex: '0 0 min(295px, calc(100% - 1.5rem))',
                            scrollSnapAlign: 'start',
                            background: 'var(--rf-bg-card)',
                            border: '1px solid var(--rf-navy-border)',
                            borderRadius: '14px',
                            padding: '1.05rem',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            gap: '0.85rem',
                            minWidth: 0,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.7rem' }}>
                            <div style={{ position: 'relative', flexShrink: 0 }}>
                              <div
                                style={{
                                  width: '48px',
                                  height: '48px',
                                  borderRadius: '50%',
                                  padding: card.ringColor !== 'transparent' ? '2px' : 0,
                                  background: card.ringColor !== 'transparent' ? card.ringColor : 'transparent',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                <div
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    borderRadius: '50%',
                                    background: card.avatarBg,
                                    color: '#ffffff',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 700,
                                    fontSize: '0.86rem',
                                    border: card.ringColor !== 'transparent' ? '2px solid var(--rf-bg-card)' : 'none',
                                  }}
                                >
                                  {card.initials}
                                </div>
                              </div>
                              <span
                                style={{
                                  position: 'absolute',
                                  top: '1px',
                                  left: '1px',
                                  width: '10px',
                                  height: '10px',
                                  borderRadius: '50%',
                                  background: '#94a3b8',
                                  border: '2px solid var(--rf-bg-card)',
                                }}
                              />
                            </div>

                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#108a00', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {card.name}
                              </div>
                              <div style={{ fontSize: '0.82rem', color: 'var(--rf-cream)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '0.12rem' }}>
                                {card.headline}
                              </div>
                            </div>

                            <button
                              type="button"
                              aria-label={isSaved ? 'Remove saved talent' : 'Save talent'}
                              onClick={() =>
                                setSavedDiscoverIds(prev =>
                                  prev.includes(card.id) ? prev.filter(id => id !== card.id) : [...prev, card.id]
                                )
                              }
                              style={{
                                border: 0,
                                background: 'transparent',
                                color: isSaved ? '#ef4444' : 'var(--rf-cream)',
                                padding: '0.15rem',
                                cursor: 'pointer',
                                flexShrink: 0,
                              }}
                            >
                              <Heart size={16} fill={isSaved ? '#ef4444' : 'none'} />
                            </button>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.86rem' }}>
                            <span style={{ fontWeight: 600, color: 'var(--rf-cream)' }}>{card.rate}</span>
                            {card.earned && (
                              <span style={{ color: 'var(--rf-slate-400)', fontWeight: 500 }}>{card.earned}</span>
                            )}
                          </div>

                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '0.5rem',
                              fontSize: '0.8rem',
                              color: 'var(--rf-cream)',
                            }}
                          >
                            <span style={{ fontWeight: 500 }}>{card.jobSuccess}</span>
                            {card.topRatedPlus && (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.28rem',
                                  fontSize: '0.78rem',
                                  fontWeight: 500,
                                  color: 'var(--rf-slate-400)',
                                }}
                              >
                                <span
                                  style={{
                                    width: '16px',
                                    height: '16px',
                                    borderRadius: '50%',
                                    background: '#f472b6',
                                    color: '#ffffff',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  <Award size={10} />
                                </span>
                                <span>Top Rated Plus</span>
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    aria-label="Scroll talent to check out right"
                    onClick={() => scrollCheckoutCarousel('right')}
                    style={{
                      position: 'absolute',
                      right: '-0.45rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      zIndex: 3,
                      width: '34px',
                      height: '34px',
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
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>

              {/* 4. Projects you may like */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    marginBottom: '1rem',
                  }}
                >
                  <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>Projects you may like</h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('/marketplace')}
                    style={{
                      border: '1px solid var(--rf-navy-border)',
                      borderRadius: '999px',
                      background: 'var(--rf-bg-card)',
                      color: 'var(--rf-cream)',
                      padding: '0.45rem 0.95rem',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      cursor: 'pointer',
                    }}
                  >
                    <Search size={14} />
                    <span>Find more projects</span>
                  </button>
                </div>

                <div style={{ position: 'relative' }}>
                  <button
                    type="button"
                    aria-label="Scroll projects left"
                    onClick={() => scrollProjectsCarousel('left')}
                    style={{
                      position: 'absolute',
                      left: '-0.45rem',
                      top: '38%',
                      transform: 'translateY(-50%)',
                      zIndex: 3,
                      width: '34px',
                      height: '34px',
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
                    <ChevronLeft size={17} />
                  </button>

                  <div
                    ref={projectsCarouselRef}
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
                    {[
                      {
                        id: 'p-1',
                        title: 'Brand Identity designer for business | Branding designer | Graphic...',
                        delivery: '60 day delivery',
                        price: 'From $29',
                        talent: 'Sergiy D.',
                        initials: 'SD',
                        avatarBg: 'linear-gradient(135deg, #0f172a, #334155)',
                        rating: '5.0',
                        reviews: '(1600)',
                        badge: 'Top Rated Plus',
                        badgeIconBg: '#f472b6',
                        image: '/images/project-brand-identity.jpg',
                      },
                      {
                        id: 'p-2',
                        title: 'Remarkable 2D animation video | Motion Graphics Explainer',
                        delivery: '2 day delivery',
                        price: 'From $100',
                        talent: 'Serfraz Q.',
                        initials: 'SQ',
                        avatarBg: 'linear-gradient(135deg, #065f46, #10b981)',
                        rating: '4.9',
                        reviews: '(387)',
                        badge: '',
                        badgeIconBg: '',
                        image: '/images/project-2d-animation.jpg',
                      },
                      {
                        id: 'p-3',
                        title: 'Logo, Logo Design, Logo Designer, Logo Design & Branding Expert',
                        delivery: '1 day delivery',
                        price: 'From $25',
                        talent: 'Laraib F.',
                        initials: 'LF',
                        avatarBg: 'linear-gradient(135deg, #b45309, #f59e0b)',
                        rating: '4.6',
                        reviews: '(742)',
                        badge: 'Top Rated',
                        badgeIconBg: '#2563eb',
                        image: '/images/project-logo-mockup.jpg',
                      },
                      {
                        id: 'p-4',
                        title: 'Custom 3D Logo Animation & Brand Motion Graphics',
                        delivery: '3 day delivery',
                        price: 'From $75',
                        talent: 'Arman K.',
                        initials: 'AK',
                        avatarBg: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
                        rating: '5.0',
                        reviews: '(187)',
                        badge: 'Top Rated Plus',
                        badgeIconBg: '#f472b6',
                        image: '/images/project-motion-design.jpg',
                      },
                    ].map(proj => {
                      const isSaved = savedDiscoverIds.includes(proj.id);
                      return (
                        <div
                          key={proj.id}
                          style={{
                            flex: '0 0 min(260px, calc(100% - 1.5rem))',
                            scrollSnapAlign: 'start',
                            background: 'var(--rf-bg-card)',
                            border: '1px solid var(--rf-navy-border)',
                            borderRadius: '14px',
                            overflow: 'hidden',
                            display: 'flex',
                            flexDirection: 'column',
                            minWidth: 0,
                          }}
                        >
                          <div
                            style={{
                              height: '182px',
                              position: 'relative',
                              overflow: 'hidden',
                              background: 'var(--rf-bg-deep)',
                            }}
                          >
                            <img
                              src={proj.image}
                              alt={proj.title}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                display: 'block',
                              }}
                            />
                            <button
                              type="button"
                              aria-label={isSaved ? 'Remove saved project' : 'Save project'}
                              onClick={() =>
                                setSavedDiscoverIds(prev =>
                                  prev.includes(proj.id) ? prev.filter(id => id !== proj.id) : [...prev, proj.id]
                                )
                              }
                              style={{
                                position: 'absolute',
                                top: '0.6rem',
                                right: '0.6rem',
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                border: 0,
                                background: '#ffffff',
                                color: isSaved ? '#ef4444' : '#0f172a',
                                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.14)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <Heart size={15} fill={isSaved ? '#ef4444' : 'none'} />
                            </button>
                          </div>

                          <div style={{ padding: '0.85rem 0.9rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', flex: 1 }}>
                            <button
                              type="button"
                              onClick={() => onNavigate('/marketplace')}
                              style={{
                                border: 0,
                                background: 'transparent',
                                padding: 0,
                                textAlign: 'left',
                                fontFamily: 'inherit',
                                fontSize: '0.86rem',
                                fontWeight: 500,
                                lineHeight: 1.38,
                                color: 'var(--rf-cream)',
                                textDecoration: 'underline',
                                textUnderlineOffset: '2px',
                                cursor: 'pointer',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {proj.title}
                            </button>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                <Clock size={14} /> {proj.delivery}
                              </span>
                              <span style={{ color: 'var(--rf-cream)', fontWeight: 600 }}>{proj.price}</span>
                            </div>
                          </div>

                          <div
                            style={{
                              padding: '0.7rem 0.9rem',
                              borderTop: '1px solid var(--rf-navy-border)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.65rem',
                            }}
                          >
                            <div style={{ position: 'relative', flexShrink: 0 }}>
                              <div
                                style={{
                                  width: '40px',
                                  height: '40px',
                                  borderRadius: '50%',
                                  background: proj.avatarBg,
                                  color: '#ffffff',
                                  fontSize: '0.78rem',
                                  fontWeight: 700,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                {proj.initials}
                              </div>
                              <span
                                style={{
                                  position: 'absolute',
                                  top: '1px',
                                  left: '1px',
                                  width: '9px',
                                  height: '9px',
                                  borderRadius: '50%',
                                  background: '#94a3b8',
                                  border: '2px solid var(--rf-bg-card)',
                                }}
                              />
                            </div>

                            <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: '0.28rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.35rem', fontSize: '0.82rem' }}>
                                <span style={{ fontWeight: 500, color: 'var(--rf-cream)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {proj.talent}
                                </span>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.22rem', color: 'var(--rf-slate-400)', flexShrink: 0 }}>
                                  <Star size={14} fill="#eab308" color="#eab308" />
                                  <strong style={{ color: 'var(--rf-cream)', fontWeight: 600 }}>{proj.rating}</strong>
                                  <span>{proj.reviews}</span>
                                </span>
                              </div>
                              {proj.badge && (
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.76rem', fontWeight: 500, color: 'var(--rf-slate-400)' }}>
                                  <span
                                    style={{
                                      width: '17px',
                                      height: '17px',
                                      borderRadius: '5px',
                                      background: proj.badgeIconBg,
                                      color: '#ffffff',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      flexShrink: 0,
                                    }}
                                  >
                                    <Award size={11} />
                                  </span>
                                  <span>{proj.badge}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    aria-label="Scroll projects right"
                    onClick={() => scrollProjectsCarousel('right')}
                    style={{
                      position: 'absolute',
                      right: '-0.45rem',
                      top: '38%',
                      transform: 'translateY(-50%)',
                      zIndex: 3,
                      width: '34px',
                      height: '34px',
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
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>

              {/* 5. Browse by category */}
              <div>
                <h2 style={{ margin: '0 0 1rem', fontSize: '1.25rem', fontWeight: 600 }}>
                  Browse by category
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {[
                    {
                      name: 'Accounting & Consulting',
                      subs: [
                        'Accounting',
                        'Bookkeeping',
                        'Business Analysis & Strategy',
                        'Career Coaching',
                        'Financial Analysis & Modeling',
                        'Financial Management/CFO',
                        'HR Administration',
                        'Instructional Design',
                        'Management Consulting',
                        'Personal Coaching',
                        'Recruiting & Talent Sourcing',
                        'Tax Preparation',
                        'Training & Development',
                      ],
                    },
                    { name: 'Admin Support', subs: ['Data Entry', 'Virtual Assistance', 'Project Management'] },
                    { name: 'AI Services', subs: ['AI Prompt Engineering', 'LLM Integration', 'Data Labeling'] },
                    { name: 'Customer Service', subs: ['Community Management', 'Technical Support'] },
                    { name: 'Data Science & Analytics', subs: ['Data Visualization', 'Machine Learning'] },
                    { name: 'Design & Creative', subs: ['Graphic Design', 'UI/UX Design', 'Video Editing'] },
                    { name: 'Engineering & Architecture', subs: ['CAD & 3D Modeling', 'Structural Design'] },
                    { name: 'IT & Networking', subs: ['Cloud Infrastructure', 'Cybersecurity'] },
                    { name: 'Legal', subs: ['Contract Law', 'Corporate Advisory'] },
                    { name: 'Sales & Marketing', subs: ['Digital Marketing', 'SEO', 'Social Media'] },
                    { name: 'Translation', subs: ['French', 'Swahili', 'Arabic', 'Portuguese'] },
                    { name: 'Web, Mobile & Software Dev', subs: ['Full-Stack Web', 'Mobile Apps', 'QA Testing'] },
                    { name: 'Writing', subs: ['Copywriting', 'Technical Writing', 'Content Strategy'] },
                  ].map(cat => {
                    const isOpen = expandedCategory === cat.name;
                    return (
                      <div key={cat.name}>
                        <button
                          type="button"
                          onClick={() => setExpandedCategory(prev => (prev === cat.name ? '' : cat.name))}
                          style={{
                            border: 0,
                            background: 'transparent',
                            padding: '0.15rem 0',
                            fontFamily: 'inherit',
                            fontSize: '0.96rem',
                            fontWeight: 600,
                            color: isOpen ? '#108a00' : 'var(--rf-cream)',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          {cat.name}
                        </button>
                        {isOpen && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.65rem', marginBottom: '0.35rem' }}>
                            {cat.subs.map(sub => (
                              <button
                                key={sub}
                                type="button"
                                onClick={() => onNavigate(`/marketplace?q=${encodeURIComponent(sub)}`)}
                                style={{
                                  border: '1px solid var(--rf-navy-border)',
                                  borderRadius: '8px',
                                  background: 'var(--rf-bg-card)',
                                  color: 'var(--rf-cream)',
                                  padding: '0.38rem 0.72rem',
                                  fontFamily: 'inherit',
                                  fontSize: '0.8rem',
                                  cursor: 'pointer',
                                }}
                              >
                                {sub}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => onNavigate('/marketplace')}
                    style={{
                      border: 0,
                      background: 'transparent',
                      padding: '0.2rem 0',
                      fontFamily: 'inherit',
                      fontSize: '0.96rem',
                      fontWeight: 600,
                      color: 'var(--rf-cream)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    See all specializations
                  </button>
                </div>
              </div>
            </div>
          ) : !activeCustomList && activeSection === 'SAVED_PROJECTS' ? (
            <div>
              {/* Search in "Saved projects" */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  maxWidth: '340px',
                  marginBottom: '1.25rem',
                }}
              >
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '0.9rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--rf-slate-400)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="text"
                  value={savedProjectSearch}
                  onChange={e => setSavedProjectSearch(e.target.value)}
                  placeholder='Search in "Saved projects"'
                  aria-label='Search in "Saved projects"'
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '0.56rem 2.2rem 0.56rem 2.4rem',
                    borderRadius: '999px',
                    border: '1px solid var(--rf-navy-border)',
                    background: 'var(--rf-bg-card)',
                    color: 'var(--rf-cream)',
                    fontFamily: 'inherit',
                    fontSize: '16px',
                    outline: 'none',
                  }}
                />
                {savedProjectSearch.length > 0 && (
                  <button
                    type="button"
                    aria-label="Clear saved projects search"
                    onClick={() => setSavedProjectSearch('')}
                    style={{
                      position: 'absolute',
                      right: '0.7rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      border: 0,
                      background: 'transparent',
                      color: 'var(--rf-slate-400)',
                      cursor: 'pointer',
                      display: 'inline-flex',
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* Project List */}
              <div style={{ borderTop: '1px solid var(--rf-navy-border)' }}>
                {savedProjects.length === 0 ? (
                  <div
                    style={{
                      padding: '2.5rem 1rem',
                      textAlign: 'center',
                      color: 'var(--rf-slate-400)',
                      borderBottom: '1px solid var(--rf-navy-border)',
                    }}
                  >
                    No saved projects match your search.
                  </div>
                ) : (
                  savedProjects.map(proj => (
                    <div
                      key={proj.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '1rem',
                        padding: '1.25rem 0',
                        borderBottom: '1px solid var(--rf-navy-border)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '1rem',
                          flex: '1 1 min(100%, 300px)',
                          minWidth: 0,
                        }}
                      >
                        {proj.thumbUrl ? (
                          <img
                            src={proj.thumbUrl}
                            alt={proj.title}
                            style={{
                              width: '124px',
                              height: '88px',
                              borderRadius: '10px',
                              objectFit: 'cover',
                              flexShrink: 0,
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: '124px',
                              height: '88px',
                              borderRadius: '10px',
                              background: 'linear-gradient(135deg, #0f2e1e, #108a00)',
                              color: '#ffffff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '0.82rem',
                              padding: '0.5rem',
                              textAlign: 'center',
                              flexShrink: 0,
                            }}
                          >
                            Refeir Project
                          </div>
                        )}

                        <div style={{ minWidth: 0, flex: 1 }}>
                          <button
                            type="button"
                            onClick={() => onNavigate('/marketplace')}
                            style={{
                              border: 0,
                              background: 'transparent',
                              padding: 0,
                              textAlign: 'left',
                              fontFamily: 'inherit',
                              fontSize: '0.96rem',
                              fontWeight: 500,
                              color: 'var(--rf-cream)',
                              cursor: 'pointer',
                              marginBottom: '0.45rem',
                              display: 'block',
                            }}
                          >
                            {proj.title}
                          </button>

                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: '0.9rem',
                              fontSize: '0.84rem',
                              color: 'var(--rf-slate-400)',
                              marginBottom: '0.65rem',
                            }}
                          >
                            <span style={{ color: 'var(--rf-cream)', fontWeight: 500 }}>
                              {proj.priceLabel}
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                              <Clock size={14} />
                              <span>{proj.deliveryLabel}</span>
                            </span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                            <div
                              style={{
                                width: '28px',
                                height: '28px',
                                borderRadius: '50%',
                                background: '#ecfdf5',
                                color: '#108a00',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 700,
                                fontSize: '0.75rem',
                                overflow: 'hidden',
                                flexShrink: 0,
                              }}
                            >
                              {proj.avatarUrl ? (
                                <img
                                  src={proj.avatarUrl}
                                  alt={proj.talentName}
                                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                              ) : (
                                proj.talentName.charAt(0).toUpperCase()
                              )}
                            </div>
                            <span style={{ fontSize: '0.85rem', color: 'var(--rf-cream)' }}>
                              {proj.talentName}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexShrink: 0 }}>
                        <button
                          type="button"
                          aria-label="Remove from saved projects"
                          onClick={() => setRemovedProjectIds(prev => [...prev, proj.id])}
                          style={{
                            border: 0,
                            background: 'transparent',
                            color: 'var(--rf-cream)',
                            cursor: 'pointer',
                            padding: '0.25rem',
                            display: 'inline-flex',
                          }}
                        >
                          <Heart size={18} fill="currentColor" />
                        </button>
                        <button
                          type="button"
                          aria-label="Project options"
                          onClick={() => onNavigate('/marketplace')}
                          style={{
                            border: 0,
                            background: 'transparent',
                            color: '#108a00',
                            cursor: 'pointer',
                            padding: '0.25rem',
                            display: 'inline-flex',
                          }}
                        >
                          <MoreHorizontal size={18} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* View & Pagination Footer */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.85rem',
                  paddingTop: '1.15rem',
                }}
              >
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
                  <span style={{ fontSize: '0.88rem', color: 'var(--rf-cream)' }}>View</span>
                  <select
                    value={projectPageSize}
                    onChange={e => setProjectPageSize(Number(e.target.value))}
                    aria-label="Projects per page"
                    style={{
                      padding: '0.45rem 0.85rem',
                      borderRadius: '10px',
                      border: '1px solid var(--rf-navy-border)',
                      background: 'var(--rf-bg-card)',
                      color: 'var(--rf-cream)',
                      fontFamily: 'inherit',
                      fontSize: '0.86rem',
                      cursor: 'pointer',
                    }}
                  >
                    <option value={10}>10 at a time</option>
                    <option value={25}>25 at a time</option>
                    <option value={50}>50 at a time</option>
                  </select>
                </div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <button
                    type="button"
                    aria-label="Previous page"
                    disabled
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      border: 0,
                      background: 'transparent',
                      color: 'var(--rf-slate-400)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: 0.5,
                    }}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      background: 'var(--rf-bg-deep)',
                      color: 'var(--rf-cream)',
                      fontWeight: 600,
                      fontSize: '0.86rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    1
                  </span>
                  <button
                    type="button"
                    aria-label="Next page"
                    disabled
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      border: 0,
                      background: 'transparent',
                      color: 'var(--rf-slate-400)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: 0.5,
                    }}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          ) : !activeCustomList && activeSection === 'RECENTLY_VIEWED' ? (
            <div>
              <div style={{ borderTop: '1px solid var(--rf-navy-border)' }}>
                {(talentList.length > 0
                  ? talentList.slice(0, 2).map((t, idx) => ({
                      id: t.id,
                      name: t.full_name,
                      headline: t.headline,
                      avatarUrl: t.avatar_url || '',
                      rateLine:
                        idx === 0
                          ? '$15.00/hr   $86 earned'
                          : `$${Math.max(10, Math.round((t.starting_price?.amount_minor || 1000) / 100))}.00/hr`,
                      bio:
                        t.bio ||
                        '10+ Years of experience crafting high-converting visual identities, brand systems, and digital products for fast-growing teams.',
                      thumbBg:
                        idx === 0
                          ? 'linear-gradient(135deg, #831843, #db2777)'
                          : 'linear-gradient(135deg, #451a03, #92400e)',
                    }))
                  : [
                      {
                        id: 'rv-1',
                        name: 'Tamunotonye T.',
                        headline: 'Graphic Designer | Top Notch Branding | with 10+ Years of Experience',
                        avatarUrl: '',
                        rateLine: '$15.00/hr   $86 earned',
                        bio: '10+ Years of experience • 5+ Certified expert • Worked internationally • Attention-grabbing creative designs & Creative Problem-Solver dedicated to producing standout results.',
                        thumbBg: 'linear-gradient(135deg, #831843, #db2777)',
                      },
                      {
                        id: 'rv-2',
                        name: 'Joseph A.',
                        headline: 'Graphic Designer & Video Editor | Reels, Ads & Social Media',
                        avatarUrl: '',
                        rateLine: '$10.00/hr',
                        bio: 'Need clean, professional graphics or engaging short-form videos for your brand? I help businesses and brands turn their ideas into clean, engaging, and professional visual content.',
                        thumbBg: 'linear-gradient(135deg, #451a03, #92400e)',
                      },
                    ]
                ).map(item => {
                  const isExpanded = expandedBioIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      style={{
                        padding: '1.35rem 0',
                        borderBottom: '1px solid var(--rf-navy-border)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.85rem',
                      }}
                    >
                      {/* Top row: Avatar + Name/Title + Actions */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '0.85rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: '1 1 min(100%, 260px)', minWidth: 0 }}>
                          <div
                            style={{
                              width: '46px',
                              height: '46px',
                              borderRadius: '50%',
                              background: '#ecfdf5',
                              color: '#108a00',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '0.95rem',
                              overflow: 'hidden',
                              flexShrink: 0,
                            }}
                          >
                            {item.avatarUrl ? (
                              <img
                                src={item.avatarUrl}
                                alt={item.name}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                            ) : (
                              item.name.charAt(0).toUpperCase()
                            )}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <button
                              type="button"
                              onClick={() => onNavigate(`/talent/${item.id}`)}
                              style={{
                                border: 0,
                                background: 'transparent',
                                padding: 0,
                                textAlign: 'left',
                                fontFamily: 'inherit',
                                fontSize: '1.05rem',
                                fontWeight: 600,
                                color: 'var(--rf-cream)',
                                cursor: 'pointer',
                                display: 'block',
                              }}
                            >
                              {item.name}
                            </button>
                            <div style={{ fontSize: '0.85rem', color: 'var(--rf-slate-300)', overflowWrap: 'anywhere' }}>
                              {item.headline}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', flexShrink: 0 }}>
                          <button
                            type="button"
                            aria-label="More options"
                            onClick={() => onNavigate(`/talent/${item.id}`)}
                            style={{
                              border: 0,
                              background: 'transparent',
                              color: 'var(--rf-cream)',
                              cursor: 'pointer',
                              padding: '0.35rem',
                              display: 'inline-flex',
                            }}
                          >
                            <MoreHorizontal size={18} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigate('/post-job')}
                            style={{
                              border: '1.5px solid #108a00',
                              borderRadius: '999px',
                              background: 'transparent',
                              color: '#108a00',
                              fontFamily: 'inherit',
                              fontSize: '0.86rem',
                              fontWeight: 600,
                              padding: '0.48rem 1.05rem',
                              cursor: 'pointer',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            Invite to job
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigate('/orders')}
                            style={{
                              border: 0,
                              borderRadius: '999px',
                              background: '#108a00',
                              color: '#ffffff',
                              fontFamily: 'inherit',
                              fontSize: '0.86rem',
                              fontWeight: 600,
                              padding: '0.52rem 1.2rem',
                              cursor: 'pointer',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            Hire
                          </button>
                        </div>
                      </div>

                      {/* Rate / Earned */}
                      <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                        {item.rateLine}
                      </div>

                      {/* Bio + Portfolio Thumb */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '1rem',
                        }}
                      >
                        <div style={{ flex: '1 1 min(100%, 280px)', minWidth: 0 }}>
                          <p
                            style={{
                              margin: '0 0 0.35rem',
                              fontSize: '0.86rem',
                              lineHeight: 1.5,
                              color: 'var(--rf-slate-300)',
                              display: isExpanded ? 'block' : '-webkit-box',
                              WebkitLineClamp: isExpanded ? undefined : 2,
                              WebkitBoxOrient: isExpanded ? undefined : 'vertical',
                              overflow: isExpanded ? 'visible' : 'hidden',
                            }}
                          >
                            {item.bio}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedBioIds(prev =>
                                prev.includes(item.id) ? prev.filter(x => x !== item.id) : [...prev, item.id]
                              )
                            }
                            style={{
                              border: 0,
                              background: 'transparent',
                              padding: 0,
                              fontFamily: 'inherit',
                              fontSize: '0.84rem',
                              fontWeight: 600,
                              color: 'var(--rf-cream)',
                              textDecoration: 'underline',
                              cursor: 'pointer',
                            }}
                          >
                            {isExpanded ? 'Show Less' : 'View More'}
                          </button>
                        </div>

                        <div
                          style={{
                            width: '112px',
                            height: '76px',
                            borderRadius: '10px',
                            background: item.thumbBg,
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            padding: '0.4rem',
                            textAlign: 'center',
                            flexShrink: 0,
                          }}
                        >
                          Portfolio Sample
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Recently Viewed Consultation / Project Row */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    padding: '1.25rem 0',
                    borderBottom: '1px solid var(--rf-navy-border)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', flex: '1 1 min(100%, 280px)', minWidth: 0 }}>
                    <div
                      style={{
                        width: '116px',
                        height: '82px',
                        borderRadius: '10px',
                        background: 'var(--rf-bg-deep)',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <button
                        type="button"
                        onClick={() => onNavigate('/marketplace')}
                        style={{
                          border: 0,
                          background: 'transparent',
                          padding: 0,
                          textAlign: 'left',
                          fontFamily: 'inherit',
                          fontSize: '0.96rem',
                          fontWeight: 500,
                          color: 'var(--rf-cream)',
                          cursor: 'pointer',
                          marginBottom: '0.4rem',
                          display: 'block',
                        }}
                      >
                        Video &amp; Audio Consultation
                      </button>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '0.9rem',
                          fontSize: '0.84rem',
                          color: 'var(--rf-slate-400)',
                          marginBottom: '0.55rem',
                        }}
                      >
                        <span style={{ color: 'var(--rf-cream)', fontWeight: 500 }}>From $10.00</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Clock size={14} />
                          <span>3 day delivery</span>
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span
                          style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '50%',
                            background: '#ecfdf5',
                            color: '#108a00',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                          }}
                        >
                          T
                        </span>
                        <span style={{ fontSize: '0.84rem', color: 'var(--rf-cream)' }}>Tamunotonye T.</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexShrink: 0 }}>
                    <button
                      type="button"
                      aria-label="Save project"
                      onClick={() => selectSection('SAVED_PROJECTS')}
                      style={{
                        border: 0,
                        background: 'transparent',
                        color: 'var(--rf-cream)',
                        cursor: 'pointer',
                        padding: '0.25rem',
                        display: 'inline-flex',
                      }}
                    >
                      <Heart size={18} />
                    </button>
                    <button
                      type="button"
                      aria-label="Project options"
                      onClick={() => onNavigate('/marketplace')}
                      style={{
                        border: 0,
                        background: 'transparent',
                        color: '#108a00',
                        cursor: 'pointer',
                        padding: '0.25rem',
                        display: 'inline-flex',
                      }}
                    >
                      <MoreHorizontal size={18} />
                    </button>
                  </div>
                </div>
              </div>

              {/* View & Pagination Footer */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.85rem',
                  paddingTop: '1.15rem',
                }}
              >
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
                  <span style={{ fontSize: '0.88rem', color: 'var(--rf-cream)' }}>View</span>
                  <select
                    value={projectPageSize}
                    onChange={e => setProjectPageSize(Number(e.target.value))}
                    aria-label="Items per page"
                    style={{
                      padding: '0.45rem 0.85rem',
                      borderRadius: '10px',
                      border: '1px solid var(--rf-navy-border)',
                      background: 'var(--rf-bg-card)',
                      color: 'var(--rf-cream)',
                      fontFamily: 'inherit',
                      fontSize: '0.86rem',
                      cursor: 'pointer',
                    }}
                  >
                    <option value={10}>10 at a time</option>
                    <option value={25}>25 at a time</option>
                    <option value={50}>50 at a time</option>
                  </select>
                </div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <button
                    type="button"
                    aria-label="Previous page"
                    disabled
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      border: 0,
                      background: 'transparent',
                      color: 'var(--rf-slate-400)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: 0.5,
                    }}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      background: 'var(--rf-bg-deep)',
                      color: 'var(--rf-cream)',
                      fontWeight: 600,
                      fontSize: '0.86rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    1
                  </span>
                  <button
                    type="button"
                    aria-label="Next page"
                    disabled
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      border: 0,
                      background: 'transparent',
                      color: 'var(--rf-slate-400)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: 0.5,
                    }}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* 3-Card Empty State Showcase */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 205px), 1fr))',
              gap: '1.1rem',
              marginBottom: '2rem',
            }}
          >
            {(!activeCustomList && activeSection === 'COMPANY_HIRES'
              ? [
                  {
                    caption: 'An idea machine',
                    tag: 'Product & Strategy',
                    icon: TrendingUp,
                    accent: '#10b981',
                    bg: 'rgba(16, 185, 129, 0.12)',
                  },
                  {
                    caption: 'A pleasure to work with',
                    tag: 'Verified Collaborator',
                    icon: UserCheck,
                    accent: '#3b82f6',
                    bg: 'rgba(59, 130, 246, 0.12)',
                  },
                  {
                    caption: 'Your 5-star favorite',
                    tag: 'Top Rated Talent',
                    icon: Award,
                    accent: '#f59e0b',
                    bg: 'rgba(245, 158, 11, 0.12)',
                  },
                ]
              : [
                  {
                    caption: 'Your next superstar',
                    tag: 'Vetted Specialist',
                    icon: Award,
                    accent: '#10b981',
                    bg: 'rgba(16, 185, 129, 0.12)',
                  },
                  {
                    caption: 'Someone to bring your vision to life',
                    tag: 'Creative & Engineering',
                    icon: TrendingUp,
                    accent: '#3b82f6',
                    bg: 'rgba(59, 130, 246, 0.12)',
                  },
                  {
                    caption: 'A strategic thinker',
                    tag: 'Escrow Protected',
                    icon: ShieldCheck,
                    accent: '#8b5cf6',
                    bg: 'rgba(139, 92, 246, 0.12)',
                  },
                ]
            ).map(item => {
              const Icon = item.icon;
              return (
                <div
                  key={item.caption}
                  style={{
                    background: 'var(--rf-bg-card)',
                    border: '1px solid var(--rf-navy-border)',
                    borderRadius: '16px',
                    padding: '1.65rem 1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    gap: '0.85rem',
                    minHeight: '210px',
                    boxShadow: '0 4px 18px rgba(15, 23, 42, 0.04)',
                  }}
                >
                  <div
                    style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '16px',
                      background: item.bg,
                      border: `1px solid ${item.accent}33`,
                      color: item.accent,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={26} strokeWidth={1.9} />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.94rem', color: 'var(--rf-cream)', fontWeight: 600, lineHeight: 1.35 }}>
                      {item.caption}
                    </span>
                    <span
                      style={{
                        fontSize: '0.73rem',
                        fontWeight: 600,
                        color: item.accent,
                        background: item.bg,
                        padding: '0.2rem 0.6rem',
                        borderRadius: '999px',
                      }}
                    >
                      {item.tag}
                    </span>
                  </div>

                  <div style={{ width: '78%', display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.15rem' }}>
                    <div style={{ height: '6px', borderRadius: '999px', background: 'var(--rf-bg-deep)', width: '100%' }} />
                    <div style={{ height: '6px', borderRadius: '999px', background: 'var(--rf-bg-deep)', width: '68%', margin: '0 auto' }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ textAlign: 'center', padding: '0 0.5rem' }}>
            <p
              style={{
                margin: '0 auto 1.35rem',
                fontSize: '0.9rem',
                color: 'var(--rf-cream)',
                maxWidth: '58ch',
              }}
            >
              {meta.emptyLine}
            </p>
            <button
              type="button"
              onClick={() => onNavigate(meta.ctaPath)}
              style={{
                border: '1.5px solid #108a00',
                borderRadius: '999px',
                background: 'transparent',
                color: '#108a00',
                fontFamily: 'inherit',
                fontSize: '0.92rem',
                fontWeight: 600,
                padding: '0.6rem 1.45rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                cursor: 'pointer',
              }}
            >
              {!activeCustomList && activeSection === 'COMPANY_HIRES' ? (
                <Plus size={16} />
              ) : (
                <Search size={16} />
              )}
              <span>{meta.ctaLabel}</span>
            </button>
          </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
