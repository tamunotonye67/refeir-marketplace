import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Home, ArrowRight } from 'lucide-react';
import { HelpCenterHeader } from '../common/HelpCenterHeader';
import '../../styles/help-trust-safety.css';

interface TrustSafetyArticleViewProps {
  onNavigate: (path: string) => void;
}

interface SectionAccordion {
  id: string;
  shortLabel: string;
  title: string;
  illustration: React.ReactNode;
  paragraphs: string[];
  bullets: string[];
  actionLabel?: string;
  actionPath?: string;
}

interface SidebarArticle {
  id: string;
  title: string;
  summary: string;
  body: string[];
}

const SIDEBAR_ARTICLES: SidebarArticle[] = [
  {
    id: 'trust-and-safety',
    title: 'Refeir Trust and Safety',
    summary:
      'Learn how Refeir’s Trust and Safety team protects users from fraud and misconduct. Understand account suspensions, reporting violations, and how to appeal actions.',
    body: [
      'To succeed on Refeir, you need to trust that the people you’re dealing with are honest, and that you’re safe from things like fraud and scams.',
      'The Trust and Safety team is here to uphold that trust — and keep you safe. We do that by establishing rules about what’s allowed, and then identifying and dealing with anything (or anyone) that could damage trust in Refeir, whether the target is you, other users, or the Refeir platform itself.',
    ],
  },
  {
    id: 'protect-payments',
    title: 'How Refeir protects your payments',
    summary:
      'Understand how Refeir Trust Vault milestone escrow keeps client funds secure and guarantees timely talent and scout payouts.',
    body: [
      'Every milestone funded on Refeir is held in Trust Vault escrow before work begins. Clients only release funds when deliverables meet agreed scope, and Talent have verified proof that funds are locked before starting.',
      'Never accept or send payments outside Refeir for a contract initiated on the platform. Off-platform payments void Trust Vault protection and violate our Terms of Service.',
    ],
  },
  {
    id: 'working-with-clients',
    title: 'Working with Clients on Refeir: Expectations & Safety',
    summary:
      'Best practices for scope clarity, milestone approvals, and safe communication with Clients across Africa and globally.',
    body: [
      'Keep all project agreements, file deliveries, and milestone change requests inside Refeir Messages and Contracts so there is a clear audit trail if mediation is ever required.',
      'Before starting work, verify that the client’s payment method is verified and that the initial milestone is funded in Trust Vault.',
    ],
  },
  {
    id: 'ai-automation-policy',
    title: 'Using an AI agent or automation on Refeir',
    summary:
      'Rules on automated scraping, proposal bots, and disclosing AI-assisted deliverables on Refeir.',
    body: [
      'You may use productivity tools to assist your workflow, provided your proposals, identity, and deliverables accurately represent your own work and meet client expectations.',
      'Automated scraping, mass-spamming briefs, or using bots to impersonate verified Talent or Scouts is strictly prohibited and results in immediate account suspension.',
    ],
  },
  {
    id: 'escrow-verification',
    title: 'What is our Escrow & Verification Policy?',
    summary:
      'How identity verification (KYC) and Trust Vault escrow work together to keep the Refeir marketplace compliant.',
    body: [
      'Refeir verifies government-issued IDs, bank payout details, and business registrations to prevent impersonation and ensure smooth cross-border payouts in NGN, GHS, KES, and USD.',
      'Completing verification early prevents payout holds when withdrawing earnings.',
    ],
  },
  {
    id: 'off-platform-requests',
    title: 'What to know about off-platform payment requests',
    summary:
      'Why moving conversations or payments to external apps puts your earnings and account standing at risk.',
    body: [
      'If a client or third party asks you to pay a "security deposit", buy gift cards, or move an active Refeir contract to an external wire or crypto wallet before funding escrow, stop immediately and report the message.',
      'Refeir will never ask you to pay a fee to receive a job offer or unlock an escrow payout.',
    ],
  },
  {
    id: 'who-is-trust-safety',
    title: 'What’s the Trust and Safety team at Refeir?',
    summary:
      'Meet the specialists who monitor marketplace integrity, investigate reports, and review account appeals.',
    body: [
      'Our Trust and Safety specialists combine automated risk signals with human review to detect fake briefs, duplicate accounts, and policy violations before they affect members.',
      'Every enforcement appeal is reviewed by a trained specialist who evaluates contract history, messages, and verification records.',
    ],
  },
  {
    id: 'check-account-health',
    title: 'How to check your account health on Refeir',
    summary:
      'Monitor your Account Standing, policy compliance history, and platform access from your Talent dashboard.',
    body: [
      'Visit Account health from your Talent navigation rail at any time to confirm your account is in good standing with zero active holds or policy flags.',
      'If an issue ever appears on your Account health page, you will see clear steps to resolve it or submit an appeal.',
    ],
  },
  {
    id: 'intellectual-property',
    title: 'Intellectual property (IP) rights on Refeir',
    summary:
      'How ownership of deliverables transfers upon milestone release and how to report copyright infringement.',
    body: [
      'Unless otherwise agreed in writing inside the contract, intellectual property rights for paid milestone deliverables transfer to the Client once escrow funds are released.',
      'Only upload portfolio samples, code, or designs that you created or have explicit permission to showcase.',
    ],
  },
];

