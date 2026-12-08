import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ChevronDown, Home, Search } from 'lucide-react';
import { RefeirLogo } from '../components/common/RefeirLogo';
import { GLOBAL_COUNTRIES } from '../data/countries';
import { useNotification } from '../context/NotificationContext';
import '../styles/two-factor.css';

interface TwoStepResetPageProps {
  onNavigate: (path: string) => void;
  initialEmail?: string;
}

export const TwoStepResetPage: React.FC<TwoStepResetPageProps> = ({
  onNavigate,
  initialEmail = ''
}) => {
  const { showToast } = useNotification();
  const [openMenu, setOpenMenu] = useState<
    'GETTING_STARTED' | 'WORK' | 'PAYMENT' | 'SAFETY' | 'LEARNING' | 'SUPPORT' | null
  >(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [openMenu]);

  const [email, setEmail] = useState(initialEmail);
  const [noEmailAccess, setNoEmailAccess] = useState(false);

  const [phoneCode, setPhoneCode] = useState('+234');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [noPhone, setNoPhone] = useState(false);

  const [joinDate, setJoinDate] = useState('');
  const [signupCountry, setSignupCountry] = useState('');

  const [cardFirstSix, setCardFirstSix] = useState('');
  const [noCard, setNoCard] = useState(false);

  const [transactionDate, setTransactionDate] = useState('');
  const [noTransactions, setNoTransactions] = useState(false);

  const [payoutAddedDate, setPayoutAddedDate] = useState('');
  const [noPayoutAccount, setNoPayoutAccount] = useState(false);

  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateRegion, setStateRegion] = useState('');
  const [zipCode, setZipCode] = useState('');

  const [unableReason, setUnableReason] = useState('');
  const [notes, setNotes] = useState('');
  const [helpSearch, setHelpSearch] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const refId = `RF-2FA-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedRef(refId);
    showToast(
      'Verification Reset Request Submitted',
      `Reference ${refId} has been queued for our Trust & Safety team.`,
      'SUCCESS'
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="rf-tsr">
      {/* Help Center Sub-Header */}
      <header className="rf-tsr-topbar">
        <div className="rf-tsr-topbar-inner">
          <div className="rf-tsr-brand-group">
            <button
              type="button"
              className="rf-tsr-brand-link"
              onClick={() => onNavigate('/')}
              aria-label="Refeir Home"
            >
              <RefeirLogo variant="full" size="sm" />
            </button>
            <span className="rf-tsr-hc-label">Help Center</span>

            <nav className="rf-tsr-nav" ref={dropdownRef} aria-label="Help Center topics">
              <div className="rf-tsr-nav-wrap">
                <button
                  type="button"
                  className={`rf-tsr-nav-btn ${openMenu === 'GETTING_STARTED' ? 'is-open' : ''}`}
                  aria-expanded={openMenu === 'GETTING_STARTED'}
                  aria-haspopup="menu"
                  onClick={() =>
                    setOpenMenu(m => (m === 'GETTING_STARTED' ? null : 'GETTING_STARTED'))
                  }
                >
                  <span>Getting started</span>
                  <ChevronDown size={14} />
                </button>

                {openMenu === 'GETTING_STARTED' && (
                  <div className="rf-tsr-dropdown" role="menu" aria-label="Getting started">
                    <div className="rf-tsr-dd-section">
                      <div className="rf-tsr-dd-heading">Talent &amp; Agency</div>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/why-refeir');
                        }}
                      >
                        Intro to Refeir
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/pricing');
                        }}
                      >
                        Understanding and Using Refeir Credits
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/account/profile');
                        }}
                      >
                        Creating a Strong Profile
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/pricing');
                        }}
                      >
                        Refeir Pro
                      </button>
                    </div>

                    <div className="rf-tsr-dd-section">
                      <div className="rf-tsr-dd-heading">Client</div>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/help');
                        }}
                      >
                        Getting started
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/account/profile');
                        }}
                      >
                        Add or Switch Account Type
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/agencies');
                        }}
                      >
                        Talent vs. Agency
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/scout-sourcing');
                        }}
                      >
                        Refeir Desk Concierge
                      </button>
                    </div>

                    <div className="rf-tsr-dd-section">
                      <div className="rf-tsr-dd-heading">Scout</div>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/scouts');
                        }}
                      >
                        Intro to Scouting (10% Commission)
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/scout-links');
                        }}
                      >
                        Sharing Scout &amp; Client Intro Links
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="rf-tsr-nav-wrap">
                <button
                  type="button"
                  className={`rf-tsr-nav-btn ${openMenu === 'WORK' ? 'is-open' : ''}`}
                  aria-expanded={openMenu === 'WORK'}
                  aria-haspopup="menu"
                  onClick={() => setOpenMenu(m => (m === 'WORK' ? null : 'WORK'))}
                >
                  <span>Work</span>
                  <ChevronDown size={14} />
                </button>

                {openMenu === 'WORK' && (
                  <div className="rf-tsr-dropdown" role="menu" aria-label="Work">
                    <div className="rf-tsr-dd-section">
                      <div className="rf-tsr-dd-heading">Talent &amp; Agency</div>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/jobs');
                        }}
                      >
                        Searching for Projects
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/proposals');
                        }}
                      >
                        Send Proposals
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/pricing');
                        }}
                      >
                        Boost your proposal
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/reviews');
                        }}
                      >
                        Reputation &amp; Reviews
                      </button>
                    </div>

                    <div className="rf-tsr-dd-section">
                      <div className="rf-tsr-dd-heading">Client</div>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/dashboard/client');
                        }}
                      >
                        How to post a job
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/orders');
                        }}
                      >
                        Reviewing proposals
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/orders?tab=active');
                        }}
                      >
                        Managing Contracts
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/reviews');
                        }}
                      >
                        Leave feedback for your talent
                      </button>
                    </div>

                    <div className="rf-tsr-dd-section">
                      <div className="rf-tsr-dd-heading">Scout</div>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/jobs');
                        }}
                      >
                        Referring Talent to Briefs
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/introductions');
                        }}
                      >
                        Tracking Active Placements
                      </button>
                    </div>
                  </div>
                )}
              </div>
              {/* Payment Dropdown */}
              <div className="rf-tsr-nav-wrap">
                <button
                  type="button"
                  className={`rf-tsr-nav-btn ${openMenu === 'PAYMENT' ? 'is-open' : ''}`}
                  aria-expanded={openMenu === 'PAYMENT'}
                  aria-haspopup="menu"
                  onClick={() => setOpenMenu(m => (m === 'PAYMENT' ? null : 'PAYMENT'))}
                >
                  <span>Payment</span>
                  <ChevronDown size={14} />
                </button>

                {openMenu === 'PAYMENT' && (
                  <div className="rf-tsr-dropdown" role="menu" aria-label="Payment">
                    <div className="rf-tsr-dd-section">
                      <div className="rf-tsr-dd-heading">Talent &amp; Agency</div>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/wallet');
                        }}
                      >
                        Manage how you get paid
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/wallet');
                        }}
                      >
                        Multi-Currency Settlement
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/pay-protection');
                        }}
                      >
                        Milestone &amp; Escrow Protection
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/pricing');
                        }}
                      >
                        5% Direct Contract Fee
                      </button>
                    </div>

                    <div className="rf-tsr-dd-section">
                      <div className="rf-tsr-dd-heading">Client</div>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/wallet');
                        }}
                      >
                        Set up a billing method
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/pay-protection');
                        }}
                      >
                        Trust Vault Milestone Funding
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/wallet');
                        }}
                      >
                        Making payments
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/disputes');
                        }}
                      >
                        How to request a refund
                      </button>
                    </div>

                    <div className="rf-tsr-dd-section">
                      <div className="rf-tsr-dd-heading">Scout</div>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/scouts');
                        }}
                      >
                        10% Referral Commissions
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="rf-tsr-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          onNavigate('/dashboard/scout');
                        }}
                      >
                        Airfee Tokens &amp; Payouts
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Account Safety Dropdown */}
              <div className="rf-tsr-nav-wrap">
                <button
                  type="button"
                  className={`rf-tsr-nav-btn ${openMenu === 'SAFETY' ? 'is-open' : ''}`}
                  aria-expanded={openMenu === 'SAFETY'}
                  aria-haspopup="menu"
                  onClick={() => setOpenMenu(m => (m === 'SAFETY' ? null : 'SAFETY'))}
                >
                  <span>Account safety</span>
                  <ChevronDown size={14} />
                </button>

                {openMenu === 'SAFETY' && (
                  <div className="rf-tsr-dropdown" role="menu" aria-label="Account safety">
                    <button
                      type="button"
                      role="menuitem"
                      className="rf-tsr-dd-item is-top"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigate('/trust-safety');
                      }}
                    >
                      Refeir Trust &amp; Safety
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="rf-tsr-dd-item is-top"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigate('/trust-safety');
                      }}
                    >
                      Recognizing and Avoiding Scams
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="rf-tsr-dd-item is-top"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigate('/account/profile');
                      }}
                    >
                      Maintaining a Secure Account
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="rf-tsr-dd-item is-top"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigate('/contact');
                      }}
                    >
                      Reporting Suspicious Activity
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="rf-tsr-dd-item is-top"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigate('/disputes');
                      }}
                    >
                      Refeir&apos;s Dispute Resolution Process
                    </button>
                  </div>
                )}
              </div>

              {/* Learning & Growth Dropdown */}
              <div className="rf-tsr-nav-wrap">
                <button
                  type="button"
                  className={`rf-tsr-nav-btn ${openMenu === 'LEARNING' ? 'is-open' : ''}`}
                  aria-expanded={openMenu === 'LEARNING'}
                  aria-haspopup="menu"
                  onClick={() => setOpenMenu(m => (m === 'LEARNING' ? null : 'LEARNING'))}
                >
                  <span>Learning &amp; growth</span>
                  <ChevronDown size={14} />
                </button>

                {openMenu === 'LEARNING' && (
                  <div className="rf-tsr-dropdown" role="menu" aria-label="Learning and growth">
                    <button
                      type="button"
                      role="menuitem"
                      className="rf-tsr-dd-item is-top"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigate('/blog');
                      }}
                    >
                      Talent &amp; Agency Best Practices
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="rf-tsr-dd-item is-top"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigate('/release-notes');
                      }}
                    >
                      Release notes
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="rf-tsr-dd-item is-top"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigate('/success-stories');
                      }}
                    >
                      Success Stories &amp; Guides
                    </button>
                  </div>
                )}
              </div>

              {/* Contact Support Dropdown */}
              <div className="rf-tsr-nav-wrap">
                <button
                  type="button"
                  className={`rf-tsr-nav-btn ${openMenu === 'SUPPORT' ? 'is-open' : ''}`}
                  aria-expanded={openMenu === 'SUPPORT'}
                  aria-haspopup="menu"
                  onClick={() => setOpenMenu(m => (m === 'SUPPORT' ? null : 'SUPPORT'))}
                >
                  <span>Contact support</span>
                  <ChevronDown size={14} />
                </button>

                {openMenu === 'SUPPORT' && (
                  <div className="rf-tsr-dropdown" role="menu" aria-label="Contact support">
                    <button
                      type="button"
                      role="menuitem"
                      className="rf-tsr-dd-item is-top"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigate('/contact');
                      }}
                    >
                      Contact Support
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="rf-tsr-dd-item is-top"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigate('/help');
                      }}
                    >
                      Refeir Help Center
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="rf-tsr-dd-item is-top"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigate('/community');
                      }}
                    >
                      Resource Center
                    </button>
                  </div>
                )}
              </div>
            </nav>
          </div>

          <div className="rf-tsr-top-right">
            <div className="rf-tsr-search-wrap">
              <Search size={15} className="rf-tsr-search-icon" aria-hidden="true" />
              <input
                type="text"
                className="rf-tsr-search"
                placeholder="Search articles"
                value={helpSearch}
                onChange={e => setHelpSearch(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && helpSearch.trim()) {
                    onNavigate('/help');
                  }
                }}
                aria-label="Search help articles"
              />
            </div>

            <button
              type="button"
              className="rf-tsr-login-btn"
              onClick={() => onNavigate('/')}
            >
              Log in
            </button>
          </div>
        </div>
      </header>

      {/* Main Form Container */}
      <main className="rf-tsr-main">
        <div className="rf-tsr-breadcrumb">
          <button
            type="button"
            className="rf-tsr-crumb-btn"
            onClick={() => onNavigate('/help')}
            aria-label="Help Center Home"
          >
            <Home size={15} />
          </button>
          <span aria-hidden="true">/</span>
          <span>Submit a request</span>
        </div>

        <h1 className="rf-tsr-title">Two-step Verification Reset</h1>
        <p className="rf-tsr-subtitle">
          Security is critically important at Refeir and we&apos;re happy to help you regain access to all areas of your Refeir account. In order to do so, we&apos;ll need you to answer a few questions.
        </p>

        {submittedRef ? (
          <div className="rf-tsr-success">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
              <CheckCircle2 size={22} />
              <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>
                Verification request received ({submittedRef})
              </h2>
            </div>
            <p style={{ margin: '0 0 1rem', fontSize: '0.94rem', lineHeight: 1.55 }}>
              Our Trust &amp; Safety team is reviewing your account recovery details. You will receive manual verification instructions by email within 24 hours.
            </p>
            <button
              type="button"
              className="rf-tsr-submit-btn"
              onClick={() => onNavigate('/')}
            >
              Return to Refeir
            </button>
          </div>
        ) : (
          <form className="rf-tsr-form" onSubmit={handleSubmit}>
            {/* Account Email */}
            <div className="rf-tsr-grid-2">
              <div className="rf-tsr-field">
                <label className="rf-tsr-label" htmlFor="tsr-email">
                  What&apos;s the email address connected to your Refeir account?
                </label>
                <input
                  id="tsr-email"
                  type="email"
                  className="rf-tsr-control"
                  value={email}
                  disabled={noEmailAccess}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@company.com"
                />
                <label className="rf-tsr-check">
                  <input
                    type="checkbox"
                    checked={noEmailAccess}
                    onChange={e => setNoEmailAccess(e.target.checked)}
                  />
                  <span>I don&apos;t have access to my Refeir account email address.</span>
                </label>
              </div>
            </div>

            {/* Phone + Join Date */}
            <div className="rf-tsr-grid-2">
              <div className="rf-tsr-field">
                <label className="rf-tsr-label" htmlFor="tsr-phone">
                  What phone number do you have on file with us?
                </label>
                <div className="rf-tsr-phone-row">
                  <select
                    className="rf-tsr-phone-code"
                    value={phoneCode}
                    disabled={noPhone}
                    onChange={e => setPhoneCode(e.target.value)}
                    aria-label="Country dialing code"
                  >
                    <option value="+234">🇳🇬 +234</option>
                    <option value="+254">🇰🇪 +254</option>
                    <option value="+233">🇬🇭 +233</option>
                    <option value="+27">🇿🇦 +27</option>
                    <option value="+1">🇺🇸 +1</option>
                    <option value="+44">🇬🇧 +44</option>
                  </select>
                  <input
                    id="tsr-phone"
                    type="tel"
                    className="rf-tsr-phone-input"
                    placeholder="Enter number"
                    value={phoneNumber}
                    disabled={noPhone}
                    onChange={e => setPhoneNumber(e.target.value)}
                  />
                </div>
                <label className="rf-tsr-check">
                  <input
                    type="checkbox"
                    checked={noPhone}
                    onChange={e => setNoPhone(e.target.checked)}
                  />
                  <span>I do not have a phone number related to my account</span>
                </label>
              </div>

              <div className="rf-tsr-field">
                <label className="rf-tsr-label" htmlFor="tsr-join-date">
                  Approximately what month and year did you join Refeir?
                </label>
                <input
                  id="tsr-join-date"
                  type="month"
                  className="rf-tsr-control"
                  value={joinDate}
                  onChange={e => setJoinDate(e.target.value)}
                />
              </div>
            </div>

            {/* Country + Credit Card First 6 */}
            <div className="rf-tsr-grid-2">
              <div className="rf-tsr-field">
                <label className="rf-tsr-label" htmlFor="tsr-country">
                  In what country were you located when you signed up?
                </label>
                <select
                  id="tsr-country"
                  className="rf-tsr-control"
                  value={signupCountry}
                  onChange={e => setSignupCountry(e.target.value)}
                >
                  <option value="">Select</option>
                  {GLOBAL_COUNTRIES.map(c => (
                    <option key={c.code} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rf-tsr-field">
                <label className="rf-tsr-label" htmlFor="tsr-card-six">
                  What are the first six digits of any credit card you have used on Refeir?
                </label>
                <input
                  id="tsr-card-six"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  className="rf-tsr-control"
                  value={cardFirstSix}
                  disabled={noCard}
                  onChange={e => setCardFirstSix(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="First 6 digits"
                />
                <label className="rf-tsr-check">
                  <input
                    type="checkbox"
                    checked={noCard}
                    onChange={e => setNoCard(e.target.checked)}
                  />
                  <span>I do not have a credit card</span>
                </label>
              </div>
            </div>

            {/* Transaction Date + Payout Account Date */}
            <div className="rf-tsr-grid-2">
              <div className="rf-tsr-field">
                <label className="rf-tsr-label" htmlFor="tsr-tx-date">
                  Provide the date that a Refeir transaction took place, per your bank statement.
                </label>
                <input
                  id="tsr-tx-date"
                  type="date"
                  className="rf-tsr-control"
                  value={transactionDate}
                  disabled={noTransactions}
                  onChange={e => setTransactionDate(e.target.value)}
                />
                <label className="rf-tsr-check">
                  <input
                    type="checkbox"
                    checked={noTransactions}
                    onChange={e => setNoTransactions(e.target.checked)}
                  />
                  <span>I do not have transactions related to my account</span>
                </label>
              </div>

              <div className="rf-tsr-field">
                <label className="rf-tsr-label" htmlFor="tsr-payout-date">
                  What is the date your PayPal or payout account was added to Refeir?
                </label>
                <input
                  id="tsr-payout-date"
                  type="date"
                  className="rf-tsr-control"
                  value={payoutAddedDate}
                  disabled={noPayoutAccount}
                  onChange={e => setPayoutAddedDate(e.target.value)}
                />
                <label className="rf-tsr-check">
                  <input
                    type="checkbox"
                    checked={noPayoutAccount}
                    onChange={e => setNoPayoutAccount(e.target.checked)}
                  />
                  <span>I do not have a PayPal or payout account</span>
                </label>
              </div>
            </div>

            {/* Address on File */}
            <div className="rf-tsr-field">
              <label className="rf-tsr-label">What address do you have on file with us?</label>
              <div className="rf-tsr-grid-4">
                <input
                  type="text"
                  className="rf-tsr-control"
                  placeholder="Street"
                  value={street}
                  onChange={e => setStreet(e.target.value)}
                  aria-label="Street"
                />
                <input
                  type="text"
                  className="rf-tsr-control"
                  placeholder="City"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  aria-label="City"
                />
                <input
                  type="text"
                  className="rf-tsr-control"
                  placeholder="State"
                  value={stateRegion}
                  onChange={e => setStateRegion(e.target.value)}
                  aria-label="State"
                />
                <input
                  type="text"
                  className="rf-tsr-control"
                  placeholder="Zip Code"
                  value={zipCode}
                  onChange={e => setZipCode(e.target.value)}
                  aria-label="Zip Code"
                />
              </div>
            </div>

            {/* Reason + Notes */}
            <div className="rf-tsr-grid-2">
              <div className="rf-tsr-field">
                <label className="rf-tsr-label" htmlFor="tsr-reason">
                  Help us improve! Please select the option that best describes why you were unable to use the self-serve options provided:
                </label>
                <select
                  id="tsr-reason"
                  className="rf-tsr-control"
                  value={unableReason}
                  onChange={e => setUnableReason(e.target.value)}
                >
                  <option value="">Select</option>
                  <option value="lost_device">Lost or replaced my authenticator device</option>
                  <option value="no_sms">Did not receive SMS verification code</option>
                  <option value="no_email">No longer have access to recovery email</option>
                  <option value="no_push">Refeir mobile app notification not arriving</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="rf-tsr-field">
                <label className="rf-tsr-label" htmlFor="tsr-notes">
                  Thanks in advance for providing this information. Should you have any questions or need further assistance, you can add them here. We are happy to help.
                </label>
                <textarea
                  id="tsr-notes"
                  rows={3}
                  className="rf-tsr-textarea"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="rf-tsr-submit-btn">
              Submit
            </button>
          </form>
        )}
      </main>
    </div>
  );
};
