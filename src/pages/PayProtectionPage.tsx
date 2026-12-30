import React from 'react';
import { ShieldCheck, Lock, ArrowRight, Clock, CreditCard, Globe2, CheckCircle2 } from 'lucide-react';
import '../styles/info-pages.css';

interface PayProtectionPageProps {
  onNavigate?: (path: string) => void;
}

const FLOW_STEPS = [
  {
    num: '1',
    title: 'Client funds the Trust Vault',
    desc: 'Before work begins, the project budget is placed in a protected milestone account. Both sides see it is funded.'
  },
  {
    num: '2',
    title: 'Talent delivers milestones',
    desc: 'Work is broken into clear checkpoints. The client reviews each delivery and approves when it matches the brief.'
  },
  {
    num: '3',
    title: 'Talent & Scout get paid',
    desc: 'Approved funds release straight to local bank or mobile money accounts, and the scout receives their locked reward.'
  }
];

const PROTECTIONS = [
  {
    icon: Lock,
    title: '100% escrow protection',
    desc: 'Funds are held in a protected project vault before work starts, so talent never has to chase invoices.'
  },
  {
    icon: Clock,
    title: '3–7 day security review',
    desc: 'First-time milestone payouts go through a short 3–7 day check to stop fraud and chargebacks before hitting your bank.'
  },
  {
    icon: Globe2,
    title: '54-country payment rails',
    desc: 'Pay and get paid using M-Pesa, MTN MoMo, local bank transfers, or international cards via local partners.'
  },
  {
    icon: CreditCard,
    title: 'Licensed payment partners',
    desc: 'Every transaction runs through PCI-DSS certified gateways and licensed payment providers in each country.'
  }
];

export const PayProtectionPage: React.FC<PayProtectionPageProps> = ({ onNavigate = () => {} }) => {
  return (
    <div className="rfi-page">
      {/* Split Hero */}
      <section className="rfi-hero">
        <div className="rfi-container rfi-hero-split">
          <div>
            <span className="rfi-eyebrow">
              <ShieldCheck size={14} />
              Milestone pay protection
            </span>
            <h1 className="rfi-h1">
              Every project, <span className="rfi-accent">protected from day one.</span>
            </h1>
            <p className="rfi-lead">
              Refeir is a technology platform — not a bank. Every payment is held and processed through licensed, regulated
              payment partners so clients, talent, and scouts are always protected.
            </p>
            <div className="rfi-actions">
              <button onClick={() => onNavigate('/trust')} className="rf-btn rf-btn-primary rf-btn-lg rfi-btn">
                Trust &amp; Safety policy <ArrowRight size={16} />
              </button>
              <button onClick={() => onNavigate('/demo-tour')} className="rf-btn rf-btn-secondary rf-btn-lg rfi-btn">
                See payout demo
              </button>
            </div>
          </div>

          <div className="rfi-hero-photo">
            <img
              src="https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=900&q=80"
              alt="Secure project milestone payments"
              loading="lazy"
            />
            <div className="rfi-photo-badge">
              <CheckCircle2 size={20} color="#A3F55B" />
              <div>
                <strong>Trust Vault active</strong>
                <small>Funds release only when milestones are approved</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="rfi-container">
        {/* How it works */}
        <div style={{ marginBottom: '1.5rem' }}>
          <span className="rfi-eyebrow">How it works</span>
          <h2 className="rfi-h2">Three steps from kickoff to payout</h2>
        </div>

        <div className="rfi-flow-steps">
          {FLOW_STEPS.map((step) => (
            <div key={step.num} className="rfi-flow-step">
              <span className="rfi-step-num">{step.num}</span>
              <h3 className="rfi-h3">{step.title}</h3>
              <p>{step.desc}</p>
            </div>
          ))}
        </div>

        {/* 4 Protections */}
        <div className="rfi-cards-2">
          {PROTECTIONS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rfi-feature-card">
              <span className="rfi-feature-icon"><Icon size={20} /></span>
              <h3 className="rfi-h3">{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>

        {/* Plain-English Disclosure */}
        <div className="rfi-notice-card">
          <h2 className="rfi-h2" style={{ fontSize: '1.35rem' }}>How payments are handled</h2>
          <p>
            Refeir connects professionals and manages project milestones. We do not operate as a bank or hold customer deposits
            directly — all project funds, escrow holding, and local payouts are handled by licensed payment gateways and
            banking partners (such as Paystack, Flutterwave, M-Pesa, and MTN MoMo) in each country.
          </p>
          <p>
            Questions about a payout, refund, or milestone dispute? Reach our compliance team at{' '}
            <strong className="rfi-accent">payments@refeir.africa</strong>.
          </p>
        </div>

        {/* CTA */}
        <div className="rfi-cta-band">
          <h2>Hire and work with peace of mind</h2>
          <p>Explore verified talent across 54 African countries or review our full Trust &amp; Safety standards.</p>
          <div className="rfi-actions rfi-actions-center" style={{ marginTop: 0 }}>
            <button onClick={() => onNavigate('/marketplace')} className="rf-btn rf-btn-primary rf-btn-lg rfi-btn">
              Browse marketplace <ArrowRight size={16} />
            </button>
            <button onClick={() => onNavigate('/trust')} className="rf-btn rf-btn-secondary rf-btn-lg rfi-btn">
              Trust &amp; Safety
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