const ScaleIllustration = () => (
  <svg width="96" height="72" viewBox="0 0 96 72" fill="none" aria-hidden="true">
    <ellipse cx="48" cy="66" rx="28" ry="3" fill="#E2E8F0" />
    <rect x="45" y="14" width="6" height="48" rx="3" fill="#9A4E1A" />
    <path d="M36 62C36 57.5817 39.5817 54 44 54H52C56.4183 54 60 57.5817 60 62H36Z" fill="#7C3A10" />
    <path d="M22 18H74" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
    <circle cx="48" cy="14" r="4" fill="#B45309" />
    <path d="M22 18L13 40M22 18L31 40" stroke="#CBD5E1" strokeWidth="1.6" />
    <path d="M74 18L65 40M74 18L83 40" stroke="#CBD5E1" strokeWidth="1.6" />
    <path d="M10 40C10 46.6274 15.3726 52 22 52C28.6274 52 34 46.6274 34 40H10Z" fill="#FDBA74" />
    <path d="M62 40C62 46.6274 67.3726 52 74 52C80.6274 52 86 46.6274 86 40H62Z" fill="#FDBA74" />
  </svg>
);

const ReportIllustration = () => (
  <svg width="104" height="74" viewBox="0 0 104 74" fill="none" aria-hidden="true">
    <rect x="14" y="10" width="58" height="40" rx="4" fill="#E2E8F0" stroke="#CBD5E1" />
    <rect x="14" y="10" width="58" height="9" rx="4" fill="#CBD5E1" />
    <circle cx="20" cy="14.5" r="1.5" fill="#94A3B8" />
    <circle cx="25" cy="14.5" r="1.5" fill="#94A3B8" />
    <circle cx="30" cy="14.5" r="1.5" fill="#94A3B8" />
    <circle cx="27" cy="37" r="7" fill="#D9F99D" />
    <circle cx="27" cy="35" r="2.6" fill="#65A30D" />
    <rect x="38" y="25" width="24" height="4" rx="2" fill="#94A3B8" />
    <rect x="38" y="33" width="18" height="4" rx="2" fill="#CBD5E1" />
    <circle cx="64" cy="35" r="17" fill="#FF3B1D" />
    <rect x="62.2" y="25" width="3.6" height="12" rx="1.8" fill="#FFFFFF" />
    <circle cx="64" cy="42.5" r="2.1" fill="#FFFFFF" />
    <path d="M75 47L85 59" stroke="#C27D63" strokeWidth="7" strokeLinecap="round" />
    <circle cx="84" cy="58" r="5.5" fill="#E2A48C" />
  </svg>
);

const EnforceIllustration = () => (
  <svg width="96" height="74" viewBox="0 0 96 74" fill="none" aria-hidden="true">
    <ellipse cx="48" cy="68" rx="24" ry="3" fill="#E2E8F0" />
    <rect x="42" y="54" width="12" height="11" fill="#CBD5E1" />
    <rect x="34" y="63" width="28" height="4" rx="2" fill="#94A3B8" />
    <rect x="18" y="14" width="60" height="42" rx="4" fill="#E2E8F0" />
    <rect x="22" y="18" width="52" height="34" rx="2" fill="#1F3A32" />
    <circle cx="44" cy="36" r="11" fill="#FBBF24" />
    <path
      d="M47 16C48.5 16 49.5 17.2 49.5 18.8V31H51.5V14.5C51.5 13 52.7 11.8 54.2 11.8C55.7 11.8 56.8 13 56.8 14.5V31H58.8V16.5C58.8 15 60 13.8 61.5 13.8C63 13.8 64.2 15 64.2 16.5V35.5C64.2 42.5 58.6 48 51.5 48C45.5 48 41 44 40 38.2L37.5 29.8C37 28.2 38 26.6 39.6 26.2C41.1 25.8 42.6 26.8 43.1 28.3L44.5 32.5V18.8C44.5 17.2 45.6 16 47 16Z"
      fill="#F4A89A"
    />
  </svg>
);

