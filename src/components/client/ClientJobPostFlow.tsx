import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  HelpCircle,
  Info,
  Layers,
  Paperclip,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Tag,
  ThumbsDown,
  ThumbsUp,
  X,
  Zap
} from 'lucide-react';
import { FilterIcon } from '../common/FilterIcon';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useNotification } from '../../context/NotificationContext';
import { RefeirAiIcon } from '../common/RefeirAiIcon';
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

type FlowMode =
  | 'WELCOME'
  | 'AI_ASSIST'
  | 'WIZARD'
  | 'REVIEW'
  | 'LIVE_SPLASH'
  | 'BILLING'
  | 'INVITE_TALENT'
  | 'FIND_TALENT'
  | 'VIEW_JOB_POST'
  | 'HIRE_VIEW';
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
  const { currentUser, updateProfile } = useAuth();
  const { talentList } = useMarketplace();
  const { showToast } = useNotification();

  const savedDraft = useMemo(() => {
    try {
      const raw = sessionStorage.getItem('refeir_cjp_flow_state');
      if (raw) return JSON.parse(raw);
      // Carry over the brief + budget captured in the pricing "Budget Match" flow
      const pb = sessionStorage.getItem('refeir_pricing_brief');
      if (pb) {
        const b = JSON.parse(pb);
        const text = String(b.brief || '').trim();
        const amount = Number(b.budget) > 0 ? Number(b.budget).toFixed(2) : '';
        const hourly = b.model === 'hourly';
        return {
          mode: 'WIZARD',
          step: 1,
          title: text.length > 70 ? `${text.slice(0, 67).trim()}...` : text,
          description: text,
          experienceLevel: b.level === 'entry' ? 'Entry' : b.level === 'senior' ? 'Expert' : 'Intermediate',
          duration: b.timeline === 'week' || b.timeline === 'month' ? '1 to 3 months' : b.timeline === 'quarter' ? '3 to 6 months' : 'More than 6 months',
          budgetType: hourly ? 'HOURLY' : 'FIXED',
          ...(hourly
            ? { hourlyMin: amount, hourlyMax: amount }
            : { fixedBudget: amount }),
        };
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  const [mode, setMode] = useState<FlowMode>(() => savedDraft?.mode || 'WELCOME');
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(() => savedDraft?.step || 1);
  const [aiPrompt, setAiPrompt] = useState(() => savedDraft?.aiPrompt || '');

  // Step 1: Title
  const [title, setTitle] = useState(() => savedDraft?.title || '');

  useEffect(() => {
    try {
      if (sessionStorage.getItem('refeir_cjp_flow_state')) {
        sessionStorage.removeItem('refeir_pricing_brief');
      }
    } catch {
      /* storage unavailable */
    }
  }, [title]);

  // Step 2: Skills
  const [skillQuery, setSkillQuery] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    () => savedDraft?.selectedSkills || []
  );

  // Step 3: Scope progressive disclosure
  const [scopeSize, setScopeSize] = useState<ScopeSize | null>(() => savedDraft?.scopeSize ?? null);
  const [editingSize, setEditingSize] = useState(false);

  const [duration, setDuration] = useState<ScopeDuration | null>(() => savedDraft?.duration ?? null);
  const [editingDuration, setEditingDuration] = useState(false);

  const [experienceLevel, setExperienceLevel] = useState<ScopeExperience | null>(
    () => savedDraft?.experienceLevel ?? null
  );
  const [editingExperience, setEditingExperience] = useState(false);

  const [contractToHire, setContractToHire] = useState<boolean | null>(
    () => savedDraft?.contractToHire ?? null
  );
  const [editingContract, setEditingContract] = useState(false);

  // Step 4: Budget
  const [budgetType, setBudgetType] = useState<'HOURLY' | 'FIXED'>(
    () => savedDraft?.budgetType || 'HOURLY'
  );
  const [hourlyMin, setHourlyMin] = useState(() => savedDraft?.hourlyMin || '10.00');
  const [hourlyMax, setHourlyMax] = useState(() => savedDraft?.hourlyMax || '25.00');
  const [fixedBudget, setFixedBudget] = useState(() => savedDraft?.fixedBudget || '500.00');
  const [skipBudget, setSkipBudget] = useState<boolean>(() => Boolean(savedDraft?.skipBudget));

  // Step 5: Scout Referrals
  const [allowScoutReferrals, setAllowScoutReferrals] = useState<boolean | null>(
    () => (savedDraft?.allowScoutReferrals !== undefined ? savedDraft.allowScoutReferrals : true)
  );
  const [scoutBountyTier, setScoutBountyTier] = useState<'STANDARD' | 'PRIORITY'>(
    () => savedDraft?.scoutBountyTier || 'STANDARD'
  );
  const [scoutMaxIntros, setScoutMaxIntros] = useState<'5' | '10' | 'UNLIMITED'>(
    () => savedDraft?.scoutMaxIntros || '5'
  );

  // Step 6: Description & Attachment
  const [description, setDescription] = useState(() => savedDraft?.description || '');
  const [showDescExamples, setShowDescExamples] = useState(false);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Post-Review Modals
  const [showAfterPostModal, setShowAfterPostModal] = useState(false);
  const [phoneModalStep, setPhoneModalStep] = useState<'NONE' | 'NUMBER' | 'OTP'>('NONE');
  const [phoneDialCode, setPhoneDialCode] = useState('+234');
  const [phoneNumber, setPhoneNumber] = useState('9090733736');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [phoneVerifiedLocal, setPhoneVerifiedLocal] = useState(
    currentUser?.verification_status === 'IDENTITY_VERIFIED'
  );
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Billing Method State
  const [billingMethodSelected, setBillingMethodSelected] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Invite Talent & Post-Skip Directory State
  const [invitedTalentIds, setInvitedTalentIds] = useState<string[]>(
    () => savedDraft?.invitedTalentIds || []
  );
  const [dirTab, setDirTab] = useState<'SEARCH' | 'INVITED' | 'HIRES' | 'SAVED'>('SEARCH');
  const [dirSearch, setDirSearch] = useState('');
  const [openForWorkOnly, setOpenForWorkOnly] = useState(false);
  const [canStartNowOnly, setCanStartNowOnly] = useState(false);
  const [filterRateActive, setFilterRateActive] = useState(true);
  const [filterCatActive, setFilterCatActive] = useState(true);
  const [savedTalentIds, setSavedTalentIds] = useState<string[]>(
    () => savedDraft?.savedTalentIds || []
  );
  const [dirPage, setDirPage] = useState(1);

  // View Job Post / Review Proposals State
  const [propTab, setPropTab] = useState<'ALL' | 'SHORTLISTED' | 'MESSAGED' | 'ARCHIVED'>(
    () => savedDraft?.propTab || 'ALL'
  );
  const [propSearch, setPropSearch] = useState('');
  const [propSort, setPropSort] = useState<'BEST_MATCH' | 'NEWEST' | 'LOWEST_RATE'>('BEST_MATCH');
  const [shortlistedIds, setShortlistedIds] = useState<string[]>(
    () => savedDraft?.shortlistedIds || []
  );
  const [archivedIds, setArchivedIds] = useState<string[]>(
    () => savedDraft?.archivedIds || []
  );
  const [messagedIds, setMessagedIds] = useState<string[]>(
    () => savedDraft?.messagedIds || []
  );
  const [hiredIds, setHiredIds] = useState<string[]>(
    () => savedDraft?.hiredIds || []
  );
  const [showHowToHireModal, setShowHowToHireModal] = useState(true);
  const [showNarrowDownTip, setShowNarrowDownTip] = useState(false);
  const [hireSubTab, setHireSubTab] = useState<'OFFERS' | 'HIRED'>(
    () => savedDraft?.hireSubTab || 'HIRED'
  );

  useEffect(() => {
    try {
      sessionStorage.setItem(
        'refeir_cjp_flow_state',
        JSON.stringify({
          mode,
          step,
          aiPrompt,
          title,
          selectedSkills,
          scopeSize,
          duration,
          experienceLevel,
          contractToHire,
          budgetType,
          hourlyMin,
          hourlyMax,
          fixedBudget,
          skipBudget,
          allowScoutReferrals,
          scoutBountyTier,
          scoutMaxIntros,
          description,
          invitedTalentIds,
          savedTalentIds,
          propTab,
          shortlistedIds,
          archivedIds,
          messagedIds,
          hiredIds,
          hireSubTab,
        })
      );
    } catch {}
  }, [
    mode,
    step,
    aiPrompt,
    title,
    selectedSkills,
    scopeSize,
    duration,
    experienceLevel,
    contractToHire,
    budgetType,
    hourlyMin,
    hourlyMax,
    fixedBudget,
    skipBudget,
    allowScoutReferrals,
    scoutBountyTier,
    scoutMaxIntros,
    description,
    invitedTalentIds,
    savedTalentIds,
    propTab,
    shortlistedIds,
    archivedIds,
    messagedIds,
    hiredIds,
    hireSubTab,
  ]);

  const firstName = currentUser?.first_name?.trim() || 'there';
  const isPhoneVerified =
    phoneVerifiedLocal || currentUser?.verification_status === 'IDENTITY_VERIFIED';

  // Auto-advance from Congratulations splash to Choose a billing method
  useEffect(() => {
    if (mode !== 'LIVE_SPLASH') return;
    const timer = window.setTimeout(() => {
      setMode('BILLING');
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [mode]);

  const inferredCategory = useMemo(() => {
    const text = `${title} ${selectedSkills.join(' ')}`.toLowerCase();
    if (text.includes('design') || text.includes('illustrator') || text.includes('photoshop') || text.includes('logo')) {
      return 'Graphic Design';
    }
    if (text.includes('react') || text.includes('node') || text.includes('wordpress') || text.includes('web')) {
      return 'Web & Software Development';
    }
    if (text.includes('ad') || text.includes('marketing') || text.includes('seo')) {
      return 'Digital Marketing';
    }
    return 'General Services';
  }, [title, selectedSkills]);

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
    if (step === 5) return allowScoutReferrals !== null;
    return description.trim().length > 0;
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
    allowScoutReferrals,
    description
  ]);

  const handleAiGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const promptText =
      aiPrompt.trim() || 'Graphic designer needed to design ad creative for multiple campaigns';
    setTitle(promptText.length > 80 ? `${promptText.slice(0, 77)}...` : promptText);
    setSelectedSkills([
      'Graphic Design',
      'Adobe Photoshop',
      'Adobe Illustrator',
      'Brand Identity & Guidelines'
    ]);
    setScopeSize('Medium');
    setDuration('3 to 6 months');
    setExperienceLevel('Intermediate');
    setContractToHire(false);
    setAllowScoutReferrals(true);
    setDescription(
      `We are looking for a skilled specialist for: ${promptText}.\n\nKey deliverables:\n- High-quality assets aligned with our brand guidelines\n- Clear milestone communication and fast iteration cycles`
    );
    setStep(1);
    setMode('WIZARD');
  };

  const handleNext = () => {
    if (!canProceed) return;
    if (step < 6) {
      setStep(prev => (prev + 1) as 1 | 2 | 3 | 4 | 5 | 6);
    } else {
      setMode('REVIEW');
    }
  };

  const handleBack = () => {
    if (mode === 'REVIEW') {
      setMode('WIZARD');
      setStep(6);
      return;
    }
    if (step > 1) {
      setStep(prev => (prev - 1) as 1 | 2 | 3 | 4 | 5 | 6);
    } else {
      setMode('WELCOME');
    }
  };

  const triggerPublishJob = () => {
    if (!isPhoneVerified) {
      setPhoneModalStep('NUMBER');
      return;
    }
    setMode('LIVE_SPLASH');
  };

  const handleOtpChange = (index: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = () => {
    if (otpDigits.join('').length < 6) {
      showToast('Please enter the 6-digit verification code.', 'error');
      return;
    }
    setPhoneVerifiedLocal(true);
    setPhoneModalStep('NONE');
    setShowAfterPostModal(false);
    setMode('LIVE_SPLASH');
  };

  const handleFinishFlow = () => {
    updateProfile({ client_onboarding_completed: true });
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
    }
    setMode('FIND_TALENT');
  };

  const toggleInviteTalent = (id: string) => {
    setInvitedTalentIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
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
            <div className="rf-cjp-emblem" aria-hidden="true">
              <RefeirAiIcon variant="3d" size={118} />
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
              Powered by Refrica, our guided hiring assistant.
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
            <h1 className="rf-cjp-welcome-title">Tell Refrica what you want to build.</h1>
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

  if (mode === 'LIVE_SPLASH') {
    return (
      <div className="rf-cjp-page">
        <div style={{ padding: '1.5rem 1.5rem 0' }}>{renderStepper(3)}</div>
        <div
          className="rf-cjp-live-splash"
          onClick={() => setMode('BILLING')}
          role="button"
          tabIndex={0}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') setMode('BILLING');
          }}
        >
          <svg width="118" height="96" viewBox="0 0 118 96" fill="none" aria-hidden="true">
            <rect x="12" y="18" width="94" height="66" rx="6" fill="#0B3B2B" stroke="#94A3B8" strokeWidth="3" />
            <rect x="40" y="25" width="38" height="46" rx="2" fill="#ECFDF5" />
            <text x="59" y="37" textAnchor="middle" fill="#108A00" fontSize="6.5" fontWeight="700" fontFamily="sans-serif">
              JOB POST
            </text>
            <line x1="46" y1="43" x2="72" y2="43" stroke="#108A00" strokeWidth="2" strokeLinecap="round" />
            <line x1="46" y1="49" x2="72" y2="49" stroke="#108A00" strokeWidth="2" strokeLinecap="round" />
            <line x1="46" y1="55" x2="72" y2="55" stroke="#108A00" strokeWidth="2" strokeLinecap="round" />
            <line x1="46" y1="61" x2="65" y2="61" stroke="#108A00" strokeWidth="2" strokeLinecap="round" />
            <circle cx="32" cy="18" r="10" fill="#EC4899" />
            <circle cx="38" cy="24" r="6" fill="#DB2777" />
            <path d="M40 26L48 33" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <h1 className="rf-cjp-live-title">Congratulations! Your job post is now live.</h1>
        </div>
      </div>
    );
  }

  if (mode === 'BILLING') {
    const canContinueBilling =
      billingMethodSelected &&
      cardNumber.replace(/\s/g, '').length >= 12 &&
      cardExpiry.trim().length >= 4 &&
      cardCvv.trim().length >= 3;

    return (
      <div className="rf-cjp-page">
        <div style={{ padding: '1.5rem 1.5rem 0' }}>{renderStepper(3)}</div>
        <div className="rf-cjp-wizard-wrap">
          <div className="rf-cjp-grid">
            <div>
              <h1 className="rf-cjp-step-title">Choose a billing method to start hiring the best</h1>
              <p className="rf-cjp-step-copy">
                Adding a billing method has increased client hiring speed by up to 3X faster. There&apos;s no cost until you hire.
              </p>

              <div className="rf-cjp-info-box">
                <ShieldCheck size={20} style={{ flexShrink: 0, color: '#1d4ed8', marginTop: '2px' }} />
                <span>
                  More than 57,694 new clients have added a billing method since Feb 1, 2024.
                </span>
              </div>

              <div className="rf-cjp-skip-row">
                <button
                  type="button"
                  className="rf-cjp-manual-link"
                  style={{ minWidth: 0, marginTop: 0 }}
                  onClick={() => setMode('INVITE_TALENT')}
                >
                  Skip
                </button>
                <button
                  type="button"
                  className="rf-cjp-next-btn"
                  disabled={!canContinueBilling}
                  onClick={() => {
                    showToast('Billing method saved securely.', 'success');
                    setMode('INVITE_TALENT');
                  }}
                >
                  Continue
                </button>
              </div>
            </div>

            <div>
              <h2 style={{ margin: '0 0 1.25rem', fontSize: '1.35rem', fontWeight: 600 }}>
                Add a billing method
              </h2>

              <div
                style={{
                  borderBottom: '1px solid #e2e8f0',
                  paddingBottom: '1rem',
                  marginBottom: '1rem'
                }}
              >
                <div
                  role="radio"
                  aria-checked={billingMethodSelected}
                  tabIndex={0}
                  className={`rf-cjp-radio-row ${billingMethodSelected ? 'is-checked' : ''}`}
                  style={{ alignItems: 'center' }}
                  onClick={() => setBillingMethodSelected(true)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setBillingMethodSelected(true);
                    }
                  }}
                >
                  <span className="rf-cjp-radio-circle" style={{ marginTop: 0 }}>
                    {billingMethodSelected && <span className="rf-cjp-radio-dot" />}
                  </span>
                  <span style={{ fontWeight: 600, fontSize: '0.96rem' }}>Debit or credit card</span>
                  <span className="rf-cjp-card-badges">
                    <span className="rf-cjp-card-badge" style={{ color: '#1d4ed8' }}>VISA</span>
                    <span className="rf-cjp-card-badge" style={{ color: '#ea580c' }}>MC</span>
                    <span className="rf-cjp-card-badge" style={{ color: '#0284c7' }}>AMEX</span>
                    <span className="rf-cjp-card-badge" style={{ color: '#f97316' }}>DISC</span>
                  </span>
                </div>

                {billingMethodSelected && (
                  <div style={{ marginTop: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <div>
                      <label className="rf-cjp-field-label" htmlFor="rf-cjp-card-num">
                        Card number
                      </label>
                      <input
                        id="rf-cjp-card-num"
                        type="text"
                        className="rf-cjp-input"
                        placeholder="4242 4242 4242 4242"
                        value={cardNumber}
                        onChange={e => setCardNumber(e.target.value)}
                      />
                    </div>
                    <div className="rf-cjp-rate-grid">
                      <div>
                        <label className="rf-cjp-field-label" htmlFor="rf-cjp-card-exp">
                          Expiration date
                        </label>
                        <input
                          id="rf-cjp-card-exp"
                          type="text"
                          className="rf-cjp-input"
                          placeholder="MM/YY"
                          value={cardExpiry}
                          onChange={e => setCardExpiry(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="rf-cjp-field-label" htmlFor="rf-cjp-card-cvv">
                          Security code
                        </label>
                        <input
                          id="rf-cjp-card-cvv"
                          type="text"
                          className="rf-cjp-input"
                          placeholder="CVV"
                          value={cardCvv}
                          onChange={e => setCardCvv(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'INVITE_TALENT') {
    return (
      <div className="rf-cjp-page">
        <div style={{ padding: '1.5rem 1.5rem 0' }}>{renderStepper(3)}</div>
        <div className="rf-cjp-wizard-wrap">
          <div className="rf-cjp-invite-layout">
            <div className="rf-cjp-invite-sticky">
              <h1 className="rf-cjp-step-title">Invite talent to interview</h1>
              <p className="rf-cjp-step-copy">
                Talent will send proposals to your job, but you can also invite anyone who looks like a good fit to discuss the work you need.
              </p>

              <div className="rf-cjp-skip-row" style={{ justifyContent: 'flex-start', marginTop: '1.75rem' }}>
                <button
                  type="button"
                  className="rf-cjp-manual-link"
                  style={{ minWidth: 0, marginTop: 0, paddingLeft: 0 }}
                  onClick={handleFinishFlow}
                >
                  Skip
                </button>
                <button
                  type="button"
                  className="rf-cjp-next-btn"
                  disabled={invitedTalentIds.length === 0}
                  onClick={handleFinishFlow}
                >
                  Continue
                </button>
              </div>
            </div>

            <div>
              <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.35rem', fontWeight: 600 }}>
                Talent with relevant skills
              </h2>

              <div className="rf-cjp-talent-list">
                {talentList.slice(0, 6).map(talent => {
                  const isInvited = invitedTalentIds.includes(talent.id);
                  const rateUsd = Math.max(8, Math.round((talent.starting_price?.amount_minor || 4500000) / 150000));
                  const matchingCount = Math.max(
                    selectedSkills.length || 4,
                    talent.skills.length
                  );
                  return (
                    <div key={talent.id} className="rf-cjp-talent-item">
                      <div className="rf-cjp-talent-top">
                        <div className="rf-cjp-talent-left">
                          <div className="rf-cjp-talent-avatar-wrap">
                            <img
                              src={talent.avatar_url}
                              alt={talent.full_name}
                              className="rf-cjp-talent-avatar"
                            />
                            <span
                              className={`rf-cjp-talent-status ${talent.availability === 'Available Now' ? 'is-online' : ''}`}
                              aria-hidden="true"
                            />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <p style={{ margin: '0 0 0.15rem', fontSize: '1.02rem', fontWeight: 600 }}>
                              {talent.full_name}
                            </p>
                            <p style={{ margin: '0 0 0.35rem', fontSize: '0.88rem', color: '#475569' }}>
                              {talent.headline}
                            </p>
                            <p style={{ margin: 0, fontSize: '0.88rem', fontWeight: 600 }}>
                              ${rateUsd}.00 /hr
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          className={`rf-cjp-invite-btn ${isInvited ? 'is-invited' : ''}`}
                          onClick={() => toggleInviteTalent(talent.id)}
                        >
                          {isInvited ? 'Invited' : 'Invite'}
                        </button>
                      </div>

                      <div className="rf-cjp-talent-meta">
                        <Briefcase size={15} style={{ flexShrink: 0, color: '#475569' }} />
                        <span>
                          Completed {talent.completed_projects || 6} {inferredCategory} jobs on Refeir
                        </span>
                      </div>

                      <div className="rf-cjp-talent-meta">
                        <Layers size={15} style={{ flexShrink: 0, color: '#475569' }} />
                        <span>Has {matchingCount} relevant skills to your job</span>
                      </div>

                      <div className="rf-cjp-talent-skills">
                        {talent.skills.slice(0, 5).map(skill => (
                          <span key={skill} className="rf-cjp-talent-tag">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'HIRE_VIEW') {
    const proposalsCount = talentList.slice(0, 4).length;
    const hiredTalent = talentList.filter(t => hiredIds.includes(t.id));

    return (
      <div className="rf-cjp-page">
        <div className="rf-cjp-wizard-wrap" style={{ paddingTop: '1.5rem' }}>
          <div className="rf-cjp-ws-head">
            <div>
              <h1 style={{ margin: '0 0 0.25rem', fontSize: 'clamp(1.45rem, 1.2rem + 0.9vw, 1.9rem)', fontWeight: 600 }}>
                {title.trim() || 'I need a designer'}
              </h1>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569' }}>
                <span style={{ color: '#108a00', fontWeight: 600 }}>30 invites</span> left
              </p>
            </div>

            <button
              type="button"
              className="rf-cjp-feature-pill"
              onClick={() => showToast('Featured job boost selected — reach top verified talent first.', 'info')}
            >
              <Award size={18} />
              <span>Attract top freelancers. Feature this job post.</span>
              <ChevronRight size={16} />
            </button>
          </div>

          {/* 4-Step Pipeline */}
          <div className="rf-cjp-pipeline" role="tablist" aria-label="Hiring pipeline">
            <button
              type="button"
              className="rf-cjp-pipe-step"
              onClick={() => setMode('REVIEW')}
            >
              <span>VIEW JOB POST</span>
            </button>
            <button
              type="button"
              className="rf-cjp-pipe-step"
              onClick={() => setMode('FIND_TALENT')}
            >
              <span>INVITE FREELANCERS</span>
            </button>
            <button
              type="button"
              className="rf-cjp-pipe-step"
              onClick={() => setMode('VIEW_JOB_POST')}
            >
              <span>REVIEW PROPOSALS ({proposalsCount})</span>
              <span style={{ fontSize: '0.72rem', fontWeight: 500, opacity: 0.92 }}>
                Shortlisted ({shortlistedIds.length})
              </span>
            </button>
            <button
              type="button"
              className="rf-cjp-pipe-step is-active"
              aria-selected="true"
            >
              <span>HIRE ({hiredIds.length})</span>
            </button>
          </div>

          <div className="rf-cjp-dir-tabs" role="tablist" aria-label="Hire subtabs">
            <button
              type="button"
              role="tab"
              aria-selected={hireSubTab === 'OFFERS'}
              className={`rf-cjp-dir-tab ${hireSubTab === 'OFFERS' ? 'is-active' : ''}`}
              onClick={() => setHireSubTab('OFFERS')}
            >
              Offers
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={hireSubTab === 'HIRED'}
              className={`rf-cjp-dir-tab ${hireSubTab === 'HIRED' ? 'is-active' : ''}`}
              onClick={() => setHireSubTab('HIRED')}
            >
              Hired
            </button>
          </div>

          {hireSubTab === 'HIRED' && hiredTalent.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '1rem' }}>
              {hiredTalent.map(t => (
                <div key={t.id} className="rf-cjp-talent-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: '999px',
                        background: '#ecfdf5',
                        color: '#108a00',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '1rem',
                        flexShrink: 0,
                        border: '1px solid #bbf7d0',
                      }}
                    >
                      {t.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '1rem', color: '#0f172a' }}>{t.full_name}</div>
                      <div style={{ fontSize: '0.86rem', color: '#475569', overflowWrap: 'anywhere' }}>
                        {t.headline} · {t.country_name}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="rf-cjp-invite-btn"
                      onClick={() => onNavigate('/messages')}
                    >
                      Message
                    </button>
                    <button
                      type="button"
                      className="rf-cjp-next-btn"
                      onClick={() => onNavigate('/orders')}
                    >
                      View contract
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                padding: 'clamp(2.5rem, 6vw, 4.5rem) 1rem',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                maxWidth: '100%',
              }}
            >
              <svg
                width="176"
                height="128"
                viewBox="0 0 176 128"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                style={{ maxWidth: '100%', height: 'auto', marginBottom: '1.25rem' }}
              >
                {/* Back-left profile card */}
                <g transform="rotate(-10 48 68)">
                  <rect x="20" y="24" width="66" height="84" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
                  <circle cx="53" cy="46" r="11" fill="#E2E8F0" />
                  <rect x="33" y="65" width="40" height="6" rx="3" fill="#CBD5E1" />
                  <rect x="38" y="77" width="30" height="5" rx="2.5" fill="#E2E8F0" />
                </g>
                {/* Back-right profile card */}
                <g transform="rotate(10 128 68)">
                  <rect x="90" y="24" width="66" height="84" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
                  <circle cx="123" cy="46" r="11" fill="#E2E8F0" />
                  <rect x="103" y="65" width="40" height="6" rx="3" fill="#CBD5E1" />
                  <rect x="108" y="77" width="30" height="5" rx="2.5" fill="#E2E8F0" />
                </g>
                {/* Front-center profile card */}
                <rect x="52" y="14" width="72" height="94" rx="12" fill="#FFFFFF" stroke="#108A00" strokeWidth="1.75" />
                <circle cx="88" cy="42" r="14" fill="#DCFCE7" stroke="#108A00" strokeWidth="1.5" />
                <circle cx="88" cy="39" r="5" fill="#108A00" />
                <path d="M78 51C79.8 47.4 83.6 45.5 88 45.5C92.4 45.5 96.2 47.4 98 51" stroke="#108A00" strokeWidth="1.75" strokeLinecap="round" />
                <rect x="66" y="66" width="44" height="6" rx="3" fill="#0F172A" fillOpacity="0.82" />
                <rect x="72" y="78" width="32" height="5" rx="2.5" fill="#94A3B8" />
                <rect x="70" y="90" width="36" height="9" rx="4.5" fill="#108A00" fillOpacity="0.14" />
                <path d="M84 94.5L86.8 97.2L92.2 91.8" stroke="#108A00" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>

              <h2
                style={{
                  margin: '0 0 0.45rem',
                  fontSize: 'clamp(1.2rem, 1.05rem + 0.6vw, 1.45rem)',
                  fontWeight: 600,
                  color: '#0f172a',
                }}
              >
                {hireSubTab === 'HIRED'
                  ? "You don't have any hires yet"
                  : "You don't have any offers yet"}
              </h2>
              <p style={{ margin: 0, fontSize: '0.94rem', color: '#475569', maxWidth: '34ch' }}>
                Interview promising talent and send them an offer.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'VIEW_JOB_POST') {
    const proposals = talentList.slice(0, 4);
    const pq = propSearch.trim().toLowerCase();
    const visibleProposals = proposals
      .filter(p => {
        if (propTab === 'SHORTLISTED') return shortlistedIds.includes(p.id);
        if (propTab === 'MESSAGED') return messagedIds.includes(p.id);
        if (propTab === 'ARCHIVED') return archivedIds.includes(p.id);
        return !archivedIds.includes(p.id);
      })
      .filter(p => {
        if (!pq) return true;
        return `${p.full_name} ${p.headline} ${p.country_name} ${p.skills.join(' ')}`.toLowerCase().includes(pq);
      })
      .sort((a, b) => {
        if (propSort === 'LOWEST_RATE') {
          return (a.starting_price?.amount_minor || 0) - (b.starting_price?.amount_minor || 0);
        }
        if (propSort === 'NEWEST') {
          return b.id.localeCompare(a.id);
        }
        return (b.rating || 0) - (a.rating || 0);
      });

    const toggleShortlist = (id: string) => {
      setArchivedIds(prev => prev.filter(x => x !== id));
      setShortlistedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
    };

    const toggleArchive = (id: string) => {
      setShortlistedIds(prev => prev.filter(x => x !== id));
      setArchivedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
    };

    return (
      <div className="rf-cjp-page">
        <div className="rf-cjp-wizard-wrap" style={{ paddingTop: '1.5rem' }}>
          <div className="rf-cjp-ws-head">
            <div>
              <h1 style={{ margin: '0 0 0.25rem', fontSize: 'clamp(1.45rem, 1.2rem + 0.9vw, 1.9rem)', fontWeight: 600 }}>
                {title.trim() || 'I need a designer'}
              </h1>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569' }}>
                <span style={{ color: '#108a00', fontWeight: 600 }}>30 invites</span> left
              </p>
            </div>

            <button
              type="button"
              className="rf-cjp-feature-pill"
              onClick={() => showToast('Featured job boost selected — reach top verified talent first.', 'info')}
            >
              <Award size={18} />
              <span>Attract top freelancers. Feature this job post.</span>
              <ChevronRight size={16} />
            </button>
          </div>

          {/* 4-Step Pipeline */}
          <div className="rf-cjp-pipeline" role="tablist" aria-label="Hiring pipeline">
            <button
              type="button"
              className="rf-cjp-pipe-step"
              onClick={() => setMode('REVIEW')}
            >
              <span>VIEW JOB POST</span>
            </button>
            <button
              type="button"
              className="rf-cjp-pipe-step"
              onClick={() => setMode('FIND_TALENT')}
            >
              <span>INVITE FREELANCERS</span>
            </button>
            <button
              type="button"
              className="rf-cjp-pipe-step is-active"
              aria-selected="true"
            >
              <span>REVIEW PROPOSALS ({proposals.length})</span>
              <span style={{ fontSize: '0.72rem', fontWeight: 500, opacity: 0.92 }}>
                Shortlisted ({shortlistedIds.length})
              </span>
            </button>
            <button
              type="button"
              className="rf-cjp-pipe-step"
              onClick={() => setMode('HIRE_VIEW')}
            >
              <span>HIRE ({hiredIds.length})</span>
            </button>
          </div>

          {/* Subtabs */}
          <div className="rf-cjp-dir-tabs" role="tablist" aria-label="Proposal tabs">
            <button
              type="button"
              className={`rf-cjp-dir-tab ${propTab === 'ALL' ? 'is-active' : ''}`}
              onClick={() => setPropTab('ALL')}
            >
              All proposals ({proposals.length})
            </button>
            <button
              type="button"
              className={`rf-cjp-dir-tab ${propTab === 'SHORTLISTED' ? 'is-active' : ''}`}
              onClick={() => setPropTab('SHORTLISTED')}
            >
              Shortlisted{shortlistedIds.length ? ` (${shortlistedIds.length})` : ''}
            </button>
            <button
              type="button"
              className={`rf-cjp-dir-tab ${propTab === 'MESSAGED' ? 'is-active' : ''}`}
              onClick={() => setPropTab('MESSAGED')}
            >
              Messaged{messagedIds.length ? ` (${messagedIds.length})` : ''}
            </button>
            <button
              type="button"
              className={`rf-cjp-dir-tab ${propTab === 'ARCHIVED' ? 'is-active' : ''}`}
              onClick={() => setPropTab('ARCHIVED')}
            >
              Archived{archivedIds.length ? ` (${archivedIds.length})` : ''}
            </button>
          </div>

          {/* Refrica Recruiter Banner */}
          <div className="rf-cjp-recruiter-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
              <span style={{ flexShrink: 0, display: 'inline-flex', color: '#108a00' }} aria-hidden="true">
                <RefeirAiIcon variant="2d" size={24} />
              </span>
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: '0 0 0.1rem', fontSize: '0.9rem', fontWeight: 600 }}>
                  Refeir Recruiter is reviewing proposals for you.
                </p>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>
                  Refrica automatically adds proposals that best match your job post to the Shortlisted tab.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowHowToHireModal(true)}
              style={{ border: 0, background: 'transparent', color: '#475569', cursor: 'pointer', flexShrink: 0 }}
              aria-label="How to hire"
            >
              <HelpCircle size={20} />
            </button>
          </div>

          {/* Search & Sort Toolbar */}
          <div className="rf-cjp-dir-toolbar">
            <div className="rf-cjp-dir-search">
              <Search size={16} className="rf-cjp-input-icon" aria-hidden="true" />
              <input
                type="text"
                className="rf-cjp-input has-icon"
                style={{ borderRadius: '999px', paddingTop: '0.52rem', paddingBottom: '0.52rem' }}
                placeholder="Search"
                value={propSearch}
                onChange={e => setPropSearch(e.target.value)}
                aria-label="Search proposals"
              />
            </div>

            <button
              type="button"
              className="rf-cjp-manual-link"
              style={{ minWidth: 0, marginTop: 0, padding: '0.25rem 0.5rem' }}
              onClick={() => setMode('FIND_TALENT')}
            >
              Advanced search
            </button>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto' }}>
              <span style={{ fontSize: '0.86rem', color: '#475569' }}>Sort:</span>
              <select
                className="rf-cjp-input"
                style={{ width: 'auto', padding: '0.45rem 0.85rem', borderRadius: '10px', fontSize: '0.86rem' }}
                value={propSort}
                onChange={e => setPropSort(e.target.value as 'BEST_MATCH' | 'NEWEST' | 'LOWEST_RATE')}
                aria-label="Sort proposals"
              >
                <option value="BEST_MATCH">Best match</option>
                <option value="NEWEST">Newest</option>
                <option value="LOWEST_RATE">Lowest rate</option>
              </select>
            </div>

            <button
              type="button"
              className="rf-cjp-back-btn"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.45rem 1rem', fontSize: '0.86rem' }}
              onClick={() => setMode('FIND_TALENT')}
            >
              <FilterIcon size={16} />
              <span>Filters</span>
            </button>
          </div>

          {/* Proposals Table */}
          <div className="rf-cjp-prop-table">
            <div className="rf-cjp-prop-head">
              <span />
              <span>Stats</span>
              <span>Qualifications</span>
              <span>Details</span>
            </div>

            {visibleProposals.length === 0 ? (
              <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: '#64748b' }}>
                No proposals in this tab yet.
              </div>
            ) : (
              visibleProposals.map((talent, idx) => {
                const isShortlisted = shortlistedIds.includes(talent.id);
                const isArchived = archivedIds.includes(talent.id);
                const isHired = hiredIds.includes(talent.id);
                const rateUsd = Math.max(10, Math.round((talent.starting_price?.amount_minor || 4500000) / 150000));
                const jss = Math.min(100, Math.max(75, Math.round((talent.rating || 4.5) * 19)));
                return (
                  <div key={talent.id} className="rf-cjp-prop-row">
                    {idx === 0 && showNarrowDownTip && (
                      <div className="rf-cjp-tip-popover" role="status">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span style={{ background: '#0f172a', color: '#ffffff', fontSize: '0.68rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '4px' }}>
                            TIP
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowNarrowDownTip(false)}
                            style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer', color: '#475569' }}
                            aria-label="Dismiss tip"
                          >
                            <X size={16} />
                          </button>
                        </div>
                        <p style={{ margin: '0 0 0.4rem', fontSize: '0.96rem', fontWeight: 600 }}>
                          Quickly narrow down
                        </p>
                        <p style={{ margin: '0 0 0.9rem', fontSize: '0.82rem', lineHeight: 1.45, color: '#475569' }}>
                          Here you can shortlist the most promising freelancers. They&apos;ll move to &ldquo;Shortlisted,&rdquo; so you can compare, message, and make offers.
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="rf-cjp-next-btn"
                            style={{ padding: '0.42rem 1rem', fontSize: '0.84rem' }}
                            onClick={() => setShowNarrowDownTip(false)}
                          >
                            Got it!
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Col 1: Freelancer */}
                    <div>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem', marginBottom: '0.85rem' }}>
                        <div style={{ textAlign: 'center' }}>
                          <div className="rf-cjp-talent-avatar-wrap" style={{ width: 52, height: 52 }}>
                            <img
                              src={talent.avatar_url}
                              alt={talent.full_name}
                              className="rf-cjp-talent-avatar"
                              style={{ width: 52, height: 52 }}
                            />
                            <span className="rf-cjp-talent-status is-online" aria-hidden="true" />
                          </div>
                          {idx === 0 && (
                            <span style={{ display: 'inline-block', marginTop: '0.25rem', background: '#1e293b', color: '#ffffff', fontSize: '0.66rem', fontWeight: 700, padding: '0.12rem 0.4rem', borderRadius: '4px' }}>
                              NEW
                            </span>
                          )}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                            <p style={{ margin: 0, fontSize: '0.96rem', fontWeight: 600 }}>{talent.full_name}</p>
                            {idx === 1 && (
                              <span style={{ background: '#dbeafe', color: '#1d4ed8', fontSize: '0.7rem', fontWeight: 600, padding: '0.1rem 0.45rem', borderRadius: '4px' }}>
                                Best match
                              </span>
                            )}
                          </div>
                          <p style={{ margin: '0.1rem 0', fontSize: '0.82rem', color: '#64748b' }}>
                            {talent.country_name}
                          </p>
                          <p style={{ margin: 0, fontSize: '0.85rem', color: '#334155' }}>
                            {talent.headline}
                          </p>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className={`rf-cjp-icon-circle ${isShortlisted ? 'is-active' : ''}`}
                          onClick={() => toggleShortlist(talent.id)}
                          aria-label="Shortlist freelancer"
                        >
                          <ThumbsUp size={15} />
                        </button>
                        <button
                          type="button"
                          className={`rf-cjp-icon-circle ${isArchived ? 'is-active' : ''}`}
                          onClick={() => toggleArchive(talent.id)}
                          aria-label="Archive proposal"
                        >
                          <ThumbsDown size={15} />
                        </button>
                        <button
                          type="button"
                          className="rf-cjp-invite-btn"
                          style={{ padding: '0.4rem 0.9rem', fontSize: '0.84rem' }}
                          onClick={() => {
                            if (!messagedIds.includes(talent.id)) {
                              setMessagedIds(prev => [...prev, talent.id]);
                            }
                            onNavigate('/messages');
                          }}
                        >
                          Message
                        </button>
                        <button
                          type="button"
                          className="rf-cjp-next-btn"
                          style={{ padding: '0.44rem 1.05rem', fontSize: '0.84rem' }}
                          onClick={() => {
                            if (!isHired) {
                              setHiredIds(prev => [...prev, talent.id]);
                            }
                            showToast(`Offer sent to ${talent.full_name}!`, 'success');
                          }}
                        >
                          {isHired ? 'Hired' : 'Hire'}
                        </button>
                      </div>
                    </div>

                    {/* Col 2: Stats */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.84rem', color: '#334155' }}>
                      {idx === 0 ? (
                        <>
                          <span><strong>0</strong> completed jobs</span>
                          <span><strong>0</strong> total hours</span>
                          <span><strong>$0</strong> earned</span>
                        </>
                      ) : (
                        <>
                          <span><strong>{jss}%</strong> Job Success</span>
                          <span><strong>{talent.completed_projects || 5}</strong> completed jobs</span>
                          <span><strong>${Math.max(1, talent.completed_projects || 4)}K+</strong> earned</span>
                        </>
                      )}
                    </div>

                    {/* Col 3: Qualifications */}
                    <div>
                      <p style={{ margin: '0 0 0.5rem', fontSize: '0.84rem', color: '#334155' }}>
                        <strong>{talent.skills.length} skills</strong> on their profile
                      </p>
                      <div className="rf-cjp-talent-skills">
                        {talent.skills.slice(0, 4).map(skill => (
                          <span key={skill} className="rf-cjp-talent-tag">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Col 4: Details */}
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.45rem' }}>
                        <span style={{ fontSize: '0.96rem', fontWeight: 600 }}>${rateUsd}.00/hr</span>
                        {idx === 0 && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.78rem', color: '#475569' }}>
                            <Zap size={12} /> Boosted
                          </span>
                        )}
                      </div>
                      <p style={{ margin: '0 0 0.3rem', fontSize: '0.83rem', lineHeight: 1.48, color: '#334155' }}>
                        Cover letter &mdash; Hi! I&apos;m a specialist with experience delivering {inferredCategory.toLowerCase()} projects like yours. I&apos;d love to help create a clean, high-converting result.
                      </p>
                      <button
                        type="button"
                        className="rf-cjp-manual-link"
                        style={{ minWidth: 0, marginTop: 0, padding: 0, fontSize: '0.82rem' }}
                        onClick={() => onNavigate(`/talent/${talent.id}`)}
                      >
                        View more
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* How to Hire Modal */}
        {showHowToHireModal && (
          <div className="rf-cjp-modal-backdrop" role="dialog" aria-modal="true" aria-label="How to Hire">
            <div className="rf-cjp-modal" style={{ textAlign: 'left', maxWidth: '580px' }}>
              <button
                type="button"
                className="rf-cjp-modal-close"
                onClick={() => {
                  setShowHowToHireModal(false);
                  setShowNarrowDownTip(true);
                }}
                aria-label="Close How to Hire"
              >
                <X size={18} />
              </button>

              <h2 className="rf-cjp-modal-title" style={{ marginBottom: '1.25rem' }}>How to Hire</h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '10px', background: '#ecfdf5', color: '#108a00', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Briefcase size={20} />
                  </div>
                  <div>
                    <p style={{ margin: '0 0 0.25rem', fontWeight: 600, fontSize: '0.94rem' }}>Invite</p>
                    <p style={{ margin: 0, fontSize: '0.86rem', lineHeight: 1.48, color: '#475569' }}>
                      We&apos;ve shortlisted qualified talent based on your job post. Look for{' '}
                      <span style={{ background: '#1d4ed8', color: '#ffffff', padding: '0.08rem 0.4rem', borderRadius: '4px', fontSize: '0.74rem', fontWeight: 600 }}>
                        best match
                      </span>{' '}
                      and invite freelancers to submit proposals.
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '10px', background: '#ecfdf5', color: '#108a00', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Check size={20} />
                  </div>
                  <div>
                    <p style={{ margin: '0 0 0.25rem', fontWeight: 600, fontSize: '0.94rem' }}>Interview</p>
                    <p style={{ margin: 0, fontSize: '0.86rem', lineHeight: 1.48, color: '#475569' }}>
                      Chat with freelancers or initiate a video/voice call through the Messages tool to find the right fit for your job.
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '10px', background: '#ecfdf5', color: '#108a00', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <p style={{ margin: '0 0 0.25rem', fontWeight: 600, fontSize: '0.94rem' }}>Hire</p>
                    <p style={{ margin: 0, fontSize: '0.86rem', lineHeight: 1.48, color: '#475569' }}>
                      Set contract terms and send an offer to the freelancer. Once it&apos;s accepted, they&apos;re ready to start working!
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="rf-cjp-next-btn"
                  onClick={() => {
                    setShowHowToHireModal(false);
                    setShowNarrowDownTip(true);
                  }}
                >
                  Got it!
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'FIND_TALENT') {
    const q = dirSearch.trim().toLowerCase();
    const filteredDirTalent = talentList.filter(t => {
      if (dirTab === 'INVITED' && !invitedTalentIds.includes(t.id)) return false;
      if (dirTab === 'SAVED' && !savedTalentIds.includes(t.id)) return false;
      if (dirTab === 'HIRES') return false;
      if (openForWorkOnly && t.availability !== 'Available Now') return false;
      if (canStartNowOnly && t.availability !== 'Available Now' && t.availability !== 'Full-time') return false;
      if (q) {
        const hay = `${t.full_name} ${t.headline} ${t.country_name} ${t.skills.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const toggleSave = (id: string) => {
      setSavedTalentIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
    };

    return (
      <div className="rf-cjp-page">
        <div className="rf-cjp-wizard-wrap" style={{ paddingTop: '1.5rem' }}>
          <div className="rf-cjp-ws-head" style={{ marginBottom: '0.75rem' }}>
            <div className="rf-cjp-dir-tabs" style={{ marginBottom: 0, flex: 1 }} role="tablist" aria-label="Talent directory views">
              {(
                [
                  { id: 'SEARCH', label: 'Search' },
                  { id: 'INVITED', label: `Invited Freelancers${invitedTalentIds.length ? ` (${invitedTalentIds.length})` : ''}` },
                  { id: 'HIRES', label: 'My Hires' },
                  { id: 'SAVED', label: `Saved${savedTalentIds.length ? ` (${savedTalentIds.length})` : ''}` }
                ] as const
              ).map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={dirTab === tab.id}
                  className={`rf-cjp-dir-tab ${dirTab === tab.id ? 'is-active' : ''}`}
                  onClick={() => setDirTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="rf-cjp-invite-btn"
                style={{ padding: '0.42rem 1rem', fontSize: '0.84rem' }}
                onClick={() => setMode('VIEW_JOB_POST')}
              >
                View job post
              </button>
              <button
                type="button"
                className="rf-cjp-next-btn"
                style={{ padding: '0.44rem 1.05rem', fontSize: '0.84rem' }}
                onClick={() => setMode('VIEW_JOB_POST')}
              >
                Review Proposals
              </button>
            </div>
          </div>

          <div className="rf-cjp-dir-toolbar">
            <div className="rf-cjp-dir-search">
              <Search size={16} className="rf-cjp-input-icon" aria-hidden="true" />
              <input
                type="text"
                className="rf-cjp-input has-icon"
                style={{ borderRadius: '999px', paddingTop: '0.52rem', paddingBottom: '0.52rem' }}
                placeholder="Search"
                value={dirSearch}
                onChange={e => setDirSearch(e.target.value)}
                aria-label="Search freelancers"
              />
            </div>

            <button
              type="button"
              className="rf-cjp-manual-link"
              style={{ minWidth: 0, marginTop: 0, padding: '0.25rem 0.5rem' }}
              onClick={() => onNavigate('/marketplace')}
            >
              Advanced search
            </button>

            <button
              type="button"
              className="rf-cjp-dir-toggle"
              style={{ border: 0, background: 'transparent', padding: 0 }}
              onClick={() => setOpenForWorkOnly(v => !v)}
              aria-pressed={openForWorkOnly}
            >
              <span className={`rf-cjp-switch ${openForWorkOnly ? 'is-on' : ''}`}>
                <span className="rf-cjp-switch-knob" />
              </span>
              <Zap size={14} style={{ color: '#475569' }} />
              <span>Open for work</span>
            </button>

            <button
              type="button"
              className="rf-cjp-dir-toggle"
              style={{ border: 0, background: 'transparent', padding: 0 }}
              onClick={() => setCanStartNowOnly(v => !v)}
              aria-pressed={canStartNowOnly}
            >
              <span className={`rf-cjp-switch ${canStartNowOnly ? 'is-on' : ''}`}>
                <span className="rf-cjp-switch-knob" />
              </span>
              <span>Can start now</span>
            </button>

            <button
              type="button"
              className="rf-cjp-invite-btn"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.42rem 1rem' }}
              onClick={() => {
                setFilterRateActive(true);
                setFilterCatActive(true);
              }}
            >
              <FilterIcon size={16} />
              <span>Filters</span>
            </button>
          </div>

          {(filterRateActive || filterCatActive) && (
            <>
              <p className="rf-cjp-helper-note" style={{ marginTop: 0, marginBottom: '0.55rem' }}>
                Filters have been preselected based on your job post
              </p>
              <div className="rf-cjp-dir-chips">
                {filterRateActive && (
                  <button
                    type="button"
                    className="rf-cjp-skill-chip is-selected"
                    onClick={() => setFilterRateActive(false)}
                  >
                    <span>
                      {budgetType === 'HOURLY'
                        ? `Hourly rate: $${Math.round(Number(hourlyMin) || 10)} - $${Math.round(Number(hourlyMax) || 25)}`
                        : `Fixed budget: $${fixedBudget}`}
                    </span>
                    <X size={14} />
                  </button>
                )}
                {filterCatActive && (
                  <button
                    type="button"
                    className="rf-cjp-skill-chip is-selected"
                    onClick={() => setFilterCatActive(false)}
                  >
                    <span>Category: {inferredCategory}</span>
                    <X size={14} />
                  </button>
                )}
                <button
                  type="button"
                  className="rf-cjp-manual-link"
                  style={{ minWidth: 0, marginTop: 0, fontSize: '0.86rem' }}
                  onClick={() => {
                    setFilterRateActive(false);
                    setFilterCatActive(false);
                    setOpenForWorkOnly(false);
                    setCanStartNowOnly(false);
                    setDirSearch('');
                  }}
                >
                  Clear filters
                </button>
              </div>
            </>
          )}

          {filteredDirTalent.length === 0 ? (
            <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: '#64748b' }}>
              <p style={{ margin: '0 0 0.75rem', fontSize: '0.96rem' }}>
                {dirTab === 'INVITED'
                  ? 'You have not invited any freelancers yet.'
                  : dirTab === 'SAVED'
                    ? 'No saved freelancers yet.'
                    : dirTab === 'HIRES'
                      ? 'No hires yet for this job post.'
                      : 'No freelancers match your current filters.'}
              </p>
              {dirTab !== 'SEARCH' && (
                <button
                  type="button"
                  className="rf-cjp-invite-btn"
                  onClick={() => setDirTab('SEARCH')}
                >
                  Browse freelancers
                </button>
              )}
            </div>
          ) : (
            <div>
              {filteredDirTalent.map(talent => {
                const isInvited = invitedTalentIds.includes(talent.id);
                const isSaved = savedTalentIds.includes(talent.id);
                const rateUsd = Math.max(8, Math.round((talent.starting_price?.amount_minor || 4500000) / 150000));
                const jss = Math.min(100, Math.max(92, Math.round((talent.rating || 4.8) * 20)));
                return (
                  <div key={talent.id} className="rf-cjp-dir-card">
                    <img
                      src={talent.avatar_url}
                      alt={`${talent.full_name} portfolio`}
                      className="rf-cjp-dir-thumb"
                    />

                    <div style={{ minWidth: 0 }}>
                      <div className="rf-cjp-talent-top">
                        <div className="rf-cjp-talent-left">
                          <div className="rf-cjp-talent-avatar-wrap" style={{ width: 48, height: 48, flex: '0 0 48px' }}>
                            <img
                              src={talent.avatar_url}
                              alt={talent.full_name}
                              className="rf-cjp-talent-avatar"
                              style={{ width: 48, height: 48 }}
                            />
                            <span
                              className={`rf-cjp-talent-status ${talent.availability === 'Available Now' ? 'is-online' : ''}`}
                              aria-hidden="true"
                            />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <p style={{ margin: '0 0 0.1rem', fontSize: '0.98rem', fontWeight: 600 }}>
                              {talent.full_name}
                            </p>
                            <p style={{ margin: '0 0 0.15rem', fontSize: '0.88rem', color: '#0f172a' }}>
                              {talent.headline}
                            </p>
                            <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                              {talent.country_name}
                            </p>
                          </div>
                        </div>

                        <div className="rf-cjp-dir-actions">
                          <button
                            type="button"
                            className={`rf-cjp-heart-btn ${isSaved ? 'is-saved' : ''}`}
                            onClick={() => toggleSave(talent.id)}
                            aria-label={isSaved ? 'Unsave freelancer' : 'Save freelancer'}
                          >
                            <Heart size={16} fill={isSaved ? '#108a00' : 'none'} />
                          </button>
                          <button
                            type="button"
                            className="rf-cjp-invite-btn"
                            style={{ padding: '0.45rem 1.05rem' }}
                            onClick={() => onNavigate(`/talent/${talent.id}`)}
                          >
                            Hire
                          </button>
                          <button
                            type="button"
                            className="rf-cjp-next-btn"
                            style={{ padding: '0.48rem 1.15rem', fontSize: '0.86rem' }}
                            onClick={() => {
                              toggleInviteTalent(talent.id);
                              if (!isInvited) {
                                showToast(`Invited ${talent.full_name} to your job.`, 'success');
                              }
                            }}
                          >
                            {isInvited ? 'Invited' : 'Invite to Job'}
                          </button>
                        </div>
                      </div>

                      <div className="rf-cjp-metrics-row">
                        <span style={{ fontWeight: 600 }}>${rateUsd}.00/hr</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Award size={15} style={{ color: '#2563eb' }} />
                          <span>{jss}% Job Success</span>
                        </span>
                        <span>${Math.max(1, talent.completed_projects || 8)}K+ earned</span>
                        {talent.availability === 'Available Now' && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Zap size={13} />
                            <span>Open for work</span>
                          </span>
                        )}
                        <span>Avg. response: {talent.response_time || '0-4h'}</span>
                      </div>

                      <p style={{ margin: '0.35rem 0 0.45rem', fontSize: '0.84rem', color: '#2563eb' }}>
                        Completed {talent.completed_projects || 6} {inferredCategory} jobs on Refeir
                      </p>

                      <p style={{ margin: '0 0 0.4rem', fontSize: '0.84rem', color: '#334155' }}>
                        Here are their top {talent.skills.length} relevant skills to your job
                      </p>

                      <div className="rf-cjp-talent-skills">
                        {talent.skills.slice(0, 6).map(skill => (
                          <span key={skill} className="rf-cjp-talent-tag">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="rf-cjp-pagination" aria-label="Directory pagination">
            <button
              type="button"
              className="rf-cjp-page-btn"
              onClick={() => setDirPage(p => Math.max(1, p - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>
            {[1, 2, 3, 4].map(n => (
              <button
                key={n}
                type="button"
                className={`rf-cjp-page-btn ${dirPage === n ? 'is-active' : ''}`}
                onClick={() => setDirPage(n)}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              className="rf-cjp-page-btn"
              onClick={() => setDirPage(p => Math.min(4, p + 1))}
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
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
            ? 'Next: Scout Referrals'
            : step === 5
              ? 'Next: Description'
              : 'Review Job Post';

  const progressWidth = `${(step / 6) * 100}%`;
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
                onClick={() => setPhoneModalStep('NUMBER')}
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
          <div>
            <div className="rf-cjp-review-head">
              <h1 className="rf-cjp-review-heading">Job details</h1>
              <button
                type="button"
                className="rf-cjp-next-btn"
                onClick={() => setShowAfterPostModal(true)}
              >
                Post this job
              </button>
            </div>

            <div className="rf-cjp-review-card">
              <div className="rf-cjp-review-row">
                <div style={{ minWidth: 0 }}>
                  <h2 className="rf-cjp-review-row-label" style={{ fontSize: '1.25rem', marginBottom: 0 }}>
                    {title}
                  </h2>
                </div>
                <button
                  type="button"
                  className="rf-cjp-edit-btn"
                  onClick={() => {
                    setStep(1);
                    setMode('WIZARD');
                  }}
                  aria-label="Edit title"
                >
                  <Pencil size={15} />
                </button>
              </div>

              <div className="rf-cjp-review-row">
                <div style={{ minWidth: 0 }}>
                  <h3 className="rf-cjp-review-row-label">Description</h3>
                  <p className="rf-cjp-review-row-val">{description}</p>
                </div>
                <button
                  type="button"
                  className="rf-cjp-edit-btn"
                  onClick={() => {
                    setStep(6);
                    setMode('WIZARD');
                  }}
                  aria-label="Edit description"
                >
                  <Pencil size={15} />
                </button>
              </div>

              <div className="rf-cjp-review-row">
                <div style={{ minWidth: 0 }}>
                  <h3 className="rf-cjp-review-row-label">Category</h3>
                  <p className="rf-cjp-review-row-val">{inferredCategory}</p>
                </div>
                <button
                  type="button"
                  className="rf-cjp-edit-btn"
                  onClick={() => {
                    setStep(1);
                    setMode('WIZARD');
                  }}
                  aria-label="Edit category"
                >
                  <Pencil size={15} />
                </button>
              </div>

              <div className="rf-cjp-review-row">
                <div style={{ minWidth: 0 }}>
                  <h3 className="rf-cjp-review-row-label">Skills</h3>
                  <p className="rf-cjp-review-row-val">{selectedSkills.join(', ')}</p>
                </div>
                <button
                  type="button"
                  className="rf-cjp-edit-btn"
                  onClick={() => {
                    setStep(2);
                    setMode('WIZARD');
                  }}
                  aria-label="Edit skills"
                >
                  <Pencil size={15} />
                </button>
              </div>

              <div className="rf-cjp-review-row">
                <div style={{ minWidth: 0 }}>
                  <h3 className="rf-cjp-review-row-label">Scope</h3>
                  <p className="rf-cjp-review-row-val">
                    {scopeSize}, {duration}, {experienceLevel} level,{' '}
                    {contractToHire ? 'Contract-to-hire opportunity' : 'Standard project contract'}
                  </p>
                </div>
                <button
                  type="button"
                  className="rf-cjp-edit-btn"
                  onClick={() => {
                    setStep(3);
                    setMode('WIZARD');
                  }}
                  aria-label="Edit scope"
                >
                  <Pencil size={15} />
                </button>
              </div>

              <div className="rf-cjp-review-row">
                <div style={{ minWidth: 0 }}>
                  <h3 className="rf-cjp-review-row-label">Budget</h3>
                  <p className="rf-cjp-review-row-val">
                    {skipBudget
                      ? 'To be discussed'
                      : budgetType === 'HOURLY'
                        ? `$${hourlyMin} – $${hourlyMax}/hr`
                        : `$${fixedBudget} fixed price`}
                  </p>
                </div>
                <button
                  type="button"
                  className="rf-cjp-edit-btn"
                  onClick={() => {
                    setStep(4);
                    setMode('WIZARD');
                  }}
                  aria-label="Edit budget"
                >
                  <Pencil size={15} />
                </button>
              </div>

              <div className="rf-cjp-review-row">
                <div style={{ minWidth: 0 }}>
                  <h3 className="rf-cjp-review-row-label">Scout referrals</h3>
                  <p className="rf-cjp-review-row-val">
                    {allowScoutReferrals
                      ? `Enabled • ${scoutBountyTier === 'PRIORITY' ? 'Priority 10% Scout bounty' : 'Standard 5% Scout fee'} • ${scoutMaxIntros === 'UNLIMITED' ? 'Unlimited vetted intros' : `Up to ${scoutMaxIntros} vetted intros`}`
                      : 'Disabled (direct proposals only)'}
                  </p>
                </div>
                <button
                  type="button"
                  className="rf-cjp-edit-btn"
                  onClick={() => {
                    setStep(5);
                    setMode('WIZARD');
                  }}
                  aria-label="Edit scout referrals"
                >
                  <Pencil size={15} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="rf-cjp-grid">
            {/* Left Column */}
            <div>
              <div className="rf-cjp-step-meta">
                <span>{step}/6</span>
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
                  <h1 className="rf-cjp-step-title">Would you like Refeir Scouts to refer talent?</h1>
                  <p className="rf-cjp-step-copy" style={{ marginBottom: '0.45rem' }}>
                    Verified Scouts can actively source and vouch for top specialists for your role:
                  </p>
                  <ul className="rf-cjp-bullets">
                    <li>Hand-picked Pan-African talent from trusted networks</li>
                    <li>Faster shortlisting with pre-vetted portfolios</li>
                    <li>Zero upfront fee — you only pay when you hire</li>
                  </ul>
                </>
              )}

              {step === 6 && (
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
                  <div className="rf-cjp-radio-list" style={{ gap: '0.85rem' }}>
                    <div
                      role="radio"
                      aria-checked={allowScoutReferrals === true}
                      tabIndex={0}
                      className={`rf-cjp-radio-item ${allowScoutReferrals === true ? 'is-selected' : ''}`}
                      style={{
                        border: allowScoutReferrals === true ? '1.5px solid #108a00' : '1.5px solid #cbd5e1',
                        borderRadius: '14px',
                        padding: '1rem 1.1rem',
                        background: allowScoutReferrals === true ? 'rgba(16, 138, 0, 0.04)' : 'transparent',
                      }}
                      onClick={() => setAllowScoutReferrals(true)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setAllowScoutReferrals(true);
                        }
                      }}
                    >
                      <span className="rf-cjp-radio-circle">
                        {allowScoutReferrals === true && <span className="rf-cjp-radio-dot" />}
                      </span>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <p className="rf-cjp-radio-title" style={{ margin: 0 }}>
                            Yes, let Refeir Scouts refer vetted talent
                          </p>
                          <span
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              color: '#108a00',
                              background: '#dcfce7',
                              padding: '0.15rem 0.55rem',
                              borderRadius: '999px',
                            }}
                          >
                            Recommended
                          </span>
                        </div>
                        <p className="rf-cjp-radio-desc" style={{ marginTop: '0.35rem' }}>
                          Verified Scouts source and vouch for top-tier specialists from their network. You only pay when you hire.
                        </p>
                      </div>
                    </div>

                    <div
                      role="radio"
                      aria-checked={allowScoutReferrals === false}
                      tabIndex={0}
                      className={`rf-cjp-radio-item ${allowScoutReferrals === false ? 'is-selected' : ''}`}
                      style={{
                        border: allowScoutReferrals === false ? '1.5px solid #108a00' : '1.5px solid #cbd5e1',
                        borderRadius: '14px',
                        padding: '1rem 1.1rem',
                        background: allowScoutReferrals === false ? 'rgba(16, 138, 0, 0.04)' : 'transparent',
                      }}
                      onClick={() => setAllowScoutReferrals(false)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setAllowScoutReferrals(false);
                        }
                      }}
                    >
                      <span className="rf-cjp-radio-circle">
                        {allowScoutReferrals === false && <span className="rf-cjp-radio-dot" />}
                      </span>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <p className="rf-cjp-radio-title" style={{ margin: 0 }}>
                          No, direct proposals only
                        </p>
                        <p className="rf-cjp-radio-desc" style={{ marginTop: '0.35rem' }}>
                          Receive applications directly from freelancers on the Refeir marketplace without Scout introductions.
                        </p>
                      </div>
                    </div>
                  </div>

                  {allowScoutReferrals === true && (
                    <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                      <div>
                        <p className="rf-cjp-field-label" style={{ marginBottom: '0.55rem' }}>
                          Scout referral reward preference
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
                          <button
                            type="button"
                            className={`rf-cjp-chip ${scoutBountyTier === 'STANDARD' ? 'is-selected' : ''}`}
                            style={{
                              borderColor: scoutBountyTier === 'STANDARD' ? '#108a00' : undefined,
                              background: scoutBountyTier === 'STANDARD' ? '#108a00' : undefined,
                              color: scoutBountyTier === 'STANDARD' ? '#ffffff' : undefined,
                            }}
                            onClick={() => setScoutBountyTier('STANDARD')}
                          >
                            Standard 5% Scout fee (included)
                          </button>
                          <button
                            type="button"
                            className={`rf-cjp-chip ${scoutBountyTier === 'PRIORITY' ? 'is-selected' : ''}`}
                            style={{
                              borderColor: scoutBountyTier === 'PRIORITY' ? '#108a00' : undefined,
                              background: scoutBountyTier === 'PRIORITY' ? '#108a00' : undefined,
                              color: scoutBountyTier === 'PRIORITY' ? '#ffffff' : undefined,
                            }}
                            onClick={() => setScoutBountyTier('PRIORITY')}
                          >
                            Priority 10% bounty (faster shortlist)
                          </button>
                        </div>
                      </div>

                      <div>
                        <p className="rf-cjp-field-label" style={{ marginBottom: '0.55rem' }}>
                          How many Scout introductions would you like?
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
                          {(
                            [
                              { id: '5', label: 'Up to 5 vetted intros' },
                              { id: '10', label: 'Up to 10 vetted intros' },
                              { id: 'UNLIMITED', label: 'Unlimited' },
                            ] as const
                          ).map(opt => (
                            <button
                              key={opt.id}
                              type="button"
                              className={`rf-cjp-chip ${scoutMaxIntros === opt.id ? 'is-selected' : ''}`}
                              style={{
                                borderColor: scoutMaxIntros === opt.id ? '#108a00' : undefined,
                                background: scoutMaxIntros === opt.id ? '#108a00' : undefined,
                                color: scoutMaxIntros === opt.id ? '#ffffff' : undefined,
                              }}
                              onClick={() => setScoutMaxIntros(opt.id)}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {step === 6 && (
                <div>
                  <label className="rf-cjp-field-label" htmlFor="rf-cjp-desc">
                    Describe what you need
                  </label>
                  <textarea
                    id="rf-cjp-desc"
                    className={`rf-cjp-textarea ${description.trim().length > 0 && description.trim().length < 50 ? 'is-warn' : ''}`}
                    maxLength={50000}
                    placeholder="Already have a description? Paste it here!"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                  />
                  <div className="rf-cjp-char-count">
                    {(50000 - description.length).toLocaleString()} characters left
                  </div>

                  {description.trim().length > 0 && description.trim().length < 50 && (
                    <div className="rf-cjp-short-warn">
                      <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>
                        Your description looks a little short. Add details like your project milestones and a bit about your team.
                      </span>
                    </div>
                  )}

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

                  <div className="rf-cjp-attach-wrap">
                    <input
                      ref={fileInputRef}
                      type="file"
                      style={{ display: 'none' }}
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) setAttachedFileName(file.name);
                      }}
                    />
                    <button
                      type="button"
                      className="rf-cjp-attach-btn"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Paperclip size={16} />
                      <span>Attach file</span>
                    </button>
                    <p className="rf-cjp-helper-note" style={{ marginBottom: 0 }}>
                      Max file size: 100MB
                    </p>

                    {attachedFileName && (
                      <div className="rf-cjp-attached-pill">
                        <span>{attachedFileName}</span>
                        <button
                          type="button"
                          onClick={() => setAttachedFileName(null)}
                          style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer', display: 'grid', placeItems: 'center' }}
                          aria-label="Remove attachment"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Footer Bar (Steps 1-5) */}
      {mode === 'WIZARD' && (
        <div className="rf-cjp-footer-bar">
          <div className="rf-cjp-progress-fill" style={{ width: progressWidth }} />
          <div className="rf-cjp-footer-inner">
            <button type="button" className="rf-cjp-back-btn" onClick={handleBack}>
              Back
            </button>

            <button
              type="button"
              className="rf-cjp-next-btn"
              disabled={!canProceed}
              onClick={handleNext}
            >
              {nextLabel}
            </button>
          </div>
        </div>
      )}

      {/* Modal 1: What happens after you post your job? */}
      {showAfterPostModal && (
        <div className="rf-cjp-modal-backdrop" role="dialog" aria-modal="true" aria-label="What happens after you post your job">
          <div className="rf-cjp-modal">
            <button
              type="button"
              className="rf-cjp-modal-close"
              onClick={() => setShowAfterPostModal(false)}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>

            <div style={{ marginBottom: '1.1rem' }} aria-hidden="true">
              <svg width="78" height="78" viewBox="0 0 78 78" fill="none" style={{ margin: '0 auto' }}>
                <rect x="16" y="12" width="42" height="54" rx="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />
                <rect x="28" y="8" width="18" height="8" rx="3" fill="#94A3B8" />
                <circle cx="25" cy="27" r="3" fill="#108A00" />
                <line x1="32" y1="27" x2="50" y2="27" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="25" cy="39" r="3" fill="#108A00" />
                <line x1="32" y1="39" x2="50" y2="39" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="25" cy="51" r="3" fill="#108A00" />
                <line x1="32" y1="51" x2="46" y2="51" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="56" cy="52" r="14" fill="#108A00" />
                <path d="M50 52.5L54 56.5L62.5 48" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            <h2 className="rf-cjp-modal-title">What happens after you post your job?</h2>
            <p className="rf-cjp-modal-sub">
              You&apos;ll receive proposals and you can invite talent to your job. No charges until you hire.
            </p>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="rf-cjp-manual-link"
                style={{ minWidth: 0, marginTop: 0, color: 'inherit' }}
                onClick={() => setShowAfterPostModal(false)}
              >
                Edit job post
              </button>
              <button
                type="button"
                className="rf-cjp-next-btn"
                onClick={() => {
                  setShowAfterPostModal(false);
                  triggerPublishJob();
                }}
              >
                Post your job
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2 & 3: Phone Verification (Number -> 6-digit OTP) */}
      {phoneModalStep !== 'NONE' && (
        <div className="rf-cjp-modal-backdrop" role="dialog" aria-modal="true" aria-label="Phone number verification">
          <div className="rf-cjp-modal">
            <button
              type="button"
              className="rf-cjp-modal-close"
              onClick={() => setPhoneModalStep('NONE')}
              aria-label="Close verification modal"
            >
              <X size={18} />
            </button>

            {phoneModalStep === 'NUMBER' ? (
              <>
                <h2 className="rf-cjp-modal-title">Please verify your phone number</h2>
                <p className="rf-cjp-modal-sub" style={{ marginBottom: '1.1rem' }}>
                  We&apos;ll text you a code to verify your number.
                </p>

                <div className="rf-cjp-phone-box">
                  <select
                    className="rf-cjp-phone-code"
                    value={phoneDialCode}
                    onChange={e => setPhoneDialCode(e.target.value)}
                    aria-label="Country code"
                  >
                    <option value="+234">NG +234</option>
                    <option value="+233">GH +233</option>
                    <option value="+254">KE +254</option>
                    <option value="+27">ZA +27</option>
                    <option value="+1">US +1</option>
                    <option value="+44">UK +44</option>
                  </select>
                  <input
                    type="tel"
                    className="rf-cjp-phone-input"
                    value={phoneNumber}
                    onChange={e => setPhoneNumber(e.target.value)}
                    placeholder="Phone number"
                    aria-label="Phone number"
                  />
                  {phoneNumber && (
                    <button
                      type="button"
                      onClick={() => setPhoneNumber('')}
                      style={{ border: 0, background: 'transparent', padding: '0 0.65rem', color: '#64748b', cursor: 'pointer', display: 'grid', placeItems: 'center' }}
                      aria-label="Clear phone number"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                <p className="rf-cjp-helper-note" style={{ maxWidth: '380px', margin: '0 auto 1.35rem', lineHeight: 1.45 }}>
                  Messaging rates may apply. We&apos;ll use this number for verification purposes only &mdash; we won&apos;t share it or use it for marketing.
                </p>

                <button
                  type="button"
                  className="rf-cjp-next-btn"
                  disabled={phoneNumber.trim().length < 6}
                  onClick={() => {
                    setOtpDigits(['', '', '', '', '', '']);
                    setPhoneModalStep('OTP');
                  }}
                >
                  Send code
                </button>
              </>
            ) : (
              <>
                <h2 className="rf-cjp-modal-title">Enter your code</h2>
                <p className="rf-cjp-modal-sub" style={{ marginBottom: '1.25rem' }}>
                  We sent a message to {phoneDialCode} {phoneNumber}{' '}
                  <button
                    type="button"
                    className="rf-cjp-verify-link"
                    onClick={() => setPhoneModalStep('NUMBER')}
                  >
                    Change phone number
                  </button>
                </p>

                <div className="rf-cjp-otp-row">
                  {otpDigits.map((digit, i) => (
                    <input
                      key={i}
                      ref={el => {
                        otpRefs.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      className="rf-cjp-otp-box"
                      placeholder="-"
                      value={digit}
                      onChange={e => handleOtpChange(i, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(i, e)}
                      aria-label={`Verification digit ${i + 1}`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  className="rf-cjp-next-btn"
                  onClick={handleVerifyOtp}
                >
                  Verify phone number
                </button>

                <div style={{ marginTop: '0.85rem' }}>
                  <button
                    type="button"
                    className="rf-cjp-verify-link"
                    style={{ fontSize: '0.88rem', fontWeight: 500 }}
                    onClick={() => showToast(`Verification code resent to ${phoneDialCode} ${phoneNumber}.`, 'info')}
                  >
                    Resend code
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
