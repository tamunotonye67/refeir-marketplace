import React from 'react';
import {
  ShieldCheck,
  Lock,
  Globe2,
  ArrowRight,
  CheckCircle2,
  Award,
  TrendingUp,
  Compass,
  X,
  Check,
  Wallet,
  Users
} from 'lucide-react';
import '../styles/why-refeir.css';

interface WhyRefeirPageProps {
  onNavigate: (path: string) => void;
}

const IMG = {
  heroMain: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=900&auto=format&fit=crop&q=80',
  heroSide: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=500&auto=format&fit=crop&q=80',
  avatarA: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=150&auto=format&fit=crop&q=80',
  avatarB: 'https://images.unsplash.com/photo-1507152832244-10d45c7eda57?w=150&auto=format&fit=crop&q=80',
  avatarC: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  pillar1: 'https://images.unsplash.com/photo-1531497865144-0464ef8fb9a9?w=800&auto=format&fit=crop&q=80',
  pillar2: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80',
  pillar3: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&auto=format&fit=crop&q=80',
  pillar4: 'https://images.unsplash.com/photo-1573496799652-408c2ac9fe98?w=800&auto=format&fit=crop&q=80'
};

const STATS = [
  { icon: Award, value: '10%', label: 'Guaranteed scout reward' },
  { icon: ShieldCheck, value: '100%', label: 'Trust Vault protected' },
  { icon: Globe2, value: '54', label: 'African markets' },
  { icon: Lock, value: '30 days', label: 'Locked attribution' }
];

const PILLARS = [
  {
    icon: Lock,
    tag: 'Scouts',
    title: 'Locked referral attribution',
    text: 'Every RF-link snapshots the price and scout commission. Rewards are guaranteed — no chasing, no follow-ups.',
    img: IMG.pillar1
  },
  {
    icon: ShieldCheck,
    tag: 'Clients',
    title: 'Trust Vault milestone protection',
    text: 'Funds are secured before work starts and released only when milestones are approved.',
    img: IMG.pillar2
  },
  {
    icon: Wallet,
    tag: 'Payments',
    title: 'Native Pan-African rails',
    text: 'M-Pesa, MTN & Vodafone MoMo, NGN bank transfer and cross-border payouts — built in.',
    img: IMG.pillar3
  },
  {
    icon: TrendingUp,
    tag: 'Talent',
    title: 'Verified peer reputation',
    text: 'Verified work, portfolios and client reviews that unlock priority matching over time.',
    img: IMG.pillar4
  }
];

const OLD_WAY = ['Cold, anonymous matching', 'Heavy platform markups', 'Referrers go unpaid', 'Payment risk for both sides'];
const REFEIR_WAY = ['Warm intros from trusted scouts', 'Pay incredibly less for more', '10% scout reward, locked', 'Trust Vault escrow on every milestone'];