const AppealIllustration = () => (
  <svg width="96" height="74" viewBox="0 0 96 74" fill="none" aria-hidden="true">
    <ellipse cx="48" cy="67" rx="28" ry="3" fill="#E2E8F0" />
    <rect x="33" y="12" width="40" height="50" rx="3" fill="#F1F5F9" stroke="#CBD5E1" />
    <rect x="30" y="9" width="46" height="6" rx="3" fill="#FDBA74" />
    <rect x="30" y="57" width="46" height="6" rx="3" fill="#FDBA74" />
    <rect x="40" y="21" width="26" height="3" rx="1.5" fill="#108A00" />
    <rect x="40" y="28" width="26" height="3" rx="1.5" fill="#108A00" />
    <rect x="40" y="35" width="26" height="3" rx="1.5" fill="#108A00" />
    <rect x="40" y="42" width="18" height="3" rx="1.5" fill="#108A00" />
    <path d="M26 48L16 14C24 18 30 28 30 44L26 48Z" fill="#E2E8F0" />
    <rect x="20" y="47" width="14" height="16" rx="3" fill="#14532D" />
    <rect x="22" y="44" width="10" height="4" rx="1.5" fill="#166534" />
  </svg>
);

const SupportSpecialistIllustration = () => (
  <svg width="116" height="112" viewBox="0 0 116 112" fill="none" aria-hidden="true">
    <path d="M30 42C30 22 44 10 58 10C72 10 86 22 86 42V58H30V42Z" fill="#14532D" />
    <circle cx="58" cy="44" r="19" fill="#FBBF24" />
    <path d="M39 39C42 29 50 24 58 24C66 24 74 29 77 39C70 35 63 33 58 33C53 33 46 35 39 39Z" fill="#14532D" />
    <circle cx="51" cy="44" r="2.2" fill="#0F172A" />
    <circle cx="65" cy="44" r="2.2" fill="#0F172A" />
    <path d="M53 52C55.5 54.5 60.5 54.5 63 52" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M38 43C38 28 47 20 58 20C69 20 78 28 78 43" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" />
    <rect x="33" y="38" width="7" height="13" rx="3.5" fill="#F472B6" />
    <rect x="76" y="38" width="7" height="13" rx="3.5" fill="#F472B6" />
    <path d="M77 48C77 56 70 60 61 60" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="60" cy="60" r="2.5" fill="#1E293B" />
    <path d="M20 112C20 87 36 70 58 70C80 70 96 87 96 112H20Z" fill="#FBCFE8" />
    <rect x="51" y="61" width="14" height="13" rx="6" fill="#FBBF24" />
  </svg>
);

