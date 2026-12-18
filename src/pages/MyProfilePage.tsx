import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { createMoney, formatLocalizedMoney } from '../data/currencies';
import { PortfolioItem, Service, TalentProfile } from '../types';
import { ReferModal } from '../components/referral/ReferModal';
import { TalentProfileWelcomeSplash } from '../components/talent/TalentProfileWelcomeSplash';
import '../styles/my-profile.css';
import '../styles/workspace-pages.css';
import {
  ArrowLeft,
  ArrowUpDown,
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  FileText,
  Globe,
  Link2,
  Mail,
  MapPin,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Plus,
  Share2,
  ShieldCheck,
  Star,
  Trash2,
  TrendingUp,
  Video,
  X
} from 'lucide-react';

interface MyProfilePageProps {
  onNavigate: (path: string) => void;
  talent?: TalentProfile;
  onBack?: () => void;
  onHire?: (talent: TalentProfile, service?: Service) => void;
}

interface EducationItem {
  id: string;
  school: string;
  degree: string;
  years: string;
}

interface CertItem {
  id: string;
  title: string;
  provider: string;
  dates: string;
  description: string;
}

interface EmploymentItem {
  id: string;
  title: string;
  company: string;
  dates: string;
  description: string;
}

interface OtherExpItem {
  id: string;
  title: string;
  description: string;
}

