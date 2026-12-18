import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, ChevronUp, HelpCircle, Pencil, X } from 'lucide-react';
import { TALENT_SUB_CATEGORIES } from '../../data/subCategories';

interface AgencyProfileSettingsSectionProps {
  onNavigate: (path: string) => void;
  showToast: (title: string, message: string, type?: 'SUCCESS' | 'INFO' | 'WARNING' | 'ERROR') => void;
  aiTrainingOptIn: boolean;
  setAiTrainingOptIn: React.Dispatch<React.SetStateAction<boolean>>;
}

interface AgencyCategoryGroup {
  category: string;
  items: string[];
}

const AGENCY_CATEGORY_GROUPS: AgencyCategoryGroup[] = [
  ...Object.entries(TALENT_SUB_CATEGORIES).map(([category, subs]) => ({
    category,
    items: subs.map(s => s.name),
  })),
  {
    category: 'Admin & Operations Support',
    items: [
      'Data Entry & Transcription Services',
      'Virtual Assistance',
      'Project Management',
      'Market Research & Product Reviews',
    ],
  },
  {
    category: 'Customer Service & Support',
    items: [
      'Community Management & Tagging',
      'Customer Service & Tech Support',
    ],
  },
  {
    category: 'Engineering & Architecture',
    items: [
      'Building & Landscape Architecture',
      'Chemical Engineering',
      'Civil & Structural Engineering',
      'Contract Manufacturing',
      'Electrical & Electronic Engineering',
      'Interior & Trade Show Design',
      'Energy & Mechanical Engineering',
      'Physical Sciences',
      '3D Modeling & CAD',
    ],
  },
];

const DEFAULT_AGENCY_CATEGORIES = [
  'Product Designers',
  'UI/UX Designers',
  'Brand Designers',
  'Motion Designers',
  'Growth Marketers',
  'Content Strategists',
  'Front-End Engineers',
  'LLM & AI Engineers',
];

