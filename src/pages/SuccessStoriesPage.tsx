import React, { useMemo, useState } from 'react';
import { Award, ArrowRight, CheckCircle2, Globe2, MapPin, TrendingUp, Users } from 'lucide-react';
import '../styles/info-pages.css';

interface SuccessStoriesPageProps {
  onNavigate?: (path: string) => void;
}

type StoryCategory = 'ALL' | 'TALENT' | 'SCOUT' | 'CLIENT';

const STORIES = [
  {
    name: 'Amaka Nwosu',
    role: 'Senior Product Designer',
    country: 'Lagos, Nigeria',
    category: 'TALENT' as const,
    tag: 'Talent',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
    quote:
      'I was earning ₦250,000 a month locally. Within three months on Refeir, I landed a UK client at $3,200 a month with milestone escrow. I have never missed a payout.',
    earned: '$38,400 earned',
    projects: '12 projects'
  },
  {
    name: 'Kofi Boateng',
    role: 'Tech Connector & Scout',
    country: 'Accra, Ghana',
    category: 'SCOUT' as const,
    tag: 'Scout',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80',
    quote:
      'I recommend about three engineers a week from my network. Last month I earned GH₵14,200 in referral rewards without doing any client work myself.',
    earned: 'GH₵180,000 earned',
    projects: '47 referrals'
  },
  {
    name: 'David Kamau',
    role: 'CTO, Twiga Logistics',
    country: 'Nairobi, Kenya',
    category: 'CLIENT' as const,
    tag: 'Client',
    avatar: 'https://images.unsplash.com/photo-1507152832244-10d45c7eda57?auto=format&fit=crop&w=800&q=80',
    quote:
      'We needed four senior backend engineers in ten days for a sprint. Refeir sent six verified candidates, we hired four, and every milestone shipped on time.',
    earned: 'KSh 4.2M managed',
    projects: '8 hires'
  },
  {
    name: 'Fatima Al-Rashid',
    role: 'Full-Stack Engineer',
    country: 'Cairo, Egypt',
    category: 'TALENT' as const,
    tag: 'Talent',
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=80',
    quote:
      'I always struggled to find platforms that supported my currency and paid on time. Refeir gave me USD contracts with smooth local EGP payouts.',
    earned: '$22,000 earned',
    projects: '6 projects'
  }
];

const STATS = [
  { icon: TrendingUp, value: '$1.2M+', label: 'Paid through Trust Vault' },
  { icon: Award, value: '10%', label: 'Locked scout reward' },
  { icon: CheckCircle2, value: '4.9 / 5', label: 'Average project rating' },
  { icon: Globe2, value: '54', label: 'African markets connected' }
];

export const SuccessStoriesPage: React.FC<SuccessStoriesPageProps> = ({ onNavigate = () => {} }) => {
  const [filter, setFilter] = useState<StoryCategory>('ALL');

  const visibleStories = useMemo(
    () => (filter === 'ALL' ? STORIES : STORIES.filter((s) => s.category === filter)),
    [filter]
  );

  return (
    <div className="rfi-page">
      {/* Split Hero */}
      <section className="rfi-hero">
        <div className="rfi-container rfi-hero-split">
          <div>
            <span className="rfi-eyebrow">
              <Users size={14} />
              Success stories
            </span>
            <h1 className="rfi-h1">
              Real people. <span className="rfi-accent">Real earnings.</span>
            </h1>
            <p className="rfi-lead">
              From Lagos to Nairobi, Cairo to Accra — see how talent, scouts, and hiring teams use Refeir to work across
              borders with guaranteed payouts.
            </p>
            <div className="rfi-actions">
              <button onClick={() => onNavigate('/marketplace')} className="rf-btn rf-btn-primary rf-btn-lg rfi-btn">
                Explore talent <ArrowRight size={16} />
              </button>
              <button onClick={() => onNavigate('/scouts')} className="rf-btn rf-btn-secondary rf-btn-lg rfi-btn">
                Become a scout
              </button>
            </div>
          </div>

          <div className="rfi-hero-photo">
            <img
              src="https://images.unsplash.com/photo-1531497865144-0464ef8fb9a9?auto=format&fit=crop&w=900&q=80"
              alt="African professionals collaborating"
              loading="lazy"
            />
            <div className="rfi-photo-badge">
              <CheckCircle2 size={20} color="#A3F55B" />
              <div>
                <strong>Verified milestones, every time</strong>
                <small>100% protected by Trust Vault escrow</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="rfi-container">
        {/* Stats */}
        <div className="rfi-stats">
          {STATS.map(({ icon: Icon, value, label }) => (
            <div key={label} className="rfi-stat">
              <span className="rfi-stat-icon"><Icon size={18} /></span>
              <div>
                <div className="rfi-stat-val">{value}</div>
                <div className="rfi-stat-lbl">{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
          <h2 className="rfi-h2" style={{ margin: 0 }}>Stories from the network</h2>
          <div className="rfi-pills" role="tablist" aria-label="Filter stories by role">
            {(
              [
                { id: 'ALL', label: 'All stories' },
                { id: 'TALENT', label: 'Talent' },
                { id: 'SCOUT', label: 'Scouts' },
                { id: 'CLIENT', label: 'Clients' }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`rfi-pill ${filter === tab.id ? 'is-active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stories Grid */}
        <div className="rfi-stories-grid">
          {visibleStories.map((story) => (
            <article key={story.name} className="rfi-story-card">
              <div className="rfi-story-media">
                <img src={story.avatar} alt={story.name} loading="lazy" />
                <span className="rfi-story-tag">{story.tag}</span>
              </div>
              <div className="rfi-story-body">
                <p className="rfi-story-quote">&ldquo;{story.quote}&rdquo;</p>
                <div className="rfi-story-person">
                  <div>
                    <div className="rfi-story-name">{story.name}</div>
                    <div className="rfi-story-role">
                      {story.role} · <MapPin size={12} style={{ display: 'inline', verticalAlign: '-1px' }} /> {story.country}
                    </div>
                  </div>
                  <div className="rfi-story-metrics">
                    <span className="rfi-metric-pill">{story.earned}</span>
                    <span className="rfi-metric-pill">{story.projects}</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* CTA */}
        <div className="rfi-cta-band">
          <h2>Write your own story</h2>
          <p>Join thousands of scouts, talent, and teams building their careers and businesses on Refeir.</p>
          <div className="rfi-actions rfi-actions-center" style={{ marginTop: 0 }}>
            <button onClick={() => onNavigate('/marketplace')} className="rf-btn rf-btn-primary rf-btn-lg rfi-btn">
              Explore talent <ArrowRight size={16} />
            </button>
            <button onClick={() => onNavigate('/scouts')} className="rf-btn rf-btn-secondary rf-btn-lg rfi-btn">
              Become a scout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
