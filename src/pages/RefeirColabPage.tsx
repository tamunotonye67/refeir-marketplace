import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  Globe,
  Info,
  Pause,
  Play,
  RotateCcw,
  Square,
  Trash2,
  Video,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import '../styles/refeir-colab.css';

interface RefeirColabPageProps {
  onNavigate: (path: string) => void;
}

interface ColabRole {
  id: string;
  title: string;
  rate: string;
  cadence: string;
  question: string;
  workOn: string[];
  lookingFor: string[];
}

const RATE_OPTIONS = [
  "I'd prefer not to say",
  '$25 - $50/hr',
  '$50 - $75/hr',
  '$75 - $100/hr',
  '$100 - $150/hr'
];

const COLAB_ROLES: ColabRole[] = [
  {
    id: 'product-designer',
    title: 'Product Designer',
    rate: 'Up to $100/hr',
    cadence: 'Ongoing',
    question: "What's your favorite part of your product design process?",
    workOn: [
      'Evaluate next-generation AI design workflows across desktop and mobile flows',
      'Provide structured critique on layout systems, component taste, and interaction clarity',
      'Co-create benchmark product patterns with top Pan-African and global product teams'
    ],
    lookingFor: [
      'Strong product design portfolio with shipped web or mobile work',
      'Sharp eye for hierarchy, typography, and micro-interactions',
      'Ability to articulate design decisions clearly and constructively'
    ]
  },
  {
    id: 'content-designer',
    title: 'Content Designer',
    rate: 'Up to $100/hr',
    cadence: 'Ongoing',
    question: 'How do you make complex product copy feel effortless and human?',
    workOn: [
      'Review and refine AI-assisted UX copy, onboarding flows, and microcopy',
      'Establish tone, clarity, and localization standards across diverse markets',
      'Collaborate with product teams to shape human-first messaging'
    ],
    lookingFor: [
      'Portfolio of UX writing, product messaging, or content systems',
      'Strong command of concise, high-trust product language',
      'Comfort testing and comparing iterative copy variations'
    ]
  },
  {
    id: 'video-editor',
    title: 'Video Editor',
    rate: 'Up to $100/hr',
    cadence: 'Ongoing',
    question: "What's your favorite part of shaping pacing and story in an edit?",
    workOn: [
      'Evaluate generative video transitions, pacing, and narrative cuts',
      'Edit crisp product launches, creator stories, and motion reels',
      'Benchmark visual rhythm and audio sync across modern editing tools'
    ],
    lookingFor: [
      'Strong editing reel showing storytelling and pacing control',
      'Experience with modern NLEs, color grading, and sound design',
      'Clear feedback style on motion artifacts and visual continuity'
    ]
  },
  {
    id: 'photographer',
    title: 'Photographer',
    rate: 'Up to $100/hr',
    cadence: 'Ongoing',
    question: 'How do you use light and framing to tell a story in a single shot?',
    workOn: [
      'Assess lighting realism, framing, and editorial composition in visual models',
      'Curate authentic Pan-African and global lifestyle & studio references',
      'Help shape visual taste benchmarks for creative photography tools'
    ],
    lookingFor: [
      'Editorial, commercial, or portrait photography portfolio',
      'Deep understanding of natural lighting, lens character, and color',
      'Ability to critique composition and visual authenticity'
    ]
  },
  {
    id: 'graphic-designer',
    title: 'Graphic Designer',
    rate: 'Up to $100/hr',
    cadence: 'Ongoing',
    question: "What's your favorite part of your creative process?",
    workOn: [
      'Evaluate poster layouts, packaging concepts, and editorial typography',
      'Provide structured taste feedback on visual balance and brand craft',
      'Contribute to benchmark creative briefs across print and digital'
    ],
    lookingFor: [
      'Strong portfolio of graphic, editorial, or campaign design',
      'Mastery of grid systems, color theory, and expressive typography',
      'Curiosity about emerging creative workflows'
    ]
  },
  {
    id: 'business-marketer',
    title: 'Business & Marketer',
    rate: 'Up to $100/hr',
    cadence: 'Ongoing',
    question: 'What makes a product launch campaign genuinely memorable to you?',
    workOn: [
      'Evaluate go-to-market positioning, landing pages, and campaign messaging',
      'Test conversion-focused growth experiments and funnel copy',
      'Share real-world market insights from African and global ecosystems'
    ],
    lookingFor: [
      'Proven experience in growth marketing, brand positioning, or B2B GTM',
      'Clear analytical and strategic communication skills',
      'Comfort reviewing multi-channel campaign assets'
    ]
  },
  {
    id: 'videographer',
    title: 'Videographer',
    rate: 'Up to $100/hr',
    cadence: 'Ongoing',
    question: 'What is your favorite camera or lighting setup for storytelling?',
    workOn: [
      'Critique camera movement, depth of field, and cinematic shot sequencing',
      'Produce reference clips and behind-the-scenes creative tests',
      'Guide visual storytelling standards for next-gen video tools'
    ],
    lookingFor: [
      'Strong cinematography or commercial videography reel',
      'Understanding of framing, lighting setups, and movement',
      'Ability to give actionable, frame-level creative notes'
    ]
  },
  {
    id: 'web-designer',
    title: 'Web Designer',
    rate: 'Up to $100/hr',
    cadence: 'Ongoing',
    question: "What's your favorite part of crafting an interactive web experience?",
    workOn: [
      'Evaluate interactive web experiences, landing pages, and responsive grids',
      'Test modern web builders, code-gen layouts, and motion systems',
      'Define visual quality bars for conversion-ready websites'
    ],
    lookingFor: [
      'Portfolio of live, responsive websites or interactive prototypes',
      'Strong grasp of modern CSS, layout craft, and performance',
      'Eye for clean, high-trust digital aesthetics'
    ]
  },
  {
    id: 'brand-designer',
    title: 'Brand Designer',
    rate: 'Up to $100/hr',
    cadence: 'Ongoing',
    question: 'How do you translate a founder’s vision into a timeless visual identity?',
    workOn: [
      'Review identity systems, logomarks, and brand guideline outputs',
      'Shape taste standards for cohesive visual storytelling',
      'Evaluate how brand voice and visual identity align across touchpoints'
    ],
    lookingFor: [
      'Brand identity portfolio spanning logos, systems, and guidelines',
      'Strong strategic thinking behind visual marks',
      'Attention to detail in proportions and typography'
    ]
  },
  {
    id: 'general-creative',
    title: 'General Creative',
    rate: 'Up to $100/hr',
    cadence: 'Ongoing',
    question: "What's your favorite part of your creative process?",
    workOn: [
      'Collaborate across multidisciplinary creative briefs and experimental sprints',
      'Test early-stage creative tools and share honest, high-signal feedback',
      'Bridge visual, narrative, and product perspectives'
    ],
    lookingFor: [
      'Diverse creative portfolio across two or more disciplines',
      'Strong cultural awareness and original point of view',
      'Comfort working in fast-paced experimental environments'
    ]
  },
  {
    id: 'senior-game-designer',
    title: 'Senior Game Designer',
    rate: 'Up to $100/hr',
    cadence: 'Ongoing',
    question: 'What makes a core gameplay loop feel deeply rewarding?',
    workOn: [
      'Evaluate interactive mechanics, world-building, and level pacing',
      'Critique 3D assets, character loops, and player feedback systems',
      'Help shape interactive entertainment workflows'
    ],
    lookingFor: [
      'Shipped game titles or interactive playable prototypes',
      'Deep knowledge of game feel, systems design, and player psychology',
      'Clear written and visual critique skills'
    ]
  },
  {
    id: 'ux-designer',
    title: 'UX Designer',
    rate: 'Up to $100/hr',
    cadence: 'Ongoing',
    question: 'How do you uncover and simplify friction in a complex user flow?',
    workOn: [
      'Audit user flows, information architecture, and edge-case usability',
      'Test AI-assisted prototyping and research synthesis tools',
      'Define clarity and accessibility benchmarks for digital products'
    ],
    lookingFor: [
      'UX case studies demonstrating problem-solving and user research',
      'Strong systems thinking and accessibility awareness',
      'Structured, empathetic communication style'
    ]
  },
  {
    id: 'content-copy-writer',
    title: 'Content / Copy Writer',
    rate: 'Up to $100/hr',
    cadence: 'Ongoing',
    question: "What's your favorite part of your creative process?",
    workOn: [
      'Evaluate AI-generated writing outputs across a wide range of styles, subjects, and creative formats',
      'Provide clear, structured feedback on copy and content writing',
      'Help define creative benchmarks and taste standards for what compelling, emotionally resonant, and culturally relevant writing looks like'
    ],
    lookingFor: [
      'Strong writing samples across editorial, brand, or product formats',
      'Strong understanding of copy, voice, and tone',
      'Ability to articulate feedback clearly and constructively',
      'Strong creative instincts and awareness of contemporary visual culture, trends, and design aesthetics',
      'Comfort working in fast-paced, experimental environments'
    ]
  }
];

