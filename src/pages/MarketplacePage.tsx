import React, { useState, useMemo } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { TalentCard } from '../components/marketplace/TalentCard';
import { ServiceCard } from '../components/marketplace/ServiceCard';
import { ReferModal } from '../components/referral/ReferModal';
import { TalentProfile, Service, AfricanRegion } from '../types';
import { REGIONS, AFRICAN_COUNTRIES } from '../data/countries';
import '../styles/marketplace.css';
import {
  CheckCircle2,
  Search,
  X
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
  'Engineering': 'Development & Tech',
  'Development & Tech': 'Development & Tech',
  'AI & Data': 'AI & Data Science',
  'AI & Data Science': 'AI & Data Science',
  'Design & Creative': 'Design & Creative',
  'Design & UI/UX': 'Design & Creative',
  'Growth & Marketing': 'Marketing & Sales',
  'Marketing & Sales': 'Marketing & Sales',
  'Legal & Operations': 'Legal & Compliance',
  'Legal & Compliance': 'Legal & Compliance'
};

export const MarketplacePage: React.FC<MarketplacePageProps> = ({
  onNavigate,
  onSelectTalent,
  onSelectService,
  initialQuery = '',
  initialCategory = '',
  initialType = ''
}) => {
  const { talentList, servicesList } = useMarketplace();

  const resolveCategory = (cat: string) => {
    if (!cat || cat === 'ALL') return 'ALL';
    const decoded = decodeURIComponent(cat).trim();
    return CATEGORY_MAP[decoded] || decoded || 'ALL';
  };

  const [activeTab, setActiveTab] = useState<'TALENT' | 'SERVICES'>(() => {
    return initialType?.toLowerCase() === 'services' ? 'SERVICES' : 'TALENT';
  });
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');
  const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>(() => resolveCategory(initialCategory));
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const [selectedTalentForRefer, setSelectedTalentForRefer] = useState<TalentProfile | null>(null);
  const [selectedServiceForRefer, setSelectedServiceForRefer] = useState<Service | null>(null);

  // Sync category or tab if query params change
  React.useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(resolveCategory(initialCategory));
    }
  }, [initialCategory]);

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
    'Legal & Compliance'
  ];

  // Helper to check if talent skills/headline match category
  const matchesTalentCategory = (t: TalentProfile, cat: string) => {
    if (cat === 'ALL') return true;
    const catLower = cat.toLowerCase();
    if (catLower.includes('development') || catLower.includes('tech') || catLower.includes('engineering')) {
      return t.skills.some(s => /code|developer|full stack|backend|frontend|node|go|react|mobile|flutter|swift|ios|devops|cloud|cybersecurity|architect/i.test(s)) ||
        /engineer|developer|architect|full stack|devops|mobile/i.test(t.headline);
    }
    if (catLower.includes('ai') || catLower.includes('data')) {
      return t.skills.some(s => /ai|data|machine learning|python|nlp|analytics|pytorch|intelligence|fraud/i.test(s)) ||
        /ai|data|machine learning|intelligence/i.test(t.headline);
    }
    if (catLower.includes('design') || catLower.includes('creative')) {
      return t.skills.some(s => /design|ui|ux|figma|brand|typography|art|visual|creative/i.test(s)) ||
        /design|ui|ux|creative|art/i.test(t.headline);
    }
    if (catLower.includes('marketing') || catLower.includes('growth') || catLower.includes('sales')) {
      return t.skills.some(s => /marketing|growth|seo|social|e-commerce|content|sales|gtm/i.test(s)) ||
        /marketing|growth|e-commerce|seo/i.test(t.headline);
    }
    if (catLower.includes('legal') || catLower.includes('compliance') || catLower.includes('operations')) {
      return t.skills.some(s => /legal|compliance|operations|fintech|security|audit|regulatory/i.test(s)) ||
        /legal|compliance|operations|fintech/i.test(t.headline);
    }
    return true;
  };

  // Filter Logic
  const filteredTalent = useMemo(() => {
    return talentList.filter(t => {
      // Query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = t.full_name.toLowerCase().includes(q);
        const matchesHeadline = t.headline.toLowerCase().includes(q);
        const matchesSkills = t.skills.some(s => s.toLowerCase().includes(q));
        const matchesBio = t.bio.toLowerCase().includes(q);
        if (!matchesName && !matchesHeadline && !matchesSkills && !matchesBio) return false;
      }
      // Category filter
      if (selectedCategory !== 'ALL' && !matchesTalentCategory(t, selectedCategory)) {
        return false;
      }
      // Region filter
      if (selectedRegion !== 'ALL') {
        const country = AFRICAN_COUNTRIES.find(c => c.name.toLowerCase() === t.country_name.toLowerCase());
        if (!country || country.region !== selectedRegion) return false;
      }
      // Country filter
      if (selectedCountry !== 'ALL') {
        if (t.country_name.toLowerCase() !== selectedCountry.toLowerCase()) return false;
      }
      // Verified only
      if (verifiedOnly && t.verification_status !== 'PROFESSION_VERIFIED') {
        return false;
      }
      return true;
    }).sort((a, b) => {
      // 1. Talents enrolled in Featured Talent Pro strictly rank first
      const aPro = (a.is_pro || a.is_featured) ? 1 : 0;
      const bPro = (b.is_pro || b.is_featured) ? 1 : 0;
      if (bPro !== aPro) return bPro - aPro;
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.completed_projects - a.completed_projects;
    });
  }, [talentList, searchQuery, selectedCategory, selectedRegion, selectedCountry, verifiedOnly]);

  const filteredServices = useMemo(() => {
    return servicesList.filter(s => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = s.title.toLowerCase().includes(q);
        const matchesTalent = s.talent_name.toLowerCase().includes(q);
        const matchesSkills = s.skills.some(sk => sk.toLowerCase().includes(q));
        if (!matchesTitle && !matchesTalent && !matchesSkills) return false;
      }
      if (selectedCategory !== 'ALL') {
        const catStandard = resolveCategory(selectedCategory);
        if (s.category !== catStandard && s.category !== selectedCategory) {
          return false;
        }
      }
      if (selectedCountry !== 'ALL' && s.talent_country.toLowerCase() !== selectedCountry.toLowerCase()) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      const aTalent = talentList.find(t => t.id === a.talent_id || t.full_name === a.talent_name);
      const bTalent = talentList.find(t => t.id === b.talent_id || t.full_name === b.talent_name);
      const aPro = (aTalent?.is_pro || aTalent?.is_featured) ? 1 : 0;
      const bPro = (bTalent?.is_pro || bTalent?.is_featured) ? 1 : 0;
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
    verifiedOnly;

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedRegion('ALL');
    setSelectedCountry('ALL');
    setSelectedCategory('ALL');
    setVerifiedOnly(false);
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

      {/* Search, Category Chips & Filters */}
      <section className="rf-mp-toolbar" aria-label="Search and filter marketplace">
        <div className="rf-mp-search-wrap">
          <Search size={18} className="rf-mp-search-icon" aria-hidden="true" />
          <input
            type="text"
            className="rf-mp-search-input"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search skills, roles, or names (e.g. Fintech, Node.js, Flutter, Cairo)..."
            aria-label="Search talent or services"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="rf-mp-clear-btn"
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="rf-mp-chips" role="group" aria-label="Filter by category">
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rf-mp-chip ${selectedCategory === cat ? 'is-active' : ''}`}
            >
              {cat === 'ALL' ? 'All categories' : cat}
            </button>
          ))}
        </div>

        <div className="rf-mp-filters">
          <select
            aria-label="Filter by region"
            className="rf-mp-select"
            value={selectedRegion}
            onChange={e => setSelectedRegion(e.target.value)}
          >
            <option value="ALL">All regions</option>
            {REGIONS.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>

          <select
            aria-label="Filter by country"
            className="rf-mp-select"
            value={selectedCountry}
            onChange={e => setSelectedCountry(e.target.value)}
          >
            <option value="ALL">All 54 countries</option>
            {AFRICAN_COUNTRIES.map(c => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setVerifiedOnly(v => !v)}
            aria-pressed={verifiedOnly}
            className={`rf-mp-toggle ${verifiedOnly ? 'is-active' : ''}`}
          >
            <CheckCircle2 size={14} />
            <span>Verified only</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="rf-mp-reset"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Grid Results */}
      {activeTab === 'TALENT' ? (
        filteredTalent.length > 0 ? (
          <div className="rf-grid-cards">
            {filteredTalent.map(talent => (
              <TalentCard
                key={talent.id}
                talent={talent}
                onSelect={onSelectTalent}
                onRefer={handleReferTalent}
              />
            ))}
          </div>
        ) : (
          <div className="rf-mp-empty">
            <h3>No talent matches your filters</h3>
            <p>
              Try broadening your search or clearing your category and location filters.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="rf-btn rf-btn-secondary"
            >
              Reset filters
            </button>
          </div>
        )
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
          <p>
            Try broadening your search or clearing your category and location filters.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="rf-btn rf-btn-secondary"
          >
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