export const AgencyProfileSettingsSection: React.FC<AgencyProfileSettingsSectionProps> = ({
  onNavigate,
  showToast,
  aiTrainingOptIn,
  setAiTrainingOptIn,
}) => {
  const [profileVisibility, setProfileVisibility] = useState<string>(() => {
    try {
      return localStorage.getItem('refeir_agency_visibility_v1') || 'Public';
    } catch {
      return 'Public';
    }
  });
  const [projectPreference, setProjectPreference] = useState<string>(() => {
    try {
      return localStorage.getItem('refeir_agency_project_pref_v1') || 'Both short-term and long-term projects';
    } catch {
      return 'Both short-term and long-term projects';
    }
  });
  const [experienceLevel, setExperienceLevel] = useState<'entry' | 'intermediate' | 'expert'>(() => {
    try {
      const saved = localStorage.getItem('refeir_agency_exp_level_v1');
      if (saved === 'entry' || saved === 'intermediate' || saved === 'expert') return saved;
    } catch {}
    return 'expert';
  });
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('refeir_agency_categories_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return DEFAULT_AGENCY_CATEGORIES;
  });

  const [hoveredTooltip, setHoveredTooltip] = useState<'PROJECT' | 'EARNINGS' | null>(null);
  const [showCategoriesModal, setShowCategoriesModal] = useState(false);
  const [draftCategories, setDraftCategories] = useState<string[]>(selectedCategories);
  const [expandedCategoryGroups, setExpandedCategoryGroups] = useState<Record<string, boolean>>({
    'Software & Mobile': true,
    'AI & Data Science': true,
    'Product & UI/UX Design': true,
  });

  const [linkedGithub, setLinkedGithub] = useState<boolean>(() => {
    try {
      return localStorage.getItem('refeir_agency_linked_github_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [linkedStackOverflow, setLinkedStackOverflow] = useState<boolean>(() => {
    try {
      return localStorage.getItem('refeir_agency_linked_so_v1') === 'true';
    } catch {
      return false;
    }
  });

  const [showAiPrefsModal, setShowAiPrefsModal] = useState(false);
  const [aiPrefs, setAiPrefs] = useState(() => {
    try {
      const raw = localStorage.getItem('refeir_agency_ai_prefs_v1');
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      commsData: true,
      workProductData: true,
      platformOtherData: true,
    };
  });
  const [draftAiPrefs, setDraftAiPrefs] = useState(aiPrefs);

  useEffect(() => {
    try {
      localStorage.setItem('refeir_agency_visibility_v1', profileVisibility);
    } catch {}
  }, [profileVisibility]);

  useEffect(() => {
    try {
      localStorage.setItem('refeir_agency_project_pref_v1', projectPreference);
    } catch {}
  }, [projectPreference]);

  useEffect(() => {
    try {
      localStorage.setItem('refeir_agency_exp_level_v1', experienceLevel);
    } catch {}
  }, [experienceLevel]);

  const groupedSelected = AGENCY_CATEGORY_GROUPS.map(group => ({
    category: group.category,
    selected: group.items.filter(item => selectedCategories.includes(item)),
  })).filter(g => g.selected.length > 0);

  const toggleDraftCategory = (item: string) => {
    setDraftCategories(prev => {
      if (prev.includes(item)) {
        return prev.filter(x => x !== item);
      }
      if (prev.length >= 10) {
        showToast('Category Limit', 'You can select up to 10 categories for your agency.', 'WARNING');
        return prev;
      }
      return [...prev, item];
    });
  };

  return (
    <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <h2 style={{ margin: 0, fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
          My Teams
        </h2>

        <button
          type="button"
          onClick={() => onNavigate('/profile?view=public')}
          style={{
            border: '1.5px solid #108a00',
            borderRadius: '9999px',
            background: 'transparent',
            color: '#108a00',
            padding: '0.5rem 1.25rem',
            fontFamily: 'inherit',
            fontSize: '0.88rem',
            fontWeight: 600,
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          See public view
        </button>
      </div>

      {/* Card 1: Preferences */}
      <div
        style={{
          background: 'var(--rf-bg-card)',
          border: '1px solid var(--rf-navy-border)',
          borderRadius: '16px',
          padding: 'clamp(1.25rem, 3vw, 1.75rem)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.35rem',
        }}
      >
        <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
          Preferences
        </h3>

        {/* Profile visibility */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          <label
            htmlFor="rf-agency-visibility"
            style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)' }}
          >
            Profile visibility
          </label>
          <select
            id="rf-agency-visibility"
            value={profileVisibility}
            onChange={e => {
              setProfileVisibility(e.target.value);
              showToast('Visibility Updated', `Agency profile visibility set to ${e.target.value}.`, 'SUCCESS');
            }}
            style={{
              width: '100%',
              maxWidth: '340px',
              padding: '0.58rem 0.9rem',
              borderRadius: '10px',
              border: '1px solid var(--rf-navy-border)',
              background: 'var(--rf-bg-deep)',
              color: 'var(--rf-cream)',
              fontFamily: 'inherit',
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            <option value="Public">Public</option>
            <option value="Only Refeir users">Only Refeir users</option>
            <option value="Private">Private</option>
          </select>
        </div>

        {/* Project preference */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', position: 'relative' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <label
              htmlFor="rf-agency-project-pref"
              style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)' }}
            >
              Project preference
            </label>
            <button
              type="button"
              aria-label="About project preference"
              onMouseEnter={() => setHoveredTooltip('PROJECT')}
              onMouseLeave={() => setHoveredTooltip(null)}
              onClick={() => setHoveredTooltip(t => (t === 'PROJECT' ? null : 'PROJECT'))}
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--rf-slate-400)',
                padding: 0,
                display: 'inline-flex',
                cursor: 'pointer',
              }}
            >
              <HelpCircle size={15} />
            </button>
          </div>

          {hoveredTooltip === 'PROJECT' && (
            <div
              role="tooltip"
              style={{
                maxWidth: '340px',
                padding: '0.65rem 0.85rem',
                borderRadius: '10px',
                background: '#0F172A',
                color: '#FFFFFF',
                fontSize: '0.8rem',
                lineHeight: 1.45,
                boxShadow: '0 10px 25px rgba(0,0,0,0.22)',
              }}
            >
              Let clients know whether your agency prefers short-term engagements, long-term retainers, or both.
            </div>
          )}

          <select
            id="rf-agency-project-pref"
            value={projectPreference}
            onChange={e => {
              setProjectPreference(e.target.value);
              showToast('Project Preference Updated', `Updated to "${e.target.value}".`, 'SUCCESS');
            }}
            style={{
              width: '100%',
              maxWidth: '340px',
              padding: '0.58rem 0.9rem',
              borderRadius: '10px',
              border: '1px solid var(--rf-navy-border)',
              background: 'var(--rf-bg-deep)',
              color: 'var(--rf-cream)',
              fontFamily: 'inherit',
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            <option value="Both short-term and long-term projects">Both short-term and long-term projects</option>
            <option value="Long-term projects (3+ months)">Long-term projects (3+ months)</option>
            <option value="Short-term projects (less than 3 months)">Short-term projects (less than 3 months)</option>
          </select>
        </div>

        {/* Earnings privacy */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', position: 'relative' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
              Earnings privacy
            </span>
            <button
              type="button"
              aria-label="About earnings privacy"
              onMouseEnter={() => setHoveredTooltip('EARNINGS')}
              onMouseLeave={() => setHoveredTooltip(null)}
              onClick={() => setHoveredTooltip(t => (t === 'EARNINGS' ? null : 'EARNINGS'))}
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--rf-slate-400)',
                padding: 0,
                display: 'inline-flex',
                cursor: 'pointer',
              }}
            >
              <HelpCircle size={15} />
            </button>
          </div>

          {hoveredTooltip === 'EARNINGS' && (
            <div
              role="tooltip"
              style={{
                maxWidth: '360px',
                padding: '0.75rem 0.95rem',
                borderRadius: '10px',
                background: '#0F172A',
                color: '#FFFFFF',
                fontSize: '0.8rem',
                lineHeight: 1.45,
                boxShadow: '0 10px 25px rgba(0,0,0,0.22)',
              }}
            >
              By enabling this option, you will not show up in search results if a client chooses to filter the results by earnings.
            </div>
          )}

          <div style={{ fontSize: '0.86rem', color: 'var(--rf-slate-400)' }}>
            Want to keep your earnings private?
          </div>
          <div style={{ fontSize: '0.86rem', color: 'var(--rf-slate-400)' }}>
            <button
              type="button"
              onClick={() => onNavigate('/pricing')}
              style={{
                border: 'none',
                background: 'transparent',
                color: '#108a00',
                fontWeight: 600,
                padding: 0,
                fontFamily: 'inherit',
                fontSize: 'inherit',
                cursor: 'pointer',
              }}
            >
              Upgrade to a Refeir Agency Pro membership
            </button>{' '}
            to enable this setting.
          </div>
        </div>
      </div>

      {/* Card 2: Experience level */}
      <div
        style={{
          background: 'var(--rf-bg-card)',
          border: '1px solid var(--rf-navy-border)',
          borderRadius: '16px',
          padding: 'clamp(1.25rem, 3vw, 1.75rem)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.15rem',
        }}
      >
        <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
          Experience level
        </h3>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))',
            gap: '0.85rem',
          }}
        >
          {(
            [
              {
                id: 'entry',
                title: 'Entry level',
                desc: 'I am relatively new to this field',
              },
              {
                id: 'intermediate',
                title: 'Intermediate',
                desc: 'I have substantial experience in this field',
              },
              {
                id: 'expert',
                title: 'Expert',
                desc: 'I have comprehensive and deep expertise in this field',
              },
            ] as const
          ).map(level => {
            const active = experienceLevel === level.id;
            return (
              <button
                key={level.id}
                type="button"
                onClick={() => {
                  setExperienceLevel(level.id);
                  showToast('Experience Level Updated', `Agency experience level set to ${level.title}.`, 'SUCCESS');
                }}
                style={{
                  position: 'relative',
                  textAlign: 'left',
                  padding: '1.15rem',
                  borderRadius: '14px',
                  border: active ? '1.5px solid var(--rf-cream)' : '1px solid var(--rf-navy-border)',
                  background: active ? 'var(--rf-bg-surface)' : 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.94rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    {level.title}
                  </span>
                  <span
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '9999px',
                      border: active ? '2px solid #108a00' : '1.5px solid var(--rf-slate-400)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {active && (
                      <span
                        style={{
                          width: '9px',
                          height: '9px',
                          borderRadius: '9999px',
                          background: '#108a00',
                        }}
                      />
                    )}
                  </span>
                </div>
                <span style={{ fontSize: '0.84rem', color: 'var(--rf-slate-400)', lineHeight: 1.45 }}>
                  {level.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Card 3: Categories */}
      <div
        style={{
          background: 'var(--rf-bg-card)',
          border: '1px solid var(--rf-navy-border)',
          borderRadius: '16px',
          padding: 'clamp(1.25rem, 3vw, 1.75rem)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
            Categories
          </h3>
          <button
            type="button"
            aria-label="Edit categories"
            onClick={() => {
              setDraftCategories(selectedCategories);
              setShowCategoriesModal(true);
            }}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              border: '1.5px solid var(--rf-navy-border)',
              background: 'transparent',
              color: '#108a00',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <Pencil size={15} />
          </button>
        </div>

        {groupedSelected.length === 0 ? (
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rf-slate-400)' }}>
            No categories selected yet. Click the edit button to choose up to 10 services your agency offers.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            {groupedSelected.map(group => (
              <div key={group.category} style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                <div style={{ fontSize: '0.98rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  {group.category}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {group.selected.map(item => (
                    <span
                      key={item}
                      style={{
                        padding: '0.28rem 0.65rem',
                        borderRadius: '8px',
                        background: 'var(--rf-bg-surface)',
                        border: '1px solid var(--rf-navy-border)',
                        fontSize: '0.8rem',
                        fontWeight: 500,
                        color: 'var(--rf-cream)',
                      }}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Card 4: Linked accounts */}
      <div
        style={{
          background: 'var(--rf-bg-card)',
          border: '1px solid var(--rf-navy-border)',
          borderRadius: '16px',
          padding: 'clamp(1.25rem, 3vw, 1.75rem)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.1rem',
        }}
      >
        <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
          Linked accounts
        </h3>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
            gap: '0.85rem',
          }}
        >
          <button
            type="button"
            onClick={() => {
              const next = !linkedGithub;
              setLinkedGithub(next);
              try {
                localStorage.setItem('refeir_agency_linked_github_v1', String(next));
              } catch {}
              showToast(
                next ? 'GitHub Linked' : 'GitHub Unlinked',
                next ? 'Agency GitHub organization connected.' : 'Agency GitHub connection removed.',
                next ? 'SUCCESS' : 'INFO'
              );
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.55rem',
              padding: '0.68rem 1.15rem',
              borderRadius: '9999px',
              border: linkedGithub ? '1.5px solid #108a00' : '1px solid var(--rf-navy-border)',
              background: linkedGithub ? 'rgba(16, 138, 0, 0.08)' : 'var(--rf-bg-surface)',
              color: 'var(--rf-cream)',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <svg width="17" height="17" viewBox="0 0 1024 1024" fill="none" aria-hidden="true">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M8 0C3.58 0 0 3.58 0 8C0 11.54 2.29 14.53 5.47 15.59C5.87 15.66 6.02 15.42 6.02 15.21C6.02 15.02 6.01 14.39 6.01 13.72C4 14.09 3.48 13.23 3.32 12.78C3.23 12.55 2.84 11.84 2.5 11.65C2.22 11.5 1.82 11.13 2.49 11.12C3.12 11.11 3.57 11.7 3.72 11.94C4.44 13.15 5.59 12.81 6.05 12.6C6.12 12.08 6.33 11.73 6.56 11.53C4.78 11.33 2.92 10.64 2.92 7.58C2.92 6.71 3.23 5.99 3.74 5.43C3.66 5.23 3.38 4.41 3.82 3.31C3.82 3.31 4.49 3.1 6.02 4.13C6.66 3.95 7.34 3.86 8.02 3.86C8.7 3.86 9.38 3.95 10.02 4.13C11.55 3.09 12.22 3.31 12.22 3.31C12.66 4.41 12.38 5.23 12.3 5.43C12.81 5.99 13.12 6.7 13.12 7.58C13.12 10.65 11.25 11.33 9.47 11.53C9.76 11.78 10.01 12.26 10.01 13.01C10.01 14.08 10 14.94 10 15.21C10 15.42 10.15 15.67 10.55 15.59C13.71 14.53 16 11.53 16 8C16 3.58 12.42 0 8 0Z"
                transform="scale(64)"
                fill="currentColor"
              />
            </svg>
            <span>{linkedGithub ? 'GitHub Connected' : 'GitHub'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !linkedStackOverflow;
              setLinkedStackOverflow(next);
              try {
                localStorage.setItem('refeir_agency_linked_so_v1', String(next));
              } catch {}
              showToast(
                next ? 'StackOverflow Linked' : 'StackOverflow Unlinked',
                next ? 'Agency StackOverflow profile connected.' : 'Agency StackOverflow connection removed.',
                next ? 'SUCCESS' : 'INFO'
              );
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.55rem',
              padding: '0.68rem 1.15rem',
              borderRadius: '9999px',
              border: linkedStackOverflow ? '1.5px solid #108a00' : '1px solid var(--rf-navy-border)',
              background: linkedStackOverflow ? 'rgba(16, 138, 0, 0.08)' : 'var(--rf-bg-surface)',
              color: 'var(--rf-cream)',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18.986 21.865v-6.404h2.134V24H1.844v-8.539h2.13v6.404h15.012zM6.111 19.731H16.85v-2.137H6.111v2.137zm.259-4.852 10.48 2.189.451-2.07-10.478-2.187-.453 2.068zm1.359-5.056 9.705 4.53.903-1.95-9.706-4.53-.902 1.936v.014zm2.715-4.785 8.217 6.855 1.359-1.62-8.216-6.853-1.35 1.617-.01.001zM15.751 0l-1.746 1.294 6.405 8.604 1.746-1.294L15.749 0h.002z" />
            </svg>
            <span>{linkedStackOverflow ? 'StackOverflow Connected' : 'StackOverflow'}</span>
          </button>
        </div>
      </div>

      {/* Card 5: AI preference */}
      <div
        style={{
          background: 'var(--rf-bg-card)',
          border: '1px solid var(--rf-navy-border)',
          borderRadius: '16px',
          padding: 'clamp(1.25rem, 3vw, 1.75rem)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: '1.1rem',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <h3 style={{ margin: 0, fontSize: 'clamp(1.2rem, 2vw, 1.38rem)', fontWeight: 600, color: 'var(--rf-cream)' }}>
            AI preference
          </h3>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rf-slate-400)', lineHeight: 1.5 }}>
            Choose how your data is used{' '}
            <button
              type="button"
              onClick={() => onNavigate('/help')}
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--rf-cream)',
                textDecoration: 'underline',
                padding: 0,
                fontFamily: 'inherit',
                fontSize: 'inherit',
                cursor: 'pointer',
              }}
            >
              Learn more
            </button>
          </p>
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.9rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
          <Check size={17} />
          <span>{aiTrainingOptIn ? 'Use Refeir with AI' : 'Refeir AI data training disabled'}</span>
        </div>

        <button
          type="button"
          onClick={() => {
            setDraftAiPrefs(aiPrefs);
            setShowAiPrefsModal(true);
          }}
          style={{
            border: '1.5px solid #108a00',
            borderRadius: '9999px',
            background: 'transparent',
            color: '#108a00',
            padding: '0.52rem 1.35rem',
            fontFamily: 'inherit',
            fontSize: '0.88rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Change preference
        </button>
      </div>

      {/* Categories Modal */}
      {showCategoriesModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Categories"
            onClick={() => setShowCategoriesModal(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 10000,
              background: 'rgba(15, 23, 42, 0.55)',
              backdropFilter: 'blur(2px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
            }}
          >
            <div
              onClick={e => e.stopPropagation()}
              style={{
                width: 'min(100%, 680px)',
                maxHeight: 'calc(100vh - 2rem)',
                borderRadius: '18px',
                background: 'var(--rf-bg-card)',
                border: '1px solid var(--rf-navy-border)',
                boxShadow: '0 24px 60px rgba(15, 23, 42, 0.3)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }}
            >
              {/* Modal Header */}
              <div
                style={{
                  padding: '1.25rem 1.5rem 0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                }}
              >
                <h3 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  Categories
                </h3>
                <button
                  type="button"
                  aria-label="Close categories modal"
                  onClick={() => setShowCategoriesModal(false)}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '9999px',
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--rf-slate-400)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Scrollable Body */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '0.25rem 1.5rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    What are the main services you offer to clients?
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--rf-slate-400)', marginTop: '0.2rem' }}>
                    Select up to 10 categories ({draftCategories.length}/10 selected).
                  </div>
                </div>

                {/* Selected Pills */}
                {draftCategories.length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.45rem',
                      paddingBottom: '0.85rem',
                      borderBottom: '1px solid var(--rf-navy-border)',
                    }}
                  >
                    {draftCategories.map(item => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleDraftCategory(item)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          padding: '0.32rem 0.7rem',
                          borderRadius: '9999px',
                          border: '1px solid var(--rf-navy-border)',
                          background: 'var(--rf-bg-surface)',
                          color: 'var(--rf-cream)',
                          fontSize: '0.8rem',
                          fontWeight: 500,
                          cursor: 'pointer',
                        }}
                      >
                        <span>{item}</span>
                        <X size={13} />
                      </button>
                    ))}
                  </div>
                )}

                {/* Accordion Groups */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {AGENCY_CATEGORY_GROUPS.map(group => {
                    const isOpen = Boolean(expandedCategoryGroups[group.category]);
                    return (
                      <div
                        key={group.category}
                        style={{
                          borderBottom: '1px solid var(--rf-navy-border)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCategoryGroups(prev => ({
                              ...prev,
                              [group.category]: !prev[group.category],
                            }))
                          }
                          style={{
                            width: '100%',
                            padding: '1rem 0',
                            border: 'none',
                            background: 'transparent',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.75rem',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <span style={{ fontSize: '1.02rem', fontWeight: 500, color: 'var(--rf-cream)' }}>
                            {group.category}
                          </span>
                          {isOpen ? (
                            <ChevronUp size={17} style={{ color: 'var(--rf-slate-400)', flexShrink: 0 }} />
                          ) : (
                            <ChevronDown size={17} style={{ color: 'var(--rf-slate-400)', flexShrink: 0 }} />
                          )}
                        </button>

                        {isOpen && (
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))',
                              gap: '0.75rem 1.25rem',
                              paddingBottom: '1.15rem',
                            }}
                          >
                            {group.items.map(item => {
                              const checked = draftCategories.includes(item);
                              return (
                                <label
                                  key={item}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.6rem',
                                    fontSize: '0.88rem',
                                    fontWeight: 500,
                                    color: 'var(--rf-cream)',
                                    cursor: 'pointer',
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleDraftCategory(item)}
                                  />
                                  <span>{item}</span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Modal Footer */}
              <div
                style={{
                  padding: '0.95rem 1.5rem',
                  borderTop: '1px solid var(--rf-navy-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: '1rem',
                  background: 'var(--rf-bg-card)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowCategoriesModal(false)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--rf-cream)',
                    fontFamily: 'inherit',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    padding: '0.5rem 0.75rem',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategories(draftCategories);
                    try {
                      localStorage.setItem('refeir_agency_categories_v1', JSON.stringify(draftCategories));
                    } catch {}
                    setShowCategoriesModal(false);
                    showToast('Categories Saved', `${draftCategories.length} agency service categories saved.`, 'SUCCESS');
                  }}
                  style={{
                    border: 'none',
                    borderRadius: '9999px',
                    background: '#108a00',
                    color: '#FFFFFF',
                    fontFamily: 'inherit',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    padding: '0.58rem 1.45rem',
                    cursor: 'pointer',
                  }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Update Your AI Preferences Modal */}
      {showAiPrefsModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Update your AI preferences"
            onClick={() => setShowAiPrefsModal(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 10000,
              background: 'rgba(15, 23, 42, 0.55)',
              backdropFilter: 'blur(2px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
            }}
          >
            <div
              onClick={e => e.stopPropagation()}
              style={{
                width: 'min(100%, 620px)',
                maxHeight: 'calc(100vh - 2rem)',
                overflowY: 'auto',
                borderRadius: '18px',
                background: 'var(--rf-bg-card)',
                border: '1px solid var(--rf-navy-border)',
                boxShadow: '0 24px 60px rgba(15, 23, 42, 0.3)',
                padding: 'clamp(1.35rem, 3vw, 2rem)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.35rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  Update your AI preferences
                </h3>
                <button
                  type="button"
                  aria-label="Close AI preferences"
                  onClick={() => setShowAiPrefsModal(false)}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '9999px',
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--rf-slate-400)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rf-slate-400)', lineHeight: 1.55 }}>
                Allow your data to help train and improve the AI models that power Refeir. You can change this setting anytime.{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('/help')}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--rf-cream)',
                    textDecoration: 'underline',
                    padding: 0,
                    fontFamily: 'inherit',
                    fontSize: 'inherit',
                    cursor: 'pointer',
                  }}
                >
                  Learn more
                </button>
              </p>

              {/* Communications and work product data */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    Communications and work product data
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)', marginTop: '0.15rem' }}>
                    Used to train AI models that personalize your experience and are accessible only to you
                  </div>
                </div>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={draftAiPrefs.commsData}
                    onChange={e => setDraftAiPrefs((p: typeof aiPrefs) => ({ ...p, commsData: e.target.checked }))}
                  />
                  <span>Use my communications data (e.g. messages, Refeir Video Meetings)</span>
                </label>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={draftAiPrefs.workProductData}
                    onChange={e => setDraftAiPrefs((p: typeof aiPrefs) => ({ ...p, workProductData: e.target.checked }))}
                  />
                  <span>Use my work product data</span>
                </label>
              </div>

              {/* Platform data */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    Platform data
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)', marginTop: '0.15rem' }}>
                    Used to train AI models that improve Refeir for everyone
                  </div>
                </div>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={draftAiPrefs.platformOtherData}
                    onChange={e => setDraftAiPrefs((p: typeof aiPrefs) => ({ ...p, platformOtherData: e.target.checked }))}
                  />
                  <span>Use my other data (e.g. job posts, proposals)</span>
                </label>
              </div>

              <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--rf-slate-400)', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--rf-cream)' }}>Note:</strong> Certain data must be processed to train systems that protect the platform. Model training for fraud detection and trust and safety purposes is not subject to opt-out.{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('/privacy')}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--rf-cream)',
                    textDecoration: 'underline',
                    padding: 0,
                    fontFamily: 'inherit',
                    fontSize: 'inherit',
                    cursor: 'pointer',
                  }}
                >
                  Learn more
                </button>
              </p>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                  paddingTop: '0.5rem',
                }}
              >
                <span style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)' }}>
                  It may take up to 24 hours for your changes to apply.
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setAiPrefs(draftAiPrefs);
                    try {
                      localStorage.setItem('refeir_agency_ai_prefs_v1', JSON.stringify(draftAiPrefs));
                    } catch {}
                    const anyOptedIn = Boolean(draftAiPrefs.commsData || draftAiPrefs.workProductData || draftAiPrefs.platformOtherData);
                    setAiTrainingOptIn(anyOptedIn);
                    setShowAiPrefsModal(false);
                    showToast('AI Preferences Saved', 'Your Refeir AI data preferences have been updated.', 'SUCCESS');
                  }}
                  style={{
                    border: 'none',
                    borderRadius: '9999px',
                    background: '#108a00',
                    color: '#FFFFFF',
                    fontFamily: 'inherit',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    padding: '0.58rem 1.45rem',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  Save preferences
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
