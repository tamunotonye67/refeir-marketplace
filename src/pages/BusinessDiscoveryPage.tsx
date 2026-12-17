import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  Pencil,
  ShieldCheck,
  Users,
  Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import '../styles/business-discovery.css';

interface BusinessDiscoveryPageProps {
  onNavigate: (path: string) => void;
}

const DRAFT_STORAGE_KEY = 'rf_business_discovery_draft';

const TEAM_OPTIONS = [
  {
    id: 'pod',
    title: 'Full engineering pod',
    desc: '2–4 vetted engineers + designer ready to ship together.',
    icon: Layers,
    usualTeam: '1 Tech Lead + 2 Senior Engineers + 1 DevOps',
    samplePeople: [
      {
        name: 'Kwame Mensah',
        role: 'Staff Cloud Lead · Ghana',
        avatar: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=120&q=80'
      },
      {
        name: 'Amara Diallo',
        role: 'Senior Fullstack · Senegal',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80'
      }
    ]
  },
  {
    id: 'solo',
    title: '1–2 senior engineers',
    desc: 'Plug experienced builders straight into your existing team.',
    icon: Users,
    usualTeam: '1–2 Senior Specialists matched to your stack',
    samplePeople: [
      {
        name: 'Babatunde Adeleke',
        role: 'DevOps & Backend · Nigeria',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80'
      },
      {
        name: 'Zola Dlamini',
        role: 'Frontend Lead · South Africa',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'
      }
    ]
  },
  {
    id: 'ai',
    title: 'AI & data build',
    desc: 'LLM workflows, agents, and backend data pipelines.',
    icon: Zap,
    usualTeam: '1 AI Engineer + 1 Backend / Data Engineer',
    samplePeople: [
      {
        name: 'Kofi Boateng',
        role: 'ML & LLM Engineer · Ghana',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80'
      },
      {
        name: 'Nadia Mwangi',
        role: 'Data Pipelines · Kenya',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=120&q=80'
      }
    ]
  },
  {
    id: 'design',
    title: 'Product design & UI',
    desc: 'Senior product designers and design systems.',
    icon: Compass,
    usualTeam: '1 Lead Product Designer + UI Systems support',
    samplePeople: [
      {
        name: 'Zola Dlamini',
        role: 'Lead Product Designer · SA',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'
      },
      {
        name: 'Tunde Adeyemi',
        role: 'Design Systems · Nigeria',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=120&q=80'
      }
    ]
  }
] as const;

const POPULAR_SKILLS = [
  'React',
  'TypeScript',
  'Node.js',
  'Python',
  'Go',
  'AWS',
  'Next.js',
  'AI / LLMs',
  'Flutter',
  'UI/UX Design',
  'PostgreSQL',
  'DevOps'
];

const TIMELINE_OPTIONS = [
  { id: '48h', title: 'Right away (48h)', desc: 'Need vetted profiles this week.' },
  { id: '2w', title: 'Within 2 weeks', desc: 'Preparing to kick off a new sprint.' },
  { id: '1m', title: 'Next month', desc: 'Planning upcoming headcount.' },
  { id: 'explore', title: 'Just exploring', desc: 'Comparing options and rates.' }
];

const OVERLAP_OPTIONS = [
  'EU overlap (5–8h)',
  'US East overlap',
  'Flexible / Async'
];

const HOURLY_PRESETS = ['$35 – $55/hr', '$55 – $85/hr', '$85 – $120/hr'];
const MONTHLY_PRESETS = ['$4k – $8k/mo', '$8k – $15k/mo', '$15k+/mo'];

interface DiscoveryDraft {
  step: number;
  teamType: string;
  roleTitle: string;
  skills: string[];
  timeline: string;
  overlap: string;
  budgetMode: 'hourly' | 'monthly';
  budgetRange: string;
  notes: string;
}

const DEFAULT_DRAFT: DiscoveryDraft = {
  step: 1,
  teamType: 'Full engineering pod',
  roleTitle: '',
  skills: ['React', 'TypeScript'],
  timeline: 'Right away (48h)',
  overlap: 'EU overlap (5–8h)',
  budgetMode: 'hourly',
  budgetRange: '$55 – $85/hr',
  notes: ''
};

