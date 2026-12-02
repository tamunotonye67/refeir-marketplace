import React, { useEffect, useState } from 'react';
import { User, TaxIdType, TaxBusinessType } from '../../types';
import { TAX_JURISDICTIONS, getTaxJurisdiction } from '../../data/taxJurisdictions';
import { useNotification } from '../../context/NotificationContext';
import '../../styles/tax-modal.css';
import { Check, Download, ShieldCheck, X } from 'lucide-react';

interface TaxComplianceModalProps {
  user: User | null;
  onClose: () => void;
  onSaveTaxProfile: (updatedData: Partial<User>) => void;
}

export const TaxComplianceModal: React.FC<TaxComplianceModalProps> = ({
  user,
  onClose,
  onSaveTaxProfile
}) => {
  const { showToast } = useNotification();

  const [selectedCountry, setSelectedCountry] = useState<string>(user?.tax_country || user?.country || 'Nigeria');
  const [taxIdType, setTaxIdType] = useState<TaxIdType>(
    user?.tax_id_type || (user?.country === 'Nigeria' ? 'NIGERIA_TIN' : 'INTERNATIONAL_TAX_ID')
  );
  const [taxIdNumber, setTaxIdNumber] = useState<string>(
    user?.tax_id_number || (user?.country === 'Nigeria' ? '23891024-0001' : '')
  );
  const [businessType, setBusinessType] = useState<TaxBusinessType>(
    user?.tax_business_type || 'INDIVIDUAL_FREELANCER'
  );
  const [rcNumber, setRcNumber] = useState<string>(user?.registered_company_rc || '');
  const [vatRegistered, setVatRegistered] = useState<boolean>(user?.vat_registered || false);
  const [vatIdNumber, setVatIdNumber] = useState<string>(user?.vat_id_number || '');
  const [exemptionStatus] = useState<string>(user?.tax_exemption_status || 'NONE');
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'SETTINGS' | 'CERTIFICATE'>('SETTINGS');

  const jurisdiction = getTaxJurisdiction(selectedCountry);
  const showRcField = selectedCountry === 'Nigeria' && businessType !== 'INDIVIDUAL_FREELANCER';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleCountryChange = (newCountry: string) => {
    setSelectedCountry(newCountry);
    if (newCountry === 'Nigeria') {
      setTaxIdType('NIGERIA_TIN');
    } else if (newCountry === 'Kenya') {
      setTaxIdType('KENYA_KRA_PIN');
    } else if (newCountry === 'Ghana') {
      setTaxIdType('GHANA_CARD_TIN');
    } else if (newCountry === 'South Africa') {
      setTaxIdType('SA_SARS_PIN');
    } else if (newCountry === 'United States') {
      setTaxIdType('US_W8BEN_EIN_SSN');
    } else if (newCountry === 'United Kingdom') {
      setTaxIdType('UK_UTR_NIN');
    } else {
      setTaxIdType('INTERNATIONAL_TAX_ID');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 400));

    onSaveTaxProfile({
      tax_country: selectedCountry,
      tax_id_type: taxIdType,
      tax_id_number: taxIdNumber,
      tax_business_type: businessType,
      registered_company_rc: rcNumber || undefined,
      vat_registered: vatRegistered,
      vat_id_number: vatIdNumber || undefined,
      tax_exemption_status: exemptionStatus as any
    });

    setIsSaving(false);
    showToast('Tax info saved', `Your ${selectedCountry} tax profile is up to date.`, 'SUCCESS');
    onClose();
  };

  const handleDownloadTaxCertificate = () => {
    showToast('Certificate ready', `Preparing your ${selectedCountry} WHT tax certificate...`, 'INFO');
    setTimeout(() => {
      window.print();
    }, 250);
  };

  return (
    <div
      className="rf-tm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rf-tm-title"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="rf-tm-dialog">
        {/* Header */}
        <header className="rf-tm-head">
          <div className="rf-tm-head-top">
            <div>
              <h2 id="rf-tm-title" className="rf-tm-title">
                Tax info
              </h2>
              <p className="rf-tm-sub">
                Set your tax residency and ID for payouts and statements.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rf-tm-close"
              aria-label="Close tax modal"
            >
              <X size={16} />
            </button>
          </div>

          <div className="rf-tm-tabs" role="tablist" aria-label="Tax sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'SETTINGS'}
              onClick={() => setActiveTab('SETTINGS')}
              className={`rf-tm-tab ${activeTab === 'SETTINGS' ? 'is-active' : ''}`}
            >
              Tax settings
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'CERTIFICATE'}
              onClick={() => setActiveTab('CERTIFICATE')}
              className={`rf-tm-tab ${activeTab === 'CERTIFICATE' ? 'is-active' : ''}`}
            >
              Tax certificate
            </button>
          </div>
        </header>

        {activeTab === 'SETTINGS' ? (
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minHeight: 0 }}>
            <div className="rf-tm-body">
              {/* Country */}
              <div className="rf-tm-field">
                <label htmlFor="tm-country" className="rf-tm-label">
                  Country of residency
                </label>
                <select
                  id="tm-country"
                  value={selectedCountry}
                  onChange={e => handleCountryChange(e.target.value)}
                  className="rf-tm-select"
                >
                  {Object.keys(TAX_JURISDICTIONS).map(c => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <span className="rf-tm-hint">
                  Tax authority: {jurisdiction.tax_authority}
                </span>
              </div>

              {/* Classification */}
              <div className="rf-tm-field">
                <span className="rf-tm-label">Taxpayer type</span>
                <div className="rf-tm-cards">
                  {[
                    { id: 'INDIVIDUAL_FREELANCER', label: 'Individual', desc: 'Freelancer or sole earner' },
                    { id: 'REGISTERED_BUSINESS', label: 'Registered business', desc: 'Business name or sole prop' },
                    { id: 'CORPORATION_ENTERPRISE', label: 'Company', desc: 'Limited liability / Corp' }
                  ].map(b => {
                    const selected = businessType === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBusinessType(b.id as TaxBusinessType)}
                        className={`rf-tm-card-opt ${selected ? 'is-selected' : ''}`}
                        aria-pressed={selected}
                      >
                        <div className="rf-tm-card-top">
                          <span className="rf-tm-card-title">{b.label}</span>
                          <span className="rf-tm-radio" aria-hidden="true">
                            {selected && <Check size={10} strokeWidth={3} />}
                          </span>
                        </div>
                        <span className="rf-tm-card-desc">{b.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tax ID & Optional RC Number */}
              <div className={showRcField ? 'rf-tm-grid-2' : undefined}>
                <div className="rf-tm-field">
                  <label htmlFor="tm-tax-id" className="rf-tm-label">
                    {jurisdiction.primary_tax_id_name} *
                  </label>
                  <input
                    id="tm-tax-id"
                    type="text"
                    required
                    value={taxIdNumber}
                    onChange={e => setTaxIdNumber(e.target.value)}
                    placeholder={jurisdiction.tax_id_placeholder}
                    className="rf-tm-input is-mono"
                  />
                  <span className="rf-tm-hint">
                    Shown on statements and tax certificates.
                  </span>
                </div>

                {showRcField && (
                  <div className="rf-tm-field">
                    <label htmlFor="tm-rc-number" className="rf-tm-label">
                      CAC RC number
                    </label>
                    <input
                      id="tm-rc-number"
                      type="text"
                      value={rcNumber}
                      onChange={e => setRcNumber(e.target.value)}
                      placeholder="RC-1892044"
                      className="rf-tm-input is-mono"
                    />
                  </div>
                )}
              </div>

              {/* VAT Toggle */}
              <div className="rf-tm-switch-box">
                <div className="rf-tm-switch-row">
                  <div>
                    <div className="rf-tm-label">VAT registered</div>
                    <div className="rf-tm-hint">
                      {jurisdiction.vat_rate_percent}% statutory rate with {jurisdiction.tax_authority.split('(')[0].trim()}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={vatRegistered}
                    aria-label="Toggle VAT registration"
                    onClick={() => setVatRegistered(v => !v)}
                    className={`rf-tm-switch ${vatRegistered ? 'is-on' : ''}`}
                  />
                </div>

                {vatRegistered && (
                  <div className="rf-tm-field">
                    <label htmlFor="tm-vat-id" className="rf-tm-label">
                      VAT ID number
                    </label>
                    <input
                      id="tm-vat-id"
                      type="text"
                      value={vatIdNumber}
                      onChange={e => setVatIdNumber(e.target.value)}
                      placeholder="NG-VAT-1892044"
                      className="rf-tm-input is-mono"
                    />
                  </div>
                )}
              </div>

              {/* Subtle platform entity note */}
              <div className="rf-tm-footnote">
                <ShieldCheck size={15} />
                <span>
                  Refeir Technologies Ltd. (RC-1892044 • FIRS 24891023-0001). Platform fees in Nigeria include 7.5% VAT.
                </span>
              </div>
            </div>

            <footer className="rf-tm-foot">
              <button type="button" onClick={onClose} className="rf-btn rf-btn-secondary rf-btn-md">
                Cancel
              </button>
              <button type="submit" disabled={isSaving} className="rf-btn rf-btn-primary rf-btn-md">
                {isSaving ? 'Saving...' : 'Save tax info'}
              </button>
            </footer>
          </form>
        ) : (
          <>
            <div className="rf-tm-body">
              <div className="rf-tm-cert">
                <div className="rf-tm-cert-head">
                  <div>
                    <h3 className="rf-tm-cert-title">Withholding Tax Certificate</h3>
                    <p className="rf-tm-cert-sub">
                      Refeir Technologies Ltd. • Statutory Tax Summary
                    </p>
                  </div>
                  <span className="rf-tm-pill">Tax year 2026</span>
                </div>

                <div className="rf-tm-kv">
                  <div>
                    <div className="rf-tm-kv-label">Taxpayer name</div>
                    <div className="rf-tm-kv-val">
                      {user ? `${user.first_name} ${user.last_name}`.trim() : 'Refeir User'}
                    </div>
                  </div>
                  <div>
                    <div className="rf-tm-kv-label">Tax ID</div>
                    <div className="rf-tm-kv-val" style={{ fontFamily: 'var(--rf-font-mono)' }}>
                      {taxIdNumber || '23891024-0001'}
                    </div>
                  </div>
                  <div>
                    <div className="rf-tm-kv-label">Residency</div>
                    <div className="rf-tm-kv-val">
                      {selectedCountry} ({jurisdiction.tax_authority.split('(')[0].trim()})
                    </div>
                  </div>
                  <div>
                    <div className="rf-tm-kv-label">Withholding rate</div>
                    <div className="rf-tm-kv-val">{jurisdiction.withholding_tax_percent}% WHT</div>
                  </div>
                </div>

                <div className="rf-tm-summary">
                  <div className="rf-tm-sum-row">
                    <span>Gross qualifying volume</span>
                    <strong>₦3,450,000.00</strong>
                  </div>
                  <div className="rf-tm-sum-row">
                    <span>Platform fees (incl. 7.5% VAT)</span>
                    <strong>₦172,500.00</strong>
                  </div>
                  <div className="rf-tm-sum-row is-total">
                    <span>WHT remittance credit</span>
                    <span>₦172,500.00</span>
                  </div>
                </div>

                <p className="rf-tm-hint" style={{ margin: 0 }}>
                  Confirms statutory withholding tax credits on independent contractor payments under CITA/PITA and applicable double taxation agreements.
                </p>
              </div>
            </div>

            <footer className="rf-tm-foot">
              <button type="button" onClick={onClose} className="rf-btn rf-btn-secondary rf-btn-md">
                Close
              </button>
              <button type="button" onClick={handleDownloadTaxCertificate} className="rf-btn rf-btn-primary rf-btn-md">
                <Download size={15} />
                <span>Download certificate</span>
              </button>
            </footer>
          </>
        )}
      </div>
    </div>
  );
};
