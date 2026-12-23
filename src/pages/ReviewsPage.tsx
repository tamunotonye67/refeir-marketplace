import React, { useMemo, useState } from 'react';
import { Star, ArrowRight, ShieldCheck, CheckCircle2, Globe2 } from 'lucide-react';
import '../styles/reviews.css';

interface ReviewsPageProps {
  onNavigate?: (path: string) => void;
}

type ReviewRole = 'ALL' | 'CLIENT' | 'TALENT' | 'SCOUT';

interface ReviewItem {
  name: string;
  role: string;
  category: Exclude<ReviewRole, 'ALL'>;
  text: string;
  avatar: string;
}

const REVIEWS: ReviewItem[] = [
  {
    name: 'Taiwo Adeyemi',
    role: 'Client · Lagos, Nigeria',
    category: 'CLIENT',
    text: 'Hired a senior React developer in 48 hours. The escrow protection meant I could kick off the project immediately knowing funds were safe. The talent was KYC-verified and delivered exactly as agreed.',
    avatar: 'https://images.unsplash.com/photo-1507152832244-10d45c7eda57?auto=format&fit=crop&w=480&q=80',
  },
  {
    name: 'Blessing Okafor',
    role: 'Product Designer · Abuja, Nigeria',
    category: 'TALENT',
    text: "First time in 6 years of freelancing that I've been paid instantly on milestone approval. Refeir's platform feels like it was designed by someone who actually freelanced in Africa before.",
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=480&q=80',
  },
  {
    name: 'George Mensah',
    role: 'Tech Scout · Accra, Ghana',
    category: 'SCOUT',
    text: "I referred 12 developers from my LinkedIn last month. Refeir's attribution system tracked every single one and I earned GH₵9,400 in referral commissions without doing any additional work.",
    avatar: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=480&q=80',
  },
  {
    name: 'Amina Hassan',
    role: 'Full-Stack Engineer · Nairobi, Kenya',
    category: 'TALENT',
    text: 'The KYC verification gave me credibility I never had on other platforms. Clients on Refeir know I am who I say I am. Got my first USD contract within 2 weeks of joining.',
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=480&q=80',
  },
  {
    name: 'Sipho Dlamini',
    role: 'Startup Founder · Johannesburg, SA',
    category: 'CLIENT',
    text: 'Our startup hired 3 full-stack engineers and a UI/UX designer simultaneously across two African countries. The project workspaces, milestone tracking and dispute-free experience were exceptional.',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=480&q=80',
  },
  {
    name: 'Nadia Moussa',
    role: 'Talent Scout · Cairo, Egypt',
    category: 'SCOUT',
    text: "I was skeptical at first — I'd tried referral programs that never paid out. Refeir is different. The commissions hit my wallet automatically and I can withdraw to my Egyptian bank account same day.",
    avatar: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=480&q=80',
  },
];

export const ReviewsPage: React.FC<ReviewsPageProps> = ({ onNavigate = () => {} }) => {
  const [roleFilter, setRoleFilter] = useState<ReviewRole>('ALL');
  const avgRating = '4.9';

  const filteredReviews = useMemo(
    () => (roleFilter === 'ALL' ? REVIEWS : REVIEWS.filter(r => r.category === roleFilter)),
    [roleFilter]
  );

  return (
    <div className="rf-container rf-reviews-page">
      {/* Modern Dashboard-Aligned Header */}
      <div className="rf-reviews-hero">
        <div className="rf-reviews-badge">
          <ShieldCheck size={14} strokeWidth={2.2} />
          <span>Refeir Reviews</span>
        </div>

        <h1 className="rf-reviews-title">
          Trusted by Thousands Across Africa
        </h1>

        <p className="rf-reviews-subtitle">
          Real stories from verified clients, independent talent, and scouts building across borders with protected escrow.
        </p>

        <div className="rf-reviews-summary-bar">
          <div className="rf-reviews-rating-group">
            <div className="rf-reviews-stars" aria-label="4.9 out of 5 stars">
              {[1, 2, 3, 4, 5].map(i => (
                <Star key={i} size={17} fill="#F6B21A" color="#F6B21A" />
              ))}
            </div>
            <span className="rf-reviews-score">{avgRating} / 5.0</span>
          </div>

          <span className="rf-reviews-divider" aria-hidden="true" />

          <div className="rf-reviews-metric">
            <CheckCircle2 size={16} color="var(--rf-green)" />
            <span><strong>2,400+</strong> verified reviews</span>
          </div>

          <span className="rf-reviews-divider" aria-hidden="true" />

          <div className="rf-reviews-metric">
            <Globe2 size={16} color="var(--rf-green)" />
            <span><strong>42+</strong> African countries</span>
          </div>
        </div>

        <div className="rf-reviews-filters" role="tablist" aria-label="Filter reviews by role">
          {(
            [
              { id: 'ALL', label: 'All Reviews' },
              { id: 'CLIENT', label: 'Clients' },
              { id: 'TALENT', label: 'Talent' },
              { id: 'SCOUT', label: 'Scouts' },
            ] as const
          ).map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={roleFilter === tab.id}
              className={`rf-reviews-filter-btn ${roleFilter === tab.id ? 'is-active' : ''}`}
              onClick={() => setRoleFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Slanted Overlapping Portrait Review Cards */}
      <div className="rf-reviews-grid">
        {filteredReviews.map(r => (
          <article key={r.name} className="rf-review-item">
            <div className="rf-review-portrait-wrap">
              <img
                src={r.avatar}
                alt={r.name}
                className="rf-review-portrait"
                loading="lazy"
              />
            </div>

            <div className="rf-review-card-shell">
              <div className="rf-review-card">
                <div>
                  <svg
                    className="rf-review-quote-icon"
                    width="42"
                    height="32"
                    viewBox="0 0 42 32"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M17.2 0H7.4L0 15.6V32H16.4V15.6H8.8L17.2 0ZM41.2 0H31.4L24 15.6V32H40.4V15.6H32.8L41.2 0Z" />
                  </svg>
                  <p className="rf-review-quote-text">{r.text}</p>
                </div>

                <div className="rf-review-author">
                  {r.name} - {r.role}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Modern Refeir CTA Banner */}
      <div className="rf-reviews-cta">
        <div className="rf-reviews-cta-icon">
          <ShieldCheck size={24} />
        </div>
        <h2>Join thousands of satisfied users</h2>
        <p>Start as a Scout, Talent, or Client. All roles are free to join with built-in milestone escrow.</p>
        <div className="rf-reviews-cta-actions">
          <button type="button" onClick={() => onNavigate('/marketplace')} className="rf-btn rf-btn-primary">
            <span>Explore Marketplace</span>
            <ArrowRight size={15} />
          </button>
          <button type="button" onClick={() => onNavigate('/scouts')} className="rf-btn rf-reviews-cta-secondary">
            <span>Become a Scout</span>
          </button>
        </div>
      </div>
    </div>
  );
};