const ACCORDION_SECTIONS: SectionAccordion[] = [
  {
    id: 'marketplace-standards',
    shortLabel: 'Marketplace standards',
    title: 'Read about our marketplace standards',
    illustration: <ScaleIllustration />,
    paragraphs: [
      'Refeir’s marketplace standards protect Talent, Agencies, Scouts, and Clients across every brief, proposal, and Trust Vault milestone.',
    ],
    bullets: [
      'Accurate identity & skills: Use your real identity, verified credentials, and authentic portfolio work.',
      'On-platform contracts & escrow: Keep all negotiations, deliverables, and milestone payments inside Refeir Trust Vault.',
      'Respectful conduct: Zero tolerance for harassment, hate speech, spam proposals, or fraudulent job briefs.',
    ],
    actionLabel: 'Review Terms of Service',
    actionPath: '/terms',
  },
  {
    id: 'report-suspicious',
    shortLabel: 'Report suspicious activity',
    title: 'Report suspicious activity',
    illustration: <ReportIllustration />,
    paragraphs: [
      'If you encounter a suspicious job brief, an off-platform payment request, phishing links, or impersonation, report it right away so our Trust and Safety team can investigate.',
    ],
    bullets: [
      'Use the Flag / Report action inside Messages or on any brief or profile.',
      'Never share your 2FA codes, bank PINs, or pay a fee to accept a contract.',
      'Attach screenshots or thread links when submitting a report to Refeir Support.',
    ],
    actionLabel: 'Open Disputes & Reporting',
    actionPath: '/disputes',
  },
  {
    id: 'enforce-standards',
    shortLabel: 'How we enforce standards',
    title: 'Learn about how we enforce these standards',
    illustration: <EnforceIllustration />,
    paragraphs: [
      'When a policy violation is detected, Refeir applies proportionate enforcement actions based on severity and account history.',
    ],
    bullets: [
      'Educational warnings for minor, first-time policy misunderstandings.',
      'Temporary holds on proposals, withdrawals, or platform access while verification is reviewed.',
      'Permanent account suspension for severe fraud, off-platform payment evasion, or repeated violations.',
    ],
    actionLabel: 'Check Account Health',
    actionPath: '/account-health',
  },
  {
    id: 'appeal-action',
    shortLabel: 'Appeal an enforcement action',
    title: 'Appeal an enforcement action',
    illustration: <AppealIllustration />,
    paragraphs: [
      'If you believe an account hold, flag, or suspension was applied in error, you can submit an appeal for human review by our Trust and Safety specialists.',
    ],
    bullets: [
      'Include your account email, contract or brief ID, and a clear explanation of what happened.',
      'Provide supporting evidence such as milestone logs, client messages, or identity verification documents.',
      'Appeals are typically reviewed within 24–48 business hours with an email update.',
    ],
    actionLabel: 'Contact Support to Appeal',
    actionPath: '/contact',
  },
];

