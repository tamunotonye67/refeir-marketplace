import React, { useState, useMemo } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { useAuth } from '../context/AuthContext';
import { TalentCard } from '../components/marketplace/TalentCard';
import { ServiceCard } from '../components/marketplace/ServiceCard';
import { ReferModal } from '../components/referral/ReferModal';
import { CountryFlag } from '../components/common/CountryFlag';
import { TalentProfile, Service } from '../types';
import { REGIONS, AFRICAN_COUNTRIES } from '../data/countries';
import { formatLocalizedMoney } from '../data/currencies';
import '../styles/marketplace.css';
import {
  Award,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Heart,
  LayoutGrid,
  List,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  X,
  Zap,
} from 'lucide-react';

interface MarketplacePageProps {
  onNavigate: (path: string) => void;
  onSelectTalent: (talent: TalentProfile) => void;
  onSelectService: (service: Service) => void;
  initialQuery?: string;
  initialCategory?: string;
  initialType?: string;
}

const CATEGORY_MAP: Record<string, string> = {
  Engineering: 'Development & Tech',
  'Development & Tech': 'Development & Tech',
  'AI & Data': 'AI & Data Science',
  'AI & Data Science': 'AI & Data Science',
  'Design & Creative': 'Design & Creative',
  'Design & UI/UX': 'Design & Creative',
  'Growth & Marketing': 'Marketing & Sales',
  'Marketing & Sales': 'Marketing & Sales',
  'Legal & Operations': 'Legal & Compliance',
  'Legal & Compliance': 'Legal & Compliance',
};

const RATE_HISTOGRAM = [48, 86, 62, 34, 24, 22, 14, 12, 9, 8, 10];

