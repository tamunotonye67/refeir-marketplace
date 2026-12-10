import React, { useMemo, useState } from 'react';
import { Check, Clock, Info, Pencil, Plus, Search, Tag, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import '../../styles/client-job-post.css';

interface ClientJobPostFlowProps {
  onNavigate: (path: string) => void;
  onJobPublished?: (jobDraft: {
    title: string;
    skills: string[];
    scopeSize: string;
    duration: string;
    experienceLevel: string;
    contractToHire: boolean;
    budgetType: 'HOURLY' | 'FIXED';
    hourlyMin: string;
    hourlyMax: string;
    fixedBudget: string;
    description: string;
  }) => void;
}

type FlowMode = 'WELCOME' | 'AI_ASSIST' | 'WIZARD' | 'REVIEW';
type ScopeSize = 'Large' | 'Medium' | 'Small';
type ScopeDuration = 'More than 6 months' | '3 to 6 months' | '1 to 3 months';
type ScopeExperience = 'Entry' | 'Intermediate' | 'Expert';

const EXAMPLE_TITLES = [
  'Build responsive WordPress site with booking/payment functionality',
  'Graphic designer needed to design ad creative for multiple campaigns',
  'Facebook ad specialist needed for product launch'
];

const ALL_SKILLS = [
  'Graphic Design',
  'Adobe Photoshop',
  'Adobe Illustrator',
  'Logo Design',
  'Web Design',
  'Illustration',
  'Print Design',
  'Adobe InDesign',
  'Social Media Imagery',
  'Infographic',
  'Layout Design',
  'WordPress',
  'Clothing',
  'Banner Ad Design',
  'Photo Editing',
  'Brand Identity & Guidelines',
  'React',
  'TypeScript',
  'Node.js',
  'UI/UX Design',
  'Figma',
  'Digital Marketing',
  'Meta Ads',
  'SEO',
  'Copywriting'
];

const SCOPE_SIZE_OPTIONS: { value: ScopeSize; title: string; desc: string }[] = [
  {
    value: 'Large',
    title: 'Large',
    desc: 'Longer term or complex initiatives (ex. develop and execute a brand strategy (i.e., graphics, positioning))'
  },
  {
    value: 'Medium',
    title: 'Medium',
    desc: 'Well-defined projects (ex. design business rebrand package (i.e., logos, icons))'
  },
  {
    value: 'Small',
    title: 'Small',
    desc: 'Quick and straightforward tasks (ex. create logo for a new product)'
  }
];

const DURATION_OPTIONS: ScopeDuration[] = [
  'More than 6 months',
  '3 to 6 months',
  '1 to 3 months'
];

const EXPERIENCE_OPTIONS: { value: ScopeExperience; label: string; desc: string }[] = [
  {
    value: 'Entry',
    label: 'Entry',
    desc: 'Looking for someone relatively new to this field'
  },
  {
    value: 'Intermediate',
    label: 'Intermediate',
    desc: 'Looking for substantial experience in this field'
  },
  {
    value: 'Expert',
    label: 'Expert',
    desc: 'Looking for comprehensive and deep expertise in this field'
  }
];

const HISTOGRAM_BUCKETS = [
  { rate: 5, height: 76 },
  { rate: 9, height: 92 },
  { rate: 13, height: 72 },
  { rate: 17, height: 54 },
  { rate: 21, height: 40 },
  { rate: 25, height: 32 },
  { rate: 30, height: 22 },
  { rate: 35, height: 14 },
  { rate: 40, height: 9 },
  { rate: 46, height: 9 },
  { rate: 52, height: 3 },
  { rate: 58, height: 4 },
  { rate: 64, height: 3 },
  { rate: 70, height: 1 },
  { rate: 75, height: 1 }
];

const EXAMPLE_DESCRIPTIONS = [
  'We are looking for a designer to create cohesive ad creatives for 3 upcoming product launches. Deliverables include 6 static variations, 2 carousel templates, and source files in Figma or Adobe Illustrator.',
  'Need a full-stack developer to build a responsive booking platform with Stripe/Paystack checkout, calendar sync, and automated email confirmations.'
];

export const ClientJobPostFlow: React.FC<ClientJobPostFlowProps> = ({
  onNavigate,
  onJobPublished
}) => {
  const { currentUser } = useAuth();
  const { showToast } = useNotification();

  const [mode, setMode] = useState<FlowMode>('WELCOME');
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [aiPrompt, setAiPrompt] = useState('');

  // Step 1: Title
  const [title, setTitle] = useState('');

  // Step 2: Skills
  const [skillQuery, setSkillQuery] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);

  // Step 3: Scope progressive disclosure
  const [scopeSize, setScopeSize] = useState<ScopeSize | null>(null);
  const [editingSize, setEditingSize] = useState(false);

  const [duration, setDuration] = useState<ScopeDuration | null>(null);
  const [editingDuration, setEditingDuration] = useState(false);

  const [experienceLevel, setExperienceLevel] = useState<ScopeExperience | null>(null);
  const [editingExperience, setEditingExperience] = useState(false);

  const [contractToHire, setContractToHire] = useState<boolean | null>(null);
  const [editingContract, setEditingContract] = useState(false);

  // Step 4: Budget
  const [budgetType, setBudgetType] = useState<'HOURLY' | 'FIXED'>('HOURLY');
  const [hourlyMin, setHourlyMin] = useState('10.00');
  const [hourlyMax, setHourlyMax] = useState('25.00');
  const [fixedBudget, setFixedBudget] = useState('500.00');
  const [skipBudget, setSkipBudget] = useState(false);

  // Step 5: Description
  const [description, setDescription] = useState('');
  const [showDescExamples, setShowDescExamples] = useState(false);

  const firstName = currentUser?.first_name?.trim() || 'there';
  const isPhoneVerified = currentUser?.verification_status === 'IDENTITY_VERIFIED';

  const popularSkills = useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    return ALL_SKILLS.filter(s => !selectedSkills.includes(s)).filter(s =>
      q ? s.toLowerCase().includes(q) : true
    );
  }, [selectedSkills, skillQuery]);

  const addSkill = (skill: string) => {
    const clean = skill.trim();
    if (!clean || selectedSkills.includes(clean)) return;
    setSelectedSkills(prev => [...prev, clean]);
    setSkillQuery('');
  };

  const removeSkill = (skill: string) => {
    setSelectedSkills(prev => prev.filter(s => s !== skill));
  };

  const canProceed = useMemo(() => {
    if (step === 1) return title.trim().length >= 3;
    if (step === 2) return selectedSkills.length > 0;
    if (step === 3) {
      return (
        scopeSize !== null &&
        duration !== null &&
        experienceLevel !== null &&
        contractToHire !== null
      );
    }
    if (step === 4) {
      if (skipBudget) return true;
      if (budgetType === 'HOURLY') {
        const min = Number(hourlyMin);
        const max = Number(hourlyMax);
        return !Number.isNaN(min) && !Number.isNaN(max) && min > 0 && max >= min;
      }
      const fixed = Number(fixedBudget);
      return !Number.isNaN(fixed) && fixed > 0;
    }
    return description.trim().length >= 10;
  }, [
    step,
    title,
    selectedSkills.length,
    scopeSize,
    duration,
    experienceLevel,
    contractToHire,
    skipBudget,
    budgetType,
    hourlyMin,
    hourlyMax,
    fixedBudget,
    description
  ]);

  const handleAiGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const promptText = aiPrompt.trim() || 'Graphic designer needed to design ad creative for multiple campaigns';
    setTitle(promptText.length > 80 ? `${promptText.slice(0, 77)}...` : promptText);
    setSelectedSkills(['Graphic Design', 'Adobe Photoshop', 'Adobe Illustrator', 'Brand Identity & Guidelines']);
    setScopeSize('Medium');
    setDuration('3 to 6 months');
    setExperienceLevel('Intermediate');
    setContractToHire(false);
    setDescription(
      `We are looking for a skilled specialist for: ${promptText}.\n\nKey deliverables:\n- High-quality assets aligned with our brand guidelines\n- Clear milestone communication and fast iteration cycles`
    );
    setStep(1);
    setMode('WIZARD');
  };

  const handleNext = () => {
    if (!canProceed) return;
    if (step < 5) {
      setStep(prev => (prev + 1) as 1 | 2 | 3 | 4 | 5);
    } else {
      setMode('REVIEW');
    }
  };

  const handleBack = () => {
    if (mode === 'REVIEW') {
      setMode('WIZARD');
      setStep(5);
      return;
    }
    if (step > 1) {
      setStep(prev => (prev - 1) as 1 | 2 | 3 | 4 | 5);
    } else {
      setMode('WELCOME');
    }
  };

  const handlePublish = () => {
    if (onJobPublished) {
      onJobPublished({
        title: title.trim(),
        skills: selectedSkills,
        scopeSize: scopeSize || 'Medium',
        duration: duration || '3 to 6 months',
        experienceLevel: experienceLevel || 'Intermediate',
        contractToHire: Boolean(contractToHire),
        budgetType,
        hourlyMin,
        hourlyMax,
        fixedBudget,
        description: description.trim()
      });
    } else {
      showToast('Your job post has been published!', 'success');
      onNavigate('/dashboard/client');
    }
  };

  const renderStepper = (activeStage: 2 | 3) => (
    <div className="rf-cjp-stepper" aria-label="Job post progress">
      <div className="rf-cjp-step-item is-done">
        <div className="rf-cjp-step-dot">
          <Check size={12} strokeWidth={2.5} />
        </div>
        <span className="rf-cjp-step-label">Add business context</span>
      </div>
      <div className={`rf-cjp-step-item ${activeStage === 2 ? 'is-active' : 'is-done'}`}>
        <div className="rf-cjp-step-dot">
          {activeStage > 2 && <Check size={12} strokeWidth={2.5} />}
        </div>
        <span className="rf-cjp-step-label">Create job post</span>
      </div>
      <div className={`rf-cjp-step-item ${activeStage === 3 ? 'is-active' : ''}`}>
        <div className="rf-cjp-step-dot" />
        <span className="rf-cjp-step-label">Share with talent</span>
      </div>
    </div>
  );

  if (mode === 'WELCOME') {
    return (
      <div className="rf-cjp-page">
        <div className="rf-cjp-welcome-bg">
          <svg
            className="rf-cjp-bg-curves"
            viewBox="0 0 1200 720"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <circle cx="950" cy="340" r="460" stroke="#CBD5E1" strokeWidth="1" />
            <circle cx="240" cy="640" r="420" stroke="#CBD5E1" strokeWidth="1" />
            <circle cx="600" cy="110" r="560" stroke="#E2E8F0" strokeWidth="1" />
          </svg>

          {renderStepper(2)}

          <div className="rf-cjp-welcome-body">
            {/* Geometric Orbital Rings Emblem */}
            <div className="rf-cjp-emblem" aria-hidden="true">
              <svg width="76" height="76" viewBox="0 0 76 76" fill="none">
                <ellipse cx="38" cy="38" rx="30" ry="15" stroke="currentColor" strokeWidth="3.2" />
                <ellipse cx="38" cy="38" rx="30" ry="15" transform="rotate(45 38 38)" stroke="currentColor" strokeWidth="3.2" />
                <ellipse cx="38" cy="38" rx="30" ry="15" transform="rotate(90 38 38)" stroke="currentColor" strokeWidth="3.2" />
                <ellipse cx="38" cy="38" rx="30" ry="15" transform="rotate(135 38 38)" stroke="currentColor" strokeWidth="3.2" />
              </svg>
            </div>

            <h1 className="rf-cjp-welcome-title">
              Welcome, {firstName}!
              <br />
              Let&apos;s start with your first job post.
            </h1>

            <p className="rf-cjp-welcome-sub">
              It&apos;s the fastest way to meet top talent.
              <br />
              Get help from AI and be done in no time.
            </p>

            <button
              type="button"
              className="rf-cjp-ai-btn"
              onClick={() => setMode('AI_ASSIST')}
            >
              Get started using AI
            </button>

            <button
              type="button"
              className="rf-cjp-manual-link"
              onClick={() => {
                setStep(1);
                setMode('WIZARD');
              }}
            >
              I&apos;ll do it without AI
            </button>

            <p className="rf-cjp-ai-disclaimer">
              Powered by Refeir AI, our guided hiring assistant.
              <br />
              AI can make mistakes, so check for accuracy.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'AI_ASSIST') {
    return (
      <div className="rf-cjp-page">
        <div className="rf-cjp-welcome-bg">
          {renderStepper(2)}
          <div className="rf-cjp-welcome-body">
            <h1 className="rf-cjp-welcome-title">Tell Refeir AI what you want to build.</h1>
            <p className="rf-cjp-welcome-sub">
              Describe your project in a sentence or two and we&apos;ll draft your title, skills, scope, and description so you can review and adjust.
            </p>
            <form onSubmit={handleAiGenerate} style={{ width: '100%' }}>
              <textarea
                className="rf-cjp-textarea"
                placeholder="e.g. Graphic designer needed to design ad creative for multiple campaigns"
                value={aiPrompt}
                onChange={e => setAiPrompt(e.target.value)}
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button type="submit" className="rf-cjp-ai-btn">
                  Draft job post
                </button>
                <button
                  type="button"
                  className="rf-cjp-back-btn"
                  onClick={() => setMode('WELCOME')}
                >
                  Back
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const nextLabel =
    step === 1
      ? 'Next: Skills'
      : step === 2
        ? 'Next: Scope'
        : step === 3
          ? 'Next: Budget'
          : step === 4
            ? 'Next: Description'
            : 'Review Job Post';

  const progressWidth = mode === 'REVIEW' ? '100%' : `${(step / 5) * 100}%`;
  const parsedMin = Number(hourlyMin) || 0;
  const parsedMax = Number(hourlyMax) || 0;

  return (
    <div className="rf-cjp-page">
      {!isPhoneVerified && (
        <div style={{ padding: '0 1.25rem' }}>
          <div className="rf-cjp-verify-banner" role="status">
            <span className="rf-cjp-verify-icon" aria-hidden="true">
              <Info size={14} />
            </span>
            <span>
              To publish your job post, you&apos;ll need to{' '}
              <button
                type="button"
                className="rf-cjp-verify-link"
                onClick={() => onNavigate('/verification')}
              >
                verify your phone number
              </button>
              .
            </span>
          </div>
        </div>
      )}

      {renderStepper(mode === 'REVIEW' ? 3 : 2)}

      <div className="rf-cjp-wizard-wrap">
        {mode === 'REVIEW' ? (
          <div style={{ maxWidth: '720px', margin: '0 auto' }}>
            <div className="rf-cjp-step-meta">
              <span>Job post review</span>
            </div>
            <h1 className="rf-cjp-step-title">{title}</h1>
            <p className="rf-cjp-step-copy" style={{ whiteSpace: 'pre-line' }}>
              {description}
            </p>
            <div className="rf-cjp-chip-wrap" style={{ margin: '1rem 0 1.5rem' }}>
              {selectedSkills.map(s => (
                <span key={s} className="rf-cjp-skill-chip is-selected">
                  {s}
                </span>
              ))}
            </div>
            <div
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '1rem 1.25rem',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: '0.85rem',
                fontSize: '0.88rem'
              }}
            >
              <div>
                <strong>Scope:</strong> {scopeSize} &bull; {duration}
              </div>
              <div>
                <strong>Experience:</strong> {experienceLevel} level
              </div>
              <div>
                <strong>Budget:</strong>{' '}
                {skipBudget
                  ? 'To be discussed'
                  : budgetType === 'HOURLY'
                    ? `$${hourlyMin} – $${hourlyMax}/hr`
                    : `$${fixedBudget} fixed`}
              </div>
            </div>
          </div>
        ) : (
          <div className="rf-cjp-grid">
            {/* Left Column */}
            <div>
              <div className="rf-cjp-step-meta">
                <span>{step}/5</span>
                <span>Job post</span>
              </div>

              {step === 1 && (
                <>
                  <h1 className="rf-cjp-step-title">Let&apos;s start with a strong title.</h1>
                  <p className="rf-cjp-step-copy">
                    This helps your job post stand out to the right candidates. It&apos;s the first thing they&apos;ll see, so make it count!
                  </p>
                </>
              )}

              {step === 2 && (
                <h1 className="rf-cjp-step-title">
                  What are the main skills required for your work?
                </h1>
              )}

              {step === 3 && (
                <>
                  <h1 className="rf-cjp-step-title">Next, estimate the scope of your work.</h1>
                  <p className="rf-cjp-step-copy">
                    Consider the size of your project and the time it will take.
                  </p>
                </>
              )}

              {step === 4 && (
                <>
                  <h1 className="rf-cjp-step-title">Tell us about your budget.</h1>
                  <p className="rf-cjp-step-copy">
                    This will help us match you to talent within your range.
                  </p>
                </>
              )}

              {step === 5 && (
                <>
                  <h1 className="rf-cjp-step-title">Start the conversation.</h1>
                  <p className="rf-cjp-step-copy" style={{ marginBottom: '0.45rem' }}>
                    Talent are looking for:
                  </p>
                  <ul className="rf-cjp-bullets">
                    <li>Clear expectations about your task or deliverables</li>
                    <li>The skills required for your work</li>
                    <li>Good communication</li>
                    <li>Details about how you or your team like to work</li>
                  </ul>
                </>
              )}
            </div>

            {/* Right Column */}
            <div>
              {step === 1 && (
                <div>
                  <label className="rf-cjp-field-label" htmlFor="rf-cjp-title-input">
                    Write a title for your job post
                  </label>
                  <input
                    id="rf-cjp-title-input"
                    type="text"
                    className="rf-cjp-input"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="e.g. Graphic designer needed to design ad creative"
                    autoFocus
                  />

                  <div className="rf-cjp-examples-box">
                    <h2 className="rf-cjp-examples-title">Example titles</h2>
                    <ul className="rf-cjp-bullets">
                      {EXAMPLE_TITLES.map(ex => (
                        <li key={ex}>
                          <button
                            type="button"
                            className="rf-cjp-example-btn"
                            onClick={() => setTitle(ex)}
                          >
                            {ex}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <label className="rf-cjp-field-label" htmlFor="rf-cjp-skill-input">
                    Search skills or add your own
                  </label>
                  <div className="rf-cjp-input-wrap">
                    <Search size={16} className="rf-cjp-input-icon" aria-hidden="true" />
                    <input
                      id="rf-cjp-skill-input"
                      type="text"
                      className="rf-cjp-input has-icon"
                      value={skillQuery}
                      onChange={e => setSkillQuery(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && skillQuery.trim()) {
                          e.preventDefault();
                          addSkill(skillQuery);
                        }
                      }}
                      placeholder="Search skills or press Enter to add"
                    />
                  </div>
                  <p className="rf-cjp-helper-note">
                    For the best results, add only the most relevant skills for this job.
                  </p>

                  {selectedSkills.length > 0 && (
                    <div className="rf-cjp-skills-group">
                      <h2 className="rf-cjp-skills-heading">Selected skills</h2>
                      <div className="rf-cjp-chip-wrap">
                        {selectedSkills.map(skill => (
                          <button
                            key={skill}
                            type="button"
                            className="rf-cjp-skill-chip is-selected"
                            onClick={() => removeSkill(skill)}
                            aria-label={`Remove ${skill}`}
                          >
                            <X size={14} />
                            <span>{skill}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="rf-cjp-skills-group">
                    <h2 className="rf-cjp-skills-heading">
                      Popular skills{title.toLowerCase().includes('design') ? ' for Graphic Design' : ''}
                    </h2>
                    <div className="rf-cjp-chip-wrap">
                      {popularSkills.slice(0, 14).map(skill => (
                        <button
                          key={skill}
                          type="button"
                          className="rf-cjp-skill-chip"
                          onClick={() => addSkill(skill)}
                        >
                          <Plus size={14} />
                          <span>{skill}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="rf-cjp-scope-stack">
                  {/* Q1: Size */}
                  {scopeSize && !editingSize ? (
                    <div className="rf-cjp-scope-summary">
                      <div>
                        <p className="rf-cjp-scope-summary-title">{scopeSize}</p>
                        <p className="rf-cjp-scope-summary-desc">
                          {SCOPE_SIZE_OPTIONS.find(o => o.value === scopeSize)?.desc}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="rf-cjp-edit-btn"
                        onClick={() => setEditingSize(true)}
                        aria-label="Edit project size"
                      >
                        <Pencil size={15} />
                      </button>
                    </div>
                  ) : (
                    <div className="rf-cjp-radio-list" role="radiogroup" aria-label="Project size">
                      {SCOPE_SIZE_OPTIONS.map(opt => {
                        const checked = scopeSize === opt.value;
                        return (
                          <div
                            key={opt.value}
                            role="radio"
                            aria-checked={checked}
                            tabIndex={0}
                            className={`rf-cjp-radio-row ${checked ? 'is-checked' : ''}`}
                            onClick={() => {
                              setScopeSize(opt.value);
                              setEditingSize(false);
                            }}
                            onKeyDown={e => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setScopeSize(opt.value);
                                setEditingSize(false);
                              }
                            }}
                          >
                            <span className="rf-cjp-radio-circle">
                              {checked && <span className="rf-cjp-radio-dot" />}
                            </span>
                            <div>
                              <p className="rf-cjp-radio-title">{opt.title}</p>
                              <p className="rf-cjp-radio-desc">{opt.desc}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Q2: Duration */}
                  {scopeSize && (
                    duration && !editingDuration ? (
                      <div className="rf-cjp-scope-summary">
                        <p className="rf-cjp-scope-summary-title">{duration}</p>
                        <button
                          type="button"
                          className="rf-cjp-edit-btn"
                          onClick={() => setEditingDuration(true)}
                          aria-label="Edit project duration"
                        >
                          <Pencil size={15} />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p className="rf-cjp-field-label">How long will your work take?</p>
                        <div className="rf-cjp-radio-list" role="radiogroup" aria-label="Project duration">
                          {DURATION_OPTIONS.map(opt => {
                            const checked = duration === opt;
                            return (
                              <div
                                key={opt}
                                role="radio"
                                aria-checked={checked}
                                tabIndex={0}
                                className={`rf-cjp-radio-row ${checked ? 'is-checked' : ''}`}
                                onClick={() => {
                                  setDuration(opt);
                                  setEditingDuration(false);
                                }}
                                onKeyDown={e => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    setDuration(opt);
                                    setEditingDuration(false);
                                  }
                                }}
                              >
                                <span className="rf-cjp-radio-circle">
                                  {checked && <span className="rf-cjp-radio-dot" />}
                                </span>
                                <p className="rf-cjp-radio-title">{opt}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )
                  )}

                  {/* Q3: Experience Level */}
                  {scopeSize && duration && (
                    experienceLevel && !editingExperience ? (
                      <div className="rf-cjp-scope-summary">
                        <p className="rf-cjp-scope-summary-title">{experienceLevel} level</p>
                        <button
                          type="button"
                          className="rf-cjp-edit-btn"
                          onClick={() => setEditingExperience(true)}
                          aria-label="Edit experience level"
                        >
                          <Pencil size={15} />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p className="rf-cjp-field-label">What level of experience will it need?</p>
                        <p className="rf-cjp-helper-note" style={{ marginTop: 0, marginBottom: '0.85rem' }}>
                          This won&apos;t restrict any proposals, but helps match expertise to your budget.
                        </p>
                        <div className="rf-cjp-radio-list" role="radiogroup" aria-label="Experience level">
                          {EXPERIENCE_OPTIONS.map(opt => {
                            const checked = experienceLevel === opt.value;
                            return (
                              <div
                                key={opt.value}
                                role="radio"
                                aria-checked={checked}
                                tabIndex={0}
                                className={`rf-cjp-radio-row ${checked ? 'is-checked' : ''}`}
                                onClick={() => {
                                  setExperienceLevel(opt.value);
                                  setEditingExperience(false);
                                }}
                                onKeyDown={e => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    setExperienceLevel(opt.value);
                                    setEditingExperience(false);
                                  }
                                }}
                              >
                                <span className="rf-cjp-radio-circle">
                                  {checked && <span className="rf-cjp-radio-dot" />}
                                </span>
                                <div>
                                  <p className="rf-cjp-radio-title">{opt.label}</p>
                                  <p className="rf-cjp-radio-desc">{opt.desc}</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )
                  )}

                  {/* Q4: Contract-to-hire */}
                  {scopeSize && duration && experienceLevel && (
                    contractToHire !== null && !editingContract ? (
                      <div className="rf-cjp-scope-summary">
                        <p className="rf-cjp-scope-summary-title">
                          {contractToHire ? 'Contract-to-hire opportunity' : 'Not a contract-to-hire opportunity'}
                        </p>
                        <button
                          type="button"
                          className="rf-cjp-edit-btn"
                          onClick={() => setEditingContract(true)}
                          aria-label="Edit contract-to-hire option"
                        >
                          <Pencil size={15} />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p className="rf-cjp-field-label">Is this job a contract-to-hire opportunity?</p>
                        <p className="rf-cjp-helper-note" style={{ marginTop: 0, marginBottom: '0.85rem' }}>
                          This helps set expectations with talent and won&apos;t restrict who can submit proposals.
                        </p>
                        <div className="rf-cjp-radio-list" role="radiogroup" aria-label="Contract to hire">
                          <div
                            role="radio"
                            aria-checked={contractToHire === true}
                            tabIndex={0}
                            className={`rf-cjp-radio-row ${contractToHire === true ? 'is-checked' : ''}`}
                            onClick={() => {
                              setContractToHire(true);
                              setEditingContract(false);
                            }}
                            onKeyDown={e => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setContractToHire(true);
                                setEditingContract(false);
                              }
                            }}
                          >
                            <span className="rf-cjp-radio-circle">
                              {contractToHire === true && <span className="rf-cjp-radio-dot" />}
                            </span>
                            <div>
                              <p className="rf-cjp-radio-title">Yes, this could become full time</p>
                              <p className="rf-cjp-radio-desc">
                                After a trial period, you can pay a one-time fee to convert the contract.
                              </p>
                            </div>
                          </div>

                          <div
                            role="radio"
                            aria-checked={contractToHire === false}
                            tabIndex={0}
                            className={`rf-cjp-radio-row ${contractToHire === false ? 'is-checked' : ''}`}
                            onClick={() => {
                              setContractToHire(false);
                              setEditingContract(false);
                            }}
                            onKeyDown={e => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setContractToHire(false);
                                setEditingContract(false);
                              }
                            }}
                          >
                            <span className="rf-cjp-radio-circle">
                              {contractToHire === false && <span className="rf-cjp-radio-dot" />}
                            </span>
                            <p className="rf-cjp-radio-title">No, not at this time</p>
                          </div>
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}

              {step === 4 && (
                <div>
                  <div className="rf-cjp-budget-cards">
                    <button
                      type="button"
                      className={`rf-cjp-budget-card ${budgetType === 'HOURLY' ? 'is-active' : ''}`}
                      onClick={() => {
                        setBudgetType('HOURLY');
                        setSkipBudget(false);
                      }}
                    >
                      <div className="rf-cjp-budget-card-top">
                        <Clock size={20} />
                        <span className="rf-cjp-radio-circle">
                          {budgetType === 'HOURLY' && <span className="rf-cjp-radio-dot" />}
                        </span>
                      </div>
                      <span className="rf-cjp-budget-card-label">Hourly rate</span>
                    </button>

                    <button
                      type="button"
                      className={`rf-cjp-budget-card ${budgetType === 'FIXED' ? 'is-active' : ''}`}
                      onClick={() => {
                        setBudgetType('FIXED');
                        setSkipBudget(false);
                      }}
                    >
                      <div className="rf-cjp-budget-card-top">
                        <Tag size={20} />
                        <span className="rf-cjp-radio-circle">
                          {budgetType === 'FIXED' && <span className="rf-cjp-radio-dot" />}
                        </span>
                      </div>
                      <span className="rf-cjp-budget-card-label">Fixed price</span>
                    </button>
                  </div>

                  {!skipBudget && budgetType === 'HOURLY' && (
                    <>
                      <div className="rf-cjp-rate-grid">
                        <div>
                          <label className="rf-cjp-field-label" htmlFor="rf-cjp-rate-from">
                            From
                          </label>
                          <div className="rf-cjp-rate-input-row">
                            <div className="rf-cjp-rate-box">
                              <span className="rf-cjp-rate-prefix">$</span>
                              <input
                                id="rf-cjp-rate-from"
                                type="number"
                                min="1"
                                step="0.5"
                                className="rf-cjp-rate-input"
                                value={hourlyMin}
                                onChange={e => setHourlyMin(e.target.value)}
                              />
                            </div>
                            <span style={{ fontSize: '0.9rem', color: '#475569' }}>/hr</span>
                          </div>
                        </div>

                        <div>
                          <label className="rf-cjp-field-label" htmlFor="rf-cjp-rate-to">
                            To
                          </label>
                          <div className="rf-cjp-rate-input-row">
                            <div className="rf-cjp-rate-box">
                              <span className="rf-cjp-rate-prefix">$</span>
                              <input
                                id="rf-cjp-rate-to"
                                type="number"
                                min="1"
                                step="0.5"
                                className="rf-cjp-rate-input"
                                value={hourlyMax}
                                onChange={e => setHourlyMax(e.target.value)}
                              />
                            </div>
                            <span style={{ fontSize: '0.9rem', color: '#475569' }}>/hr</span>
                          </div>
                        </div>
                      </div>

                      <p className="rf-cjp-helper-note">
                        This is the average rate for similar projects.
                      </p>

                      <p className="rf-cjp-step-copy">
                        Professionals tend to charge <strong>$10 - $25</strong>/hour (USD) for projects like yours. Experts may charge higher rates.
                      </p>

                      <div className="rf-cjp-histogram" aria-label="Hourly rate distribution">
                        <div className="rf-cjp-hist-chart">
                          <span className="rf-cjp-hist-yaxis"># of similar jobs</span>
                          <div className="rf-cjp-hist-bars-wrap">
                            <div className="rf-cjp-hist-bars">
                              {HISTOGRAM_BUCKETS.map(b => {
                                const inRange = b.rate >= parsedMin && b.rate <= parsedMax;
                                return (
                                  <div
                                    key={b.rate}
                                    className={`rf-cjp-hist-bar ${inRange ? 'is-in-range' : ''}`}
                                    style={{ height: `${b.height}%` }}
                                    title={`$${b.rate}/hr`}
                                  />
                                );
                              })}
                            </div>
                            <div className="rf-cjp-hist-axis">
                              <span>5</span>
                              <span>23</span>
                              <span>40</span>
                              <span>58</span>
                              <span>75</span>
                            </div>
                            <div className="rf-cjp-hist-xlabel">hourly rate (USD)</div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  {!skipBudget && budgetType === 'FIXED' && (
                    <div style={{ marginBottom: '1.25rem' }}>
                      <label className="rf-cjp-field-label" htmlFor="rf-cjp-fixed-budget">
                        What is the best cost estimate for your project?
                      </label>
                      <p className="rf-cjp-helper-note" style={{ marginTop: 0, marginBottom: '0.75rem' }}>
                        You can negotiate this cost and create milestones when you chat with your talent.
                      </p>
                      <div className="rf-cjp-rate-box" style={{ maxWidth: '220px' }}>
                        <span className="rf-cjp-rate-prefix">$</span>
                        <input
                          id="rf-cjp-fixed-budget"
                          type="number"
                          min="5"
                          step="10"
                          className="rf-cjp-rate-input"
                          value={fixedBudget}
                          onChange={e => setFixedBudget(e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    className="rf-cjp-manual-link"
                    style={{ minWidth: 0, textAlign: 'left', paddingLeft: 0 }}
                    onClick={() => setSkipBudget(v => !v)}
                  >
                    {skipBudget
                      ? `Set ${budgetType === 'HOURLY' ? 'an hourly rate' : 'a fixed budget'}`
                      : `Not ready to set ${budgetType === 'HOURLY' ? 'an hourly rate' : 'a budget'}?`}
                  </button>
                </div>
              )}

              {step === 5 && (
                <div>
                  <label className="rf-cjp-field-label" htmlFor="rf-cjp-desc">
                    Describe what you need
                  </label>
                  <textarea
                    id="rf-cjp-desc"
                    className="rf-cjp-textarea"
                    maxLength={50000}
                    placeholder="Already have a description? Paste it here!"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                  />
                  <div className="rf-cjp-char-count">
                    {(50000 - description.length).toLocaleString()} characters left
                  </div>

                  <div style={{ marginTop: '1.35rem' }}>
                    <p style={{ margin: '0 0 0.35rem', fontWeight: 600, fontSize: '0.9rem' }}>
                      Need help?
                    </p>
                    <button
                      type="button"
                      className="rf-cjp-manual-link"
                      style={{ minWidth: 0, paddingLeft: 0, marginTop: 0, textAlign: 'left' }}
                      onClick={() => setShowDescExamples(v => !v)}
                    >
                      See examples of effective descriptions
                    </button>

                    {showDescExamples && (
                      <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        {EXAMPLE_DESCRIPTIONS.map((ex, i) => (
                          <button
                            key={i}
                            type="button"
                            className="rf-cjp-example-btn"
                            style={{
                              padding: '0.7rem 0.85rem',
                              border: '1px solid #e2e8f0',
                              borderRadius: '10px',
                              fontSize: '0.84rem',
                              lineHeight: 1.45
                            }}
                            onClick={() => setDescription(ex)}
                          >
                            {ex}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Footer Bar */}
      <div className="rf-cjp-footer-bar">
        <div className="rf-cjp-progress-fill" style={{ width: progressWidth }} />
        <div className="rf-cjp-footer-inner">
          <button type="button" className="rf-cjp-back-btn" onClick={handleBack}>
            Back
          </button>

          {mode === 'REVIEW' ? (
            <button type="button" className="rf-cjp-next-btn" onClick={handlePublish}>
              Post this job
            </button>
          ) : (
            <button
              type="button"
              className="rf-cjp-next-btn"
              disabled={!canProceed}
              onClick={handleNext}
            >
              {nextLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