export const WhyRefeirPage: React.FC<WhyRefeirPageProps> = ({ onNavigate }) => {
  return (
    <div className="rfw-page">
      {/* Hero */}
      <section className="rfw-hero">
        <div className="rfw-container rfw-hero-grid">
          <div className="rfw-hero-copy">
            <span className="rfw-eyebrow">
              <Compass size={14} strokeWidth={2} />
              The Refeir difference
            </span>
            <h1 className="rfw-h1">
              Word-of-mouth, turned into <span className="rfw-accent">Africa&apos;s economic engine</span>
            </h1>
            <p className="rfw-lead">
              Hire through trusted networks, not cold listings. Scouts earn locked rewards, every project is protected by the
              Trust Vault, and talent spans 54 markets.
            </p>
            <div className="rfw-actions">
              <button onClick={() => onNavigate('/marketplace')} className="rf-btn rf-btn-primary rf-btn-lg rfw-btn">
                Browse talent <ArrowRight size={16} />
              </button>
              <button onClick={() => onNavigate('/scouts')} className="rf-btn rf-btn-secondary rf-btn-lg rfw-btn">
                Become a scout
              </button>
            </div>
            <div className="rfw-proof">
              <div className="rfw-avatars">
                <img src={IMG.avatarA} alt="" loading="lazy" />
                <img src={IMG.avatarB} alt="" loading="lazy" />
                <img src={IMG.avatarC} alt="" loading="lazy" />
              </div>
              <span>Trusted by professionals across Lagos, Nairobi, Accra &amp; Kigali</span>
            </div>
          </div>

          <div className="rfw-collage" aria-hidden="true">
            <div className="rfw-collage-main">
              <img src={IMG.heroMain} alt="" loading="lazy" />
            </div>
            <div className="rfw-collage-side">
              <img src={IMG.heroSide} alt="" loading="lazy" />
            </div>
            <div className="rfw-float rfw-float-reward">
              <span className="rfw-float-icon"><Award size={16} /></span>
              <div>
                <strong>Scout reward locked</strong>
                <small>10% · RF-K7Q2M9</small>
              </div>
            </div>
            <div className="rfw-float rfw-float-vault">
              <span className="rfw-float-icon rfw-float-icon-dark"><ShieldCheck size={16} /></span>
              <div>
                <strong>Trust Vault funded</strong>
                <small>Milestone 1 of 3</small>
              </div>
            </div>
            <div className="rfw-float rfw-float-match">
              <CheckCircle2 size={14} />
              <span>Matched in 48h</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="rfw-stats-wrap">
        <div className="rfw-container">
          <div className="rfw-stats">
            {STATS.map(({ icon: Icon, value, label }) => (
              <div key={label} className="rfw-stat">
                <span className="rfw-stat-icon"><Icon size={18} /></span>
                <div>
                  <div className="rfw-stat-value">{value}</div>
                  <div className="rfw-stat-label">{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Old way vs Refeir way */}
      <section className="rfw-section">
        <div className="rfw-container">
          <div className="rfw-head">
            <span className="rfw-eyebrow">Why it matters</span>
            <h2 className="rfw-h2">Hiring that runs on trust, not markups</h2>
            <p className="rfw-sub">Traditional platforms treat hiring as a cold transaction. Refeir puts people you trust back in the loop.</p>
          </div>
          <div className="rfw-compare">
            <div className="rfw-compare-card rfw-compare-old">
              <div className="rfw-compare-title">Traditional platforms</div>
              <ul>
                {OLD_WAY.map((item) => (
                  <li key={item}><span className="rfw-x"><X size={12} strokeWidth={2.5} /></span>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rfw-compare-card rfw-compare-new">
              <div className="rfw-compare-title">
                <img src="/RefeirFavicon.png" alt="" className="rfw-compare-logo" />
                The Refeir way
              </div>
              <ul>
                {REFEIR_WAY.map((item) => (
                  <li key={item}><span className="rfw-check"><Check size={12} strokeWidth={2.5} /></span>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Pillars with imagery */}
      <section className="rfw-section rfw-section-tint">
        <div className="rfw-container">
          <div className="rfw-head">
            <span className="rfw-eyebrow">Four pillars</span>
            <h2 className="rfw-h2">Built for how Africa actually works</h2>
          </div>
        </div>
        <div className="rfw-container rfw-pillars-container">
          <div className="rfw-pillars">
            {PILLARS.map(({ icon: Icon, tag, title, text, img }) => (
              <article key={title} className="rfw-pillar">
                <div className="rfw-pillar-media">
                  <img src={img} alt="" loading="lazy" />
                  <span className="rfw-pillar-tag">{tag}</span>
                </div>
                <div className="rfw-pillar-body">
                  <span className="rfw-pillar-icon"><Icon size={18} /></span>
                  <h3 className="rfw-h3">{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Refeir comparison table (moved from HomePage) */}
      <section className="rfw-section">
        <div className="rfw-container" style={{ maxWidth: '980px' }}>
          <div className="rfw-head">
            <span className="rfw-eyebrow">Side-by-side</span>
            <h2 className="rfw-h2">Why Choose Refeir?</h2>
            <p className="rfw-sub">How Refeir compares to traditional platforms</p>
          </div>

          <div className="rfw-table-card">
            <div className="rfw-table-scroll">
              <table className="rfw-table">
                <thead>
                  <tr>
                    <th>Feature / Capability</th>
                    <th className="rfw-col-refeir">REFEIR</th>
                    <th>Upwork / Fiverr</th>
                    <th>Offline Agencies</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="rfw-col-feature">10% Locked Scout Referral Reward</td>
                    <td className="rfw-col-refeir">
                      <span className="rfw-cell-status rfw-cell-good"><Check size={15} /> Guaranteed</span>
                    </td>
                    <td>
                      <span className="rfw-cell-status"><X size={15} color="var(--rf-vibrant-orange)" /> 0% (No rewards)</span>
                    </td>
                    <td>
                      <span className="rfw-cell-status"><X size={15} color="var(--rf-vibrant-orange)" /> Informal / Unpaid</span>
                    </td>
                  </tr>

                  <tr>
                    <td className="rfw-col-feature">54 Sovereign African Currency Rails</td>
                    <td className="rfw-col-refeir">
                      <span className="rfw-cell-status rfw-cell-good"><Check size={15} /> Native (M-Pesa, MoMo, Bank)</span>
                    </td>
                    <td>
                      <span className="rfw-cell-status"><X size={15} color="var(--rf-vibrant-orange)" /> Expensive USD wire fees</span>
                    </td>
                    <td>
                      <span className="rfw-cell-status">Manual international SWIFT</span>
                    </td>
                  </tr>

                  <tr>
                    <td className="rfw-col-feature">100% Trust Vault Milestone Protection</td>
                    <td className="rfw-col-refeir">
                      <span className="rfw-cell-status rfw-cell-good"><Check size={15} /> Double-entry Vault</span>
                    </td>
                    <td>
                      <span className="rfw-cell-status rfw-cell-neutral"><Check size={15} /> Trust Vault available</span>
                    </td>
                    <td>
                      <span className="rfw-cell-status"><X size={15} color="var(--rf-vibrant-orange)" /> Risky 50% upfront invoices</span>
                    </td>
                  </tr>

                  <tr>
                    <td className="rfw-col-feature">Paid Connects &amp; Bidding Tokens</td>
                    <td className="rfw-col-refeir">
                      <span className="rfw-cell-status rfw-cell-good"><Check size={15} /> Zero ($0 Forever)</span>
                    </td>
                    <td>
                      <span className="rfw-cell-status"><X size={15} color="var(--rf-vibrant-orange)" /> Expensive Connects to bid</span>
                    </td>
                    <td>N/A</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Trust flow graphic */}
      <section className="rfw-section" style={{ paddingTop: 0 }}>
        <div className="rfw-container">
          <div className="rfw-flow">
            <div className="rfw-flow-copy">
              <span className="rfw-eyebrow rfw-eyebrow-light">How trust flows</span>
              <h2 className="rfw-h2 rfw-h2-light">One introduction. Three people win.</h2>
              <p className="rfw-sub rfw-sub-light">
                A scout recommends someone they know. The client hires with confidence, talent gets paid safely, and the scout
                earns a locked reward.
              </p>
            </div>
            <div className="rfw-flow-graphic" aria-hidden="true">
              <svg className="rfw-flow-lines" viewBox="0 0 300 200" preserveAspectRatio="none">
                <path d="M60 150 Q150 10 240 150" />
                <path d="M60 150 L240 150" />
              </svg>
              <div className="rfw-node rfw-node-scout">
                <img src={IMG.avatarC} alt="" loading="lazy" />
                <span>Scout</span>
                <small>+10% reward</small>
              </div>
              <div className="rfw-node rfw-node-client">
                <img src={IMG.avatarB} alt="" loading="lazy" />
                <span>Client</span>
                <small>Vault protected</small>
              </div>
              <div className="rfw-node rfw-node-talent">
                <img src={IMG.avatarA} alt="" loading="lazy" />
                <span>Talent</span>
                <small>Paid on time</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="rfw-section rfw-section-cta">
        <div className="rfw-container">
          <div className="rfw-cta">
            <span className="rfw-cta-icon"><Users size={20} /></span>
            <h2 className="rfw-h2">Ready to hire the trusted way?</h2>
            <p className="rfw-sub">Post a job in minutes or start earning by recommending people you trust.</p>
            <div className="rfw-actions rfw-actions-center">
              <button onClick={() => onNavigate('/post-job')} className="rf-btn rf-btn-primary rf-btn-lg rfw-btn">
                Post a job
              </button>
              <button onClick={() => onNavigate('/demo-tour')} className="rf-btn rf-btn-secondary rf-btn-lg rfw-btn">
                Take the demo tour
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
