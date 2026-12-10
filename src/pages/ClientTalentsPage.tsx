import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  Compass,
  Heart,
  History,
  Plus,
  RotateCcw,
  Search,
  Tag,
} from 'lucide-react';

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
    subtitle: 'Bookmark service packages and fixed-price projects',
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

  const [activeSection, setActiveSection] = useState<TalentsSection>(getInitialSection);
  const [customLists, setCustomLists] = useState<string[]>([]);
  const [activeCustomList, setActiveCustomList] = useState<string | null>(null);
  const [creatingList, setCreatingList] = useState(false);
  const [newListName, setNewListName] = useState('');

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
        </section>
      </div>
    </div>
  );
};
