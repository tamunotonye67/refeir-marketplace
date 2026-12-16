import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Compass,
  Globe,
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
  workOn: string[];
  lookingFor: string[];
}

const COLAB_ROLES: ColabRole[] = [
  {
    id: 'product-designer',
    title: 'Product Designer',
    rate: 'Up to $100/hr',
    cadence: 'Ongoing',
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

export const RefeirColabPage: React.FC<RefeirColabPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { showToast } = useNotification();
  const userKey = currentUser?.id || 'guest';
  const storageKey = `refeir_colab_apps_${userKey}`;

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [submittedRoles, setSubmittedRoles] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [showColabModal, setShowColabModal] = useState(false);
  const [portfolioUrl, setPortfolioUrl] = useState(currentUser?.portfolio_url || '');
  const [introVideoUrl, setIntroVideoUrl] = useState('');
  const [collabNote, setCollabNote] = useState('');

  const selectedRole = COLAB_ROLES.find(r => r.id === selectedRoleId) || null;

  const handleOpenColab = (roleId: string) => {
    setSelectedRoleId(roleId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitColab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    const next = submittedRoles.includes(selectedRole.id)
      ? submittedRoles
      : [...submittedRoles, selectedRole.id];
    setSubmittedRoles(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
    setShowColabModal(false);
    setIntroVideoUrl('');
    setCollabNote('');
    showToast(
      'Colab request submitted!',
      `You joined the Refeir Colab review queue for ${selectedRole.title}.`,
      'SUCCESS'
    );
  };

  if (selectedRole) {
    const isSubmitted = submittedRoles.includes(selectedRole.id);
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
            <h3 className="rf-colab-side-title">Colab to join</h3>
            <p className="rf-colab-side-desc">
              The collaboration request takes less than 5 minutes and includes a 30 second intro
              video to help us get to know you.
            </p>

            <button
              type="button"
              className={`rf-colab-side-cta ${isSubmitted ? 'is-submitted' : ''}`}
              onClick={() => setShowColabModal(true)}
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

        {/* Colab Submission Modal */}
        {showColabModal && (
          <div
            className="rf-ws-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`Colab for ${selectedRole.title}`}
            onClick={() => setShowColabModal(false)}
          >
            <form
              className="rf-ws-modal"
              onClick={e => e.stopPropagation()}
              onSubmit={handleSubmitColab}
            >
              <div className="rf-ws-card-top">
                <h2 className="rf-ws-card-title">Colab · {selectedRole.title}</h2>
                <button
                  type="button"
                  className="rf-ws-btn"
                  onClick={() => setShowColabModal(false)}
                  aria-label="Close"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="rf-form-group" style={{ margin: 0 }}>
                <label className="rf-label">Portfolio or best work URL</label>
                <input
                  type="url"
                  className="rf-input"
                  placeholder="https://yourportfolio.com"
                  value={portfolioUrl}
                  onChange={e => setPortfolioUrl(e.target.value)}
                  required
                />
              </div>

              <div className="rf-form-group" style={{ margin: 0 }}>
                <label className="rf-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Video size={14} />
                  <span>30 second intro video link (Loom, Drive, or YouTube)</span>
                </label>
                <input
                  type="url"
                  className="rf-input"
                  placeholder="https://loom.com/share/..."
                  value={introVideoUrl}
                  onChange={e => setIntroVideoUrl(e.target.value)}
                />
              </div>

              <div className="rf-form-group" style={{ margin: 0 }}>
                <label className="rf-label">Why do you want to colab?</label>
                <textarea
                  rows={3}
                  className="rf-textarea"
                  placeholder="Share a quick note on your craft and availability..."
                  value={collabNote}
                  onChange={e => setCollabNote(e.target.value)}
                />
              </div>

              <div className="rf-ws-modal-actions">
                <button
                  type="button"
                  className="rf-ws-btn"
                  onClick={() => setShowColabModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="rf-ws-btn is-primary">
                  Submit Colab
                </button>
              </div>
            </form>
          </div>
        )}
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