export const MyProfilePage: React.FC<MyProfilePageProps> = ({
  onNavigate,
  talent,
  onBack,
  onHire
}) => {
  const { currentUser, updateProfile } = useAuth();
  const { servicesList, projectsList } = useMarketplace();
  const { showToast } = useNotification();

  const isExternalTalent = Boolean(talent);
  const userKey = currentUser?.id || 'guest';
  const profileExtKey = `refeir_profile_ext_${userKey}`;

  const [publicView, setPublicView] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('view') === 'public';
    } catch {
      return false;
    }
  });
  const [showPublicMenu, setShowPublicMenu] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showContractToHirePopover, setShowContractToHirePopover] = useState(false);
  const [consultPage, setConsultPage] = useState(1);
  const [portfolioPage, setPortfolioPage] = useState(1);
  const [workSortNewest, setWorkSortNewest] = useState(true);
  const [bioExpanded, setBioExpanded] = useState(false);
  const [portfolioTab, setPortfolioTab] = useState<'PUBLISHED' | 'DRAFTS'>('PUBLISHED');
  const [workTab, setWorkTab] = useState<'IN_PROGRESS' | 'COMPLETED'>('IN_PROGRESS');
  const [showMoreOther, setShowMoreOther] = useState(false);
  const [expandedCertIds, setExpandedCertIds] = useState<string[]>([]);
  const [showReferModal, setShowReferModal] = useState(false);
  const [hasStartedSetup, setHasStartedSetup] = useState(() => {
    try {
      return localStorage.getItem(`refeir_talent_welcome_seen_${userKey}`) === '1';
    } catch {
      return false;
    }
  });
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [previewPortfolioItem, setPreviewPortfolioItem] = useState<PortfolioItem | null>(null);

  const [workNow, setWorkNow] = useState(() => {
    try {
      const saved = localStorage.getItem(`refeir_availability_${userKey}`);
      return saved ? Boolean(JSON.parse(saved).workNow) : false;
    } catch {
      return false;
    }
  });
  const [openForWork, setOpenForWork] = useState(() => {
    try {
      return localStorage.getItem('refeir_avail_badge') !== '0';
    } catch {
      return true;
    }
  });
  const [boostProfile, setBoostProfile] = useState(() => {
    try {
      return localStorage.getItem('refeir_boost_profile') === '1';
    } catch {
      return false;
    }
  });

  const [ext, setExt] = useState<{
    headline: string;
    hourlyRateUsd: number;
    bio: string;
    hoursPerWeek: string;
    contractToHire: boolean;
    languages: string[];
    skills: string[];
    consultationsActive: boolean;
    education: EducationItem[];
    certifications: CertItem[];
    employment: EmploymentItem[];
    otherExperiences: OtherExpItem[];
  }>(() => {
    try {
      const saved = localStorage.getItem(profileExtKey);
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      headline:
        currentUser?.headline ||
        'Senior Product & Brand Specialist | 10+ Years of Experience',
      hourlyRateUsd: 25,
      bio:
        currentUser?.bio ||
        'I help Pan-African startups and global teams ship conversion-focused digital products, brand systems, and scalable web architectures. Every engagement is structured around clear milestones, transparent communication, and measurable business outcomes.',
      hoursPerWeek: 'More than 30 hrs/week',
      contractToHire: true,
      languages: ['English: Native or Bilingual'],
      skills: [
        'Product Design',
        'UI/UX Systems',
        'React & TypeScript',
        'Brand Identity',
        'Design Systems',
        'Cross-Border Fintech',
        'Figma Prototyping'
      ],
      consultationsActive: true,
      education: [
        {
          id: 'edu-1',
          school: 'University of Port Harcourt',
          degree: 'B.Sc. Computer & Systems Engineering',
          years: '2016–2020'
        }
      ],
      certifications: [
        {
          id: 'cert-1',
          title: 'Verified Pan-African Product & Design Specialist',
          provider: 'Refeir Trust Academy',
          dates: 'Issued: Mar 2024 • No Expiration',
          description: 'Completed peer-reviewed cross-border delivery & escrow compliance assessment.'
        }
      ],
      employment: [
        {
          id: 'emp-1',
          title: 'Lead Product Specialist',
          company: 'Skillerville Enterprise',
          dates: 'January 2022 - Present',
          description: 'Leading product strategy, client delivery, and multi-disciplinary design sprints.'
        },
        {
          id: 'emp-2',
          title: 'Senior Product Designer',
          company: 'Admas Digital Technologies',
          dates: 'June 2019 - December 2021',
          description: 'Designed fintech onboarding flows and mobile checkout experiences across West Africa.'
        }
      ],
      otherExperiences: [
        {
          id: 'oth-1',
          title: 'Pan-African Startup Design Mentor',
          description: 'Mentoring early-stage founders on product positioning, pitch decks, and conversion UX.'
        },
        {
          id: 'oth-2',
          title: 'Refeir Verified Scout & Talent Advisor',
          description: 'Curating vetted engineering and design specialists for high-growth remote teams.'
        }
      ]
    };
  });

  const saveExt = (next: typeof ext) => {
    setExt(next);
    try {
      localStorage.setItem(profileExtKey, JSON.stringify(next));
    } catch {}
  };

  // Edit modals
  const [editModal, setEditModal] = useState<
    null | 'HEADLINE' | 'BIO' | 'SKILLS' | 'HOURS' | 'EDU' | 'CERT' | 'EMP' | 'OTHER'
  >(null);
  const [draftHeadline, setDraftHeadline] = useState(ext.headline);
  const [draftRate, setDraftRate] = useState(String(ext.hourlyRateUsd));
  const [draftBio, setDraftBio] = useState(ext.bio);
  const [draftSkills, setDraftSkills] = useState(ext.skills.join(', '));
  const [draftHours, setDraftHours] = useState(ext.hoursPerWeek);
  const [draftSchool, setDraftSchool] = useState('');
  const [draftDegree, setDraftDegree] = useState('');
  const [draftYears, setDraftYears] = useState('');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftOrg, setDraftOrg] = useState('');
  const [draftDates, setDraftDates] = useState('');
  const [draftDesc, setDraftDesc] = useState('');

  const activeRole = currentUser?.active_role;
  const baseName = currentUser
    ? `${currentUser.first_name} ${currentUser.last_name?.charAt(0) || ''}.`.trim()
    : 'Refeir Member';
  const displayName = talent
    ? talent.full_name
    : activeRole === 'AGENCY'
      ? currentUser?.agency_name || baseName
      : activeRole === 'CLIENT'
        ? currentUser?.company_name || baseName
        : baseName;
  const displayFirstName = displayName.split(' ')[0] || displayName;
  const displayAvatar = talent ? talent.avatar_url : currentUser?.avatar_url;
  const roleBadgeLabel = talent
    ? talent.verification_status === 'PROFESSION_VERIFIED'
      ? 'Verified Pro'
      : 'Verified Talent'
    : activeRole === 'CLIENT'
      ? 'Verified Client'
      : activeRole === 'SCOUT'
        ? 'Verified Scout'
        : activeRole === 'AGENCY'
          ? 'Verified Agency'
          : 'Verified Talent';
  const initials = talent
    ? talent.full_name
        .split(/\s+/)
        .slice(0, 2)
        .map(w => w.charAt(0).toUpperCase())
        .join('') || 'R'
    : currentUser
      ? `${currentUser.first_name?.charAt(0) || ''}${currentUser.last_name?.charAt(0) || ''}`.toUpperCase() || 'R'
      : 'R';
  const localTime = useMemo(
    () =>
      new Date().toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit'
      }),
    []
  );

  const toggleWorkPref = (which: 'workNow' | 'openForWork' | 'boostProfile') => {
    if (which === 'workNow') {
      const next = !workNow;
      setWorkNow(next);
      try {
        const saved = localStorage.getItem(`refeir_availability_${userKey}`);
        const obj = saved ? JSON.parse(saved) : { workNow: false, openForWork, boostProfile };
        localStorage.setItem(`refeir_availability_${userKey}`, JSON.stringify({ ...obj, workNow: next }));
      } catch {}
    } else if (which === 'openForWork') {
      const next = !openForWork;
      setOpenForWork(next);
      try {
        localStorage.setItem('refeir_avail_badge', next ? '1' : '0');
        window.dispatchEvent(new Event('refeir-pref-sync'));
      } catch {}
    } else {
      const next = !boostProfile;
      setBoostProfile(next);
      try {
        localStorage.setItem('refeir_boost_profile', next ? '1' : '0');
        window.dispatchEvent(new Event('refeir-pref-sync'));
      } catch {}
    }
  };

  const myCatalogServices = useMemo(() => {
    if (talent) {
      return servicesList.filter(s => s.talent_id === talent.id);
    }
    const owned = servicesList.filter(
      s => s.talent_id === currentUser?.id || (currentUser?.first_name && s.talent_name.includes(currentUser.first_name))
    );
    return (owned.length > 0 ? owned : servicesList).slice(0, 2);
  }, [servicesList, currentUser, talent]);

  const activeWork = useMemo(
    () => projectsList.filter(p => p.status !== 'COMPLETED' && p.status !== 'SETTLED'),
    [projectsList]
  );
  const completedWork = useMemo(
    () => projectsList.filter(p => p.status === 'COMPLETED' || p.status === 'SETTLED'),
    [projectsList]
  );

  const totalEarnings = formatLocalizedMoney(createMoney(2450, 'USD'), currentUser?.country);
  const localizedRate = formatLocalizedMoney(createMoney(ext.hourlyRateUsd, 'USD'), currentUser?.country);
  const displayHeadline = talent ? talent.headline : ext.headline;
  const displayRateLabel = talent
    ? formatLocalizedMoney(talent.starting_price, currentUser?.country)
    : `${localizedRate}/hr`;
  const displayBio = talent ? talent.bio : ext.bio;
  const displaySkills = talent ? talent.skills : ext.skills;
  const displayLanguages = talent ? talent.languages : ext.languages;

  const copyProfileLink = () => {
    try {
      navigator.clipboard?.writeText(window.location.href);
    } catch {}
    showToast('Profile link copied', 'Share this Refeir profile URL with clients or scouts.', 'SUCCESS');
  };

  const canEdit = !isExternalTalent && !publicView;

  const hasSavedExtProfile = (() => {
    try {
      return Boolean(localStorage.getItem(profileExtKey));
    } catch {
      return false;
    }
  })();

  const handleStartSetup = () => {
    try {
      localStorage.setItem(`refeir_talent_welcome_seen_${userKey}`, '1');
    } catch {}
    setHasStartedSetup(true);
  };

  if (
    !isExternalTalent &&
    !publicView &&
    currentUser?.active_role === 'TALENT' &&
    !hasSavedExtProfile &&
    !hasStartedSetup
  ) {
    return (
      <div className="rf-mp">
        <TalentProfileWelcomeSplash onStartSetup={handleStartSetup} />
      </div>
    );
  }

  return (
    <div className="rf-mp">
      {isExternalTalent && onBack && (
        <button type="button" className="rf-prof-back-btn" onClick={onBack}>
          <ArrowLeft size={15} />
          <span>Back to Marketplace</span>
        </button>
      )}

      {/* Main Profile Card */}
      <div className="rf-prof-card">
        {/* Top Header */}
        <header className="rf-prof-header">
          <div className="rf-prof-identity">
            <div className="rf-prof-avatar-wrap">
              <div className="rf-prof-avatar">
                {displayAvatar ? (
                  <img src={displayAvatar} alt={displayName} />
                ) : (
                  <span>{initials}</span>
                )}
              </div>
              <span className="rf-prof-online-dot" title="Online" />
              {canEdit && (
                <button
                  type="button"
                  className="rf-prof-icon-circle rf-prof-avatar-edit"
                  onClick={() => onNavigate('/settings')}
                  aria-label="Edit profile photo"
                >
                  <Pencil size={14} />
                </button>
              )}
            </div>

            <div>
              <div className="rf-prof-name-row">
                <h1 className="rf-prof-name">{displayName}</h1>
                <BadgeCheck size={20} className="rf-prof-verified-icon" />
                <span className="rf-prof-pill-status is-on">{roleBadgeLabel}</span>
              </div>
              <div className="rf-prof-location">
                <MapPin size={15} />
                <span>
                  {talent
                    ? `${talent.city ? `${talent.city}, ` : ''}${talent.country_name} – ${talent.timezone}`
                    : `${currentUser?.city ? `${currentUser.city}, ` : ''}${currentUser?.country || 'Nigeria'} – ${localTime} local time`}
                </span>
              </div>
            </div>
          </div>

          <div className="rf-prof-header-actions">
            {talent ? (
              <div className="rf-prof-header-btns">
                {activeRole === 'CLIENT' || activeRole === 'BUSINESS' ? (
                  <>
                    <button
                      type="button"
                      className="rf-prof-btn-outline"
                      onClick={() => onNavigate('/messages')}
                    >
                      <MessageSquare size={15} style={{ marginRight: 6, verticalAlign: '-2px' }} />
                      Message
                    </button>
                    <button
                      type="button"
                      className="rf-prof-btn-solid"
                      onClick={() => onHire?.(talent)}
                    >
                      Hire {displayFirstName}
                    </button>
                  </>
                ) : activeRole === 'SCOUT' ? (
                  <>
                    <button
                      type="button"
                      className="rf-prof-btn-outline"
                      onClick={() => onNavigate('/messages')}
                    >
                      <MessageSquare size={15} style={{ marginRight: 6, verticalAlign: '-2px' }} />
                      Message
                    </button>
                    <button
                      type="button"
                      className="rf-prof-btn-solid"
                      onClick={() => {
                        setSelectedService(null);
                        setShowReferModal(true);
                      }}
                    >
                      Refer {displayFirstName} ({talent.referral_percentage}%)
                    </button>
                  </>
                ) : activeRole === 'TALENT' || activeRole === 'AGENCY' ? (
                  <button
                    type="button"
                    className="rf-prof-btn-solid"
                    onClick={() => onNavigate('/messages')}
                  >
                    <MessageSquare size={15} style={{ marginRight: 6, verticalAlign: '-2px' }} />
                    Connect &amp; Collaborate
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="rf-prof-btn-outline"
                      onClick={() => {
                        setSelectedService(null);
                        setShowReferModal(true);
                      }}
                    >
                      Refer &amp; Earn ({talent.referral_percentage}%)
                    </button>
                    <button
                      type="button"
                      className="rf-prof-btn-solid"
                      onClick={() => onNavigate(`/register?role=client&talentId=${talent.id}`)}
                    >
                      Hire {displayFirstName}
                    </button>
                  </>
                )}
              </div>
            ) : publicView ? (
              <div className="rf-prof-header-btns" style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="rf-prof-icon-circle"
                  onClick={() => setShowPublicMenu(v => !v)}
                  aria-label="Profile view options"
                  style={{
                    width: 36,
                    height: 36,
                    border: '1px solid #108a00',
                    color: '#108a00',
                    background: 'transparent',
                  }}
                >
                  <MoreHorizontal size={18} />
                </button>
                {showPublicMenu && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 6px)',
                      right: 0,
                      minWidth: 185,
                      background: 'var(--rf-bg-card)',
                      border: '1px solid var(--rf-navy-border)',
                      borderRadius: 10,
                      boxShadow: '0 10px 28px rgba(0,0,0,0.14)',
                      padding: '0.35rem',
                      zIndex: 30,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.15rem',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setShowPublicMenu(false);
                        setPublicView(false);
                      }}
                      style={{
                        textAlign: 'left',
                        padding: '0.5rem 0.75rem',
                        borderRadius: 6,
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--rf-cream)',
                        fontSize: '0.86rem',
                        fontWeight: 500,
                        cursor: 'pointer',
                      }}
                    >
                      Exit public view
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPublicMenu(false);
                        onNavigate('/settings');
                      }}
                      style={{
                        textAlign: 'left',
                        padding: '0.5rem 0.75rem',
                        borderRadius: 6,
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--rf-cream)',
                        fontSize: '0.86rem',
                        fontWeight: 500,
                        cursor: 'pointer',
                      }}
                    >
                      Profile settings
                    </button>
                    <div style={{ height: 1, background: 'var(--rf-navy-border)', margin: '0.2rem 0' }} />
                    <button
                      type="button"
                      onClick={() => {
                        setShowPublicMenu(false);
                        showToast('Report submitted', 'Thank you. Our trust & safety team will review this profile.', 'INFO');
                      }}
                      style={{
                        textAlign: 'left',
                        padding: '0.5rem 0.75rem',
                        borderRadius: 6,
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--rf-cream)',
                        fontSize: '0.86rem',
                        fontWeight: 500,
                        cursor: 'pointer',
                      }}
                    >
                      Flag as inappropriate
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="rf-prof-header-btns">
                <button
                  type="button"
                  className="rf-prof-btn-outline"
                  onClick={() => setPublicView(true)}
                >
                  See public view
                </button>
                <button
                  type="button"
                  className="rf-prof-btn-solid"
                  onClick={() => onNavigate('/settings')}
                >
                  Profile settings
                </button>
              </div>
            )}
            <button type="button" className="rf-prof-share-btn" onClick={() => setShowShareModal(true)}>
              <span>Share</span>
              <Share2 size={15} />
            </button>
          </div>
        </header>

        {/* Two-Column Body */}
        <div className="rf-prof-body">
          {/* Left Sidebar */}
          <aside className="rf-prof-left">
            <div className="rf-prof-stats">
              {talent ? (
                <>
                  <div>
                    <div className="rf-prof-stat-val" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Star size={15} fill="#FDB022" color="#FDB022" />
                      <span>{talent.rating}</span>
                    </div>
                    <div className="rf-prof-stat-lbl">{talent.reviews_count} reviews</div>
                  </div>
                  <div>
                    <div className="rf-prof-stat-val">{talent.completed_projects}</div>
                    <div className="rf-prof-stat-lbl">Projects</div>
                  </div>
                  <div>
                    <div className="rf-prof-stat-val">{talent.completion_rate}%</div>
                    <div className="rf-prof-stat-lbl">Job success</div>
                  </div>
                </>
              ) : activeRole === 'CLIENT' ? (
                <>
                  <div>
                    <div className="rf-prof-stat-val">
                      {formatLocalizedMoney(createMoney(12400, 'USD'), currentUser?.country)}
                    </div>
                    <div className="rf-prof-stat-lbl">Total spent</div>
                  </div>
                  <div>
                    <div className="rf-prof-stat-val">{projectsList.length}</div>
                    <div className="rf-prof-stat-lbl">Jobs posted</div>
                  </div>
                  <div>
                    <div className="rf-prof-stat-val">92%</div>
                    <div className="rf-prof-stat-lbl">Hire rate</div>
                  </div>
                </>
              ) : activeRole === 'SCOUT' ? (
                <>
                  <div>
                    <div className="rf-prof-stat-val">{totalEarnings}</div>
                    <div className="rf-prof-stat-lbl">Scout earnings</div>
                  </div>
                  <div>
                    <div className="rf-prof-stat-val">14</div>
                    <div className="rf-prof-stat-lbl">Placements</div>
                  </div>
                  <div>
                    <div className="rf-prof-stat-val">10%</div>
                    <div className="rf-prof-stat-lbl">Commission</div>
                  </div>
                </>
              ) : activeRole === 'AGENCY' ? (
                <>
                  <div>
                    <div className="rf-prof-stat-val">{totalEarnings}</div>
                    <div className="rf-prof-stat-lbl">Agency earnings</div>
                  </div>
                  <div>
                    <div className="rf-prof-stat-val">{projectsList.length}</div>
                    <div className="rf-prof-stat-lbl">Team contracts</div>
                  </div>
                  <div>
                    <div className="rf-prof-stat-val">8</div>
                    <div className="rf-prof-stat-lbl">Specialists</div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <div className="rf-prof-stat-val">{totalEarnings}</div>
                    <div className="rf-prof-stat-lbl">Total earnings</div>
                  </div>
                  <div>
                    <div className="rf-prof-stat-val">{projectsList.length}</div>
                    <div className="rf-prof-stat-lbl">Total jobs</div>
                  </div>
                  <div>
                    <div className="rf-prof-stat-val">148</div>
                    <div className="rf-prof-stat-lbl">Total hours</div>
                  </div>
                </>
              )}
            </div>

            {canEdit && (
              <>
                <div className="rf-prof-promo-box">
                  <h2 className="rf-prof-promo-title">Reach more clients</h2>
                  <button
                    type="button"
                    className="rf-prof-promo-row"
                    onClick={() => toggleWorkPref('workNow')}
                  >
                    <span className="rf-prof-promo-row-left">
                      <Clock size={14} />
                      <span>Work Now</span>
                    </span>
                    <span className="rf-prof-promo-row-right">
                      <span className={`rf-prof-pill-status ${workNow ? 'is-on' : ''}`}>
                        {workNow ? 'On' : 'Off'}
                      </span>
                      <Pencil size={13} />
                    </span>
                  </button>

                  <button
                    type="button"
                    className="rf-prof-promo-row"
                    onClick={() => toggleWorkPref('openForWork')}
                  >
                    <span className="rf-prof-promo-row-left">
                      <CheckCircle2 size={14} />
                      <span>Open for work</span>
                    </span>
                    <span className="rf-prof-promo-row-right">
                      <span className={`rf-prof-pill-status ${openForWork ? 'is-on' : ''}`}>
                        {openForWork ? 'On' : 'Off'}
                      </span>
                      <Pencil size={13} />
                    </span>
                  </button>

                  <button
                    type="button"
                    className="rf-prof-promo-row"
                    onClick={() => toggleWorkPref('boostProfile')}
                  >
                    <span className="rf-prof-promo-row-left">
                      <TrendingUp size={14} />
                      <span>Boost your profile</span>
                    </span>
                    <span className="rf-prof-promo-row-right">
                      <span className={`rf-prof-pill-status ${boostProfile ? 'is-on' : ''}`}>
                        {boostProfile ? 'On' : 'Off'}
                      </span>
                      <Pencil size={13} />
                    </span>
                  </button>
                </div>

                <div className="rf-prof-credits-box">
                  <h2 className="rf-prof-promo-title">
                    Refeir Credits: {currentUser?.is_pro ? 80 : 20}
                  </h2>
                  <div className="rf-prof-credits-links">
                    <button
                      type="button"
                      className="rf-prof-link-green"
                      onClick={() => onNavigate('/wallet')}
                    >
                      View details
                    </button>
                    <span style={{ color: 'var(--rf-navy-border)' }}>|</span>
                    <button
                      type="button"
                      className="rf-prof-link-green"
                      onClick={() => onNavigate('/pricing')}
                    >
                      Get Credits
                    </button>
                  </div>
                </div>
              </>
            )}

            {talent && (
              <div className="rf-prof-credits-box">
                <h2 className="rf-prof-promo-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ShieldCheck size={16} color="#108a00" />
                  <span>
                    {activeRole === 'SCOUT'
                      ? `${talent.referral_percentage}% Scout Reward`
                      : '100% Protected Escrow'}
                  </span>
                </h2>
                <p className="rf-prof-side-muted" style={{ margin: '0.35rem 0 0' }}>
                  {activeRole === 'SCOUT'
                    ? `Earn ${talent.referral_percentage}% commission upon milestone completion.`
                    : 'Milestone funds held safely until you approve delivery.'}
                </p>
              </div>
            )}

            <div className="rf-prof-side-sec">
              <div className="rf-prof-side-sec-head">
                <h3 className="rf-prof-side-sec-title">
                  {talent ? 'Availability & Response' : 'Hours per week'}
                </h3>
                {canEdit && (
                  <button
                    type="button"
                    className="rf-prof-icon-circle"
                    onClick={() => {
                      setDraftHours(ext.hoursPerWeek);
                      setEditModal('HOURS');
                    }}
                    aria-label="Edit hours per week"
                  >
                    <Pencil size={14} />
                  </button>
                )}
              </div>
              <p className="rf-prof-side-sub">
                {talent ? `Responds ${talent.response_time}` : ext.hoursPerWeek}
              </p>
              {(talent || ext.contractToHire) && (
                talent ? (
                  <p className="rf-prof-side-muted" style={{ margin: 0 }}>
                    {`${talent.experience_years} years experience • Available for milestones`}
                  </p>
                ) : (
                  <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <span className="rf-prof-side-muted" style={{ margin: 0 }}>
                      Open to contract to hire
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowContractToHirePopover(v => !v)}
                      aria-expanded={showContractToHirePopover}
                      aria-label="Learn about Contract-to-hire"
                      style={{
                        background: '#111827',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: 5,
                        padding: '0.15rem 0.48rem',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        lineHeight: 1.25,
                        cursor: 'pointer',
                      }}
                    >
                      New
                    </button>

                    {showContractToHirePopover && (
                      <div
                        role="dialog"
                        aria-label="Contract-to-hire details"
                        style={{
                          position: 'absolute',
                          bottom: 'calc(100% + 12px)',
                          left: 0,
                          width: 'min(290px, calc(100vw - 2rem))',
                          background: 'var(--rf-bg-card)',
                          border: '1px solid var(--rf-navy-border)',
                          borderRadius: 12,
                          padding: '1rem 1.1rem',
                          boxShadow: '0 12px 32px rgba(0,0,0,0.16)',
                          zIndex: 40,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                          <span
                            style={{
                              background: '#111827',
                              color: '#ffffff',
                              borderRadius: 5,
                              padding: '0.18rem 0.52rem',
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              lineHeight: 1.25,
                            }}
                          >
                            New
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowContractToHirePopover(false)}
                            aria-label="Close Contract-to-hire details"
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--rf-cream)',
                              cursor: 'pointer',
                              padding: 2,
                              display: 'flex',
                              alignItems: 'center',
                            }}
                          >
                            <X size={18} />
                          </button>
                        </div>
                        <div style={{ fontWeight: 600, fontSize: '1.05rem', color: 'var(--rf-cream)', marginTop: '0.45rem' }}>
                          Contract-to-hire
                        </div>
                        <p style={{ margin: '0.4rem 0 0', fontSize: '0.86rem', lineHeight: 1.45, color: 'var(--rf-muted)' }}>
                          Find talent open to starting with a contract, and later explore a full-time option.
                        </p>
                        <div
                          style={{
                            position: 'absolute',
                            bottom: -6,
                            left: '58%',
                            width: 11,
                            height: 11,
                            background: 'var(--rf-bg-card)',
                            borderRight: '1px solid var(--rf-navy-border)',
                            borderBottom: '1px solid var(--rf-navy-border)',
                            transform: 'rotate(45deg)',
                          }}
                        />
                      </div>
                    )}
                  </div>
                )
              )}
            </div>

            <div className="rf-prof-side-sec">
              <div className="rf-prof-side-sec-head">
                <h3 className="rf-prof-side-sec-title">Languages</h3>
              </div>
              {displayLanguages.map(lang => (
                <p key={lang} className="rf-prof-side-sub">
                  {lang}
                </p>
              ))}
            </div>

            <div className="rf-prof-side-sec">
              <div className="rf-prof-side-sec-head">
                <h3 className="rf-prof-side-sec-title">Verifications</h3>
              </div>
              <p className="rf-prof-side-sub" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <span>{talent ? 'ID & Portfolio: Verified' : 'ID: Verified'}</span>
                <BadgeCheck size={15} className="rf-prof-verified-icon" />
              </p>
              {!talent && (
                <p className="rf-prof-side-sub" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.3rem' }}>
                  <span>Phone number: Verified</span>
                  <BadgeCheck size={15} className="rf-prof-verified-icon" />
                </p>
              )}
              <p className="rf-prof-side-muted" style={{ margin: '0.25rem 0 0' }}>
                Refeir Trust Vault Protected
              </p>
            </div>

            <div className="rf-prof-side-sec">
              <div className="rf-prof-side-sec-head">
                <h3 className="rf-prof-side-sec-title">Education</h3>
                {canEdit && (
                  <button
                    type="button"
                    className="rf-prof-icon-circle"
                    onClick={() => {
                      setDraftSchool('');
                      setDraftDegree('');
                      setDraftYears('');
                      setEditModal('EDU');
                    }}
                    aria-label="Add education"
                  >
                    <Plus size={15} />
                  </button>
                )}
              </div>
              {talent ? (
                <div className="rf-prof-edu-item">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{talent.education}</div>
                  </div>
                </div>
              ) : (
                ext.education.map(ed => (
                  <div key={ed.id} className="rf-prof-edu-item">
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{ed.school}</div>
                      <div className="rf-prof-side-muted">{ed.degree}</div>
                      <div className="rf-prof-side-muted">{ed.years}</div>
                    </div>
                    {canEdit && (
                      <div className="rf-prof-edu-actions">
                        <button
                          type="button"
                          className="rf-prof-icon-circle"
                          onClick={() =>
                            saveExt({
                              ...ext,
                              education: ext.education.filter(x => x.id !== ed.id)
                            })
                          }
                          aria-label={`Remove ${ed.school}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {!talent && (activeRole === 'AGENCY' || publicView) && (
              <div className="rf-prof-side-sec">
                <div className="rf-prof-side-sec-head">
                  <h3 className="rf-prof-side-sec-title">Associated with</h3>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginTop: '0.35rem' }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 6,
                      background: 'var(--rf-bg-elevated)',
                      border: '1px solid var(--rf-navy-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--rf-muted)',
                      flexShrink: 0,
                    }}
                  >
                    <Building2 size={17} />
                  </div>
                  <button
                    type="button"
                    className="rf-prof-link-green"
                    style={{ fontSize: '0.88rem', fontWeight: 500, textDecoration: 'underline', textAlign: 'left' }}
                    onClick={() => onNavigate('/settings')}
                  >
                    {currentUser?.company_name || 'Refeir Studio Collective'}
                  </button>
                </div>
              </div>
            )}
          </aside>

          {/* Right Main Column */}
          <div className="rf-prof-right">
            {/* Headline, Rate, Highlights, Bio */}
            <section className="rf-prof-sec">
              <div className="rf-prof-headline-row">
                <h2 className="rf-prof-headline">{displayHeadline}</h2>
                <div className="rf-prof-rate-wrap">
                  <span className="rf-prof-rate">{displayRateLabel}</span>
                  {canEdit && (
                    <button
                      type="button"
                      className="rf-prof-icon-circle"
                      onClick={() => {
                        setDraftHeadline(ext.headline);
                        setDraftRate(String(ext.hourlyRateUsd));
                        setEditModal('HEADLINE');
                      }}
                      aria-label="Edit headline and hourly rate"
                    >
                      <Pencil size={14} />
                    </button>
                  )}
                  <button
                    type="button"
                    className="rf-prof-icon-circle"
                    onClick={copyProfileLink}
                    aria-label="Copy profile link"
                  >
                    <Link2 size={14} />
                  </button>
                </div>
              </div>

              <div className="rf-prof-highlights">
                <span className="rf-prof-highlight-chip">
                  <Briefcase size={15} color="#108a00" />
                  <span>
                    {talent
                      ? `${talent.experience_years}+ Years of experience`
                      : '10+ Years of experience'}
                  </span>
                </span>
                <span className="rf-prof-highlight-chip">
                  <Award size={15} color="#0284c7" />
                  <span>
                    {talent
                      ? `${talent.completion_rate}% Job success`
                      : 'Certified Refeir Specialist'}
                  </span>
                </span>
                <span className="rf-prof-highlight-chip">
                  <Globe size={15} color="#108a00" />
                  <span>
                    {talent
                      ? `${talent.completed_projects} completed projects`
                      : 'Worked internationally'}
                  </span>
                </span>
                <span className="rf-prof-highlight-chip">
                  <Compass size={15} color="#0284c7" />
                  <span>Milestone-driven delivery</span>
                </span>
              </div>

              <p className="rf-prof-bio">
                {bioExpanded || displayBio.length <= 210
                  ? displayBio
                  : `${displayBio.slice(0, 210)}...`}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {displayBio.length > 210 && (
                  <button
                    type="button"
                    className="rf-prof-link-green"
                    onClick={() => setBioExpanded(v => !v)}
                  >
                    {bioExpanded ? 'less' : 'more'}
                  </button>
                )}
                {canEdit && (
                  <button
                    type="button"
                    className="rf-prof-link-green"
                    onClick={() => {
                      setDraftBio(ext.bio);
                      setEditModal('BIO');
                    }}
                  >
                    Edit overview
                  </button>
                )}
              </div>
            </section>

            {/* Consultations / Book a consultation */}
            {!talent && (
              publicView ? (
                <section className="rf-prof-sec">
                  <div className="rf-prof-sec-head">
                    <h2 className="rf-prof-sec-title">Book a consultation</h2>
                  </div>
                  <div
                    style={{
                      border: '1px solid var(--rf-navy-border)',
                      borderRadius: 12,
                      padding: '1.15rem 1.25rem',
                      display: 'flex',
                      gap: '1.15rem',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      background: 'var(--rf-bg-card)',
                    }}
                  >
                    <div
                      style={{
                        width: 112,
                        height: 88,
                        borderRadius: 10,
                        background: 'var(--rf-bg-elevated)',
                        border: '1px solid var(--rf-navy-border)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.35rem',
                        color: '#108a00',
                        flexShrink: 0,
                      }}
                    >
                      <Video size={28} />
                      <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--rf-muted)' }}>
                        30 min live call
                      </span>
                    </div>

                    <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                          flexWrap: 'wrap',
                        }}
                      >
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                          {consultPage === 1 ? 'Video & Audio Consultation' : 'Product & Brand Strategy Audit'}
                        </h3>
                        <button
                          type="button"
                          className="rf-prof-btn-outline"
                          style={{ padding: '0.38rem 0.95rem', fontSize: '0.82rem' }}
                          onClick={() => {
                            showToast('Consultation Request', 'Opening Refeir consultation scheduler.', 'INFO');
                            onNavigate('/messages');
                          }}
                        >
                          Book a consultation
                        </button>
                      </div>
                      <p className="rf-prof-side-sub" style={{ margin: '0.4rem 0 0.65rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Video size={14} />
                        <span>
                          {formatLocalizedMoney(createMoney(consultPage === 1 ? 10 : 25, 'USD'), currentUser?.country)} per {consultPage === 1 ? '30' : '45'} min video meeting
                        </span>
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                        {(consultPage === 1
                          ? ['Product & UI/UX Design', 'Brand Identity Systems', 'Design Systems & Figma', 'Video & Motion Direction']
                          : ['AI Strategy & Integration', 'Go-To-Market Creative', 'Pitch Deck Architecture']
                        ).map(tag => (
                          <span key={tag} className="rf-prof-skill-chip" style={{ fontSize: '0.76rem', padding: '0.24rem 0.6rem' }}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.4rem', marginTop: '0.75rem' }}>
                    <button
                      type="button"
                      onClick={() => setConsultPage(1)}
                      disabled={consultPage === 1}
                      aria-label="Previous consultation"
                      style={{ background: 'none', border: 'none', color: consultPage === 1 ? 'var(--rf-muted)' : 'var(--rf-cream)', cursor: consultPage === 1 ? 'default' : 'pointer', padding: 4 }}
                    >
                      <ChevronLeft size={16} />
                    </button>
                    {[1, 2].map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setConsultPage(p)}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '9999px',
                          border: 'none',
                          background: consultPage === p ? 'var(--rf-bg-elevated)' : 'transparent',
                          color: 'var(--rf-cream)',
                          fontWeight: consultPage === p ? 600 : 400,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                        }}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setConsultPage(2)}
                      disabled={consultPage === 2}
                      aria-label="Next consultation"
                      style={{ background: 'none', border: 'none', color: consultPage === 2 ? 'var(--rf-muted)' : 'var(--rf-cream)', cursor: consultPage === 2 ? 'default' : 'pointer', padding: 4 }}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </section>
              ) : (
                <section className="rf-prof-sec">
                  <div className="rf-prof-sec-head">
                    <h2 className="rf-prof-sec-title">Consultations</h2>
                  </div>
                  <div className="rf-prof-consult-box">
                    <div className="rf-prof-consult-left">
                      <div className="rf-prof-consult-icon">
                        <Video size={24} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '1rem' }}>
                          Video &amp; Audio
                          <span className="rf-prof-active-badge">
                            {ext.consultationsActive ? 'Active' : 'Paused'}
                          </span>
                        </div>
                        <p className="rf-prof-side-muted" style={{ margin: '0.25rem 0 0' }}>
                          Clients can only see and book active consultations
                        </p>
                      </div>
                    </div>
                    {canEdit && (
                      <button
                        type="button"
                        className="rf-prof-icon-circle"
                        onClick={() =>
                          saveExt({ ...ext, consultationsActive: !ext.consultationsActive })
                        }
                        aria-label="Toggle consultation status"
                      >
                        <Pencil size={14} />
                      </button>
                    )}
                  </div>
                </section>
              )
            )}

            {/* Portfolio */}
            {(!talent || talent.portfolio.length > 0) && (
              <section className="rf-prof-sec">
                <div className="rf-prof-sec-head">
                  <h2 className="rf-prof-sec-title">Portfolio</h2>
                </div>
                {!talent && !publicView && (
                  <div className="rf-prof-tabs">
                    <button
                      type="button"
                      className={`rf-prof-tab ${portfolioTab === 'PUBLISHED' ? 'is-active' : ''}`}
                      onClick={() => setPortfolioTab('PUBLISHED')}
                    >
                      Published
                    </button>
                    <button
                      type="button"
                      className={`rf-prof-tab ${portfolioTab === 'DRAFTS' ? 'is-active' : ''}`}
                      onClick={() => setPortfolioTab('DRAFTS')}
                    >
                      Drafts
                    </button>
                  </div>
                )}
                <div className="rf-prof-portfolio-grid">
                  {talent
                    ? talent.portfolio.map((item: PortfolioItem) => (
                        <div key={item.id} className="rf-prof-port-card">
                          <div className="rf-prof-port-thumb">
                            <img src={item.image_url} alt={item.title} />
                          </div>
                          <button
                            type="button"
                            className="rf-prof-port-title"
                            onClick={() => setPreviewPortfolioItem(item)}
                          >
                            {item.title}
                          </button>
                        </div>
                      ))
                    : (portfolioTab === 'PUBLISHED' || publicView
                        ? [
                            {
                              title: 'Cross-Border Cargo & Escrow Platform',
                              img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80'
                            },
                            {
                              title: 'Pan-African Fintech Mobile Design System',
                              img: 'https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=600&q=80'
                            },
                            {
                              title: 'Brand Identity & Product Launch Kit',
                              img: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=600&q=80'
                            }
                          ]
                        : [
                            {
                              title: 'Telemedicine Consultation Flow (Draft)',
                              img: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=600&q=80'
                            }
                          ]
                      ).map(item => (
                        <div key={item.title} className="rf-prof-port-card">
                          <div className="rf-prof-port-thumb">
                            <img src={item.img} alt={item.title} />
                          </div>
                          <button
                            type="button"
                            className="rf-prof-port-title"
                            onClick={() => onNavigate('/marketplace')}
                          >
                            {item.title}
                          </button>
                        </div>
                      ))}
                </div>
                {publicView && !talent && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.35rem', marginTop: '0.85rem' }}>
                    <button
                      type="button"
                      onClick={() => setPortfolioPage(p => Math.max(1, p - 1))}
                      disabled={portfolioPage === 1}
                      aria-label="Previous portfolio page"
                      style={{ background: 'none', border: 'none', color: portfolioPage === 1 ? 'var(--rf-muted)' : 'var(--rf-cream)', cursor: portfolioPage === 1 ? 'default' : 'pointer', padding: 4 }}
                    >
                      <ChevronLeft size={16} />
                    </button>
                    {[1, 2, 3].map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPortfolioPage(p)}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '9999px',
                          border: 'none',
                          background: portfolioPage === p ? 'var(--rf-bg-elevated)' : 'transparent',
                          color: 'var(--rf-cream)',
                          fontWeight: portfolioPage === p ? 600 : 400,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                        }}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setPortfolioPage(p => Math.min(3, p + 1))}
                      disabled={portfolioPage === 3}
                      aria-label="Next portfolio page"
                      style={{ background: 'none', border: 'none', color: portfolioPage === 3 ? 'var(--rf-muted)' : 'var(--rf-cream)', cursor: portfolioPage === 3 ? 'default' : 'pointer', padding: 4 }}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </section>
            )}

            {/* Work History */}
            {!talent && (
              <section className="rf-prof-sec">
                <div className="rf-prof-sec-head">
                  <h2 className="rf-prof-sec-title">Work history</h2>
                  <button
                    type="button"
                    className="rf-prof-icon-circle"
                    onClick={() => setWorkSortNewest(v => !v)}
                    title={workSortNewest ? 'Sorted: Newest first' : 'Sorted: Oldest first'}
                    aria-label="Toggle work history sort order"
                    style={{ border: '1px solid #108a00', color: '#108a00' }}
                  >
                    <ArrowUpDown size={14} />
                  </button>
                </div>
                <div className="rf-prof-tabs">
                  <button
                    type="button"
                    className={`rf-prof-tab ${workTab === 'IN_PROGRESS' ? 'is-active' : ''}`}
                    onClick={() => setWorkTab('IN_PROGRESS')}
                  >
                    In progress ({activeWork.length})
                  </button>
                  <button
                    type="button"
                    className={`rf-prof-tab ${workTab === 'COMPLETED' ? 'is-active' : ''}`}
                    onClick={() => setWorkTab('COMPLETED')}
                  >
                    Completed ({completedWork.length})
                  </button>
                </div>
                {(workSortNewest
                  ? (workTab === 'IN_PROGRESS' ? activeWork : completedWork)
                  : [...(workTab === 'IN_PROGRESS' ? activeWork : completedWork)].reverse()
                ).slice(0, 3).map(proj => (
                  <div
                    key={proj.id}
                    style={{
                      padding: '0.85rem 0',
                      borderBottom: '1px solid var(--rf-navy-border)'
                    }}
                  >
                    <button
                      type="button"
                      className="rf-prof-port-title"
                      style={{ fontSize: '1rem' }}
                      onClick={() => onNavigate(`/projects/${proj.id}`)}
                    >
                      {proj.title}
                    </button>
                    <div className="rf-prof-side-muted" style={{ marginTop: '0.25rem' }}>
                      {proj.client_name} • {proj.status.replace(/_/g, ' ')}
                    </div>
                    {publicView && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.5rem' }}>
                        {(displaySkills.slice(0, 3)).map(sk => (
                          <span key={sk} className="rf-prof-skill-chip" style={{ fontSize: '0.74rem', padding: '0.2rem 0.55rem' }}>
                            {sk}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="rf-prof-side-muted" style={{ marginTop: '0.45rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                      <span>{formatLocalizedMoney(proj.project_amount, currentUser?.country)}</span>
                      <span>Fixed price</span>
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* Skills */}
            <section className="rf-prof-sec">
              <div className="rf-prof-sec-head">
                <h2 className="rf-prof-sec-title">Skills</h2>
                {canEdit && (
                  <button
                    type="button"
                    className="rf-prof-icon-circle"
                    onClick={() => {
                      setDraftSkills(ext.skills.join(', '));
                      setEditModal('SKILLS');
                    }}
                    aria-label="Edit skills"
                  >
                    <Pencil size={14} />
                  </button>
                )}
              </div>
              <div className="rf-prof-skills">
                {displaySkills.map(sk => (
                  <span key={sk} className="rf-prof-skill-chip">
                    {sk}
                  </span>
                ))}
              </div>
            </section>

            {/* Service / Project Catalog */}
            {(!talent || myCatalogServices.length > 0) && (
              <section className="rf-prof-sec">
                <div className="rf-prof-sec-head">
                  <h2 className="rf-prof-sec-title">
                    {talent
                      ? `Services offered (${myCatalogServices.length})`
                      : publicView
                        ? 'Project catalog'
                        : 'Your service catalog'}
                  </h2>
                </div>
                <p className="rf-prof-side-sub">
                  {talent
                    ? `Direct fixed-scope deliverables protected by Refeir escrow (${talent.referral_percentage}% Scout reward).`
                    : publicView
                      ? `Get started working with ${displayFirstName} quickly with these predefined projects.`
                      : 'Packaged services help you highlight your strengths and attract direct bookings on Refeir.'}
                </p>
                {!talent && !publicView && (
                  <div style={{ marginTop: '0.75rem' }}>
                    <button
                      type="button"
                      className="rf-prof-btn-outline"
                      onClick={() => onNavigate('/my-services')}
                    >
                      Manage services
                    </button>
                  </div>
                )}
                {myCatalogServices.map(srv => (
                  <div key={srv.id} className="rf-prof-catalog-item">
                    <div className="rf-prof-catalog-left">
                      <img src={srv.image_url} alt={srv.title} className="rf-prof-catalog-thumb" />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>{srv.title}</div>
                        <div className="rf-prof-side-muted" style={{ marginTop: '0.3rem' }}>
                          From {formatLocalizedMoney(srv.price, currentUser?.country)} •{' '}
                          {srv.delivery_days} days delivery
                        </div>
                        <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          {talent ? (
                            <>
                              {(activeRole === 'CLIENT' || activeRole === 'BUSINESS' || !currentUser) && (
                                <button
                                  type="button"
                                  className="rf-prof-btn-solid"
                                  style={{ padding: '0.35rem 0.95rem', fontSize: '0.8rem' }}
                                  onClick={() =>
                                    onHire
                                      ? onHire(talent, srv)
                                      : onNavigate(`/register?role=client&talentId=${talent.id}`)
                                  }
                                >
                                  Hire
                                </button>
                              )}
                              {(activeRole === 'SCOUT' || !currentUser) && (
                                <button
                                  type="button"
                                  className="rf-prof-btn-outline"
                                  style={{ padding: '0.35rem 0.9rem', fontSize: '0.8rem' }}
                                  onClick={() => {
                                    setSelectedService(srv);
                                    setShowReferModal(true);
                                  }}
                                >
                                  Refer ({srv.referral_percentage}%)
                                </button>
                              )}
                              {(activeRole === 'TALENT' || activeRole === 'AGENCY') && (
                                <button
                                  type="button"
                                  className="rf-prof-btn-outline"
                                  style={{ padding: '0.35rem 0.9rem', fontSize: '0.8rem' }}
                                  onClick={() => onNavigate('/messages')}
                                >
                                  Message
                                </button>
                              )}
                            </>
                          ) : (
                            <button
                              type="button"
                              className="rf-prof-btn-outline"
                              style={{ padding: '0.35rem 0.9rem', fontSize: '0.8rem' }}
                              onClick={() => onNavigate(publicView ? `/project-catalog/${srv.id}` : '/my-services')}
                            >
                              {publicView ? 'View project' : 'View service'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </section>
            )}
          </div>
        </div>
      </div>

      {!talent && (
        <>
          {/* Certifications Full Card */}
          <section className="rf-prof-full-card">
        <div className="rf-prof-sec-head" style={{ marginBottom: 0 }}>
          <h2 className="rf-prof-sec-title">Certifications</h2>
          {canEdit && (
            <button
              type="button"
              className="rf-prof-icon-circle"
              onClick={() => {
                setDraftTitle('');
                setDraftOrg('');
                setDraftDates('');
                setDraftDesc('');
                setEditModal('CERT');
              }}
              aria-label="Add certification"
            >
              <Plus size={16} />
            </button>
          )}
        </div>
        {ext.certifications.map(cert => {
          const isOpen = expandedCertIds.includes(cert.id);
          return (
            <div key={cert.id} className="rf-prof-full-row">
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div className="rf-prof-consult-icon" style={{ width: 48, height: 48 }}>
                  <FileText size={22} />
                </div>
                <div>
                  <h3 className="rf-prof-full-row-title">{cert.title}</h3>
                  <p className="rf-prof-full-row-sub">Provider: {cert.provider}</p>
                  <p className="rf-prof-full-row-sub">{cert.dates}</p>
                  {cert.description && (
                    <div style={{ marginTop: '0.4rem' }}>
                      <button
                        type="button"
                        className="rf-prof-link-green"
                        onClick={() =>
                          setExpandedCertIds(prev =>
                            prev.includes(cert.id) ? prev.filter(x => x !== cert.id) : [...prev, cert.id]
                          )
                        }
                      >
                        {isOpen ? 'Hide description' : 'Show description'}
                      </button>
                      {isOpen && <p className="rf-prof-full-row-desc">{cert.description}</p>}
                    </div>
                  )}
                </div>
              </div>
              {canEdit && (
                <button
                  type="button"
                  className="rf-prof-icon-circle"
                  onClick={() =>
                    saveExt({
                      ...ext,
                      certifications: ext.certifications.filter(c => c.id !== cert.id)
                    })
                  }
                  aria-label={`Delete ${cert.title}`}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          );
        })}
      </section>

      {/* Employment History Full Card */}
      <section className="rf-prof-full-card">
        <div className="rf-prof-sec-head" style={{ marginBottom: 0 }}>
          <h2 className="rf-prof-sec-title">Employment history</h2>
          {canEdit && (
            <button
              type="button"
              className="rf-prof-icon-circle"
              onClick={() => {
                setDraftTitle('');
                setDraftOrg('');
                setDraftDates('');
                setDraftDesc('');
                setEditModal('EMP');
              }}
              aria-label="Add employment"
            >
              <Plus size={16} />
            </button>
          )}
        </div>
        {ext.employment.map(emp => (
          <div key={emp.id} className="rf-prof-full-row">
            <div>
              <h3 className="rf-prof-full-row-title">
                {emp.title} | {emp.company}
              </h3>
              <p className="rf-prof-full-row-sub">{emp.dates}</p>
              <p className="rf-prof-full-row-desc">{emp.description}</p>
            </div>
            {canEdit && (
              <button
                type="button"
                className="rf-prof-icon-circle"
                onClick={() =>
                  saveExt({
                    ...ext,
                    employment: ext.employment.filter(e => e.id !== emp.id)
                  })
                }
                aria-label={`Delete ${emp.title}`}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
      </section>

      {/* Other Experiences Full Card */}
      <section className="rf-prof-full-card">
        <div className="rf-prof-sec-head" style={{ marginBottom: 0 }}>
          <h2 className="rf-prof-sec-title">Other experiences</h2>
          {canEdit && (
            <button
              type="button"
              className="rf-prof-icon-circle"
              onClick={() => {
                setDraftTitle('');
                setDraftDesc('');
                setEditModal('OTHER');
              }}
              aria-label="Add other experience"
            >
              <Plus size={16} />
            </button>
          )}
        </div>
        {(showMoreOther ? ext.otherExperiences : ext.otherExperiences.slice(0, 2)).map(oth => (
          <div key={oth.id} className="rf-prof-full-row">
            <div>
              <h3 className="rf-prof-full-row-title">{oth.title}</h3>
              <p className="rf-prof-full-row-desc">{oth.description}</p>
            </div>
            {canEdit && (
              <button
                type="button"
                className="rf-prof-icon-circle"
                onClick={() =>
                  saveExt({
                    ...ext,
                    otherExperiences: ext.otherExperiences.filter(o => o.id !== oth.id)
                  })
                }
                aria-label={`Delete ${oth.title}`}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
        {ext.otherExperiences.length > 2 && (
          <div style={{ marginTop: '0.5rem' }}>
            <button
              type="button"
              className="rf-prof-link-green"
              onClick={() => setShowMoreOther(v => !v)}
            >
              {showMoreOther ? 'Show less' : `Show more (${ext.otherExperiences.length - 2})`}
            </button>
          </div>
        )}
          </section>
        </>
      )}

      {/* Shared Edit Modal */}
      {editModal && (
        <div className="rf-ws-modal-backdrop" onClick={() => setEditModal(null)}>
          <form
            className="rf-ws-modal"
            onClick={e => e.stopPropagation()}
            onSubmit={e => {
              e.preventDefault();
              if (editModal === 'HEADLINE') {
                const rate = Math.max(5, Number(draftRate) || ext.hourlyRateUsd);
                saveExt({ ...ext, headline: draftHeadline.trim() || ext.headline, hourlyRateUsd: rate });
                updateProfile({ headline: draftHeadline.trim() || ext.headline });
              } else if (editModal === 'BIO') {
                saveExt({ ...ext, bio: draftBio.trim() || ext.bio });
                updateProfile({ bio: draftBio.trim() || ext.bio });
              } else if (editModal === 'SKILLS') {
                const nextSkills = draftSkills
                  .split(',')
                  .map(s => s.trim())
                  .filter(Boolean);
                if (nextSkills.length > 0) saveExt({ ...ext, skills: nextSkills });
              } else if (editModal === 'HOURS') {
                saveExt({ ...ext, hoursPerWeek: draftHours });
              } else if (editModal === 'EDU' && draftSchool.trim()) {
                saveExt({
                  ...ext,
                  education: [
                    ...ext.education,
                    {
                      id: `edu-${Date.now()}`,
                      school: draftSchool.trim(),
                      degree: draftDegree.trim() || 'Degree',
                      years: draftYears.trim() || '2020–2024'
                    }
                  ]
                });
              } else if (editModal === 'CERT' && draftTitle.trim()) {
                saveExt({
                  ...ext,
                  certifications: [
                    ...ext.certifications,
                    {
                      id: `cert-${Date.now()}`,
                      title: draftTitle.trim(),
                      provider: draftOrg.trim() || 'Refeir Academy',
                      dates: draftDates.trim() || 'Issued 2025',
                      description: draftDesc.trim()
                    }
                  ]
                });
              } else if (editModal === 'EMP' && draftTitle.trim()) {
                saveExt({
                  ...ext,
                  employment: [
                    {
                      id: `emp-${Date.now()}`,
                      title: draftTitle.trim(),
                      company: draftOrg.trim() || 'Company',
                      dates: draftDates.trim() || '2024 - Present',
                      description: draftDesc.trim()
                    },
                    ...ext.employment
                  ]
                });
              } else if (editModal === 'OTHER' && draftTitle.trim()) {
                saveExt({
                  ...ext,
                  otherExperiences: [
                    {
                      id: `oth-${Date.now()}`,
                      title: draftTitle.trim(),
                      description: draftDesc.trim()
                    },
                    ...ext.otherExperiences
                  ]
                });
              }
              setEditModal(null);
              showToast('Profile updated', 'Your changes have been saved.', 'SUCCESS');
            }}
          >
            <div className="rf-ws-card-top">
              <h2 className="rf-ws-card-title">
                {editModal === 'HEADLINE'
                  ? 'Edit title & hourly rate'
                  : editModal === 'BIO'
                    ? 'Edit overview'
                    : editModal === 'SKILLS'
                      ? 'Edit skills'
                      : editModal === 'HOURS'
                        ? 'Availability'
                        : editModal === 'EDU'
                          ? 'Add education'
                          : editModal === 'CERT'
                            ? 'Add certification'
                            : editModal === 'EMP'
                              ? 'Add employment'
                              : 'Add other experience'}
              </h2>
              <button type="button" className="rf-ws-btn" onClick={() => setEditModal(null)}>
                Close
              </button>
            </div>

            {editModal === 'HEADLINE' && (
              <>
                <div className="rf-ws-field">
                  <label htmlFor="mp-head">Professional title</label>
                  <input
                    id="mp-head"
                    type="text"
                    value={draftHeadline}
                    onChange={e => setDraftHeadline(e.target.value)}
                    required
                  />
                </div>
                <div className="rf-ws-field">
                  <label htmlFor="mp-rate">Hourly rate (USD base)</label>
                  <input
                    id="mp-rate"
                    type="number"
                    min={5}
                    value={draftRate}
                    onChange={e => setDraftRate(e.target.value)}
                    required
                  />
                </div>
              </>
            )}

            {editModal === 'BIO' && (
              <div className="rf-ws-field">
                <label htmlFor="mp-bio">Profile overview</label>
                <textarea
                  id="mp-bio"
                  rows={5}
                  value={draftBio}
                  onChange={e => setDraftBio(e.target.value)}
                  required
                />
              </div>
            )}

            {editModal === 'SKILLS' && (
              <div className="rf-ws-field">
                <label htmlFor="mp-skills">Skills (comma-separated)</label>
                <textarea
                  id="mp-skills"
                  rows={3}
                  value={draftSkills}
                  onChange={e => setDraftSkills(e.target.value)}
                  required
                />
              </div>
            )}

            {editModal === 'HOURS' && (
              <div className="rf-ws-field">
                <label htmlFor="mp-hrs">Weekly availability</label>
                <select id="mp-hrs" value={draftHours} onChange={e => setDraftHours(e.target.value)}>
                  <option value="More than 30 hrs/week">More than 30 hrs/week</option>
                  <option value="Less than 30 hrs/week">Less than 30 hrs/week</option>
                  <option value="As needed - open to offers">As needed - open to offers</option>
                </select>
              </div>
            )}

            {editModal === 'EDU' && (
              <>
                <div className="rf-ws-field">
                  <label htmlFor="mp-school">School / Institution</label>
                  <input
                    id="mp-school"
                    type="text"
                    value={draftSchool}
                    onChange={e => setDraftSchool(e.target.value)}
                    required
                  />
                </div>
                <div className="rf-ws-field">
                  <label htmlFor="mp-deg">Degree / Field of study</label>
                  <input
                    id="mp-deg"
                    type="text"
                    value={draftDegree}
                    onChange={e => setDraftDegree(e.target.value)}
                  />
                </div>
                <div className="rf-ws-field">
                  <label htmlFor="mp-yrs">Years attended</label>
                  <input
                    id="mp-yrs"
                    type="text"
                    value={draftYears}
                    onChange={e => setDraftYears(e.target.value)}
                    placeholder="e.g. 2018–2022"
                  />
                </div>
              </>
            )}

            {(editModal === 'CERT' || editModal === 'EMP' || editModal === 'OTHER') && (
              <>
                <div className="rf-ws-field">
                  <label htmlFor="mp-t">{editModal === 'CERT' ? 'Certification name' : 'Title'}</label>
                  <input
                    id="mp-t"
                    type="text"
                    value={draftTitle}
                    onChange={e => setDraftTitle(e.target.value)}
                    required
                  />
                </div>
                {editModal !== 'OTHER' && (
                  <>
                    <div className="rf-ws-field">
                      <label htmlFor="mp-org">
                        {editModal === 'CERT' ? 'Provider' : 'Company'}
                      </label>
                      <input
                        id="mp-org"
                        type="text"
                        value={draftOrg}
                        onChange={e => setDraftOrg(e.target.value)}
                      />
                    </div>
                    <div className="rf-ws-field">
                      <label htmlFor="mp-dt">Dates</label>
                      <input
                        id="mp-dt"
                        type="text"
                        value={draftDates}
                        onChange={e => setDraftDates(e.target.value)}
                        placeholder={editModal === 'CERT' ? 'Issued: Jan 2024' : 'Jan 2022 - Present'}
                      />
                    </div>
                  </>
                )}
                <div className="rf-ws-field">
                  <label htmlFor="mp-desc">Description</label>
                  <textarea
                    id="mp-desc"
                    rows={3}
                    value={draftDesc}
                    onChange={e => setDraftDesc(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="rf-ws-card-actions" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="rf-ws-btn" onClick={() => setEditModal(null)}>
                Cancel
              </button>
              <button type="submit" className="rf-ws-btn is-primary">
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Portfolio Item Lightbox Modal */}
      {previewPortfolioItem && (
        <div
          className="rf-ws-modal-backdrop"
          onClick={() => setPreviewPortfolioItem(null)}
        >
          <div className="rf-ws-modal" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <span className="rf-prof-pill-status is-on">{previewPortfolioItem.category}</span>
              <button
                type="button"
                className="rf-prof-icon-circle"
                onClick={() => setPreviewPortfolioItem(null)}
                aria-label="Close project preview"
              >
                <X size={15} />
              </button>
            </div>
            <img
              src={previewPortfolioItem.image_url}
              alt={previewPortfolioItem.title}
              style={{
                width: '100%',
                maxHeight: 300,
                objectFit: 'cover',
                borderRadius: 12,
                marginTop: '0.5rem'
              }}
            />
            <h3 style={{ margin: '0.75rem 0 0.25rem', fontSize: '1.1rem', fontWeight: 700 }}>
              {previewPortfolioItem.title}
            </h3>
            <p className="rf-prof-side-sub" style={{ margin: 0 }}>
              {previewPortfolioItem.description}
            </p>
          </div>
        </div>
      )}

      {/* Scout Referral Modal */}
      {talent && showReferModal && (
        <ReferModal
          talent={talent}
          service={selectedService || undefined}
          onClose={() => setShowReferModal(false)}
          onNavigate={onNavigate}
        />
      )}

      {/* Share Profile Modal */}
      {showShareModal && (
        <div
          className="rf-ws-modal-backdrop"
          onClick={() => setShowShareModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-profile-modal-title"
        >
          <div
            className="rf-ws-modal"
            onClick={e => e.stopPropagation()}
            style={{
              width: 'min(100%, 580px)',
              maxWidth: 'calc(100vw - 1.5rem)',
              borderRadius: 16,
              padding: '1.5rem 1.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <h2
                id="share-profile-modal-title"
                style={{
                  margin: 0,
                  fontSize: 'clamp(1.2rem, 2.5vw, 1.48rem)',
                  fontWeight: 600,
                  color: 'var(--rf-cream)',
                }}
              >
                Share {displayFirstName}&rsquo;s profile
              </h2>
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                aria-label="Close share dialog"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--rf-cream)',
                  cursor: 'pointer',
                  padding: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Profile preview row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginTop: '1.25rem' }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '9999px',
                  overflow: 'hidden',
                  background: 'var(--rf-bg-elevated)',
                  border: '1px solid var(--rf-navy-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  color: 'var(--rf-cream)',
                  flexShrink: 0,
                }}
              >
                {displayAvatar ? (
                  <img
                    src={displayAvatar}
                    alt={displayName}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '0.98rem', color: 'var(--rf-cream)' }}>
                  {displayName}
                </div>
                <div
                  style={{
                    fontSize: '0.84rem',
                    color: 'var(--rf-muted)',
                    marginTop: '0.15rem',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {displayHeadline}
                </div>
              </div>
            </div>

            {/* 4 Share Action Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(112px, 1fr))',
                gap: '0.75rem',
                marginTop: '1.35rem',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  copyProfileLink();
                  setShowShareModal(false);
                }}
                style={{
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: 12,
                  background: 'var(--rf-bg-card)',
                  color: 'var(--rf-cream)',
                  padding: '1rem 0.65rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: '0.84rem',
                  fontWeight: 500,
                }}
              >
                <Link2 size={20} />
                <span>Copy link</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const shareUrl = window.location.href;
                  const subject = encodeURIComponent(`${displayName} on Refeir`);
                  const body = encodeURIComponent(`Check out ${displayName}'s profile on Refeir:\n${shareUrl}`);
                  window.open(`mailto:?subject=${subject}&body=${body}`, '_self');
                  setShowShareModal(false);
                }}
                style={{
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: 12,
                  background: 'var(--rf-bg-card)',
                  color: 'var(--rf-cream)',
                  padding: '1rem 0.65rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: '0.84rem',
                  fontWeight: 500,
                }}
              >
                <Mail size={20} />
                <span>Email</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const shareUrl = window.location.href;
                  const text = encodeURIComponent(`Check out ${displayName} on Refeir: ${shareUrl}`);
                  window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
                  setShowShareModal(false);
                }}
                style={{
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: 12,
                  background: 'var(--rf-bg-card)',
                  color: 'var(--rf-cream)',
                  padding: '1rem 0.65rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: '0.84rem',
                  fontWeight: 500,
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  <path d="M9.5 9.5c.3-.6.7-.6 1-.6s.5.1.7.4l.7 1.3c.1.2.1.5 0 .7l-.4.5c.4.8 1.1 1.5 1.9 1.9l.5-.4c.2-.1.5-.1.7 0l1.3.7c.3.2.4.4.4.7s0 .7-.6 1c-.5.3-1.6.4-3-.3-1.4-.7-2.8-2.1-3.5-3.5-.7-1.4-.6-2.5-.3-3z" />
                </svg>
                <span>WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const shareUrl = encodeURIComponent(window.location.href);
                  window.open(`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`, '_blank', 'noopener,noreferrer');
                  setShowShareModal(false);
                }}
                style={{
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: 12,
                  background: 'var(--rf-bg-card)',
                  color: 'var(--rf-cream)',
                  padding: '1rem 0.65rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: '0.84rem',
                  fontWeight: 500,
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 2C6.48 2 2 6.02 2 11c0 2.83 1.44 5.35 3.7 7v4l3.43-1.88c.91.25 1.88.38 2.87.38 5.52 0 10-4.02 10-9S17.52 2 12 2z" />
                  <path d="M7.5 13.5l3.2-3.4 2.3 2.3 3.5-3.4-3.2 3.4-2.3-2.3-3.5 3.4z" />
                </svg>
                <span>Messenger</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