export const MarketplacePage: React.FC<MarketplacePageProps> = ({
  onNavigate,
  onSelectTalent,
  onSelectService,
  initialQuery = '',
  initialCategory = '',
  initialType = '',
}) => {
  const { talentList, servicesList } = useMarketplace();
  const { currentUser } = useAuth();

  const resolveCategory = (cat: string) => {
    if (!cat || cat === 'ALL') return 'ALL';
    const decoded = decodeURIComponent(cat).trim();
    return CATEGORY_MAP[decoded] || decoded || 'ALL';
  };

  const [activeTab, setActiveTab] = useState<'TALENT' | 'SERVICES'>(() =>
    initialType?.toLowerCase() === 'services' ? 'SERVICES' : 'TALENT'
  );
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');
  const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>(() => resolveCategory(initialCategory));
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  // Faceted Refeir Sidebar Filters
  const [viewMode, setViewMode] = useState<'LIST' | 'GRID'>('LIST');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [selectedBadges, setSelectedBadges] = useState<string[]>([]);
  const [maxRateBucket, setMaxRateBucket] = useState<number>(10);
  const [selectedTimezone, setSelectedTimezone] = useState<string>('ALL');
  const [talentType, setTalentType] = useState<'ALL' | 'INDIVIDUAL' | 'AGENCY'>('ALL');
  const [availableNowOnly, setAvailableNowOnly] = useState(false);
  const [minSuccessRate, setMinSuccessRate] = useState<number>(0);
  const [minProjects, setMinProjects] = useState<number>(0);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('ALL');
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [invitedIds, setInvitedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    badge: true,
    rate: true,
    location: true,
    timezone: true,
    type: true,
    success: false,
    projects: false,
    languages: false,
  });

  const [selectedTalentForRefer, setSelectedTalentForRefer] = useState<TalentProfile | null>(null);
  const [selectedServiceForRefer, setSelectedServiceForRefer] = useState<Service | null>(null);

  React.useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(resolveCategory(initialCategory));
    }
  }, [initialCategory]);

  React.useEffect(() => {
    if (initialQuery) {
      setSearchInput(initialQuery);
      setSearchQuery(initialQuery);
    }
  }, [initialQuery]);

  React.useEffect(() => {
    if (initialType?.toLowerCase() === 'services') {
      setActiveTab('SERVICES');
    }
  }, [initialType]);

  const categories = [
    'ALL',
    'Development & Tech',
    'Design & Creative',
    'AI & Data Science',
    'Marketing & Sales',
    'Legal & Compliance',
  ];

  const getTalentBadge = (t: TalentProfile): 'Top Rated Plus' | 'Top Rated' | 'Rising Talent' => {
    if (t.is_pro || (t.rating >= 4.9 && t.completed_projects >= 20)) return 'Top Rated Plus';
    if (t.rating >= 4.7 || t.completed_projects >= 8) return 'Top Rated';
    return 'Rising Talent';
  };

  const matchesTalentCategory = (t: TalentProfile, cat: string) => {
    if (cat === 'ALL') return true;
    const catLower = cat.toLowerCase();
    if (catLower.includes('development') || catLower.includes('tech') || catLower.includes('engineering')) {
      return (
        t.skills.some(s =>
          /code|developer|full stack|backend|frontend|node|go|react|mobile|flutter|swift|ios|devops|cloud|cybersecurity|architect/i.test(
            s
          )
        ) || /engineer|developer|architect|full stack|devops|mobile/i.test(t.headline)
      );
    }
    if (catLower.includes('ai') || catLower.includes('data')) {
      return (
        t.skills.some(s => /ai|data|machine learning|python|nlp|analytics|pytorch|intelligence|fraud/i.test(s)) ||
        /ai|data|machine learning|intelligence/i.test(t.headline)
      );
    }
    if (catLower.includes('design') || catLower.includes('creative')) {
      return (
        t.skills.some(s => /design|ui|ux|figma|brand|typography|art|visual|creative/i.test(s)) ||
        /design|ui|ux|creative|art/i.test(t.headline)
      );
    }
    if (catLower.includes('marketing') || catLower.includes('growth') || catLower.includes('sales')) {
      return (
        t.skills.some(s => /marketing|growth|seo|social|e-commerce|content|sales|gtm/i.test(s)) ||
        /marketing|growth|e-commerce|seo/i.test(t.headline)
      );
    }
    if (catLower.includes('legal') || catLower.includes('compliance') || catLower.includes('operations')) {
      return (
        t.skills.some(s => /legal|compliance|operations|fintech|security|audit|regulatory/i.test(s)) ||
        /legal|compliance|operations|fintech/i.test(t.headline)
      );
    }
    return true;
  };

  const filteredTalent = useMemo(() => {
    return talentList
      .filter(t => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesName = t.full_name.toLowerCase().includes(q);
          const matchesHeadline = t.headline.toLowerCase().includes(q);
          const matchesSkills = t.skills.some(s => s.toLowerCase().includes(q));
          const matchesBio = t.bio.toLowerCase().includes(q);
          const matchesCountry = t.country_name.toLowerCase().includes(q) || t.city.toLowerCase().includes(q);
          if (!matchesName && !matchesHeadline && !matchesSkills && !matchesBio && !matchesCountry) return false;
        }
        if (selectedCategory !== 'ALL' && !matchesTalentCategory(t, selectedCategory)) return false;
        if (selectedRegion !== 'ALL') {
          const country = AFRICAN_COUNTRIES.find(c => c.name.toLowerCase() === t.country_name.toLowerCase());
          if (!country || country.region !== selectedRegion) return false;
        }
        if (selectedCountry !== 'ALL' && t.country_name.toLowerCase() !== selectedCountry.toLowerCase()) return false;
        if (verifiedOnly && t.verification_status !== 'PROFESSION_VERIFIED') return false;
        if (selectedBadges.length > 0 && !selectedBadges.includes(getTalentBadge(t))) return false;
        if (selectedTimezone !== 'ALL' && !t.timezone.toUpperCase().includes(selectedTimezone)) return false;
        if (talentType === 'AGENCY' && !/studio|agency|labs|collective/i.test(t.headline + ' ' + t.bio)) return false;
        if (talentType === 'INDIVIDUAL' && /studio|agency|collective/i.test(t.headline)) return false;
        if (availableNowOnly && t.availability !== 'Available Now' && t.availability !== 'Full-time') return false;
        if (minSuccessRate > 0 && t.completion_rate < minSuccessRate) return false;
        if (minProjects > 0 && t.completed_projects < minProjects) return false;
        if (
          selectedLanguage !== 'ALL' &&
          !t.languages.some(l => l.toLowerCase().includes(selectedLanguage.toLowerCase()))
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const aPro = a.is_pro || a.is_featured ? 1 : 0;
        const bPro = b.is_pro || b.is_featured ? 1 : 0;
        if (bPro !== aPro) return bPro - aPro;
        if (b.rating !== a.rating) return b.rating - a.rating;
        return b.completed_projects - a.completed_projects;
      });
  }, [
    talentList,
    searchQuery,
    selectedCategory,
    selectedRegion,
    selectedCountry,
    verifiedOnly,
    selectedBadges,
    selectedTimezone,
    talentType,
    availableNowOnly,
    minSuccessRate,
    minProjects,
    selectedLanguage,
  ]);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filteredTalent.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedTalent = useMemo(
    () => filteredTalent.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filteredTalent, safePage]
  );

  const filteredServices = useMemo(() => {
    return servicesList
      .filter(s => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesTitle = s.title.toLowerCase().includes(q);
          const matchesTalent = s.talent_name.toLowerCase().includes(q);
          const matchesSkills = s.skills.some(sk => sk.toLowerCase().includes(q));
          if (!matchesTitle && !matchesTalent && !matchesSkills) return false;
        }
        if (selectedCategory !== 'ALL') {
          const catStandard = resolveCategory(selectedCategory);
          if (s.category !== catStandard && s.category !== selectedCategory) return false;
        }
        if (selectedCountry !== 'ALL' && s.talent_country.toLowerCase() !== selectedCountry.toLowerCase()) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const aTalent = talentList.find(t => t.id === a.talent_id || t.full_name === a.talent_name);
        const bTalent = talentList.find(t => t.id === b.talent_id || t.full_name === b.talent_name);
        const aPro = aTalent?.is_pro || aTalent?.is_featured ? 1 : 0;
        const bPro = bTalent?.is_pro || bTalent?.is_featured ? 1 : 0;
        if (bPro !== aPro) return bPro - aPro;
        return b.talent_rating - a.talent_rating;
      });
  }, [servicesList, talentList, searchQuery, selectedCategory, selectedCountry]);

  const handleReferTalent = (talent: TalentProfile) => {
    setSelectedTalentForRefer(talent);
  };

  const handleReferService = (service: Service) => {
    setSelectedServiceForRefer(service);
    const talent = talentList.find(t => t.id === service.talent_id);
    if (talent) setSelectedTalentForRefer(talent);
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedRegion !== 'ALL' ||
    selectedCountry !== 'ALL' ||
    selectedCategory !== 'ALL' ||
    verifiedOnly ||
    selectedBadges.length > 0 ||
    selectedTimezone !== 'ALL' ||
    talentType !== 'ALL' ||
    availableNowOnly ||
    minSuccessRate > 0 ||
    minProjects > 0 ||
    selectedLanguage !== 'ALL' ||
    maxRateBucket < 10;

  const resetAllFilters = () => {
    setSearchInput('');
    setSearchQuery('');
    setSelectedRegion('ALL');
    setSelectedCountry('ALL');
    setSelectedCategory('ALL');
    setVerifiedOnly(false);
    setSelectedBadges([]);
    setMaxRateBucket(10);
    setSelectedTimezone('ALL');
    setTalentType('ALL');
    setAvailableNowOnly(false);
    setMinSuccessRate(0);
    setMinProjects(0);
    setSelectedLanguage('ALL');
    setPage(1);
  };

  const toggleSection = (key: string) => {
    setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleBadgeFilter = (badge: string) => {
    setPage(1);
    setSelectedBadges(prev => (prev.includes(badge) ? prev.filter(b => b !== badge) : [...prev, badge]));
  };

  return (
    <div className="rf-mp">
      {/* Header */}
      <header className="rf-mp-header">
        <div>
          <h1 className="rf-mp-title">Find talent</h1>
          <p className="rf-mp-subtitle">
            Browse vetted professionals and services across 54 African countries.
          </p>
        </div>

        <div className="rf-mp-tabs" role="tablist" aria-label="Marketplace view">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'TALENT'}
            onClick={() => setActiveTab('TALENT')}
            className={`rf-mp-tab ${activeTab === 'TALENT' ? 'is-active' : ''}`}
          >
            Talent ({filteredTalent.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'SERVICES'}
            onClick={() => setActiveTab('SERVICES')}
            className={`rf-mp-tab ${activeTab === 'SERVICES' ? 'is-active' : ''}`}
          >
            Services ({filteredServices.length})
          </button>
        </div>
      </header>

      {/* Top Search & Category Strip */}
      <section className="rf-mp-toolbar" aria-label="Search and filter marketplace" style={{ marginBottom: '1.35rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <form
            className="rf-mp-search-wrap"
            style={{ flex: '1 1 260px', minWidth: 0 }}
            onSubmit={e => {
              e.preventDefault();
              setSearchQuery(searchInput);
              setPage(1);
            }}
          >
            <Search size={18} className="rf-mp-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="rf-mp-search-input"
              value={searchInput}
              onChange={e => {
                setSearchInput(e.target.value);
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search skills, roles, or names (e.g. Fintech, Node.js, Flutter, Lagos)..."
              aria-label="Search talent or services"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSearchQuery('');
                  setPage(1);
                }}
                className="rf-mp-clear-btn"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </form>

          {activeTab === 'TALENT' && (
            <button
              type="button"
              onClick={() => setShowMobileFilters(v => !v)}
              style={{
                border: '1px solid var(--rf-navy-border)',
                borderRadius: '999px',
                background: showMobileFilters ? 'rgba(16, 138, 0, 0.12)' : 'var(--rf-bg-card)',
                color: '#108a00',
                padding: '0.55rem 1rem',
                fontFamily: 'inherit',
                fontSize: '0.84rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                cursor: 'pointer',
              }}
            >
              <SlidersHorizontal size={15} />
              <span>{showMobileFilters ? 'Hide filters' : 'Filters'}</span>
            </button>
          )}
        </div>

        <div className="rf-mp-chips" role="group" aria-label="Filter by category">
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setPage(1);
              }}
              className={`rf-mp-chip ${selectedCategory === cat ? 'is-active' : ''}`}
            >
              {cat === 'ALL' ? 'All categories' : cat}
            </button>
          ))}
        </div>
      </section>

      {activeTab === 'TALENT' ? (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1.5rem',
            alignItems: 'flex-start',
          }}
        >
          {/* Left Faceted Sidebar */}
          <aside
            aria-label="Talent filters"
            style={{
              flex: '1 1 255px',
              maxWidth: showMobileFilters ? '100%' : '275px',
              minWidth: 'min(100%, 245px)',
              background: 'var(--rf-bg-card)',
              border: '1px solid var(--rf-navy-border)',
              borderRadius: '16px',
              padding: '1.1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
            }}
          >
            {/* 1. Talent Badge */}
            <div style={{ borderBottom: '1px solid var(--rf-navy-border)', paddingBottom: '0.9rem' }}>
              <button
                type="button"
                onClick={() => toggleSection('badge')}
                style={{
                  width: '100%',
                  border: 0,
                  background: 'transparent',
                  padding: 0,
                  color: 'var(--rf-cream)',
                  fontFamily: 'inherit',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                <span>Talent tier</span>
                {openSections.badge ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openSections.badge && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginTop: '0.75rem' }}>
                  {[
                    { label: 'Top Rated Plus', color: '#f472b6' },
                    { label: 'Top Rated', color: '#2563eb' },
                    { label: 'Rising Talent', color: '#16a34a' },
                  ].map(item => {
                    const checked = selectedBadges.includes(item.label);
                    return (
                      <label
                        key={item.label}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.55rem',
                          fontSize: '0.84rem',
                          color: 'var(--rf-cream)',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleBadgeFilter(item.label)}
                          style={{ accentColor: '#108a00', width: '15px', height: '15px' }}
                        />
                        <span
                          style={{
                            width: '17px',
                            height: '17px',
                            borderRadius: '5px',
                            background: item.color,
                            color: '#ffffff',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Award size={11} />
                        </span>
                        <span>{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2. Hourly / Project Rate Histogram */}
            <div style={{ borderBottom: '1px solid var(--rf-navy-border)', paddingBottom: '0.9rem' }}>
              <button
                type="button"
                onClick={() => toggleSection('rate')}
                style={{
                  width: '100%',
                  border: 0,
                  background: 'transparent',
                  padding: 0,
                  color: 'var(--rf-cream)',
                  fontFamily: 'inherit',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                <span>Rate distribution</span>
                {openSections.rate ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openSections.rate && (
                <div style={{ marginTop: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '64px', padding: '0 0.25rem' }}>
                    {RATE_HISTOGRAM.map((val, idx) => (
                      <div
                        key={idx}
                        style={{
                          flex: 1,
                          height: `${val}%`,
                          borderRadius: '3px 3px 0 0',
                          background: idx <= maxRateBucket ? '#108a00' : 'var(--rf-navy-border)',
                          transition: 'background 0.15s ease',
                        }}
                      />
                    ))}
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={maxRateBucket}
                    onChange={e => setMaxRateBucket(Number(e.target.value))}
                    aria-label="Filter maximum rate bucket"
                    style={{ width: '100%', accentColor: '#108a00', cursor: 'pointer' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600, color: 'var(--rf-slate-400)' }}>
                    <span style={{ background: 'var(--rf-bg-deep)', padding: '0.18rem 0.45rem', borderRadius: '6px', border: '1px solid var(--rf-navy-border)' }}>
                      $10
                    </span>
                    <span style={{ background: 'var(--rf-bg-deep)', padding: '0.18rem 0.45rem', borderRadius: '6px', border: '1px solid var(--rf-navy-border)' }}>
                      {maxRateBucket === 10 ? '$100+' : `$${maxRateBucket * 10}`}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Location (54 African Countries & Regions) */}
            <div style={{ borderBottom: '1px solid var(--rf-navy-border)', paddingBottom: '0.9rem' }}>
              <button
                type="button"
                onClick={() => toggleSection('location')}
                style={{
                  width: '100%',
                  border: 0,
                  background: 'transparent',
                  padding: 0,
                  color: 'var(--rf-cream)',
                  fontFamily: 'inherit',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                <span>Location (54 nations)</span>
                {openSections.location ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openSections.location && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginTop: '0.75rem' }}>
                  <select
                    aria-label="Filter by region"
                    className="rf-mp-select"
                    style={{ width: '100%' }}
                    value={selectedRegion}
                    onChange={e => {
                      setSelectedRegion(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="ALL">All regions</option>
                    {REGIONS.map(r => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Filter by country"
                    className="rf-mp-select"
                    style={{ width: '100%' }}
                    value={selectedCountry}
                    onChange={e => {
                      setSelectedCountry(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="ALL">All 54 countries</option>
                    {AFRICAN_COUNTRIES.map(c => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* 4. Talent time zones */}
            <div style={{ borderBottom: '1px solid var(--rf-navy-border)', paddingBottom: '0.9rem' }}>
              <button
                type="button"
                onClick={() => toggleSection('timezone')}
                style={{
                  width: '100%',
                  border: 0,
                  background: 'transparent',
                  padding: 0,
                  color: 'var(--rf-cream)',
                  fontFamily: 'inherit',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                <span>Talent time zones</span>
                {openSections.timezone ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openSections.timezone && (
                <div style={{ marginTop: '0.75rem' }}>
                  <select
                    aria-label="Filter by time zone"
                    className="rf-mp-select"
                    style={{ width: '100%' }}
                    value={selectedTimezone}
                    onChange={e => {
                      setSelectedTimezone(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="ALL">Select talent time zones</option>
                    <option value="GMT">GMT (UTC+0)</option>
                    <option value="WAT">WAT (UTC+1)</option>
                    <option value="CAT">CAT (UTC+2)</option>
                    <option value="EAT">EAT (UTC+3)</option>
                  </select>
                </div>
              )}
            </div>

            {/* 5. Talent type & verification */}
            <div style={{ borderBottom: '1px solid var(--rf-navy-border)', paddingBottom: '0.9rem' }}>
              <button
                type="button"
                onClick={() => toggleSection('type')}
                style={{
                  width: '100%',
                  border: 0,
                  background: 'transparent',
                  padding: 0,
                  color: 'var(--rf-cream)',
                  fontFamily: 'inherit',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                <span>Talent type</span>
                {openSections.type ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openSections.type && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem', fontSize: '0.84rem' }}>
                  {[
                    { id: 'ALL', label: 'Talent & Agencies' },
                    { id: 'INDIVIDUAL', label: 'Individual Talent' },
                    { id: 'AGENCY', label: 'Agencies' },
                  ].map(opt => (
                    <label key={opt.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="rf-talent-type"
                        checked={talentType === opt.id}
                        onChange={() => {
                          setTalentType(opt.id as 'ALL' | 'INDIVIDUAL' | 'AGENCY');
                          setPage(1);
                        }}
                        style={{ accentColor: '#108a00' }}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}

                  <div style={{ height: '1px', background: 'var(--rf-navy-border)', margin: '0.25rem 0' }} />

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={verifiedOnly}
                      onChange={() => {
                        setVerifiedOnly(v => !v);
                        setPage(1);
                      }}
                      style={{ accentColor: '#108a00' }}
                    />
                    <span>ID &amp; Profession verified</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={availableNowOnly}
                      onChange={() => {
                        setAvailableNowOnly(v => !v);
                        setPage(1);
                      }}
                      style={{ accentColor: '#108a00' }}
                    />
                    <span>Available now</span>
                  </label>
                </div>
              )}
            </div>

            {/* 6. Job success */}
            <div style={{ borderBottom: '1px solid var(--rf-navy-border)', paddingBottom: '0.9rem' }}>
              <button
                type="button"
                onClick={() => toggleSection('success')}
                style={{
                  width: '100%',
                  border: 0,
                  background: 'transparent',
                  padding: 0,
                  color: 'var(--rf-cream)',
                  fontFamily: 'inherit',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                <span>Job success</span>
                {openSections.success ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openSections.success && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginTop: '0.65rem', fontSize: '0.84rem' }}>
                  {[
                    { val: 0, label: 'Any job success' },
                    { val: 90, label: '90% & up' },
                    { val: 98, label: '98% & up' },
                  ].map(opt => (
                    <label key={opt.val} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="rf-job-success"
                        checked={minSuccessRate === opt.val}
                        onChange={() => {
                          setMinSuccessRate(opt.val);
                          setPage(1);
                        }}
                        style={{ accentColor: '#108a00' }}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* 7. Completed projects */}
            <div style={{ borderBottom: '1px solid var(--rf-navy-border)', paddingBottom: '0.9rem' }}>
              <button
                type="button"
                onClick={() => toggleSection('projects')}
                style={{
                  width: '100%',
                  border: 0,
                  background: 'transparent',
                  padding: 0,
                  color: 'var(--rf-cream)',
                  fontFamily: 'inherit',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                <span>Completed projects</span>
                {openSections.projects ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openSections.projects && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginTop: '0.65rem', fontSize: '0.84rem' }}>
                  {[
                    { val: 0, label: 'Any experience' },
                    { val: 5, label: '5+ projects' },
                    { val: 20, label: '20+ projects' },
                  ].map(opt => (
                    <label key={opt.val} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="rf-min-projects"
                        checked={minProjects === opt.val}
                        onChange={() => {
                          setMinProjects(opt.val);
                          setPage(1);
                        }}
                        style={{ accentColor: '#108a00' }}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* 8. Languages */}
            <div>
              <button
                type="button"
                onClick={() => toggleSection('languages')}
                style={{
                  width: '100%',
                  border: 0,
                  background: 'transparent',
                  padding: 0,
                  color: 'var(--rf-cream)',
                  fontFamily: 'inherit',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                <span>Languages</span>
                {openSections.languages ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openSections.languages && (
                <div style={{ marginTop: '0.65rem' }}>
                  <select
                    aria-label="Filter by language"
                    className="rf-mp-select"
                    style={{ width: '100%' }}
                    value={selectedLanguage}
                    onChange={e => {
                      setSelectedLanguage(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="ALL">All languages</option>
                    <option value="English">English</option>
                    <option value="French">French</option>
                    <option value="Arabic">Arabic</option>
                    <option value="Swahili">Swahili</option>
                  </select>
                </div>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                style={{
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: '999px',
                  background: 'transparent',
                  color: '#108a00',
                  padding: '0.45rem 0.85rem',
                  fontFamily: 'inherit',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Reset all filters
              </button>
            )}
          </aside>

          {/* Right Results Column */}
          <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Top Controls Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  {filteredTalent.length} vetted talent found
                </span>
                {selectedCountry !== 'ALL' && (
                  <span
                    style={{
                      fontSize: '0.76rem',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '999px',
                      background: 'rgba(16, 138, 0, 0.12)',
                      color: '#108a00',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    {selectedCountry}
                    <button
                      type="button"
                      onClick={() => setSelectedCountry('ALL')}
                      style={{ border: 0, background: 'transparent', padding: 0, color: 'inherit', cursor: 'pointer', display: 'inline-flex' }}
                    >
                      <X size={12} />
                    </button>
                  </span>
                )}
              </div>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: 'var(--rf-bg-card)', border: '1px solid var(--rf-navy-border)', borderRadius: '10px', padding: '0.2rem' }}>
                <button
                  type="button"
                  aria-label="List view"
                  onClick={() => setViewMode('LIST')}
                  style={{
                    border: 0,
                    borderRadius: '7px',
                    background: viewMode === 'LIST' ? 'var(--rf-bg-deep)' : 'transparent',
                    color: viewMode === 'LIST' ? '#108a00' : 'var(--rf-slate-400)',
                    padding: '0.35rem 0.55rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <List size={15} />
                  <span>List</span>
                </button>
                <button
                  type="button"
                  aria-label="Grid view"
                  onClick={() => setViewMode('GRID')}
                  style={{
                    border: 0,
                    borderRadius: '7px',
                    background: viewMode === 'GRID' ? 'var(--rf-bg-deep)' : 'transparent',
                    color: viewMode === 'GRID' ? '#108a00' : 'var(--rf-slate-400)',
                    padding: '0.35rem 0.55rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <LayoutGrid size={15} />
                  <span>Grid</span>
                </button>
              </div>
            </div>

            {pagedTalent.length > 0 ? (
              viewMode === 'GRID' ? (
                <div className="rf-grid-cards">
                  {pagedTalent.map(talent => (
                    <TalentCard
                      key={talent.id}
                      talent={talent}
                      onSelect={onSelectTalent}
                      onRefer={handleReferTalent}
                    />
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {pagedTalent.map(talent => {
                    const badge = getTalentBadge(talent);
                    const badgeColor =
                      badge === 'Top Rated Plus' ? '#f472b6' : badge === 'Top Rated' ? '#2563eb' : '#16a34a';
                    const isSaved = savedIds.includes(talent.id);
                    const isInvited = invitedIds.includes(talent.id);
                    const isVerified = talent.verification_status === 'PROFESSION_VERIFIED';

                    return (
                      <div
                        key={talent.id}
                        style={{
                          background: 'var(--rf-bg-card)',
                          border: '1px solid var(--rf-navy-border)',
                          borderRadius: '16px',
                          padding: '1.25rem',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.85rem',
                          minWidth: 0,
                        }}
                      >
                        {/* Top Row: Avatar + Identity + Action Buttons */}
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.85rem' }}>
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem', flex: '1 1 260px', minWidth: 0 }}>
                            <div style={{ position: 'relative', flexShrink: 0 }}>
                              <div
                                style={{
                                  width: '54px',
                                  height: '54px',
                                  borderRadius: '50%',
                                  background: '#ecfdf5',
                                  color: '#108a00',
                                  fontWeight: 700,
                                  fontSize: '1rem',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  overflow: 'hidden',
                                }}
                              >
                                {talent.avatar_url ? (
                                  <img
                                    src={talent.avatar_url}
                                    alt={talent.full_name}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                  />
                                ) : (
                                  talent.full_name.charAt(0).toUpperCase()
                                )}
                              </div>
                              <span
                                style={{
                                  position: 'absolute',
                                  top: '1px',
                                  left: '1px',
                                  width: '11px',
                                  height: '11px',
                                  borderRadius: '50%',
                                  background: '#10b981',
                                  border: '2px solid var(--rf-bg-card)',
                                }}
                              />
                              <span
                                title={badge}
                                style={{
                                  position: 'absolute',
                                  bottom: '-1px',
                                  right: '-2px',
                                  width: '19px',
                                  height: '19px',
                                  borderRadius: '50%',
                                  background: badgeColor,
                                  color: '#ffffff',
                                  border: '2px solid var(--rf-bg-card)',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                <Award size={10} />
                              </span>
                            </div>

                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.45rem' }}>
                                <button
                                  type="button"
                                  onClick={() => onSelectTalent(talent)}
                                  style={{
                                    border: 0,
                                    background: 'transparent',
                                    padding: 0,
                                    fontFamily: 'inherit',
                                    fontSize: '0.96rem',
                                    fontWeight: 600,
                                    color: 'var(--rf-cream)',
                                    cursor: 'pointer',
                                  }}
                                >
                                  {talent.full_name}
                                </button>
                                {isVerified && <CheckCircle2 size={15} color="#108a00" />}
                                {(talent.is_pro || talent.is_featured) && (
                                  <span
                                    style={{
                                      fontSize: '0.68rem',
                                      fontWeight: 700,
                                      padding: '0.12rem 0.45rem',
                                      borderRadius: '999px',
                                      background: 'rgba(16, 138, 0, 0.14)',
                                      color: '#108a00',
                                    }}
                                  >
                                    Pro
                                  </span>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => onSelectTalent(talent)}
                                style={{
                                  border: 0,
                                  background: 'transparent',
                                  padding: 0,
                                  marginTop: '0.18rem',
                                  textAlign: 'left',
                                  fontFamily: 'inherit',
                                  fontSize: '1.02rem',
                                  fontWeight: 600,
                                  color: 'var(--rf-cream)',
                                  cursor: 'pointer',
                                  lineHeight: 1.35,
                                }}
                              >
                                {talent.headline}
                              </button>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem', fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>
                                <CountryFlag countryIsoOrName={talent.country_name} showName={false} />
                                <span>
                                  {talent.city ? `${talent.city}, ` : ''}
                                  {talent.country_name}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                            <button
                              type="button"
                              aria-label={isSaved ? 'Remove from saved talent' : 'Save talent'}
                              onClick={() =>
                                setSavedIds(prev =>
                                  prev.includes(talent.id) ? prev.filter(id => id !== talent.id) : [...prev, talent.id]
                                )
                              }
                              style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                border: '1px solid var(--rf-navy-border)',
                                background: 'transparent',
                                color: isSaved ? '#ef4444' : '#108a00',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <Heart size={16} fill={isSaved ? '#ef4444' : 'none'} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleReferTalent(talent)}
                              style={{
                                border: '1px solid var(--rf-navy-border)',
                                borderRadius: '999px',
                                background: 'transparent',
                                color: 'var(--rf-cream)',
                                padding: '0.48rem 0.9rem',
                                fontFamily: 'inherit',
                                fontSize: '0.82rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              Refer
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setInvitedIds(prev => (prev.includes(talent.id) ? prev : [...prev, talent.id]));
                                onSelectTalent(talent);
                              }}
                              style={{
                                border: 0,
                                borderRadius: '999px',
                                background: '#108a00',
                                color: '#ffffff',
                                padding: '0.5rem 1.15rem',
                                fontFamily: 'inherit',
                                fontSize: '0.84rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              {isInvited ? 'View / Hire' : 'Hire / Invite'}
                            </button>
                          </div>
                        </div>

                        {/* Metrics Row */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '1rem',
                            fontSize: '0.84rem',
                            color: 'var(--rf-slate-400)',
                          }}
                        >
                          <span style={{ fontWeight: 700, color: 'var(--rf-cream)' }}>
                            From {formatLocalizedMoney(talent.starting_price, currentUser?.country)}
                          </span>

                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--rf-cream)', fontWeight: 500 }}>
                            <ShieldCheck size={15} color="#2563eb" />
                            <span>{talent.completion_rate}% Job Success</span>
                          </span>

                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Briefcase size={14} />
                            <span>{talent.completed_projects} projects</span>
                          </span>

                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--rf-cream)', fontWeight: 600 }}>
                            <Star size={14} fill="#eab308" color="#eab308" />
                            <span>{talent.rating}</span>
                            <span style={{ color: 'var(--rf-slate-400)', fontWeight: 400 }}>({talent.reviews_count})</span>
                          </span>

                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Zap size={13} color="#108a00" />
                            <span>{talent.availability}</span>
                          </span>

                          {talent.response_time && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Clock size={13} />
                              <span>{talent.response_time}</span>
                            </span>
                          )}
                        </div>

                        {/* Skill Pills */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                          {talent.skills.slice(0, 6).map(skill => (
                            <span
                              key={skill}
                              style={{
                                fontSize: '0.76rem',
                                padding: '0.24rem 0.65rem',
                                borderRadius: '999px',
                                background: 'var(--rf-bg-deep)',
                                border: '1px solid var(--rf-navy-border)',
                                color: 'var(--rf-cream)',
                              }}
                            >
                              {skill}
                            </span>
                          ))}
                          {talent.skills.length > 6 && (
                            <span
                              style={{
                                fontSize: '0.76rem',
                                padding: '0.24rem 0.6rem',
                                borderRadius: '999px',
                                background: 'var(--rf-bg-deep)',
                                border: '1px solid var(--rf-navy-border)',
                                color: 'var(--rf-slate-400)',
                                fontWeight: 600,
                              }}
                            >
                              +{talent.skills.length - 6}
                            </span>
                          )}
                        </div>

                        {/* Bio */}
                        <p
                          style={{
                            margin: 0,
                            fontSize: '0.86rem',
                            lineHeight: 1.5,
                            color: 'var(--rf-slate-400)',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {talent.bio}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )
            ) : (
              <div className="rf-mp-empty">
                <h3>No talent matches your filters</h3>
                <p>Try broadening your search or clearing your category and location filters.</p>
                <button type="button" onClick={resetAllFilters} className="rf-btn rf-btn-secondary">
                  Reset filters
                </button>
              </div>
            )}

            {/* Pagination */}
            {filteredTalent.length > pageSize && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  paddingTop: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={safePage <= 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    border: '1px solid var(--rf-navy-border)',
                    background: 'var(--rf-bg-card)',
                    color: 'var(--rf-cream)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
                    opacity: safePage <= 1 ? 0.45 : 1,
                  }}
                >
                  <ChevronLeft size={16} />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(pNum => (
                  <button
                    key={pNum}
                    type="button"
                    onClick={() => setPage(pNum)}
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      border: pNum === safePage ? '1px solid #108a00' : '1px solid transparent',
                      background: pNum === safePage ? 'rgba(16, 138, 0, 0.14)' : 'transparent',
                      color: pNum === safePage ? '#108a00' : 'var(--rf-cream)',
                      fontFamily: 'inherit',
                      fontSize: '0.86rem',
                      fontWeight: pNum === safePage ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {pNum}
                  </button>
                ))}

                <button
                  type="button"
                  aria-label="Next page"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    border: '1px solid var(--rf-navy-border)',
                    background: 'var(--rf-bg-card)',
                    color: 'var(--rf-cream)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
                    opacity: safePage >= totalPages ? 0.45 : 1,
                  }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      ) : filteredServices.length > 0 ? (
        <div className="rf-grid-cards">
          {filteredServices.map(service => (
            <ServiceCard
              key={service.id}
              service={service}
              onSelect={onSelectService}
              onRefer={handleReferService}
            />
          ))}
        </div>
      ) : (
        <div className="rf-mp-empty">
          <h3>No services match your filters</h3>
          <p>Try broadening your search or clearing your category and location filters.</p>
          <button type="button" onClick={resetAllFilters} className="rf-btn rf-btn-secondary">
            Reset filters
          </button>
        </div>
      )}

      {/* Refer Modal */}
      {selectedTalentForRefer && (
        <ReferModal
          talent={selectedTalentForRefer}
          service={selectedServiceForRefer || undefined}
          onClose={() => {
            setSelectedTalentForRefer(null);
            setSelectedServiceForRefer(null);
          }}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
};