export const TrustSafetyArticleView: React.FC<TrustSafetyArticleViewProps> = ({ onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [following, setFollowing] = useState(false);
  const [inThisArticleOpen, setInThisArticleOpen] = useState(false);
  const [articlesInSectionOpen, setArticlesInSectionOpen] = useState(true);
  const [recentlyViewedOpen, setRecentlyViewedOpen] = useState(false);
  const [activeArticleId, setActiveArticleId] = useState<string>('trust-and-safety');
  const [recentIds, setRecentIds] = useState<string[]>(['trust-and-safety']);
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});

  const activeArticle =
    SIDEBAR_ARTICLES.find(a => a.id === activeArticleId) || SIDEBAR_ARTICLES[0];

  const handleSelectArticle = (articleId: string) => {
    setActiveArticleId(articleId);
    setRecentIds(prev => [articleId, ...prev.filter(id => id !== articleId)].slice(0, 5));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleAccordion = (id: string) => {
    setOpenAccordions(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const jumpToAccordion = (id: string) => {
    if (activeArticleId !== 'trust-and-safety') {
      setActiveArticleId('trust-and-safety');
    }
    setOpenAccordions(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      document.getElementById(`rf-ts-sec-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleHeaderSearch = (q: string) => {
    setSearchQuery(q);
    if (q.trim()) {
      const match = SIDEBAR_ARTICLES.find(
        a =>
          a.title.toLowerCase().includes(q.toLowerCase()) ||
          a.summary.toLowerCase().includes(q.toLowerCase())
      );
      if (match) {
        setActiveArticleId(match.id);
      }
    }
  };

  return (
    <div className="rf-ts-page">
      <HelpCenterHeader
        onNavigate={onNavigate}
        searchQuery={searchQuery}
        onSearchChange={handleHeaderSearch}
      />

      <main className="rf-ts-container">
        <nav className="rf-ts-breadcrumb" aria-label="Breadcrumb">
          <button
            type="button"
            className="rf-ts-breadcrumb-home"
            onClick={() => onNavigate('/help')}
            aria-label="Help Center Home"
          >
            <Home size={16} />
          </button>
          <span className="rf-ts-breadcrumb-sep">/</span>
          <span className="rf-ts-breadcrumb-current">Trust and Safety</span>
        </nav>

        <div className="rf-ts-layout">
          <aside className="rf-ts-sidebar" aria-label="Article navigation">
            <div className="rf-ts-side-group">
              <button
                type="button"
                className="rf-ts-side-toggle"
                onClick={() => setInThisArticleOpen(v => !v)}
                aria-expanded={inThisArticleOpen}
              >
                <span>In this article</span>
                {inThisArticleOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {inThisArticleOpen && (
                <div className="rf-ts-side-list">
                  {ACCORDION_SECTIONS.map(sec => (
                    <button
                      key={sec.id}
                      type="button"
                      className="rf-ts-side-link"
                      onClick={() => jumpToAccordion(sec.id)}
                    >
                      {sec.shortLabel}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rf-ts-side-group">
              <button
                type="button"
                className="rf-ts-side-toggle"
                onClick={() => setArticlesInSectionOpen(v => !v)}
                aria-expanded={articlesInSectionOpen}
              >
                <span>Articles in this section</span>
                {articlesInSectionOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {articlesInSectionOpen && (
                <div className="rf-ts-side-list">
                  {SIDEBAR_ARTICLES.map(art => (
                    <button
                      key={art.id}
                      type="button"
                      className={`rf-ts-side-link ${activeArticleId === art.id ? 'is-active' : ''}`}
                      onClick={() => handleSelectArticle(art.id)}
                      title={art.title}
                    >
                      {art.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rf-ts-side-group">
              <button
                type="button"
                className="rf-ts-side-toggle"
                onClick={() => setRecentlyViewedOpen(v => !v)}
                aria-expanded={recentlyViewedOpen}
              >
                <span>Recently viewed articles</span>
                {recentlyViewedOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {recentlyViewedOpen && (
                <div className="rf-ts-side-list">
                  {recentIds.length > 0 ? (
                    recentIds.map(id => {
                      const found = SIDEBAR_ARTICLES.find(a => a.id === id);
                      if (!found) return null;
                      return (
                        <button
                          key={`recent-${id}`}
                          type="button"
                          className="rf-ts-side-link"
                          onClick={() => handleSelectArticle(id)}
                          title={found.title}
                        >
                          {found.title}
                        </button>
                      );
                    })
                  ) : (
                    <div className="rf-ts-side-empty">No recently viewed articles</div>
                  )}
                </div>
              )}
            </div>
          </aside>

          <article className="rf-ts-main">
            <div className="rf-ts-title-row">
              <h1 className="rf-ts-title">{activeArticle.title}</h1>
              <button
                type="button"
                className="rf-ts-follow-btn"
                onClick={() => setFollowing(v => !v)}
              >
                {following ? 'Following' : 'Follow'}
              </button>
            </div>

            <p className="rf-ts-lead">{activeArticle.summary}</p>
            <hr className="rf-ts-divider" />

            <div className="rf-ts-intro">
              {activeArticle.body.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="rf-ts-cards">
              {ACCORDION_SECTIONS.map(sec => {
                const isOpen = Boolean(openAccordions[sec.id]);
                return (
                  <section
                    key={sec.id}
                    id={`rf-ts-sec-${sec.id}`}
                    className={`rf-ts-card ${isOpen ? 'is-open' : ''}`}
                  >
                    <button
                      type="button"
                      className="rf-ts-card-trigger"
                      onClick={() => toggleAccordion(sec.id)}
                      aria-expanded={isOpen}
                    >
                      <div className="rf-ts-card-center">
                        {sec.illustration}
                        <span className="rf-ts-card-title">{sec.title}</span>
                      </div>
                      <span className="rf-ts-card-chevron">
                        <ChevronDown size={20} />
                      </span>
                    </button>

                    {isOpen && (
                      <div className="rf-ts-card-body">
                        {sec.paragraphs.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                        <ul>
                          {sec.bullets.map((b, idx) => (
                            <li key={idx}>{b}</li>
                          ))}
                        </ul>
                        {sec.actionLabel && sec.actionPath && (
                          <div className="rf-ts-card-actions">
                            <button
                              type="button"
                              className="rf-ts-inline-btn"
                              onClick={() => onNavigate(sec.actionPath!)}
                            >
                              <span>{sec.actionLabel}</span>
                              <ArrowRight size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>

            <div className="rf-ts-support-banner">
              <div className="rf-ts-support-copy">
                <div className="rf-ts-support-eyebrow">Refeir Help</div>
                <h2 className="rf-ts-support-heading">Do you need additional help?</h2>
                <button
                  type="button"
                  className="rf-ts-support-btn"
                  onClick={() => onNavigate('/contact')}
                >
                  Contact Support
                </button>
              </div>
              <div className="rf-ts-support-art">
                <SupportSpecialistIllustration />
              </div>
            </div>
          </article>
        </div>
      </main>
    </div>
  );
};
