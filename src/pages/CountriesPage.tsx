import React, { useState } from 'react';
import { AFRICAN_COUNTRIES, REGIONS } from '../data/countries';
import { useMarketplace } from '../context/MarketplaceContext';
import { CountryFlag } from '../components/common/CountryFlag';
import { TalentCard } from '../components/marketplace/TalentCard';
import { ServiceCard } from '../components/marketplace/ServiceCard';
import { ReferModal } from '../components/referral/ReferModal';
import { TalentProfile, Service } from '../types';
import {
  Globe2,
  Search,
  CheckCircle2,
  ArrowLeft,
  Wallet,
  ShieldCheck,
  Users
} from 'lucide-react';
import '../styles/info-pages.css';

interface CountriesPageProps {
  countryId?: string;
  onNavigate: (path: string) => void;
  onSelectTalent: (talent: TalentProfile) => void;
  onSelectService: (service: Service) => void;
}

export const CountriesPage: React.FC<CountriesPageProps> = ({
  countryId,
  onNavigate,
  onSelectTalent,
  onSelectService
}) => {
  const { talentList, servicesList } = useMarketplace();

  const [searchFilter, setSearchFilter] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');

  const [selectedTalentForRefer, setSelectedTalentForRefer] = useState<TalentProfile | null>(null);
  const [selectedServiceForRefer, setSelectedServiceForRefer] = useState<Service | null>(null);

  const activeCountry = countryId
    ? AFRICAN_COUNTRIES.find(
        (c) => c.id === countryId.toLowerCase() || c.iso_code.toLowerCase() === countryId.toLowerCase()
      )
    : null;

  const filteredCountries = AFRICAN_COUNTRIES.filter((c) => {
    if (selectedRegion !== 'ALL' && c.region !== selectedRegion) return false;
    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.iso_code.toLowerCase().includes(q) ||
        c.currency_code.toLowerCase().includes(q) ||
        c.popular_cities.some((city) => city.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const countryTalent = activeCountry
    ? talentList
        .filter((t) => t.country_name.toLowerCase() === activeCountry.name.toLowerCase() || t.country_id === activeCountry.id)
        .sort((a, b) => {
          const aPro = a.is_pro || a.is_featured ? 1 : 0;
          const bPro = b.is_pro || b.is_featured ? 1 : 0;
          if (bPro !== aPro) return bPro - aPro;
          if (b.rating !== a.rating) return b.rating - a.rating;
          return b.completed_projects - a.completed_projects;
        })
    : [];

  const countryServices = activeCountry
    ? servicesList
        .filter((s) => s.talent_country.toLowerCase() === activeCountry.name.toLowerCase())
        .sort((a, b) => {
          const aTalent = talentList.find((t) => t.id === a.talent_id || t.full_name === a.talent_name);
          const bTalent = talentList.find((t) => t.id === b.talent_id || t.full_name === b.talent_name);
          const aPro = aTalent?.is_pro || aTalent?.is_featured ? 1 : 0;
          const bPro = bTalent?.is_pro || bTalent?.is_featured ? 1 : 0;
          if (bPro !== aPro) return bPro - aPro;
          return b.talent_rating - a.talent_rating;
        })
    : [];

  // Individual Country Hub View
  if (activeCountry) {
    return (
      <div className="rfi-page">
        <div className="rfi-container" style={{ paddingTop: '2rem' }}>
          <button
            type="button"
            onClick={() => onNavigate('/countries')}
            className="rf-btn rf-btn-ghost rf-btn-sm"
            style={{ gap: '0.375rem', marginBottom: '1.25rem', color: 'var(--rf-slate-300)', paddingLeft: 0 }}
          >
            <ArrowLeft size={16} /> Back to all 54 countries
          </button>

          <div className="rfi-country-hero">
            <div style={{ flex: '1 1 320px', minWidth: 0 }}>
              <span className="rfi-eyebrow">{activeCountry.region}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <CountryFlag countryIsoOrName={activeCountry.name} />
                <h1 className="rfi-h1" style={{ margin: 0 }}>{activeCountry.name}</h1>
              </div>
              <p className="rfi-lead">
                Hire verified {activeCountry.name} professionals or earn 10% referral rewards with Trust Vault escrow and
                local currency support.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', fontSize: '0.84rem', color: 'var(--rf-slate-300)', marginTop: '1.25rem' }}>
                <span>Currency: <strong style={{ color: 'var(--rf-cream)' }}>{activeCountry.currency_code} ({activeCountry.currency_symbol})</strong></span>
                <span>Dial code: <strong style={{ color: 'var(--rf-cream)' }}>{activeCountry.country_code}</strong></span>
                <span>Timezone: <strong style={{ color: 'var(--rf-cream)' }}>{activeCountry.timezone}</strong></span>
                <span>Hubs: <strong style={{ color: 'var(--rf-cream)' }}>{activeCountry.popular_cities.join(', ')}</strong></span>
              </div>
            </div>

            <div className="rfi-country-caps">
              <div style={{ fontSize: '0.72rem', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--rf-slate-300)', marginBottom: '0.75rem' }}>
                Local capabilities
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.84rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: activeCountry.payment_availability ? '#14A800' : 'var(--rf-slate-300)' }}>
                  <CheckCircle2 size={15} />
                  <span>Protected payments: {activeCountry.payment_availability ? 'Active' : 'Coming soon'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: activeCountry.payout_availability ? '#14A800' : 'var(--rf-slate-300)' }}>
                  <CheckCircle2 size={15} />
                  <span>Direct payouts: {activeCountry.payout_availability ? 'Active' : 'In enablement'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: activeCountry.verification_availability ? '#14A800' : 'var(--rf-slate-300)' }}>
                  <CheckCircle2 size={15} />
                  <span>ID verification: {activeCountry.verification_availability ? 'Supported' : 'Manual review'}</span>
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '3rem' }}>
            <h2 className="rfi-h2" style={{ marginBottom: '1.25rem' }}>
              Professionals in {activeCountry.name} ({countryTalent.length})
            </h2>
            {countryTalent.length > 0 ? (
              <div className="rf-grid-cards">
                {countryTalent.map((talent) => (
                  <TalentCard
                    key={talent.id}
                    talent={talent}
                    onSelect={onSelectTalent}
                    onRefer={(t) => setSelectedTalentForRefer(t)}
                  />
                ))}
              </div>
            ) : (
              <div className="rfi-notice-card" style={{ textAlign: 'center' }}>
                <p>No registered talent in {activeCountry.name} yet. Be the first to join or refer a professional.</p>
              </div>
            )}
          </div>

          {countryServices.length > 0 && (
            <div style={{ marginBottom: '3rem' }}>
              <h2 className="rfi-h2" style={{ marginBottom: '1.25rem' }}>
                Featured services from {activeCountry.name}
              </h2>
              <div className="rf-grid-cards">
                {countryServices.map((srv) => (
                  <ServiceCard
                    key={srv.id}
                    service={srv}
                    onSelect={onSelectService}
                    onRefer={(s) => {
                      setSelectedServiceForRefer(s);
                      const t = talentList.find((item) => item.id === s.talent_id);
                      if (t) setSelectedTalentForRefer(t);
                    }}
                  />
                ))}
              </div>
            </div>
          )}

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
      </div>
    );
  }

  // All 54 Countries Directory
  return (
    <div className="rfi-page">
      <section className="rfi-hero" style={{ paddingBottom: '2.25rem' }}>
        <div className="rfi-container">
          <span className="rfi-eyebrow">
            <Globe2 size={14} />
            54 African countries hub
          </span>
          <h1 className="rfi-h1">
            One network across <span className="rfi-accent">54 African markets</span>
          </h1>
          <p className="rfi-lead">
            Explore local currencies, regional hubs, and payment availability across the continent. Click any country to
            browse talent and services.
          </p>
        </div>
      </section>

      <div className="rfi-container">
        {/* Stats */}
        <div className="rfi-stats">
          <div className="rfi-stat">
            <span className="rfi-stat-icon"><Globe2 size={18} /></span>
            <div>
              <div className="rfi-stat-val">54</div>
              <div className="rfi-stat-lbl">African countries</div>
            </div>
          </div>
          <div className="rfi-stat">
            <span className="rfi-stat-icon"><Wallet size={18} /></span>
            <div>
              <div className="rfi-stat-val">40+</div>
              <div className="rfi-stat-lbl">Local currencies</div>
            </div>
          </div>
          <div className="rfi-stat">
            <span className="rfi-stat-icon"><ShieldCheck size={18} /></span>
            <div>
              <div className="rfi-stat-val">100%</div>
              <div className="rfi-stat-lbl">Trust Vault protected</div>
            </div>
          </div>
          <div className="rfi-stat">
            <span className="rfi-stat-icon"><Users size={18} /></span>
            <div>
              <div className="rfi-stat-val">5</div>
              <div className="rfi-stat-lbl">Regional hubs</div>
            </div>
          </div>
        </div>

        {/* Search & Region Filter */}
        <div className="rfi-filter-bar">
          <div className="rfi-search-box">
            <Search size={16} color="var(--rf-slate-400)" />
            <input
              type="text"
              className="rf-bare-input"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search country, currency, or city..."
              aria-label="Search African countries"
            />
          </div>

          <div className="rfi-pills">
            <button
              type="button"
              onClick={() => setSelectedRegion('ALL')}
              className={`rfi-pill ${selectedRegion === 'ALL' ? 'is-active' : ''}`}
            >
              All ({AFRICAN_COUNTRIES.length})
            </button>
            {REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRegion(r)}
                className={`rfi-pill ${selectedRegion === r ? 'is-active' : ''}`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Country Cards */}
        <div className="rfi-countries-grid">
          {filteredCountries.map((country) => (
            <div
              key={country.id}
              role="button"
              tabIndex={0}
              onClick={() => onNavigate(`/countries/${country.id}`)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onNavigate(`/countries/${country.id}`);
                }
              }}
              className="rfi-country-card"
            >
              <div className="rfi-country-top">
                <div className="rfi-country-id">
                  <CountryFlag countryIsoOrName={country.name} />
                  <div>
                    <div className="rfi-country-name">{country.name}</div>
                    <div className="rfi-country-region">{country.region}</div>
                  </div>
                </div>
                <span className="rfi-status-pill">
                  {country.status === 'FULLY_OPERATIONAL'
                    ? 'Active'
                    : country.status === 'PAYMENTS_ENABLED'
                    ? 'Payments'
                    : 'Marketplace'}
                </span>
              </div>

              <div className="rfi-country-meta">
                <div>Currency: <strong style={{ color: 'var(--rf-cream)' }}>{country.currency_code} ({country.currency_symbol})</strong></div>
                <div>Hubs: {country.popular_cities.slice(0, 3).join(', ')}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
