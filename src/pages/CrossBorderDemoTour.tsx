import React, { useState } from 'react';
import { CountryFlag } from '../components/common/CountryFlag';
import { CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';
import confetti from 'canvas-confetti';
import '../styles/info-pages.css';

interface CrossBorderDemoTourProps {
  onNavigate: (path: string) => void;
}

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
      <div className="rfi-container" style={{ maxWidth: '900px', paddingTop: '3rem' }}>
        {/* Header */}
        <div className="rfi-hero-center" style={{ marginBottom: '2.25rem' }}>
          <h1 className="rfi-h1">
            The Pan-African <span className="rfi-accent">Cross-Border Journey</span>
          </h1>
          <p className="rfi-lead">
            Watch how Refeir connects a Nigerian designer, a Ghanaian scout, and a Kenyan client with locked rewards
            and protected funds.
          </p>
        </div>

        {/* 6-step progress bar */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
            gap: '0.5rem',
            marginBottom: '2rem'
          }}
        >
          {[1, 2, 3, 4, 5, 6].map((step) => (
            <button
              key={step}
              type="button"
              aria-label={`Go to step ${step}`}
              onClick={() => setCurrentStep(step)}
              style={{
                height: '6px',
                border: 0,
                padding: 0,
                cursor: 'pointer',
                borderRadius: '999px',
                backgroundColor: step <= currentStep ? '#66BB2A' : 'var(--rf-bg-card-border)',
                transition: 'background-color 0.2s ease'
              }}
            />
          ))}
        </div>

        {/* Single modern demo card */}
        <div className="rfi-demo-card">
          {/* STEP 1 */}
          {currentStep === 1 && (
            <div>
              <span className="rfi-demo-step-pill">Step 1 of 6 · Talent offer</span>
              <h2 className="rfi-h2" style={{ marginBottom: '1rem' }}>
                Amaka in Lagos sets up her service
              </h2>
              <div className="rfi-tour-person">
                <img
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80"
                  alt="Amaka Nwosu"
                />
                <div>
                  <strong>Amaka Nwosu</strong>
                  <small>
                    <CountryFlag countryIsoOrName="Nigeria" /> Lagos, Nigeria
                  </small>
                </div>
              </div>
              <p className="rfi-tour-copy">
                Amaka offers a full <strong>Fintech Mobile App UI/UX Design</strong> package. She prices it at{' '}
                <strong>₦1,000,000</strong> and locks a <strong>10% scout reward (₦100,000)</strong> so people across
                Africa can champion her work.
              </p>
            </div>
          )}

          {/* STEP 2 */}
          {currentStep === 2 && (
            <div>
              <span className="rfi-demo-step-pill">Step 2 of 6 · Scout discovery &amp; lock</span>
              <h2 className="rfi-h2" style={{ marginBottom: '1rem' }}>
                Kwame in Accra creates a locked referral link
              </h2>
              <div className="rfi-tour-person">
                <img
                  src="https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=200&auto=format&fit=crop&q=80"
                  alt="Kwame Mensah"
                />
                <div>
                  <strong>Kwame Mensah · Verified Scout</strong>
                  <small>
                    <CountryFlag countryIsoOrName="Ghana" /> Accra, Ghana
                  </small>
                </div>
              </div>
              <p className="rfi-tour-copy">
                Kwame knows a founder in Nairobi looking for a fintech designer. He clicks <strong>Refer</strong>,
                generating locked link <code className="rfi-demo-code-inline">RF-KWAME-AMAKA</code> with a 30-day
                attribution lock, and shares it on WhatsApp.
              </p>
            </div>
          )}

          {/* STEP 3 */}
          {currentStep === 3 && (
            <div>
              <span className="rfi-demo-step-pill">Step 3 of 6 · Client visit &amp; disclosure</span>
              <h2 className="rfi-h2" style={{ marginBottom: '1rem' }}>
                David in Nairobi visits with full transparency
              </h2>
              <div className="rfi-tour-person">
                <img
                  src="https://images.unsplash.com/photo-1507152832244-10d45c7eda57?w=200&auto=format&fit=crop&q=80"
                  alt="David Kamau"
                />
                <div>
                  <strong>David Kamau · CEO, SafariPay</strong>
                  <small>
                    <CountryFlag countryIsoOrName="Kenya" /> Nairobi, Kenya
                  </small>
                </div>
              </div>
              <div className="rfi-demo-callout">
                <strong>Visitor disclosure:</strong> &ldquo;Recommended through Kwame Mensah. The scout may receive a
                referral reward if you hire this professional and the project is completed.&rdquo;
              </div>
              <p className="rfi-tour-copy">
                David reviews Amaka&apos;s verified portfolio and clicks <strong>Hire Professional</strong>.
              </p>
            </div>
          )}

          {/* STEP 4 */}
          {currentStep === 4 && (
            <div>
              <span className="rfi-demo-step-pill">Step 4 of 6 · Trust Vault protection</span>
              <h2 className="rfi-h2" style={{ marginBottom: '1.25rem' }}>
                Protected payment funded in milestone custody
              </h2>
              <div className="rfi-demo-receipt">
                <div className="rfi-demo-receipt-row">
                  <span>Project base amount</span>
                  <strong>₦1,000,000</strong>
                </div>
                <div className="rfi-demo-receipt-row">
                  <span>5% Refeir protection fee</span>
                  <strong>₦50,000</strong>
                </div>
                <div className="rfi-demo-receipt-total">
                  <span>David pays</span>
                  <span>₦1,050,000</span>
                </div>
              </div>
              <p className="rfi-tour-copy">
                The funds are safely locked in Refeir&apos;s Trust Vault. Amaka starts designing with complete peace of
                mind.
              </p>
            </div>
          )}

          {/* STEP 5 */}
          {currentStep === 5 && (
            <div>
              <span className="rfi-demo-step-pill">Step 5 of 6 · Delivery &amp; approval</span>
              <h2 className="rfi-h2" style={{ marginBottom: '1.25rem' }}>
                Amaka delivers designs &amp; David approves
              </h2>
              <div className="rfi-demo-approved">
                <CheckCircle2 size={38} color="#14A800" style={{ margin: '0 auto 0.5rem', display: 'block' }} />
                <strong>Milestones 1 &amp; 2 approved in Nairobi</strong>
                <small>Delivered 2 days ahead of schedule</small>
              </div>
              <p className="rfi-tour-copy">
                Once David approves the deliverables in the workspace, the settlement engine triggers automatic local
                payouts.
              </p>
            </div>
          )}

          {/* STEP 6 */}
          {currentStep === 6 && (
            <div>
              <span className="rfi-demo-step-pill">Step 6 of 6 · Multi-country settlement</span>
              <h2 className="rfi-h2" style={{ marginBottom: '1.25rem' }}>
                Payouts settle across Africa automatically
              </h2>
              <div className="rfi-demo-split-grid">
                <div className="rfi-demo-split-item">
                  <small>Amaka · Talent (Nigeria)</small>
                  <strong>₦900,000 Net</strong>
                  <span>Direct to Zenith Bank Nigeria</span>
                </div>
                <div className="rfi-demo-split-item is-highlight">
                  <small>Kwame · Scout (Ghana)</small>
                  <strong>₦100,000 Reward</strong>
                  <span>Withdrawn to MTN MoMo Ghana</span>
                </div>
                <div className="rfi-demo-split-item">
                  <small>Refeir Platform</small>
                  <strong>₦50,000 Fee</strong>
                  <span>Protection &amp; escrow cover</span>
                </div>
              </div>
              <p className="rfi-tour-copy" style={{ textAlign: 'center' }}>
                Everyone wins with zero friction, locked trust, and local currency settlement.
              </p>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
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
