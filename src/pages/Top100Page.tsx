import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Gift,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { SEED_TALENT } from '../data/seedTalent';
import '../styles/top100.css';

interface Top100PageProps {
  onNavigate: (path: string) => void;
}

interface Top100Entry {
  rank: number;
  id?: string;
  name: string;
  headline: string;
  location: string;
  avatar?: string;
  initials: string;
  badge?: 'Top gainer' | 'New to Refeir';
  delta?: number; // positive = up, negative = down
}

interface MonthOption {
  id: 'dec-2026' | 'nov-2026' | 'oct-2026' | 'sep-2026';
  label: string;
  monthWord: string;
  range: string;
  closes: string;
  endDate: string;
  cutoffTarget: number;
  offset: number;
}

const MONTHS: MonthOption[] = [
  {
    id: 'dec-2026',
    label: 'December 2026',
    monthWord: 'December',
    range: 'December 1 – 31',
    closes: 'Closes Dec 31, 7:00 PM UTC',
    endDate: 'December 31',
    cutoffTarget: 8000,
    offset: 0,
  },
  {
    id: 'nov-2026',
    label: 'November 2026',
    monthWord: 'November',
    range: 'November 1 – 30',
    closes: 'Closed Nov 30, 7:00 PM UTC',
    endDate: 'November 30',
    cutoffTarget: 7600,
    offset: 3,
  },
  {
    id: 'oct-2026',
    label: 'October 2026',
    monthWord: 'October',
    range: 'October 1 – 31',
    closes: 'Closed Oct 31, 7:00 PM UTC',
    endDate: 'October 31',
    cutoffTarget: 7200,
    offset: 7,
  },
  {
    id: 'sep-2026',
    label: 'September 2026',
    monthWord: 'September',
    range: 'September 1 – 30',
    closes: 'Closed Sep 30, 7:00 PM UTC',
    endDate: 'September 30',
    cutoffTarget: 6850,
    offset: 11,
  },
];

