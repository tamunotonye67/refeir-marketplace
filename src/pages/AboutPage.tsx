import React from 'react';
import { Globe2, Users, TrendingUp, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import '../styles/info-pages.css';

interface AboutPageProps {
  onNavigate?: (path: string) => void;
}

const LEADERSHIP = [
  {
    name: 'Tonye Taylor',
    role: 'Founder & CEO',
    country: 'Nigeria',
    bio: "Building Africa's cross-border professional infrastructure. Previously led product at Pan-African fintech ventures.",
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Amara Diallo',
    role: 'CTO & Co-founder',
    country: 'Senegal',
    bio: 'Distributed systems architect with 12 years building payments infrastructure across West and East Africa.',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Kofi Mensah',
    role: 'VP Growth & Scout Network',
    country: 'Ghana',
    bio: 'Former Google Africa lead. Built talent ecosystems across 14 African countries reaching 200K+ professionals.',
    avatar: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Wanjiku Kamau',
    role: 'Head of Compliance & Legal',
    country: 'Kenya',
    bio: 'Pan-African financial regulatory specialist covering NDPR, POPIA, and cross-border payment compliance.',
    avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=600&q=80'
  }
];

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Our mission',
    desc: 'Build a pan-African talent marketplace where every trusted introduction is rewarded, every project is protected, and every payout arrives on time.'
  },
  {
    icon: TrendingUp,
    title: 'Our vision',
    desc: 'A continent where African talent wins local and global contracts as equals — backed by verified work and reliable escrow.'
  },
  {
    icon: Users,
    title: 'Our impact',
    desc: 'Connecting thousands of verified professionals with hiring teams across 54 markets, with ₦48M+ in protected project milestones.'
  }
];

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate = () => {} }) => {
  return (
    <div className="rfi-page">
      {/* Split Hero */}
      <section className="rfi-hero">
        <div className="rfi-container rfi-hero-split">
          <div>
            <span className="rfi-eyebrow">
              <Globe2 size={14} />
              About Refeir &amp; leadership
            </span>
            <h1 className="rfi-h1">
              Built for Africa&apos;s talent. <span className="rfi-accent">Powered by its networks.</span>
            </h1>
            <p className="rfi-lead">
              Refeir started with a simple idea: great engineers, designers, and operators across Africa deserve a
              platform that respects their work — and guarantees they get paid.
            </p>
            <div className="rfi-actions">
              <button onClick={() => onNavigate('/marketplace')} className="rf-btn rf-btn-primary rf-btn-lg rfi-btn">
                Explore talent <ArrowRight size={16} />
              </button>
              <button onClick={() => onNavigate('/contact')} className="rf-btn rf-btn-secondary rf-btn-lg rfi-btn">
                Contact us
              </button>
            </div>
          </div>

          <div className="rfi-hero-photo">
            <img
              src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80"
              alt="Refeir team and African professionals"
              loading="lazy"
            />
            <div className="rfi-photo-badge">
              <CheckCircle2 size={20} color="#A3F55B" />
              <div>
                <strong>Fair opportunity across 54 markets</strong>
                <small>Lagos · Accra · Nairobi · Dakar</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="rfi-container">
        {/* Mission / Vision / Impact */}
        <div className="rfi-mission-grid">
          {PILLARS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rfi-feature-card">
              <span className="rfi-feature-icon"><Icon size={20} /></span>
              <h3 className="rfi-h3">{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>

        {/* Leadership */}
        <div style={{ marginBottom: '1.75rem' }}>
          <span className="rfi-eyebrow">Leadership</span>
          <h2 className="rfi-h2">The team behind Refeir</h2>
          <p className="rfi-lead">Operators, engineers, and compliance leaders building Africa&apos;s trusted work layer.</p>
        </div>

        <div className="rfi-team-grid">
          {LEADERSHIP.map((person) => (
            <article key={person.name} className="rfi-team-card">
              <div className="rfi-team-photo">
                <img src={person.avatar} alt={person.name} loading="lazy" />
              </div>
              <div className="rfi-team-body">
                <h3 className="rfi-h3" style={{ marginBottom: 0 }}>{person.name}</h3>
                <div className="rfi-team-role">{person.role}</div>
                <div className="rfi-team-country">{person.country}</div>
                <p className="rfi-team-bio">{person.bio}</p>
              </div>
            </article>
          ))}
        </div>

        {/* CTA */}
        <div className="rfi-cta-band">
          <h2>Join the movement</h2>
          <p>
            Whether you are hiring, freelancing, or recommending people you trust — Refeir is built for your next step.
          </p>
          <div className="rfi-actions rfi-actions-center" style={{ marginTop: 0 }}>
            <button onClick={() => onNavigate('/marketplace')} className="rf-btn rf-btn-primary rf-btn-lg rfi-btn">
              Explore talent <ArrowRight size={16} />
            </button>
            <button onClick={() => onNavigate('/contact')} className="rf-btn rf-btn-secondary rf-btn-lg rfi-btn">
              Contact us
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