export const BusinessDiscoveryPage: React.FC<BusinessDiscoveryPageProps> = ({
  onNavigate
}) => {
  const { currentUser } = useAuth();
  const { showToast } = useNotification();

  const [draft, setDraft] = useState<DiscoveryDraft>(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_DRAFT, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_DRAFT;
  });

  const [customSkill, setCustomSkill] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [returnToReview, setReturnToReview] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage errors
    }
  }, [draft]);

  const updateDraft = (patch: Partial<DiscoveryDraft>) => {
    setDraft(prev => ({ ...prev, ...patch }));
  };

  const editFromReview = (targetStep: number) => {
    setReturnToReview(true);
    updateDraft({ step: targetStep });
  };

  const toggleSkill = (skill: string) => {
    const exists = draft.skills.includes(skill);
    if (exists) {
      updateDraft({ skills: draft.skills.filter(s => s !== skill) });
    } else {
      updateDraft({ skills: [...draft.skills, skill] });
    }
  };

  const handleAddSkill = () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!draft.skills.includes(trimmed)) {
      updateDraft({ skills: [...draft.skills, trimmed] });
    }
    setCustomSkill('');
  };

  const handleSubmit = () => {
    if (!currentUser) {
      onNavigate('/signup?redirect=/business/start');
      return;
    }
    try {
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setSubmitted(true);
    showToast('Shortlist request sent!', 'Expect vetted profiles within 48 hours.', 'SUCCESS');
  };

  const totalSteps = 6;
  const progressPct = Math.round((draft.step / totalSteps) * 100);

  if (submitted) {
    return (
      <div className="rf-bd-page">
        <header className="rf-bd-topbar">
          <div className="rf-bd-topbar-inner">
            <button
              type="button"
              className="rf-bd-exit-btn"
              onClick={() => onNavigate('/business')}
            >
              <ArrowLeft size={15} /> Back to Business
            </button>
            <span className="rf-bd-step-count">Request sent</span>
          </div>
        </header>

        <main className="rf-bd-main">
          <div className="rf-bd-success-card">
            <div className="rf-bd-success-icon">
              <CheckCircle2 size={28} />
            </div>
            <h2>We&rsquo;re matching your team now</h2>
            <p>
              Thanks, {currentUser?.first_name || 'there'}. Our senior scouts are reviewing your brief for{' '}
              <strong>{draft.roleTitle.trim() || draft.teamType}</strong> and will send vetted profiles within 48 hours.
            </p>
            <div className="rf-bd-auth-actions" style={{ justifyContent: 'center' }}>
              <button
                type="button"
                className="rf-bd-btn-next"
                onClick={() => onNavigate('/marketplace')}
              >
                Browse talent <ArrowRight size={15} />
              </button>
              <button
                type="button"
                className="rf-bd-btn-back"
                onClick={() => onNavigate('/business')}
              >
                Return to Business
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="rf-bd-page">
      <header className="rf-bd-topbar">
        <div className="rf-bd-topbar-inner">
          <button
            type="button"
            className="rf-bd-exit-btn"
            onClick={() => onNavigate('/business')}
          >
            <ArrowLeft size={15} /> Back to Business
          </button>

          <div className="rf-bd-progress-wrap">
            <span className="rf-bd-step-count">{draft.step}/{totalSteps}</span>
            <div className="rf-bd-progress-track" aria-hidden="true">
              <div
                className="rf-bd-progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="rf-bd-main">
        {draft.step === 1 && (
          <div className="rf-bd-split">
            <div className="rf-bd-left">
              <span className="rf-bd-kicker">Step 1 of 6 · Team</span>
              <h1 className="rf-bd-title">Let&rsquo;s start with what you&rsquo;re building</h1>
              <p className="rf-bd-subtitle">
                Pick the setup that fits your team best, and give your role or project a quick title.
              </p>
              <div className="rf-bd-trust-note">
                <ShieldCheck size={18} />
                <span>No upfront fees. You only pay when you approve the work.</span>
              </div>
            </div>

            <div className="rf-bd-right">
              <div className="rf-bd-option-grid">
                {TEAM_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const selected = draft.teamType === opt.title;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`rf-bd-option-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => updateDraft({ teamType: opt.title })}
                    >
                      <div className="rf-bd-option-top">
                        <span className="rf-bd-option-icon">
                          <Icon size={17} />
                        </span>
                        <span className="rf-bd-radio-dot">
                          {selected && <Check size={11} strokeWidth={3} />}
                        </span>
                      </div>
                      <strong>{opt.title}</strong>
                      <span>{opt.desc}</span>
                    </button>
                  );
                })}
              </div>

              <div className="rf-bd-field">
                <label className="rf-bd-label" htmlFor="bd-role-title">
                  Role or project title (optional)
                </label>
                <div className="rf-bd-input-box">
                  <input
                    id="bd-role-title"
                    type="text"
                    className="rf-bare-input"
                    placeholder="e.g. Senior React & Node Engineer, or Fintech mobile app"
                    value={draft.roleTitle}
                    onChange={(e) => updateDraft({ roleTitle: e.target.value })}
                  />
                </div>
              </div>

              {(() => {
                const selectedTeam =
                  TEAM_OPTIONS.find((t) => t.title === draft.teamType) || TEAM_OPTIONS[0];
                return (
                  <div className="rf-bd-team-preview">
                    <div className="rf-bd-team-preview-head">
                      <span>Who&rsquo;s usually in this team</span>
                      <strong>{selectedTeam.usualTeam}</strong>
                    </div>
                    <div className="rf-bd-sample-people">
                      {selectedTeam.samplePeople.map((person) => (
                        <div key={person.name} className="rf-bd-sample-person">
                          <img src={person.avatar} alt={person.name} loading="lazy" />
                          <div>
                            <strong>{person.name}</strong>
                            <span>{person.role}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {draft.step === 2 && (
          <div className="rf-bd-split">
            <div className="rf-bd-left">
              <span className="rf-bd-kicker">Step 2 of 6 · Skills</span>
              <h1 className="rf-bd-title">What skills do you need?</h1>
              <p className="rf-bd-subtitle">
                Tap the main tools you use or type your own. This helps us pick the right engineers.
              </p>
            </div>

            <div className="rf-bd-right">
              <div className="rf-bd-field">
                <label className="rf-bd-label" htmlFor="bd-skill-input">
                  Add a skill or tool
                </label>
                <div className="rf-bd-input-box">
                  <input
                    id="bd-skill-input"
                    type="text"
                    className="rf-bare-input"
                    placeholder="Type a skill (e.g. Kotlin, Rust, Figma)..."
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="rf-bd-add-btn"
                    onClick={handleAddSkill}
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="rf-bd-field">
                <span className="rf-bd-label">Popular skills</span>
                <div className="rf-bd-chips">
                  {Array.from(new Set([...draft.skills, ...POPULAR_SKILLS])).map((skill) => {
                    const selected = draft.skills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        className={`rf-bd-chip ${selected ? 'is-selected' : ''}`}
                        onClick={() => toggleSkill(skill)}
                      >
                        {selected && <Check size={13} strokeWidth={2.8} />}
                        <span>{skill}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {draft.step === 3 && (
          <div className="rf-bd-split">
            <div className="rf-bd-left">
              <span className="rf-bd-kicker">Step 3 of 6 · Timing</span>
              <h1 className="rf-bd-title">When do you want to start?</h1>
              <p className="rf-bd-subtitle">
                Most teams meet their shortlist in 48 hours and kick off the same week.
              </p>
            </div>

            <div className="rf-bd-right">
              <div className="rf-bd-option-grid">
                {TIMELINE_OPTIONS.map((opt) => {
                  const selected = draft.timeline === opt.title;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`rf-bd-option-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => updateDraft({ timeline: opt.title })}
                    >
                      <div className="rf-bd-option-top">
                        <span className="rf-bd-option-icon">
                          <Clock size={17} />
                        </span>
                        <span className="rf-bd-radio-dot">
                          {selected && <Check size={11} strokeWidth={3} />}
                        </span>
                      </div>
                      <strong>{opt.title}</strong>
                      <span>{opt.desc}</span>
                    </button>
                  );
                })}
              </div>

              <div className="rf-bd-field">
                <span className="rf-bd-label">Working hours overlap</span>
                <div className="rf-bd-chips">
                  {OVERLAP_OPTIONS.map((opt) => {
                    const selected = draft.overlap === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        className={`rf-bd-chip ${selected ? 'is-selected' : ''}`}
                        onClick={() => updateDraft({ overlap: opt })}
                      >
                        {selected && <Check size={13} strokeWidth={2.8} />}
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {draft.step === 4 && (
          <div className="rf-bd-split">
            <div className="rf-bd-left">
              <span className="rf-bd-kicker">Step 4 of 6 · Budget</span>
              <h1 className="rf-bd-title">What&rsquo;s your comfortable budget?</h1>
              <p className="rf-bd-subtitle">
                Pick a range that feels right. We&rsquo;ll match you with engineers in your budget.
              </p>
            </div>

            <div className="rf-bd-right">
              <div className="rf-bd-seg-toggle" role="tablist" aria-label="Budget type">
                <button
                  type="button"
                  role="tab"
                  aria-selected={draft.budgetMode === 'hourly'}
                  className={draft.budgetMode === 'hourly' ? 'is-active' : ''}
                  onClick={() =>
                    updateDraft({
                      budgetMode: 'hourly',
                      budgetRange: HOURLY_PRESETS[1]
                    })
                  }
                >
                  Hourly rate
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={draft.budgetMode === 'monthly'}
                  className={draft.budgetMode === 'monthly' ? 'is-active' : ''}
                  onClick={() =>
                    updateDraft({
                      budgetMode: 'monthly',
                      budgetRange: MONTHLY_PRESETS[1]
                    })
                  }
                >
                  Monthly pod
                </button>
              </div>

              <div className="rf-bd-chips">
                {(draft.budgetMode === 'hourly' ? HOURLY_PRESETS : MONTHLY_PRESETS).map(
                  (preset) => {
                    const selected = draft.budgetRange === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        className={`rf-bd-chip ${selected ? 'is-selected' : ''}`}
                        onClick={() => updateDraft({ budgetRange: preset })}
                      >
                        {selected && <Check size={13} strokeWidth={2.8} />}
                        <span>{preset}</span>
                      </button>
                    );
                  }
                )}
              </div>

              <div className="rf-bd-field">
                <label className="rf-bd-label" htmlFor="bd-custom-budget">
                  Or type a custom budget
                </label>
                <div className="rf-bd-input-box">
                  <input
                    id="bd-custom-budget"
                    type="text"
                    className="rf-bare-input"
                    placeholder={draft.budgetMode === 'hourly' ? 'e.g. $65/hr' : 'e.g. $10,000/mo'}
                    value={draft.budgetRange}
                    onChange={(e) => updateDraft({ budgetRange: e.target.value })}
                  />
                </div>
              </div>

              <div className="rf-bd-savings-hint">
                Most teams save 50–65% compared to US/EU hiring — with no upfront fees.
              </div>
            </div>
          </div>
        )}

        {draft.step === 5 && (
          <div className="rf-bd-split">
            <div className="rf-bd-left">
              <span className="rf-bd-kicker">Step 5 of 6 · Review</span>
              <h1 className="rf-bd-title">Review your request</h1>
              <p className="rf-bd-subtitle">
                Everything look right? Tap the pen icon on anything you want to change, or add a quick note below.
              </p>
            </div>

            <div className="rf-bd-right">
              <div className="rf-bd-summary-card">
                <div className="rf-bd-summary-row">
                  <span>Team setup</span>
                  <div className="rf-bd-summary-val">
                    <strong>{draft.teamType}</strong>
                    <button
                      type="button"
                      className="rf-bd-edit-btn"
                      aria-label="Edit team setup"
                      title="Edit team setup"
                      onClick={() => editFromReview(1)}
                    >
                      <Pencil size={13} strokeWidth={2.2} />
                    </button>
                  </div>
                </div>
                <div className="rf-bd-summary-row">
                  <span>Role / Project</span>
                  <div className="rf-bd-summary-val">
                    <strong>{draft.roleTitle.trim() || 'Not specified'}</strong>
                    <button
                      type="button"
                      className="rf-bd-edit-btn"
                      aria-label="Edit role or project"
                      title="Edit role or project"
                      onClick={() => editFromReview(1)}
                    >
                      <Pencil size={13} strokeWidth={2.2} />
                    </button>
                  </div>
                </div>
                <div className="rf-bd-summary-row">
                  <span>Skills</span>
                  <div className="rf-bd-summary-val">
                    <strong>{draft.skills.length ? draft.skills.join(', ') : 'Open to recommendations'}</strong>
                    <button
                      type="button"
                      className="rf-bd-edit-btn"
                      aria-label="Edit skills"
                      title="Edit skills"
                      onClick={() => editFromReview(2)}
                    >
                      <Pencil size={13} strokeWidth={2.2} />
                    </button>
                  </div>
                </div>
                <div className="rf-bd-summary-row">
                  <span>Timeline</span>
                  <div className="rf-bd-summary-val">
                    <strong>{draft.timeline} · {draft.overlap}</strong>
                    <button
                      type="button"
                      className="rf-bd-edit-btn"
                      aria-label="Edit timeline"
                      title="Edit timeline"
                      onClick={() => editFromReview(3)}
                    >
                      <Pencil size={13} strokeWidth={2.2} />
                    </button>
                  </div>
                </div>
                <div className="rf-bd-summary-row">
                  <span>Budget</span>
                  <div className="rf-bd-summary-val">
                    <strong>{draft.budgetRange}</strong>
                    <button
                      type="button"
                      className="rf-bd-edit-btn"
                      aria-label="Edit budget"
                      title="Edit budget"
                      onClick={() => editFromReview(4)}
                    >
                      <Pencil size={13} strokeWidth={2.2} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="rf-bd-field">
                <label className="rf-bd-label" htmlFor="bd-notes">
                  Anything else we should know? (optional)
                </label>
                <div className="rf-bd-textarea-box">
                  <textarea
                    id="bd-notes"
                    className="rf-bare-input"
                    placeholder="Share a quick note about your product, goals, or team..."
                    value={draft.notes}
                    onChange={(e) => updateDraft({ notes: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {draft.step === 6 && (
          <div className="rf-bd-split">
            <div className="rf-bd-left">
              <span className="rf-bd-kicker">Step 6 of 6 · Send</span>
              <h1 className="rf-bd-title">
                {currentUser ? 'Ready to get your shortlist?' : 'One last step to send your request'}
              </h1>
              <p className="rf-bd-subtitle">
                Once sent, our senior scouts will match you with vetted engineers within 48 hours.
              </p>
            </div>

            <div className="rf-bd-right">
              {!currentUser ? (
                <div className="rf-bd-auth-card">
                  <div className="rf-bd-auth-visual">
                    <div className="rf-bd-avatar-stack" aria-hidden="true">
                      <img src="https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=120&q=80" alt="" />
                      <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80" alt="" />
                      <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80" alt="" />
                    </div>
                    <div className="rf-bd-auth-visual-text">
                      <strong>Your shortlist is ready to match</strong>
                      <span><ShieldCheck size={13} /> Vetted engineers · 48h SLA</span>
                    </div>
                  </div>
                  <h3>Create a free account to send your request</h3>
                  <p>
                    Your answers are saved. Sign up in seconds so we can send your vetted shortlist straight to your dashboard and email.
                  </p>
                  <div className="rf-bd-auth-actions">
                    <button
                      type="button"
                      className="rf-bd-btn-next"
                      onClick={() => onNavigate('/signup?redirect=/business/start')}
                    >
                      Sign up <ArrowRight size={15} />
                    </button>
                    <button
                      type="button"
                      className="rf-bd-btn-back"
                      onClick={() => onNavigate('/login?redirect=/business/start')}
                    >
                      Log in
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rf-bd-auth-card">
                  <h3>Everything is ready</h3>
                  <p>
                    Submitting as <strong>{`${currentUser.first_name} ${currentUser.last_name}`.trim()}</strong> ({currentUser.email}).
                  </p>
                  <button
                    type="button"
                    className="rf-bd-btn-next"
                    onClick={handleSubmit}
                  >
                    Send shortlist request <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="rf-bd-footer">
        <div className="rf-bd-footer-inner">
          <button
            type="button"
            className="rf-bd-btn-back"
            onClick={() => {
              if (returnToReview) {
                setReturnToReview(false);
                updateDraft({ step: 5 });
              } else if (draft.step > 1) {
                updateDraft({ step: draft.step - 1 });
              } else {
                onNavigate('/business');
              }
            }}
          >
            <ArrowLeft size={15} />{' '}
            {returnToReview ? 'Cancel edit' : draft.step === 1 ? 'Back' : 'Previous'}
          </button>

          {draft.step < totalSteps ? (
            <button
              type="button"
              className="rf-bd-btn-next"
              onClick={() => {
                if (returnToReview) {
                  setReturnToReview(false);
                  updateDraft({ step: 5 });
                } else {
                  updateDraft({ step: draft.step + 1 });
                }
              }}
            >
              {returnToReview ? 'Save & back to review' : 'Next'} <ArrowRight size={15} />
            </button>
          ) : (
            <button
              type="button"
              className="rf-bd-btn-next"
              onClick={handleSubmit}
            >
              {currentUser ? 'Send shortlist request' : 'Sign up & send'} <ArrowRight size={15} />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};