const CURATED_EARNERS: Omit<Top100Entry, 'rank' | 'initials'>[] = [
  { name: 'Chidi Nwosu', headline: 'Premium Launch Videos & Motion for Fintech', location: 'Lagos, Nigeria', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&auto=format&fit=crop&q=80' },
  { name: 'Amina Diallo', headline: 'Fractional Creative Director | Product & Brand', location: 'Dakar, Senegal', avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=240&auto=format&fit=crop&q=80' },
  { name: 'Wanjiku Kamau', headline: 'React Native & Cross-Border Payment Architect', location: 'Nairobi, Kenya', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=240&auto=format&fit=crop&q=80' },
  { name: 'Kwame Boateng', headline: 'Growth Product Lead | High-Converting SaaS Systems', location: 'Accra, Ghana', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=240&auto=format&fit=crop&q=80' },
  { name: 'Zainab Adeyemi', headline: 'Full-stack design & dev studio for AI & fintech startups', location: 'Lagos, Nigeria', badge: 'Top gainer', avatar: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=240&auto=format&fit=crop&q=80' },
  { name: 'Kora Labs Studio', headline: 'Culture Marketing & Digital Product Studio', location: 'Cape Town, South Africa' },
  { name: 'Tariq Al-Mansoor', headline: 'Generative AI Film Director & VFX Lead', location: 'Cairo, Egypt', badge: 'Top gainer', avatar: 'https://images.unsplash.com/photo-1507152832244-10d45c7eda57?w=240&auto=format&fit=crop&q=80' },
  { name: 'Javier Morales', headline: 'Designer · Product · UI · Motion · Rive · Interaction', location: 'London, UK', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&auto=format&fit=crop&q=80' },
  { name: 'Nia Mwangi', headline: 'Fractional creative director | Brand & pitch decks', location: 'Nairobi, Kenya', avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=240&auto=format&fit=crop&q=80' },
  { name: 'Tshepo Mohlala', headline: 'Founder, engineer, and designer with a background in math.', location: 'Johannesburg, South Africa', badge: 'New to Refeir', avatar: 'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?w=240&auto=format&fit=crop&q=80' },
  { name: 'Kelechi Okafor', headline: 'I design and ship landing pages & apps in Figma + Framer', location: 'Lagos, Nigeria', delta: -1, avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=240&auto=format&fit=crop&q=80' },
  { name: 'Sofia Benali', headline: 'Enterprise SaaS UX & Design Systems Lead', location: 'Casablanca, Morocco', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=240&auto=format&fit=crop&q=80' },
  { name: 'Jean-Paul Habimana', headline: 'Multi-Agent Workflow & LLM Systems Engineer', location: 'Kigali, Rwanda', badge: 'Top gainer', avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=240&auto=format&fit=crop&q=80' },
  { name: 'Lindiwe Khumalo', headline: 'B2B Fintech Copywriter & Messaging Strategist', location: 'Durban, South Africa', avatar: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=240&auto=format&fit=crop&q=80' },
  { name: 'Aurelien Gerier', headline: 'Fullstack Engineer | 14+ yrs Shipping React, Next.js, Node, AI', location: 'Paris, France', delta: -1, avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=240&auto=format&fit=crop&q=80' },
  { name: 'Efua Mensah', headline: 'Mobile Design Systems & Consumer Apps Specialist', location: 'Kumasi, Ghana', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=240&auto=format&fit=crop&q=80' },
];

const EXTRA_LOCATIONS = [
  'Lagos, Nigeria',
  'Nairobi, Kenya',
  'Cape Town, South Africa',
  'Accra, Ghana',
  'Kigali, Rwanda',
  'Abuja, Nigeria',
  'Cairo, Egypt',
  'Johannesburg, South Africa',
  'Dakar, Senegal',
  'London, UK',
  'Toronto, Canada',
  'Berlin, Germany',
  'Dubai, UAE',
  'Bengaluru, India',
  'Lisbon, Portugal',
];

const EXTRA_HEADLINES = [
  'Product Designer & Framer Developer',
  'Full-Stack TypeScript & Cloud Payment Systems',
  'Senior AI Engineer who ships products fast with AI',
  'Brand Identity & Interactive Web Studio',
  'UI/UX Designer, Webflow Developer',
  'Launch Videos for SaaS, AI & Tech products',
  'Performance Marketing & Paid Growth Strategist',
  'Enterprise API & Distributed Systems Architect',
  '3D Motion Designer & Rive Specialist',
  'Operations & Revenue Automation Consultant',
];

const EXTRA_FIRST = [
  'Tunde', 'Adaeze', 'Nnamdi', 'Buhari', 'Chiamaka', 'Yusuf', 'Seyi', 'Ayo',
  'Wale', 'Kofi', 'Sanaah', 'Ilya', 'Moyin', 'Anupa', 'Dhruval', 'Sahil',
  'Dimitar', 'Valentyn', 'Avkash', 'Cameron', 'Brandon', 'Janel', 'Dereck', 'Sam',
];

const EXTRA_LAST = [
  'Balogun', 'Eze', 'Mensah', 'Kamau', 'Ipinmoroti', 'Adebayo', 'Osei', 'Ndlovu',
  'Mahlangu', 'Diop', 'Toumani', 'Kulathunga', 'Khenkin', 'Shah', 'Duncalfe', 'Stoof',
  'Serdiuk', 'Kozlov', 'Dabas', 'Nawo', 'Dimitrov', 'Golakiya', 'Loi', 'Miséria',
];

const makeInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() || '')
    .join('') || 'R';

type Top100Status = 'active' | 'opted_out' | 'rejoining';

export const Top100Page: React.FC<Top100PageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { wallets } = useMarketplace();
  const { showToast } = useNotification();

  const userKey = currentUser?.id || 'guest';
  const monthWrapRef = useRef<HTMLDivElement | null>(null);
  const [selectedMonthId, setSelectedMonthId] = useState<MonthOption['id']>('dec-2026');
  const [monthOpen, setMonthOpen] = useState(false);
  const [showHowModal, setShowHowModal] = useState(false);
  const [status, setStatus] = useState<Top100Status>(() => {
    try {
      const saved = localStorage.getItem(`refeir_top100_status_${userKey}`);
      if (saved === 'opted_out' || saved === 'rejoining' || saved === 'active') {
        return saved;
      }
      if (localStorage.getItem(`refeir_top100_optout_${userKey}`) === '1') {
        return 'opted_out';
      }
      return 'active';
    } catch {
      return 'active';
    }
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMonthOpen(false);
        setShowHowModal(false);
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (
        monthWrapRef.current &&
        !monthWrapRef.current.contains(e.target as Node)
      ) {
        setMonthOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, []);

  const month = useMemo(
    () => MONTHS.find(m => m.id === selectedMonthId) || MONTHS[0],
    [selectedMonthId]
  );

  // Compute user monthly earnings from wallet balances cleanly
  const userMonthlyEarned = useMemo(() => {
    if (!currentUser) return 0;
    const w = wallets[currentUser.id];
    if (!w) return 0;
    const usdMinor = w.balances?.USD?.available_minor || 0;
    return Math.max(0, Number((usdMinor / 100).toFixed(2)));
  }, [currentUser, wallets]);

  const remainingToCutoff = Math.max(0, month.cutoffTarget - userMonthlyEarned);

  // Build deterministic 200-entry leaderboard anchored by live SEED_TALENT + curated earners
  const entries = useMemo<Top100Entry[]>(() => {
    const basePool: Omit<Top100Entry, 'rank' | 'initials'>[] = [];

    // Blend curated + real marketplace seed profiles so names stay rich & clickable
    CURATED_EARNERS.forEach((c, idx) => {
      basePool.push(c);
      const st = SEED_TALENT[idx % SEED_TALENT.length];
      if (st && !basePool.some(x => x.name === st.full_name)) {
        basePool.push({
          id: st.id,
          name: st.full_name,
          headline: st.headline || st.skills?.[0] || 'Refeir Verified Specialist',
          location: `${st.city ? `${st.city}, ` : ''}${st.country_name}`,
          avatar: st.avatar_url,
          badge: idx % 5 === 0 ? 'Top gainer' : undefined,
        });
      }
    });

    // Deterministically populate up to 200 entries
    for (let i = basePool.length; i < 200; i++) {
      const f = EXTRA_FIRST[(i * 7 + month.offset) % EXTRA_FIRST.length];
      const l = EXTRA_LAST[(i * 11 + month.offset) % EXTRA_LAST.length];
      const fullName = i % 19 === 0 ? `${l} Studio` : `${f} ${l}`;
      const loc = EXTRA_LOCATIONS[(i * 3 + month.offset) % EXTRA_LOCATIONS.length];
      const head = EXTRA_HEADLINES[(i * 5 + month.offset) % EXTRA_HEADLINES.length];
      const delta = i >= 75 ? -1 : i % 17 === 0 ? 2 : i % 13 === 0 ? -1 : undefined;
      const badge: Top100Entry['badge'] =
        i === 39 ? 'New to Refeir' : i % 29 === 4 ? 'Top gainer' : undefined;

      basePool.push({
        name: fullName,
        headline: head,
        location: loc,
        delta,
        badge,
      });
    }

    // Rotate slice slightly by month so switching months visibly shifts standings
    const shifted = [...basePool.slice(month.offset), ...basePool.slice(0, month.offset)].slice(0, 200);
    return shifted.map((item, idx) => ({
      ...item,
      rank: idx + 1,
      initials: makeInitials(item.name),
    }));
  }, [month.offset]);

  const top100 = useMemo(() => entries.slice(0, 100), [entries]);
  const runnersUp = useMemo(() => entries.slice(100, 200), [entries]);

  const updateParticipationStatus = (next: Top100Status) => {
    setStatus(next);
    try {
      localStorage.setItem(`refeir_top100_status_${userKey}`, next);
      localStorage.setItem(`refeir_top100_optout_${userKey}`, next === 'opted_out' ? '1' : '0');
    } catch {}
  };

  const handleOptOut = () => {
    updateParticipationStatus('opted_out');
    showToast(
      "We've received your opt-out request. We're updating the list in the background.",
      '',
      'SUCCESS'
    );
  };

  const handleRejoin = () => {
    updateParticipationStatus('rejoining');
  };

  const renderEntryRow = (entry: Top100Entry) => (
    <button
      key={`${entry.rank}-${entry.name}`}
      type="button"
      className="rf-t100-row"
      onClick={() => {
        if (entry.id) {
          onNavigate(`/talent/${entry.id}`);
        } else {
          showToast(
            `#${entry.rank} · ${entry.name}`,
            `${entry.headline} (${entry.location})`,
            'INFO'
          );
        }
      }}
    >
      <div className="rf-t100-rank-cell">
        <span className={`rf-t100-rank-num ${entry.rank <= 10 ? 'is-top' : ''}`}>
          {entry.rank}
        </span>
        {typeof entry.delta === 'number' && (
          <span className={`rf-t100-delta ${entry.delta < 0 ? 'is-down' : 'is-up'}`}>
            {entry.delta < 0 ? `▼ ${Math.abs(entry.delta)}` : `▲ ${entry.delta}`}
          </span>
        )}
      </div>

      <div className="rf-t100-member">
        <div className="rf-t100-avatar">
          {entry.avatar ? (
            <img src={entry.avatar} alt={entry.name} loading="lazy" />
          ) : (
            <span>{entry.initials}</span>
          )}
        </div>
        <div className="rf-t100-member-meta">
          <div className="rf-t100-name-row">
            <span className="rf-t100-name">{entry.name}</span>
            {entry.badge && (
              <span
                className={`rf-t100-tag ${entry.badge === 'Top gainer' ? 'is-gainer' : 'is-new'}`}
              >
                {entry.badge}
              </span>
            )}
          </div>
          <span className="rf-t100-role">{entry.headline}</span>
          <span className="rf-t100-loc">{entry.location}</span>
        </div>
      </div>
    </button>
  );

  return (
    <div className="rf-t100">
      {/* Header Row */}
      <header className="rf-t100-head">
        <div>
          <h1 className="rf-t100-title">Refeir Top 100 earners</h1>
          <p className="rf-t100-sub">Meet {month.monthWord}&apos;s top earners on Refeir.</p>
        </div>

        <div className="rf-t100-meta-col">
          <div className="rf-t100-month-wrap" ref={monthWrapRef}>
            <button
              type="button"
              className="rf-t100-month-btn"
              onClick={() => setMonthOpen(v => !v)}
              aria-expanded={monthOpen}
            >
              <span>{month.label}</span>
              <ChevronDown size={15} />
            </button>

            {monthOpen && (
              <div className="rf-t100-month-menu" role="listbox" aria-label="Select leaderboard month">
                {MONTHS.map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    role="option"
                    aria-selected={opt.id === month.id}
                    className={`rf-t100-month-opt ${opt.id === month.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setSelectedMonthId(opt.id);
                      setMonthOpen(false);
                    }}
                  >
                    <span>{opt.label}</span>
                    {opt.id === month.id && <Check size={15} strokeWidth={1.8} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rf-t100-dates">
            <strong>{month.range}</strong>
            <span>{month.closes}</span>
          </div>

          <div className="rf-t100-head-links">
            <button type="button" className="rf-t100-text-link" onClick={() => setShowHowModal(true)}>
              How it works
            </button>
            {status === 'active' && (
              <>
                <span aria-hidden="true">·</span>
                <button type="button" className="rf-t100-text-link" onClick={handleOptOut}>
                  Opt out
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Prize Announcement Banner */}
      <section className="rf-t100-prize-card" aria-label="Monthly prize draw">
        <span className="rf-t100-prize-icon" aria-hidden="true">
          <Gift size={20} strokeWidth={1.75} />
        </span>
        <div>
          <h2 className="rf-t100-prize-title">Prizes to be announced soon</h2>
          <p className="rf-t100-prize-desc">
            Finish in the Top 100 for a chance to win. Check back for the prize reveal.
          </p>
        </div>
      </section>

      {/* Current User Earnings / Opted Out / Updating Rank Status */}
      {status === 'opted_out' ? (
        <section className="rf-t100-user-card" aria-label="Top 100 opt-out status">
          <div>
            <h2 className="rf-t100-opted-title">Opted out</h2>
            <p className="rf-t100-user-note">
              You won&apos;t appear in this campaign&apos;s rankings.
            </p>
          </div>
          <button
            type="button"
            className="rf-t100-rejoin-btn"
            onClick={handleRejoin}
          >
            Rejoin list
          </button>
        </section>
      ) : status === 'rejoining' ? (
        <section className="rf-t100-user-card" aria-label="Updating your rank status">
          <div>
            <h2 className="rf-t100-opted-title">Updating your rank</h2>
            <p className="rf-t100-user-note">
              You&apos;ve rejoined. Your position will appear after the rankings update.
            </p>
          </div>
        </section>
      ) : (
        <section className="rf-t100-user-card" aria-label="Your monthly standing">
          <div>
            <div className="rf-t100-earned-row">
              <span className="rf-t100-earned-val">
                ${userMonthlyEarned.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="rf-t100-earned-lbl">earned</span>
            </div>
            <p className="rf-t100-user-note">
              {remainingToCutoff > 0
                ? `You need to earn about $${remainingToCutoff.toLocaleString()} more on Refeir to join the Top 100 this month.`
                : 'You are currently above the Top 100 threshold for this month!'}
            </p>
            <p className="rf-t100-user-note" style={{ marginTop: '0.15rem' }}>
              Earnings reflect your latest payments. Standings update with the leaderboard.
            </p>
          </div>

          <button
            type="button"
            className="rf-t100-get-paid-btn"
            onClick={() => onNavigate('/wallet')}
          >
            <span>Get paid</span>
            <ArrowUpRight size={16} />
          </button>
        </section>
      )}

      {/* Leaderboard */}
      <section aria-label={`${month.monthWord} leaderboard`}>
        <div className="rf-t100-board-head">
          <h2 className="rf-t100-board-title">{month.monthWord} leaderboard</h2>
          <span className="rf-t100-updated">Updated Dec 16, 11:50 AM UTC</span>
        </div>

        <div className="rf-t100-table-cols">
          <span>Rank</span>
          <span>Independent</span>
        </div>

        <div className="rf-t100-list">{top100.map(renderEntryRow)}</div>

        {/* Top 100 Cutoff Banner */}
        <div className="rf-t100-cutoff" role="note" aria-label="Top 100 cutoff">
          <h3 className="rf-t100-cutoff-title">Top 100 cutoff</h3>
          <p className="rf-t100-cutoff-desc">
            The final Top 100 earners each receive one equal entry in the prize draw. Rankings can
            change until {month.endDate}.
          </p>
        </div>

        <div className="rf-t100-table-cols">
          <span>Rank</span>
          <span>Independent</span>
        </div>

        <div className="rf-t100-list">{runnersUp.map(renderEntryRow)}</div>
      </section>

      {/* How the Top 100 works Modal */}
      {showHowModal && (
        <div
          className="rf-t100-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="How the Top 100 works"
          onClick={() => setShowHowModal(false)}
        >
          <div className="rf-t100-modal" onClick={e => e.stopPropagation()}>
            <div className="rf-t100-modal-head">
              <h2 className="rf-t100-modal-title">How the Top 100 works</h2>
              <button
                type="button"
                className="rf-t100-modal-close"
                aria-label="Close modal"
                onClick={() => setShowHowModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <p className="rf-t100-how-sub">
              Winners will be drawn at random from {month.monthWord}&apos;s Top 100 earners.
            </p>

            {/* 100-entry draw illustration (1 highlighted draw winner dot out of 100) */}
            <div className="rf-t100-dots-grid" aria-hidden="true">
              {Array.from({ length: 100 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`rf-t100-dot ${idx === 62 ? 'is-winner' : ''}`}
                />
              ))}
            </div>

            <div className="rf-t100-how-steps">
              <div className="rf-t100-how-step">
                <span className="rf-t100-how-num">1</span>
                <div>
                  <strong>Earn on Refeir by {month.endDate}, 2026.</strong>
                  <p>
                    Qualifying earnings determine your rank. Rankings can change until the campaign
                    ends.
                  </p>
                </div>
              </div>

              <div className="rf-t100-how-step">
                <span className="rf-t100-how-num">2</span>
                <div>
                  <strong>Finish in the Top 100.</strong>
                  <p>
                    Each person gets one entry. All top 100 earners have an equal chance in the
                    draw.
                  </p>
                </div>
              </div>

              <div className="rf-t100-how-step">
                <span className="rf-t100-how-num">3</span>
                <div>
                  <strong>Prize draw after the campaign ends.</strong>
                  <p>Prizes to be announced soon.</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="rf-t100-got-it"
              onClick={() => setShowHowModal(false)}
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
