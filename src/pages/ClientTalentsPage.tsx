import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Heart,
  History,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Search,
  Tag,
  X,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

interface ClientTalentsPageProps {
  onNavigate: (path: string) => void;
}

type TalentsSection =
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
              onClick={() => onNavigate('/marketplace')}
              style={{
                border: 0,
                background: 'transparent',
                color: 'var(--rf-cream)',
                padding: '0.55rem 0.75rem',
                borderRadius: '10px',
                fontFamily: 'inherit',
                fontSize: '0.92rem',
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Compass size={16} strokeWidth={1.8} />
              <span>Discover</span>
            </button>

            {(
              [
                { id: 'YOUR_HIRES', label: 'Your hires', icon: Briefcase },
                { id: 'COMPANY_HIRES', label: 'Company hires', icon: Building2 },
                { id: 'DIRECT_CONTRACTS', label: 'Direct contracts', icon: RotateCcw },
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

          {!activeCustomList && activeSection === 'SAVED_PROJECTS' ? (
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
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
              gap: '1.1rem',
              marginBottom: '2rem',
            }}
          >
            {(!activeCustomList && activeSection === 'COMPANY_HIRES'
              ? [
                  'An idea machine',
                  'A pleasure to work with',
                  'Your 5-star favorite',
                ]
              : [
                  'Your next superstar',
                  'Someone to bring your vision to life',
                  'A strategic thinker',
                ]
            ).map(caption => (
              <div
                key={caption}
                style={{
                  background: '#e2e8f0',
                  borderRadius: '12px',
                  padding: '2.5rem 1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  minHeight: '210px',
                }}
              >
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 64 64"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  style={{ marginBottom: '1rem' }}
                >
                  <circle cx="32" cy="32" r="28" fill="#CBD5E1" />
                  <path
                    d="M14 54C16.5 43.5 23.5 39 32 39C40.5 39 47.5 43.5 50 54"
                    fill="#108A00"
                  />
                  <circle cx="32" cy="24" r="10.5" fill="#9A3412" />
                </svg>
                <span style={{ fontSize: '0.88rem', color: '#475569', fontWeight: 500 }}>
                  {caption}
                </span>
              </div>
            ))}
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
