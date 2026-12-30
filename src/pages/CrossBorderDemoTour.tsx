import React, { useState } from 'react';
import { CountryFlag } from '../components/common/CountryFlag';
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Globe2,
  Award,
  ShieldCheck,
  Wallet
} from 'lucide-react';
import confetti from 'canvas-confetti';
import '../styles/info-pages.css';

interface CrossBorderDemoTourProps {
  onNavigate: (path: string) => void;
}

const TOUR_STEPS = [
  { num: 1, short: 'Talent offer' },
  { num: 2, short: 'Scout lock' },
  { num: 3, short: 'Client visit' },
  { num: 4, short: 'Trust Vault' },
  { num: 5, short: 'Delivery' },
  { num: 6, short: 'Payouts' }
];

export const CrossBorderDemoTour: React.FC<CrossBorderDemoTourProps> = ({ onNavigate }) => {
  const [currentStep, setCurrentStep] = useState(1);

  const handleNextStep = () => {
    if (currentStep === 5) {
      confetti({
        particleCount: 80,
        spread: 90,
        origin: { y: 0.6 }
      });
    }
    setCurrentStep((prev) => Math.min(prev + 1, 6));
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  return (
    <div className="rfi-page">
      <section className="rfi-hero" style={{ paddingBottom: '2rem' }}>
        <div className="rfi-container rfi-hero-center" style={{ maxWidth: '820px' }}>
          <span className="rfi-eyebrow">
            <Globe2 size={14} />
            Cross-border demo tour
          </span>
          <h1 className="rfi-h1">
            See how a <span className="rfi-accent">3-country project</span> works
          </h1>
          <p className="rfi-lead">
            Follow a real-world example connecting a designer in Nigeria, a scout in Ghana, and a founder in Kenya — from
            first referral to local payout.
          </p>
        </div>
      </section>

      <div className="rfi-container" style={{ maxWidth: '960px' }}>
        {/* Clickable Step Tabs */}
        <div className="rfi-tour-tabs" role="tablist" aria-label="Demo tour steps">
          {TOUR_STEPS.map((s) => (
            <button
              key={s.num}
              type="button"
              role="tab"
              aria-selected={currentStep === s.num}
              onClick={() => setCurrentStep(s.num)}
              className={`rfi-tour-tab ${currentStep === s.num ? 'is-active' : currentStep > s.num ? 'is-done' : ''}`}
            >
              <small>Step {s.num}</small>
              <span>{s.short}</span>
            </button>
          ))}
        </div>

        {/* Stage */}
        <div className="rfi-tour-stage">
          {/* Left: Story */}
          <div>
            {currentStep === 1 && (
              <>
                <span className="rfi-eyebrow">Step 1 of 6 · Talent offer</span>
                <h2 className="rfi-h2">Amaka lists her design service in Lagos</h2>
                <div className="rfi-tour-person">
                  <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80" alt="Amaka Nwosu" />
                  <div>
                    <strong>Amaka Nwosu</strong>
                    <small><CountryFlag countryIsoOrName="Nigeria" /> Lagos, Nigeria</small>
                  </div>
                </div>
                <p className="rfi-tour-copy">
                  Amaka offers a <strong>Fintech Mobile App UI/UX</strong> package for <strong>₦1,000,000</strong> and sets
                  a <strong>10% scout reward (₦100,000)</strong> so people in her network can champion her work.
                </p>
              </>
            )}

            {currentStep === 2 && (
              <>
                <span className="rfi-eyebrow">Step 2 of 6 · Scout lock</span>
                <h2 className="rfi-h2">Kwame creates a locked referral link in Accra</h2>
                <div className="rfi-tour-person">
                  <img src="https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=200&auto=format&fit=crop&q=80" alt="Kwame Mensah" />
                  <div>
                    <strong>Kwame Mensah · Verified Scout</strong>
                    <small><CountryFlag countryIsoOrName="Ghana" /> Accra, Ghana</small>
                  </div>
                </div>
                <p className="rfi-tour-copy">
                  Kwame knows a founder in Nairobi who needs a fintech designer. He clicks <strong>Refer</strong>, gets a
                  30-day locked referral link, and shares it directly on WhatsApp.
                </p>
              </>
            )}

            {currentStep === 3 && (
              <>
                <span className="rfi-eyebrow">Step 3 of 6 · Client visit</span>
                <h2 className="rfi-h2">David reviews and hires from Nairobi</h2>
                <div className="rfi-tour-person">
                  <img src="https://images.unsplash.com/photo-1507152832244-10d45c7eda57?w=200&auto=format&fit=crop&q=80" alt="David Kamau" />
                  <div>
                    <strong>David Kamau · CEO, SafariPay</strong>
                    <small><CountryFlag countryIsoOrName="Kenya" /> Nairobi, Kenya</small>
                  </div>
                </div>
                <p className="rfi-tour-copy">
                  David opens Kwame&apos;s link, sees a clear notice that Kwame recommended Amaka, reviews her verified
                  portfolio, and clicks <strong>Hire</strong>.
                </p>
              </>
            )}

            {currentStep === 4 && (
              <>
                <span className="rfi-eyebrow">Step 4 of 6 · Trust Vault</span>
                <h2 className="rfi-h2">Funds are locked in the Trust Vault</h2>
                <div className="rfi-tour-person">
                  <img src="https://images.unsplash.com/photo-1507152832244-10d45c7eda57?w=200&auto=format&fit=crop&q=80" alt="David Kamau" />
                  <div>
                    <strong>Escrow funded before kickoff</strong>
                    <small>Protected milestone custody</small>
                  </div>
                </div>
                <p className="rfi-tour-copy">
                  David deposits the project budget into Refeir&apos;s Trust Vault. Amaka starts designing knowing the
                  money is already secured.
                </p>
              </>
            )}

            {currentStep === 5 && (
              <>
                <span className="rfi-eyebrow">Step 5 of 6 · Delivery</span>
                <h2 className="rfi-h2">Amaka delivers and David approves</h2>
                <div className="rfi-tour-person">
                  <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80" alt="Amaka Nwosu" />
                  <div>
                    <strong>Milestones 1 &amp; 2 approved</strong>
                    <small>Delivered 2 days ahead of schedule</small>
                  </div>
                </div>
                <p className="rfi-tour-copy">
                  Amaka uploads the completed Figma design system. David reviews the deliverables in the workspace and
                  approves release with one click.
                </p>
              </>
            )}

            {currentStep === 6 && (
              <>
                <span className="rfi-eyebrow">Step 6 of 6 · Instant split payout</span>
                <h2 className="rfi-h2">Everyone gets paid in their own country</h2>
                <div className="rfi-tour-person">
                  <img src="https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=200&auto=format&fit=crop&q=80" alt="Kwame Mensah" />
                  <div>
                    <strong>Automatic cross-border settlement</strong>
                    <small>Nigeria · Ghana · Kenya</small>
                  </div>
                </div>
                <p className="rfi-tour-copy">
                  Refeir settles the project automatically: Amaka receives her payout in Lagos, and Kwame receives his 10%
                  scout reward on MTN Mobile Money in Accra.
                </p>
              </>
            )}
          </div>

          {/* Right: Live Visual Card */}
          <div className="rfi-tour-visual">
            {currentStep === 1 && (
              <>
                <div className="rfi-tour-visual-label">Service summary</div>
                <div className="rfi-tour-row"><span>Service</span><strong>Fintech UI/UX System</strong></div>
                <div className="rfi-tour-row"><span>Package price</span><strong>₦1,000,000</strong></div>
                <div className="rfi-tour-row"><span>Scout reward</span><strong>10% (₦100,000)</strong></div>
                <div className="rfi-tour-total"><span>Status</span><span>Live on marketplace</span></div>
              </>
            )}

            {currentStep === 2 && (
              <>
                <div className="rfi-tour-visual-label">Attribution snapshot</div>
                <div className="rfi-tour-row"><span>Scout</span><strong>Kwame Mensah</strong></div>
                <div className="rfi-tour-row"><span>Protection window</span><strong>30 days locked</strong></div>
                <div className="rfi-tour-row"><span>Locked reward</span><strong>10%</strong></div>
                <div className="rfi-tour-code">RF-KWAME-AMAKA</div>
              </>
            )}

            {currentStep === 3 && (
              <>
                <div className="rfi-tour-visual-label">Transparent intro</div>
                <div className="rfi-tour-row"><span>Client</span><strong>David Kamau (Kenya)</strong></div>
                <div className="rfi-tour-row"><span>Referred by</span><strong>Kwame Mensah</strong></div>
                <div className="rfi-tour-row"><span>Disclosure</span><strong>Shown upfront</strong></div>
                <div className="rfi-tour-total"><span>Action</span><span>Ready to hire</span></div>
              </>
            )}

            {currentStep === 4 && (
              <>
                <div className="rfi-tour-visual-label">Trust Vault receipt</div>
                <div className="rfi-tour-row"><span>Project budget</span><strong>₦1,000,000</strong></div>
                <div className="rfi-tour-row"><span>5% protection fee</span><strong>₦50,000</strong></div>
                <div className="rfi-tour-row"><span>Escrow status</span><strong>Secured</strong></div>
                <div className="rfi-tour-total"><span>Total funded</span><span>₦1,050,000</span></div>
              </>
            )}

            {currentStep === 5 && (
              <>
                <div className="rfi-tour-visual-label">Milestone status</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.9rem' }}>
                  <CheckCircle2 size={26} color="#A3F55B" />
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.98rem', fontWeight: 500 }}>Approved by client</strong>
                    <small style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.76rem' }}>Ready for automatic payout</small>
                  </div>
                </div>
                <div className="rfi-tour-row"><span>Milestone 1</span><strong>Wireframes ✓</strong></div>
                <div className="rfi-tour-row"><span>Milestone 2</span><strong>Design System ✓</strong></div>
              </>
            )}

            {currentStep === 6 && (
              <>
                <div className="rfi-tour-visual-label">3-way settlement</div>
                <div className="rfi-tour-row">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><Wallet size={14} color="#A3F55B" /> Amaka (NG Bank)</span>
                  <strong>₦900,000</strong>
                </div>
                <div className="rfi-tour-row">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><Award size={14} color="#A3F55B" /> Kwame (MTN MoMo)</span>
                  <strong>₦100,000</strong>
                </div>
                <div className="rfi-tour-row">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><ShieldCheck size={14} color="#A3F55B" /> Protection fee</span>
                  <strong>₦50,000</strong>
                </div>
                <div className="rfi-tour-total"><span>Settlement</span><span>Complete</span></div>
              </>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="rfi-tour-nav">
          <button
            type="button"
            onClick={handlePrevStep}
            disabled={currentStep === 1}
            className="rf-btn rf-btn-secondary rfi-btn"
            style={{ opacity: currentStep === 1 ? 0.4 : 1 }}
          >
            <ArrowLeft size={16} /> Previous step
          </button>

          {currentStep < 6 ? (
            <button type="button" onClick={handleNextStep} className="rf-btn rf-btn-primary rf-btn-lg rfi-btn">
              Next step ({currentStep + 1}/6) <ArrowRight size={16} />
            </button>
          ) : (
            <button type="button" onClick={() => onNavigate('/marketplace')} className="rf-btn rf-btn-primary rf-btn-lg rfi-btn">
              Explore marketplace <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