const ColabSeal: React.FC<{ small?: boolean }> = ({ small }) => (
  <span className={`rf-colab-seal ${small ? 'is-sm' : ''}`} aria-hidden="true">
    <Compass size={small ? 15 : 21} color="#a7f3d0" strokeWidth={2} />
  </span>
);

const formatTimer = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

export const RefeirColabPage: React.FC<RefeirColabPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { showToast } = useNotification();
  const userKey = currentUser?.id || 'guest';
  const storageKey = `refeir_colab_apps_${userKey}`;
  const pendingKey = `refeir_colab_pending_${userKey}`;

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [submittedRoles, setSubmittedRoles] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [pendingVideoRoles, setPendingVideoRoles] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(pendingKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 2-step Full-Page Wizard state
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<'APPLICATION' | 'VIDEO'>('APPLICATION');
  const [portfolioUrl, setPortfolioUrl] = useState(currentUser?.portfolio_url || '');
  const [passwordProtected, setPasswordProtected] = useState(false);
  const [portfolioPassword, setPortfolioPassword] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [noLinkedin, setNoLinkedin] = useState(false);
  const [importProfile, setImportProfile] = useState(true);
  const [hourlyRate, setHourlyRate] = useState('');
  const [rateOpen, setRateOpen] = useState(false);
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [weeklyHours, setWeeklyHours] = useState('40');
  const [fullTime, setFullTime] = useState(true);

  // Step 2: Video recorder state
  const [recState, setRecState] = useState<'IDLE' | 'RECORDING' | 'PAUSED' | 'RECORDED'>('IDLE');
  const [recSeconds, setRecSeconds] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showIncompleteModal, setShowIncompleteModal] = useState(false);

  const liveVideoRef = useRef<HTMLVideoElement | null>(null);
  const playbackVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const rateWrapRef = useRef<HTMLDivElement | null>(null);

  const selectedRole = COLAB_ROLES.find(r => r.id === selectedRoleId) || null;

  useEffect(() => {
    const onDocDown = (e: MouseEvent) => {
      if (rateWrapRef.current && !rateWrapRef.current.contains(e.target as Node)) {
        setRateOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, []);

  const stopCameraStream = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [recordedUrl]);

  const startTimer = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setRecSeconds(prev => {
        if (prev >= 59) {
          stopRecording();
          return 60;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const startRecording = async () => {
    setRecSeconds(0);
    setRecordedUrl(null);
    chunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (liveVideoRef.current) {
        liveVideoRef.current.srcObject = stream;
        liveVideoRef.current.muted = true;
        liveVideoRef.current.play().catch(() => {});
      }
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = ev => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
        stopCameraStream();
        setRecState('RECORDED');
      };
      recorder.start();
      setRecState('RECORDING');
      startTimer();
    } catch {
      // Graceful fallback if camera/mic is unavailable in sandbox or browser
      setRecState('RECORDING');
      startTimer();
    }
  };

  const togglePauseRecording = () => {
    if (recState === 'RECORDING') {
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.pause();
      }
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setRecState('PAUSED');
    } else if (recState === 'PAUSED') {
      if (mediaRecorderRef.current?.state === 'paused') {
        mediaRecorderRef.current.resume();
      }
      setRecState('RECORDING');
      startTimer();
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      stopCameraStream();
      setRecState('RECORDED');
    }
  };

  const resetRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
    }
    stopCameraStream();
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setRecordedUrl(null);
    setRecSeconds(0);
    setIsPlaying(false);
    setRecState('IDLE');
  };

  const handleOpenColab = (roleId: string) => {
    setSelectedRoleId(roleId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const launchWizard = (initialStep: 'APPLICATION' | 'VIDEO') => {
    setWizardStep(initialStep);
    setShowIncompleteModal(false);
    setWizardOpen(true);
  };

  const exitWizard = () => {
    stopCameraStream();
    setWizardOpen(false);
    setShowIncompleteModal(false);
  };

  const handleSaveAndExit = () => {
    if (recState !== 'RECORDED') {
      setShowIncompleteModal(true);
      return;
    }
    exitWizard();
    showToast('Draft saved', 'Your Colab video intro draft has been saved.', 'INFO');
  };

  const handleDoItLater = () => {
    if (selectedRole) {
      const next = pendingVideoRoles.includes(selectedRole.id)
        ? pendingVideoRoles
        : [...pendingVideoRoles, selectedRole.id];
      setPendingVideoRoles(next);
      try {
        localStorage.setItem(pendingKey, JSON.stringify(next));
      } catch {}
    }
    exitWizard();
  };

  const handleSubmitColab = () => {
    if (!selectedRole) return;
    const nextSubmitted = submittedRoles.includes(selectedRole.id)
      ? submittedRoles
      : [...submittedRoles, selectedRole.id];
    const nextPending = pendingVideoRoles.filter(id => id !== selectedRole.id);
    setSubmittedRoles(nextSubmitted);
    setPendingVideoRoles(nextPending);
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextSubmitted));
      localStorage.setItem(pendingKey, JSON.stringify(nextPending));
    } catch {}
    resetRecording();
    exitWizard();
    showToast(
      'Colab submitted!',
      `Your Refeir Colab submission for ${selectedRole.title} is under review.`,
      'SUCCESS'
    );
  };

  if (wizardOpen && selectedRole) {
    return (
      <div className="rf-colab-wiz" role="dialog" aria-modal="true" aria-label={`Colab for ${selectedRole.title}`}>
        {/* Top Bar */}
        <header className="rf-colab-wiz-header">
          <div className="rf-colab-wiz-brand">
            <button
              type="button"
              className="rf-colab-wiz-close"
              aria-label="Exit Colab application"
              onClick={exitWizard}
            >
              <X size={18} />
            </button>
            <div className="rf-colab-wiz-logo">
              <strong>refeir</strong>
              <span>COLAB</span>
            </div>
          </div>

          <div className="rf-colab-wiz-actions">
            {wizardStep === 'APPLICATION' ? (
              <button
                type="button"
                className="rf-colab-wiz-primary"
                onClick={() => setWizardStep('VIDEO')}
              >
                Continue
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="rf-colab-wiz-save-exit"
                  onClick={handleSaveAndExit}
                >
                  Save &amp; exit
                </button>
                <button
                  type="button"
                  className="rf-colab-wiz-primary"
                  disabled={recState !== 'RECORDED'}
                  onClick={handleSubmitColab}
                >
                  Submit colab
                </button>
              </>
            )}
          </div>
        </header>

        {/* Stepper */}
        <div className="rf-colab-wiz-stepper">
          <button
            type="button"
            className={`rf-colab-wiz-step ${wizardStep === 'APPLICATION' ? 'is-active' : ''}`}
            onClick={() => setWizardStep('APPLICATION')}
          >
            1. Colab
          </button>
          <span className="rf-colab-wiz-step-line" aria-hidden="true" />
          <button
            type="button"
            className={`rf-colab-wiz-step ${wizardStep === 'VIDEO' ? 'is-active' : ''}`}
            onClick={() => setWizardStep('VIDEO')}
          >
            2. Video intro
          </button>
        </div>

        {/* Step 1: Application Details */}
        {wizardStep === 'APPLICATION' ? (
          <div className="rf-colab-wiz-body">
            <h1 className="rf-colab-wiz-title">Colab for {selectedRole.title}</h1>

            <div className="rf-colab-wiz-card">
              <div className="rf-colab-wiz-field">
                <label className="rf-colab-wiz-label" htmlFor="colab-portfolio">
                  Portfolio URL
                </label>
                <input
                  id="colab-portfolio"
                  type="url"
                  className="rf-input"
                  placeholder="https://yourportfolio.com"
                  value={portfolioUrl}
                  onChange={e => setPortfolioUrl(e.target.value)}
                />
                <span className="rf-colab-wiz-hint">
                  This is the main source we use to evaluate your work.
                </span>
              </div>

              <label className="rf-colab-wiz-check">
                <input
                  type="checkbox"
                  checked={passwordProtected}
                  onChange={e => setPasswordProtected(e.target.checked)}
                />
                <span>My portfolio is password protected</span>
              </label>

              {passwordProtected && (
                <div className="rf-colab-wiz-field">
                  <label className="rf-colab-wiz-label" htmlFor="colab-portfolio-pw">
                    Portfolio password
                  </label>
                  <input
                    id="colab-portfolio-pw"
                    type="text"
                    className="rf-input"
                    placeholder="Enter viewing password"
                    value={portfolioPassword}
                    onChange={e => setPortfolioPassword(e.target.value)}
                  />
                </div>
              )}

              {!noLinkedin && (
                <div className="rf-colab-wiz-field">
                  <label className="rf-colab-wiz-label" htmlFor="colab-linkedin">
                    LinkedIn URL
                  </label>
                  <input
                    id="colab-linkedin"
                    type="url"
                    className="rf-input"
                    placeholder="https://linkedin.com/in/"
                    value={linkedinUrl}
                    onChange={e => setLinkedinUrl(e.target.value)}
                  />
                </div>
              )}

              <button
                type="button"
                className="rf-colab-wiz-link"
                onClick={() => setNoLinkedin(v => !v)}
              >
                {noLinkedin ? 'Add a LinkedIn account' : "I don't have a LinkedIn account"}
              </button>

              <label className="rf-colab-wiz-check">
                <input
                  type="checkbox"
                  checked={importProfile}
                  onChange={e => setImportProfile(e.target.checked)}
                />
                <div>
                  <div style={{ fontWeight: 600 }}>Import content to my Refeir profile</div>
                  <div className="rf-colab-wiz-hint">
                    We&apos;ll import your portfolio projects and LinkedIn history to help build
                    your profile. This is optional and won&apos;t affect your colab.
                  </div>
                </div>
              </label>
            </div>

            <div className="rf-colab-wiz-divider" />

            <h2 className="rf-colab-wiz-title" style={{ fontSize: '1.1rem' }}>
              Rate and availability
            </h2>

            <div className="rf-colab-wiz-field" ref={rateWrapRef}>
              <span className="rf-colab-wiz-label">Hourly rate</span>
              <div className="rf-colab-rate-wrap">
                {rateOpen && (
                  <div className="rf-colab-rate-menu" role="listbox" aria-label="Hourly rate options">
                    {RATE_OPTIONS.map(opt => (
                      <button
                        key={opt}
                        type="button"
                        role="option"
                        aria-selected={hourlyRate === opt}
                        className={`rf-colab-rate-opt ${hourlyRate === opt ? 'is-selected' : ''}`}
                        onClick={() => {
                          setHourlyRate(opt);
                          setRateOpen(false);
                        }}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  className="rf-colab-rate-trigger"
                  aria-expanded={rateOpen}
                  onClick={() => setRateOpen(v => !v)}
                >
                  <span className="rf-colab-rate-left">
                    <span className={hourlyRate ? '' : 'rf-colab-rate-placeholder'}>
                      {hourlyRate || 'Select your hourly rate'}
                    </span>
                    <span
                      className="rf-colab-info-trigger"
                      tabIndex={0}
                      onClick={e => e.stopPropagation()}
                      aria-label="Hourly rate visibility info"
                    >
                      <Info size={15} />
                      <span className="rf-colab-info-tip" role="tooltip">
                        Providing a rate improves your search visibility and helps us match you with
                        the right projects.
                      </span>
                    </span>
                  </span>
                  <ChevronDown size={16} />
                </button>
              </div>
            </div>

            <div className="rf-colab-wiz-row2">
              <div className="rf-colab-wiz-field">
                <label className="rf-colab-wiz-label" htmlFor="colab-start-date">
                  Available start date
                </label>
                <input
                  id="colab-start-date"
                  type="date"
                  className="rf-input"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                />
              </div>

              <div className="rf-colab-wiz-field">
                <label className="rf-colab-wiz-label" htmlFor="colab-weekly-hours">
                  Weekly hours
                </label>
                <div className="rf-colab-wiz-hours-wrap">
                  <input
                    id="colab-weekly-hours"
                    type="number"
                    min={1}
                    max={80}
                    className="rf-bare-input"
                    value={weeklyHours}
                    onChange={e => setWeeklyHours(e.target.value)}
                  />
                  <span className="rf-colab-wiz-hours-suffix">/wk</span>
                </div>
              </div>
            </div>

            <label className="rf-colab-wiz-check">
              <input
                type="checkbox"
                checked={fullTime}
                onChange={e => setFullTime(e.target.checked)}
              />
              <span>I&apos;m available full-time</span>
            </label>
          </div>
        ) : (
          /* Step 2: Video Intro */
          <div className="rf-colab-vid-wrap">
            <h1 className="rf-colab-vid-title">A little about you</h1>
            <p className="rf-colab-vid-sub">
              Record a short video (~30 seconds, 1 min max) introducing yourself and answering the
              question below. Just speak naturally, there are no wrong answers.
            </p>

            {recState === 'RECORDED' && (
              <button
                type="button"
                className="rf-colab-wiz-primary"
                onClick={handleSubmitColab}
              >
                Submit colab
              </button>
            )}

            <div className="rf-colab-vid-stage">
              <span className="rf-colab-vid-timer">
                {recState === 'RECORDING' && <span className="rf-colab-vid-dot" />}
                <span>{formatTimer(recSeconds)}</span>
              </span>

              {(recState === 'RECORDING' || recState === 'PAUSED') && (
                <video ref={liveVideoRef} playsInline autoPlay muted />
              )}

              {recState === 'RECORDED' && recordedUrl && (
                <video
                  ref={playbackVideoRef}
                  src={recordedUrl}
                  playsInline
                  onEnded={() => setIsPlaying(false)}
                />
              )}

              {recState === 'IDLE' && (
                <Video size={36} color="rgba(255,255,255,0.45)" strokeWidth={1.6} />
              )}

              {recState === 'RECORDED' && !recordedUrl && (
                <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem', fontWeight: 600 }}>
                  Video intro recorded ({formatTimer(recSeconds)})
                </div>
              )}

              <div className="rf-colab-vid-controls">
                {recState === 'IDLE' && (
                  <button type="button" className="rf-colab-rec-start" onClick={startRecording}>
                    Start recording
                  </button>
                )}

                {(recState === 'RECORDING' || recState === 'PAUSED') && (
                  <div className="rf-colab-rec-pill">
                    <button
                      type="button"
                      className="rf-colab-rec-icon-btn"
                      aria-label="Restart recording"
                      onClick={resetRecording}
                    >
                      <RotateCcw size={16} />
                    </button>
                    <button
                      type="button"
                      className="rf-colab-rec-icon-btn"
                      aria-label={recState === 'PAUSED' ? 'Resume recording' : 'Pause recording'}
                      onClick={togglePauseRecording}
                    >
                      {recState === 'PAUSED' ? <Play size={16} /> : <Pause size={16} />}
                    </button>
                    <button
                      type="button"
                      className="rf-colab-rec-stop"
                      aria-label="Stop recording"
                      onClick={stopRecording}
                    >
                      <Square size={14} fill="currentColor" />
                    </button>
                  </div>
                )}

                {recState === 'RECORDED' && (
                  <div className="rf-colab-rec-pill">
                    <button
                      type="button"
                      className="rf-colab-rec-icon-btn"
                      aria-label="Delete recording"
                      onClick={resetRecording}
                    >
                      <Trash2 size={16} />
                    </button>
                    {recordedUrl && (
                      <button
                        type="button"
                        className="rf-colab-rec-icon-btn"
                        aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
                        onClick={() => {
                          const v = playbackVideoRef.current;
                          if (!v) return;
                          if (isPlaying) {
                            v.pause();
                            setIsPlaying(false);
                          } else {
                            v.play().catch(() => {});
                            setIsPlaying(true);
                          }
                        }}
                      >
                        {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="rf-colab-question-card">
              <span className="rf-colab-question-kicker">ANSWER THIS QUESTION</span>
              <p className="rf-colab-question-text">{selectedRole.question}</p>
            </div>
          </div>
        )}

        {/* Incomplete Video Prompt Modal */}
        {showIncompleteModal && (
          <div
            className="rf-ws-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Your colab is incomplete"
            onClick={() => setShowIncompleteModal(false)}
          >
            <div className="rf-ws-modal" style={{ width: 'min(440px, calc(100vw - 1rem))' }} onClick={e => e.stopPropagation()}>
              <div className="rf-ws-card-top">
                <h2 className="rf-ws-card-title">Your colab is incomplete</h2>
                <button
                  type="button"
                  className="rf-ws-btn"
                  aria-label="Close"
                  onClick={() => setShowIncompleteModal(false)}
                >
                  <X size={15} />
                </button>
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.5, color: 'var(--rf-slate-500)' }}>
                Please record your 30 second intro video to complete your Refeir Colab submission.
              </p>
              <div className="rf-ws-modal-actions">
                <button
                  type="button"
                  className="rf-ws-btn"
                  onClick={handleDoItLater}
                >
                  I&apos;ll do it later
                </button>
                <button
                  type="button"
                  className="rf-colab-wiz-primary"
                  onClick={() => setShowIncompleteModal(false)}
                >
                  Record video
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (selectedRole) {
    const isSubmitted = submittedRoles.includes(selectedRole.id);
    const isPendingVideo = !isSubmitted && pendingVideoRoles.includes(selectedRole.id);
    return (
      <div className="rf-colab">
        {/* Top Detail Banner */}
        <div className="rf-colab-banner">
          <svg className="rf-colab-banner-art" viewBox="0 0 900 180" fill="none" aria-hidden="true">
            <circle cx="810" cy="90" r="120" stroke="rgba(167,243,208,0.28)" strokeWidth="1.2" />
            <circle cx="810" cy="90" r="82" stroke="rgba(167,243,208,0.2)" strokeWidth="1" />
            <path d="M520 180 C 620 60, 740 40, 910 120" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
          </svg>

          <div className="rf-colab-banner-left">
            <button
              type="button"
              className="rf-colab-back"
              aria-label="Back to Refeir Colab roles"
              onClick={() => setSelectedRoleId(null)}
            >
              <ArrowLeft size={17} />
            </button>
            <div className="rf-colab-banner-emblem">
              <Compass size={26} color="#a7f3d0" strokeWidth={1.9} />
            </div>
            <div>
              <h1 className="rf-colab-banner-title">Colab with the Refeir Colab Network</h1>
              <p className="rf-colab-banner-sub">
                Join top creatives &amp; builders in the network of Human Taste
              </p>
            </div>
          </div>
        </div>

        {/* 2-Column Detail Body */}
        <div className="rf-colab-detail-layout">
          <div className="rf-colab-detail-main">
            <h2 className="rf-colab-detail-title">{selectedRole.title}</h2>

            <div className="rf-colab-detail-org-row">
              <ColabSeal small />
              <span>Refeir Colab</span>
            </div>

            <section className="rf-colab-section">
              <h2>About Refeir Colab</h2>
              <p>
                Refeir Colab sits at the intersection of human creativity and next-generation technology.
                We partner with leading product studios and AI teams to refine tools across design,
                video, engineering, and storytelling. Our research is grounded in how top independents
                actually work — studying the taste, craft, and judgment behind what resonates.
              </p>
              <p>
                By joining the Refeir Colab network you gain access to paid collaborative sprints with
                innovative global teams building the future of creative and product workflows.
              </p>
            </section>

            <section className="rf-colab-section">
              <h2>How It Works</h2>
              <p>
                This is a collaboration intake to join the network and become eligible for paid sprints
                as they open. Projects are staffed on an as-needed basis, typically 5 to 10 hours at a
                time, with longer engagements available. When a sprint matches your craft, we reach out
                with scope, rate, and timeline.
              </p>
            </section>

            <section className="rf-colab-section">
              <h2>To Join the Network</h2>
              <ol>
                <li>
                  <strong>Portfolio review</strong> - We&apos;ll review your Refeir profile and
                  portfolio for craft, clarity, and real-world execution in your discipline.
                </li>
                <li>
                  <strong>Record a 30 second intro video</strong> - Share a quick 30 second
                  introduction so our team can get to know your perspective.
                </li>
                <li>
                  <strong>Complete profile</strong> - Once you&apos;ve submitted, complete your{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('/account/profile')}
                    style={{
                      border: 0,
                      background: 'transparent',
                      padding: 0,
                      color: '#108a00',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textDecoration: 'underline'
                    }}
                  >
                    Refeir profile
                  </button>{' '}
                  and wallet so payouts land seamlessly.
                </li>
              </ol>
            </section>

            <section className="rf-colab-section">
              <h2>What You May Work On</h2>
              <ul>
                {selectedRole.workOn.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="rf-colab-section">
              <h2>What We&apos;re Looking For</h2>
              <ul>
                {selectedRole.lookingFor.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="rf-colab-side-card" aria-label="Colab details">
            {isPendingVideo ? (
              <>
                <h3 className="rf-colab-side-title">
                  Record your 30 second intro video to complete your colab
                </h3>
                <p className="rf-colab-side-desc">
                  Your colab is almost complete! Record your intro video to finish it.
                </p>
                <button
                  type="button"
                  className="rf-colab-side-cta"
                  onClick={() => launchWizard('VIDEO')}
                >
                  Record video
                </button>
              </>
            ) : (
              <>
                <h3 className="rf-colab-side-title">Colab to join</h3>
                <p className="rf-colab-side-desc">
                  The collaboration request takes less than 5 minutes and includes a 30 second intro
                  video to help us get to know you.
                </p>

                <button
                  type="button"
                  className={`rf-colab-side-cta ${isSubmitted ? 'is-submitted' : ''}`}
                  onClick={() => launchWizard('APPLICATION')}
                >
                  {isSubmitted ? (
                    <>
                      <Check size={16} />
                      <span>Colab submitted</span>
                    </>
                  ) : (
                    <span>Colab</span>
                  )}
                </button>
              </>
            )}

            <div className="rf-colab-side-group">
              <span className="rf-colab-side-lbl">Tags</span>
              <span className="rf-colab-tag-pill">{selectedRole.title}</span>
            </div>

            <div className="rf-colab-side-group">
              <span className="rf-colab-side-lbl">Additional info</span>
              <span className="rf-colab-info-row">
                <Globe size={15} />
                <span>Fluent in English</span>
              </span>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="rf-colab">
      {/* Directory Hero Banner */}
      <section className="rf-colab-banner" aria-label="Refeir Colab Network">
        <svg className="rf-colab-banner-art" viewBox="0 0 900 180" fill="none" aria-hidden="true">
          <circle cx="805" cy="90" r="125" stroke="rgba(167,243,208,0.3)" strokeWidth="1.2" />
          <circle cx="805" cy="90" r="85" stroke="rgba(167,243,208,0.22)" strokeWidth="1" />
          <path d="M480 180 C 600 40, 740 30, 910 130" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        </svg>

        <div className="rf-colab-banner-left">
          <div>
            <h1 className="rf-colab-banner-title">Join the Refeir Colab Network</h1>
            <p className="rf-colab-banner-sub">
              Get paid for creative &amp; engineering taste that fuels the future.
            </p>
          </div>
        </div>

        <span className="rf-colab-banner-pill">
          <CheckCircle2 size={14} />
          <span>{COLAB_ROLES.length} open disciplines</span>
        </span>
      </section>

      {/* 2-Column Roles Grid */}
      <section className="rf-colab-grid" aria-label="Refeir Colab roles">
        {COLAB_ROLES.map(role => {
          const isSubmitted = submittedRoles.includes(role.id);
          return (
            <article key={role.id} className="rf-colab-card">
              <div className="rf-colab-card-head">
                <ColabSeal />
                <div>
                  <div className="rf-colab-card-org">Refeir Colab</div>
                  <h2 className="rf-colab-card-role">{role.title}</h2>
                </div>
              </div>

              <div className="rf-colab-card-meta">
                {role.rate} · {role.cadence}
              </div>

              <div className="rf-colab-card-foot">
                <span className="rf-colab-card-tag">Human Taste</span>
                <button
                  type="button"
                  className={`rf-colab-btn ${isSubmitted ? 'is-submitted' : ''}`}
                  onClick={() => handleOpenColab(role.id)}
                >
                  {isSubmitted ? 'Colab sent' : 'Colab'}
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
