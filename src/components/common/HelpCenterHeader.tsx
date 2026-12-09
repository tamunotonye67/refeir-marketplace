import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { RefeirLogo } from './RefeirLogo';
import { useAuth } from '../../context/AuthContext';
import '../../styles/two-factor.css';

type MenuKey = 'GETTING_STARTED' | 'WORK' | 'PAYMENT' | 'SAFETY' | 'LEARNING' | 'SUPPORT' | null;

interface HelpCenterHeaderProps {
  onNavigate: (path: string) => void;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
}

export const HelpCenterHeader: React.FC<HelpCenterHeaderProps> = ({
  onNavigate,
  searchQuery,
  onSearchChange
}) => {
  const { currentUser } = useAuth();
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const [draftSearch, setDraftSearch] = useState(searchQuery || '');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchQuery !== undefined) {
      setDraftSearch(searchQuery);
    }
  }, [searchQuery]);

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

  const go = (path: string) => {
    setOpenMenu(null);
    onNavigate(path);
  };

  return (
    <header className="rf-tsr-topbar">
      <div className="rf-tsr-topbar-inner">
        <div className="rf-tsr-brand-group">
          <button
            type="button"
            className="rf-tsr-brand-link"
            onClick={() => go('/')}
            aria-label="Refeir Home"
          >
            <RefeirLogo variant="full" size="sm" />
          </button>
          <button
            type="button"
            className="rf-tsr-hc-label"
            onClick={() => go('/help')}
            style={{ borderTop: 0, borderRight: 0, borderBottom: 0, background: 'transparent', cursor: 'pointer' }}
          >
            Help Center
          </button>

          <nav className="rf-tsr-nav" ref={dropdownRef} aria-label="Help Center topics">
            {/* Getting started */}
            <div className="rf-tsr-nav-wrap">
              <button
                type="button"
                className={`rf-tsr-nav-btn ${openMenu === 'GETTING_STARTED' ? 'is-open' : ''}`}
                aria-expanded={openMenu === 'GETTING_STARTED'}
                aria-haspopup="menu"
                onClick={() => setOpenMenu(m => (m === 'GETTING_STARTED' ? null : 'GETTING_STARTED'))}
              >
                <span>Getting started</span>
                <ChevronDown size={14} />
              </button>

              {openMenu === 'GETTING_STARTED' && (
                <div className="rf-tsr-dropdown" role="menu" aria-label="Getting started">
                  <div className="rf-tsr-dd-section">
                    <div className="rf-tsr-dd-heading">Talent &amp; Agency</div>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/why-refeir')}>
                      Intro to Refeir
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/pricing')}>
                      Understanding and Using Refeir Credits
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/account/profile')}>
                      Creating a Strong Profile
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/pricing')}>
                      Refeir Pro
                    </button>
                  </div>

                  <div className="rf-tsr-dd-section">
                    <div className="rf-tsr-dd-heading">Client</div>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/help')}>
                      Getting started
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/account/profile')}>
                      Add or Switch Account Type
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/agencies')}>
                      Talent vs. Agency
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/scout-sourcing')}>
                      Refeir Desk Concierge
                    </button>
                  </div>

                  <div className="rf-tsr-dd-section">
                    <div className="rf-tsr-dd-heading">Scout</div>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/scouts')}>
                      Intro to Scouting (10% Commission)
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/scout-links')}>
                      Sharing Scout &amp; Client Intro Links
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Work */}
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
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/jobs')}>
                      Searching for Projects
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/proposals')}>
                      Send Proposals
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/pricing')}>
                      Boost your proposal
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/reviews')}>
                      Reputation &amp; Reviews
                    </button>
                  </div>

                  <div className="rf-tsr-dd-section">
                    <div className="rf-tsr-dd-heading">Client</div>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/dashboard/client')}>
                      How to post a job
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/orders')}>
                      Reviewing proposals
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/orders?tab=active')}>
                      Managing Contracts
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/reviews')}>
                      Leave feedback for your talent
                    </button>
                  </div>

                  <div className="rf-tsr-dd-section">
                    <div className="rf-tsr-dd-heading">Scout</div>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/jobs')}>
                      Referring Talent to Briefs
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/introductions')}>
                      Tracking Active Placements
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Payment */}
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
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/wallet')}>
                      Manage how you get paid
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/wallet')}>
                      Multi-Currency Settlement
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/pay-protection')}>
                      Milestone &amp; Escrow Protection
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/pricing')}>
                      5% Direct Contract Fee
                    </button>
                  </div>

                  <div className="rf-tsr-dd-section">
                    <div className="rf-tsr-dd-heading">Client</div>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/wallet')}>
                      Set up a billing method
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/pay-protection')}>
                      Trust Vault Milestone Funding
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/wallet')}>
                      Making payments
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/disputes')}>
                      How to request a refund
                    </button>
                  </div>

                  <div className="rf-tsr-dd-section">
                    <div className="rf-tsr-dd-heading">Scout</div>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/scouts')}>
                      10% Referral Commissions
                    </button>
                    <button type="button" role="menuitem" className="rf-tsr-dd-item" onClick={() => go('/dashboard/scout')}>
                      Airfee Tokens &amp; Payouts
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Account safety */}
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
                  <button type="button" role="menuitem" className="rf-tsr-dd-item is-top" onClick={() => go('/trust-safety')}>
                    Refeir Trust &amp; Safety
                  </button>
                  <button type="button" role="menuitem" className="rf-tsr-dd-item is-top" onClick={() => go('/trust-safety')}>
                    Recognizing and Avoiding Scams
                  </button>
                  <button type="button" role="menuitem" className="rf-tsr-dd-item is-top" onClick={() => go('/account/profile')}>
                    Maintaining a Secure Account
                  </button>
                  <button type="button" role="menuitem" className="rf-tsr-dd-item is-top" onClick={() => go('/contact')}>
                    Reporting Suspicious Activity
                  </button>
                  <button type="button" role="menuitem" className="rf-tsr-dd-item is-top" onClick={() => go('/disputes')}>
                    Refeir&apos;s Dispute Resolution Process
                  </button>
                </div>
              )}
            </div>

            {/* Learning & growth */}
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
                  <button type="button" role="menuitem" className="rf-tsr-dd-item is-top" onClick={() => go('/blog')}>
                    Talent &amp; Agency Best Practices
                  </button>
                  <button type="button" role="menuitem" className="rf-tsr-dd-item is-top" onClick={() => go('/release-notes')}>
                    Release notes
                  </button>
                  <button type="button" role="menuitem" className="rf-tsr-dd-item is-top" onClick={() => go('/success-stories')}>
                    Success Stories &amp; Guides
                  </button>
                </div>
              )}
            </div>

            {/* Contact support */}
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
                  <button type="button" role="menuitem" className="rf-tsr-dd-item is-top" onClick={() => go('/contact')}>
                    Contact Support
                  </button>
                  <button type="button" role="menuitem" className="rf-tsr-dd-item is-top" onClick={() => go('/help')}>
                    Refeir Help Center
                  </button>
                  <button type="button" role="menuitem" className="rf-tsr-dd-item is-top" onClick={() => go('/community')}>
                    Resource Center
                  </button>
                </div>
              )}
            </div>
          </nav>
        </div>

        <div className="rf-tsr-top-right">
          <div className="rf-tsr-search-wrap">
            <Search size={17} className="rf-tsr-search-icon" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="text"
              className="rf-tsr-search"
              placeholder="Search articles"
              value={draftSearch}
              onChange={e => setDraftSearch(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (onSearchChange) {
                    onSearchChange(draftSearch);
                  } else if (draftSearch.trim()) {
                    go('/help');
                  }
                }
              }}
              aria-label="Search help articles"
            />
            {draftSearch.length > 0 && (
              <button
                type="button"
                className="rf-tsr-search-clear"
                onClick={() => {
                  setDraftSearch('');
                  if (onSearchChange && searchQuery) {
                    onSearchChange('');
                  }
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <button
            type="button"
            className="rf-tsr-login-btn"
            onClick={() => go(currentUser ? '/jobs' : '/')}
          >
            {currentUser ? 'Workspace' : 'Log in'}
          </button>
        </div>
      </div>
    </header>
  );
};
