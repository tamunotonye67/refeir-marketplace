import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Gift,
  Link2,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { SEED_TALENT } from '../data/seedTalent';
import { SEED_SCOUTS } from '../data/seedScouts';
import { createMoney } from '../data/currencies';
import { ScoutProfile, TalentProfile } from '../types';
import {
  loadTop100Prizes,
  TOP100_PRIZES_UPDATED_EVENT,
  Top100MonthId,
  Top100MonthPrizeConfig,
} from '../data/top100PrizesStore';
import '../styles/top100.css';

interface Top100PageProps {
  onNavigate: (path: string) => void;
  onSelectTalent?: (talent: TalentProfile) => void;
  onSelectScout?: (scout: ScoutProfile) => void;
}

type LeaderboardRole = 'TALENT' | 'AGENCY' | 'SCOUT';

interface Top100Entry {
  rank: number;
  id?: string;
  profileRoute?: string;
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
  prizesAnnounced: boolean;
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
    prizesAnnounced: true,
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
    prizesAnnounced: true,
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
    prizesAnnounced: true,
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
    prizesAnnounced: true,
  },
];

const CURATED_EARNERS: Omit<Top100Entry, 'rank' | 'initials'>[] = [
  { name: 'Chidi Nwosu', headline: 'Premium Launch Videos & Motion for Fintech', location: 'Lagos, Nigeria', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&auto=format&fit=crop&q=80' },
  { name: 'Amina Diallo', headline: 'Fractional Creative Director | Product & Brand', location: 'Dakar, Senegal', avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=240&auto=format&fit=crop&q=80' },
  { name: 'Wanjiku Kamau', headline: 'React Native & Cross-Border Payment Architect', location: 'Nairobi, Kenya', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=240&auto=format&fit=crop&q=80' },
  { name: 'Kwame Boateng', headline: 'Growth Product Lead | High-Converting SaaS Systems', location: 'Accra, Ghana', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=240&auto=format&fit=crop&q=80' },
  { name: 'Zainab Adeyemi', headline: 'Full-Stack Product Designer & Framer Engineer', location: 'Lagos, Nigeria', badge: 'Top gainer', avatar: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=240&auto=format&fit=crop&q=80' },
  { name: 'Seyi Ogunleye', headline: 'B2B Fintech & Mobile Banking UX Architect', location: 'Abuja, Nigeria' },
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

const CURATED_AGENCIES: Omit<Top100Entry, 'rank' | 'initials'>[] = [
  { name: 'Kora Labs Studio', headline: 'Culture Marketing & Digital Product Studio', location: 'Cape Town, South Africa', badge: 'Top gainer' },
  { name: 'Zuri Digital Collective', headline: 'Full-Stack Fintech Product & Brand Agency', location: 'Lagos, Nigeria' },
  { name: 'Savannah Motion Works', headline: '3D Launch Films, Rive & Brand Systems Studio', location: 'Nairobi, Kenya', badge: 'Top gainer' },
  { name: 'Accra Craft Partners', headline: 'Design Systems, Webflow & Enterprise SaaS Pods', location: 'Accra, Ghana' },
  { name: 'Sahara AI Foundry', headline: 'LLM Automation, Voice Agents & Cloud Architecture Team', location: 'Cairo, Egypt', badge: 'New to Refeir' },
  { name: 'Ikoyi Engineering Labs', headline: 'Payment Rails, Cross-Border APIs & Mobile Banking Pods', location: 'Lagos, Nigeria' },
  { name: 'Table Mountain Studio', headline: 'Interactive WebGL, Framer & Venture Design Agency', location: 'Cape Town, South Africa', delta: -1 },
  { name: 'Kigali Build House', headline: 'Dedicated Product Engineering & DevOps Squads', location: 'Kigali, Rwanda' },
  { name: 'Dakar Brand Atelier', headline: 'Francophone Creative Direction & Growth Studio', location: 'Dakar, Senegal', badge: 'Top gainer' },
  { name: 'Horizon Venture Studio', headline: 'MVP Sprints, Product Design & GTM Growth Agency', location: 'London, UK' },
  { name: 'Nile Cloud Collective', headline: 'Enterprise React Native, Kubernetes & FinOps Team', location: 'Alexandria, Egypt' },
  { name: 'Ashanti Creative Agency', headline: 'Consumer App UX, Motion & Performance Growth', location: 'Kumasi, Ghana', delta: -1 },
];

const CURATED_SCOUTS: Omit<Top100Entry, 'rank' | 'initials'>[] = [
  { name: 'Chinedu Okafor', headline: 'Principal Fintech & Payments Recruiter · UK ↔ West Africa', location: 'Lagos, Nigeria', badge: 'Top gainer', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&auto=format&fit=crop&q=80' },
  { name: 'Mariama Diop', headline: 'Francophone Venture Talent Partner & Executive Matchmaker', location: 'Dakar, Senegal', avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=240&auto=format&fit=crop&q=80' },
  { name: 'Amara Nwosu', headline: 'Design Systems & Product Leadership Connector', location: 'Abuja, Nigeria', badge: 'Top gainer', avatar: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=240&auto=format&fit=crop&q=80' },
  { name: 'Daniel Kiprop', headline: 'AI & Data Infrastructure Deal Originator · East Africa', location: 'Nairobi, Kenya', badge: 'New to Refeir' },
  { name: 'Nadia El-Sayed', headline: 'MENA SaaS Founding Engineer & GTM Scout', location: 'Cairo, Egypt', delta: -1 },
  { name: 'Yao Mensah', headline: 'Cross-Border Product Studio Deal Scout', location: 'Accra, Ghana' },
  { name: 'Sipho Dlamini', headline: 'Enterprise Cloud & Security Talent Introducer', location: 'Johannesburg, South Africa' },
  { name: 'Claire Mukamana', headline: 'Venture-Backed Startup Hiring Advisor · East Africa', location: 'Kigali, Rwanda', delta: -1 },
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
  'Brand Identity & Interactive Web Specialist',
  'UI/UX Designer, Webflow Developer',
  'Launch Videos for SaaS, AI & Tech products',
  'Performance Marketing & Paid Growth Strategist',
  'Enterprise API & Distributed Systems Architect',
  '3D Motion Designer & Rive Specialist',
  'Operations & Revenue Automation Consultant',
];

const AGENCY_SUFFIXES = [
  'Studio', 'Labs', 'Collective', 'Digital', 'Partners', 'Foundry', 'Works', 'House',
];

const AGENCY_HEADLINES = [
  'End-to-End SaaS Product Design & Engineering Studio',
  'Dedicated Cross-Border Fintech Build Pods',
  'Brand Identity, Motion & Interactive Webflow Agency',
  'AI Workflow Automation & LLM Engineering Collective',
  'Growth Marketing & High-Converting Landing Studio',
  'Mobile Payments, React Native & Cloud Systems Agency',
  'Enterprise Design Systems & UX Research Partners',
  'Launch Films, 3D Product Visuals & Creative Studio',
];

const SCOUT_HEADLINES = [
  'Tech Talent Connector · Fintech & Cloud Engineering',
  'Startup Hiring Advisor & Senior Product Matchmaker',
  'Executive Scout · AI, Data & Distributed Systems',
  'Cross-Border Deal Scout · SaaS & Venture Studios',
  'Design & Motion Leadership Referral Partner',
  'Enterprise Engineering Pod Matchmaker',
  'Growth & Revenue Leader Talent Originator',
  'Verified Pan-African Startup Talent Connector',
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

export const Top100Page: React.FC<Top100PageProps> = ({
  onNavigate,
  onSelectTalent,
  onSelectScout,
}) => {
  const { currentUser } = useAuth();
  const { wallets } = useMarketplace();
  const { showToast } = useNotification();

  const boardRole: LeaderboardRole =
    currentUser?.active_role === 'AGENCY'
      ? 'AGENCY'
      : currentUser?.active_role === 'SCOUT'
        ? 'SCOUT'
        : 'TALENT';

  const formatUtcUpdated = (d: Date) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const mon = months[d.getUTCMonth()];
    const day = d.getUTCDate();
    const h24 = d.getUTCHours();
    const min = String(d.getUTCMinutes()).padStart(2, '0');
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `Updated ${mon} ${day}, ${h12}:${min} ${ampm} UTC`;
  };

  const userKey = currentUser?.id || 'guest';
  const statusStorageKey = `refeir_top100_status_${userKey}_${boardRole}`;
  const rejoinDoneStorageKey = `${statusStorageKey}_rejoin_at`;
  const monthWrapRef = useRef<HTMLDivElement | null>(null);
  const getPaidWrapRef = useRef<HTMLDivElement | null>(null);
  const [selectedMonthId, setSelectedMonthId] = useState<MonthOption['id']>('dec-2026');
  const [monthOpen, setMonthOpen] = useState(false);
  const [getPaidOpen, setGetPaidOpen] = useState(false);
  const [showHowModal, setShowHowModal] = useState(false);
  const [updatedLabel, setUpdatedLabel] = useState<string>('Updated Dec 16, 11:50 AM UTC');

  const readStatusForKey = (storageKey: string): Top100Status => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === 'rejoining') {
        const doneAt = Number(localStorage.getItem(`${storageKey}_rejoin_at`) || '0');
        if (doneAt > 0 && Date.now() >= doneAt) {
          localStorage.setItem(storageKey, 'active');
          localStorage.removeItem(`${storageKey}_rejoin_at`);
          return 'active';
        }
        return 'rejoining';
      }
      if (saved === 'opted_out' || saved === 'active') {
        return saved;
      }
      const legacy = localStorage.getItem(`refeir_top100_status_${userKey}`);
      if (legacy === 'opted_out' || legacy === 'rejoining' || legacy === 'active') {
        return legacy;
      }
      if (localStorage.getItem(`refeir_top100_optout_${userKey}`) === '1') {
        return 'opted_out';
      }
      return 'active';
    } catch {
      return 'active';
    }
  };

  const [status, setStatus] = useState<Top100Status>(() => readStatusForKey(statusStorageKey));

  useEffect(() => {
    setStatus(readStatusForKey(statusStorageKey));
  }, [statusStorageKey]);

  // Automatically complete "Updating your rank" -> active "$0.00 earned / Get paid" + "Opt out"
  useEffect(() => {
    if (status !== 'rejoining') return;
    let delayMs = 2600;
    try {
      const doneAt = Number(localStorage.getItem(rejoinDoneStorageKey) || '0');
      if (doneAt > 0) {
        delayMs = Math.max(400, doneAt - Date.now());
      }
    } catch {}

    const timer = window.setTimeout(() => {
      setStatus('active');
      setUpdatedLabel(formatUtcUpdated(new Date()));
      try {
        localStorage.removeItem(rejoinDoneStorageKey);
        localStorage.setItem(statusStorageKey, 'active');
        localStorage.setItem(`refeir_top100_status_${userKey}`, 'active');
        localStorage.setItem(`refeir_top100_optout_${userKey}`, '0');
      } catch {}
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [status, statusStorageKey, rejoinDoneStorageKey, userKey]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMonthOpen(false);
        setGetPaidOpen(false);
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
      if (
        getPaidWrapRef.current &&
        !getPaidWrapRef.current.contains(e.target as Node)
      ) {
        setGetPaidOpen(false);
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

  const boardMeta = useMemo(() => {
    if (boardRole === 'AGENCY') {
      return {
        columnLabel: 'Agency',
        subtitleWord: "top agency earners",
      };
    }
    if (boardRole === 'SCOUT') {
      return {
        columnLabel: 'Scout',
        subtitleWord: "top scout earners",
      };
    }
    return {
      columnLabel: 'Individual',
      subtitleWord: "top individual earners",
    };
  }, [boardRole]);

  // Compute user monthly earnings from wallet balances cleanly
  const userMonthlyEarned = useMemo(() => {
    if (!currentUser) return 0;
    const w = wallets[currentUser.id];
    if (!w) return 0;
    const usdMinor = w.balances?.USD?.available_minor || 0;
    return Math.max(0, Number((usdMinor / 100).toFixed(2)));
  }, [currentUser, wallets]);

  const remainingToCutoff = Math.max(0, month.cutoffTarget - userMonthlyEarned);

  // Build deterministic 200-entry leaderboard tailored to Individual, Agency, or Scout
  const entries = useMemo<Top100Entry[]>(() => {
    const basePool: Omit<Top100Entry, 'rank' | 'initials'>[] = [];

    if (boardRole === 'AGENCY') {
      CURATED_AGENCIES.forEach(a => basePool.push(a));
      for (let i = basePool.length; i < 200; i++) {
        const f = EXTRA_FIRST[(i * 5 + month.offset) % EXTRA_FIRST.length];
        const l = EXTRA_LAST[(i * 9 + month.offset) % EXTRA_LAST.length];
        const sfx = AGENCY_SUFFIXES[(i * 3 + month.offset) % AGENCY_SUFFIXES.length];
        const fullName = i % 3 === 0 ? `${f} & ${l} ${sfx}` : `${l} ${sfx}`;
        const loc = EXTRA_LOCATIONS[(i * 3 + month.offset) % EXTRA_LOCATIONS.length];
        const head = AGENCY_HEADLINES[(i * 5 + month.offset) % AGENCY_HEADLINES.length];
        const delta = i >= 75 ? -1 : i % 17 === 0 ? 2 : i % 13 === 0 ? -1 : undefined;
        const badge: Top100Entry['badge'] =
          i === 37 ? 'New to Refeir' : i % 29 === 4 ? 'Top gainer' : undefined;

        basePool.push({
          name: fullName,
          headline: head,
          location: loc,
          delta,
          badge,
        });
      }
    } else if (boardRole === 'SCOUT') {
      SEED_SCOUTS.forEach((sc, idx) => {
        basePool.push({
          id: sc.id,
          profileRoute: `/scout/${sc.id}`,
          name: sc.full_name,
          headline: sc.headline || 'Verified Refeir Scout & Connector',
          location: sc.country_name,
          avatar: sc.avatar_url,
          badge: idx === 0 ? 'Top gainer' : undefined,
        });
      });
      CURATED_SCOUTS.forEach(cs => {
        if (!basePool.some(x => x.name === cs.name)) {
          basePool.push(cs);
        }
      });
      for (let i = basePool.length; i < 200; i++) {
        const f = EXTRA_FIRST[(i * 9 + month.offset) % EXTRA_FIRST.length];
        const l = EXTRA_LAST[(i * 7 + month.offset) % EXTRA_LAST.length];
        const fullName = `${f} ${l}`;
        const loc = EXTRA_LOCATIONS[(i * 5 + month.offset) % EXTRA_LOCATIONS.length];
        const head = SCOUT_HEADLINES[(i * 3 + month.offset) % SCOUT_HEADLINES.length];
        const delta = i >= 75 ? -1 : i % 17 === 0 ? 2 : i % 13 === 0 ? -1 : undefined;
        const badge: Top100Entry['badge'] =
          i === 35 ? 'New to Refeir' : i % 27 === 4 ? 'Top gainer' : undefined;

        basePool.push({
          name: fullName,
          headline: head,
          location: loc,
          delta,
          badge,
        });
      }
    } else {
      // TALENT -> Individual freelancers leaderboard
      CURATED_EARNERS.forEach((c, idx) => {
        basePool.push(c);
        const st = SEED_TALENT[idx % SEED_TALENT.length];
        if (st && !basePool.some(x => x.name === st.full_name)) {
          basePool.push({
            id: st.id,
            profileRoute: `/talent/${st.id}`,
            name: st.full_name,
            headline: st.headline || st.skills?.[0] || 'Refeir Verified Specialist',
            location: `${st.city ? `${st.city}, ` : ''}${st.country_name}`,
            avatar: st.avatar_url,
            badge: idx % 5 === 0 ? 'Top gainer' : undefined,
          });
        }
      });

      for (let i = basePool.length; i < 200; i++) {
        const f = EXTRA_FIRST[(i * 7 + month.offset) % EXTRA_FIRST.length];
        const l = EXTRA_LAST[(i * 11 + month.offset) % EXTRA_LAST.length];
        const fullName = `${f} ${l}`;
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
    }

    // Rotate slice slightly by month so switching months visibly shifts standings
    const shifted = [...basePool.slice(month.offset), ...basePool.slice(0, month.offset)].slice(0, 200);
    return shifted.map((item, idx) => ({
      ...item,
      rank: idx + 1,
      initials: makeInitials(item.name),
    }));
  }, [boardRole, month.offset]);

  const top100 = useMemo(() => entries.slice(0, 100), [entries]);
  const runnersUp = useMemo(() => entries.slice(100, 200), [entries]);

  const updateParticipationStatus = (next: Top100Status) => {
    setStatus(next);
    try {
      localStorage.setItem(statusStorageKey, next);
      localStorage.setItem(`refeir_top100_status_${userKey}`, next);
      localStorage.setItem(`refeir_top100_optout_${userKey}`, next === 'opted_out' ? '1' : '0');
    } catch {}
  };

  const handleOptOut = () => {
    try {
      localStorage.removeItem(rejoinDoneStorageKey);
    } catch {}
    updateParticipationStatus('opted_out');
    showToast(
      "We've received your opt-out request. We're updating the list in the background.",
      '',
      'SUCCESS'
    );
  };

  const [prizeConfigs, setPrizeConfigs] = useState<Record<Top100MonthId, Top100MonthPrizeConfig>>(
    () => loadTop100Prizes()
  );

  useEffect(() => {
    const syncPrizes = () => setPrizeConfigs(loadTop100Prizes());
    window.addEventListener('storage', syncPrizes);
    window.addEventListener(TOP100_PRIZES_UPDATED_EVENT, syncPrizes);
    return () => {
      window.removeEventListener('storage', syncPrizes);
      window.removeEventListener(TOP100_PRIZES_UPDATED_EVENT, syncPrizes);
    };
  }, []);

  const activePrizeConfig = prizeConfigs[month.id];

  const handleRejoin = () => {
    try {
      localStorage.setItem(rejoinDoneStorageKey, String(Date.now() + 2800));
    } catch {}
    updateParticipationStatus('rejoining');
  };

  const openEntryProfile = (entry: Top100Entry) => {
    const locParts = entry.location.split(',').map(s => s.trim());
    const city = locParts[0] || '';
    const countryName = locParts[locParts.length - 1] || entry.location;

    if (boardRole === 'SCOUT') {
      const matchedScout =
        SEED_SCOUTS.find(s => s.id === entry.id || s.full_name.toLowerCase() === entry.name.toLowerCase()) ||
        {
          id: entry.id || `top100-scout-${entry.rank}`,
          user_id: entry.id || `top100-scout-${entry.rank}`,
          full_name: entry.name,
          headline: entry.headline,
          avatar_url: entry.avatar || '',
          country_name: countryName,
          tier: entry.rank <= 10 ? 'Elite Scout' : 'Professional Scout',
          successful_referrals: Math.max(6, 48 - (entry.rank % 35)),
          projects_generated_value: createMoney(Math.max(12000, (120 - entry.rank) * 950), 'USD'),
          total_earned: createMoney(Math.max(1800, (120 - entry.rank) * 140), 'USD'),
          countries_referred: [countryName, 'United Kingdom', 'United States'],
          client_satisfaction: 4.9,
          dispute_rate: 0.4,
          is_public_earnings: true,
          is_pro: entry.rank <= 25,
        };
      if (onSelectScout) {
        onSelectScout(matchedScout);
      } else {
        onNavigate(`/scout/${matchedScout.id}`);
      }
      return;
    }

    const matchedTalent =
      SEED_TALENT.find(t => t.id === entry.id || t.full_name.toLowerCase() === entry.name.toLowerCase()) ||
      {
        id: entry.id || `top100-${boardRole.toLowerCase()}-${entry.rank}`,
        user_id: entry.id || `top100-${boardRole.toLowerCase()}-${entry.rank}`,
        full_name: entry.name,
        headline: entry.headline,
        bio: `${entry.headline}. Ranked #${entry.rank} on the Refeir Top 100 leaderboard (${entry.location}), delivering verified cross-border milestones for Pan-African and global teams.`,
        avatar_url: entry.avatar || '',
        country_id: countryName.toLowerCase().slice(0, 2),
        country_name: countryName,
        city,
        timezone: 'Africa/Lagos',
        skills: entry.headline
          .split(/[,&·/|()]+/)
          .map(s => s.trim())
          .filter(s => s.length >= 2 && s.length <= 28)
          .slice(0, 6),
        languages: ['English'],
        experience_years: Math.max(3, 8 - (entry.rank % 5)),
        education: 'Verified Specialist',
        starting_price: createMoney(Math.max(45, 130 - (entry.rank % 70)), 'USD'),
        referral_percentage: 10,
        availability: 'Available Now',
        response_time: 'Under 2 hrs',
        rating: 4.9,
        reviews_count: Math.max(8, 44 - (entry.rank % 30)),
        completed_projects: Math.max(6, 36 - (entry.rank % 24)),
        completion_rate: 99,
        verification_status: 'PROFESSION_VERIFIED',
        is_pro: entry.rank <= 25,
        is_featured: entry.rank <= 10,
        portfolio: [],
      };

    if (onSelectTalent) {
      onSelectTalent(matchedTalent);
    } else {
      onNavigate(`/talent/${matchedTalent.id}`);
    }
  };

  const renderEntryRow = (entry: Top100Entry) => (
    <button
      key={`${boardRole}-${entry.rank}-${entry.name}`}
      type="button"
      className="rf-t100-row"
      onClick={() => openEntryProfile(entry)}
    >
      <div className="rf-t100-rank-cell">
        {entry.rank <= 3 ? (
          <span
            className={`rf-t100-rank-wreath is-rank-${entry.rank}`}
            aria-label={`Rank ${entry.rank}`}
          >
            <svg width="38" height="32" viewBox="0 0 38 32" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id={`wreath-grad-${entry.rank}`} x1="0" y1="0" x2="0" y2="32" gradientUnits="userSpaceOnUse">
                  {entry.rank === 1 ? (
                    <>
                      <stop offset="0%" stopColor="#FCD34D" />
                      <stop offset="100%" stopColor="#D97706" />
                    </>
                  ) : entry.rank === 2 ? (
                    <>
                      <stop offset="0%" stopColor="#CBD5E1" />
                      <stop offset="100%" stopColor="#64748B" />
                    </>
                  ) : (
                    <>
                      <stop offset="0%" stopColor="#FDBA74" />
                      <stop offset="100%" stopColor="#B45309" />
                    </>
                  )}
                </linearGradient>
              </defs>
              {/* Left laurel branch */}
              <g fill={`url(#wreath-grad-${entry.rank})`}>
                <ellipse cx="10.2" cy="5.5" rx="2.6" ry="1.35" transform="rotate(-38 10.2 5.5)" />
                <ellipse cx="7.6" cy="9.5" rx="2.7" ry="1.35" transform="rotate(-24 7.6 9.5)" />
                <ellipse cx="6.4" cy="14" rx="2.8" ry="1.35" transform="rotate(-8 6.4 14)" />
                <ellipse cx="6.7" cy="18.6" rx="2.7" ry="1.35" transform="rotate(10 6.7 18.6)" />
                <ellipse cx="8.3" cy="23" rx="2.6" ry="1.35" transform="rotate(28 8.3 23)" />
                <ellipse cx="11.2" cy="26.5" rx="2.5" ry="1.3" transform="rotate(42 11.2 26.5)" />
                {/* Right laurel branch */}
                <ellipse cx="27.8" cy="5.5" rx="2.6" ry="1.35" transform="rotate(38 27.8 5.5)" />
                <ellipse cx="30.4" cy="9.5" rx="2.7" ry="1.35" transform="rotate(24 30.4 9.5)" />
                <ellipse cx="31.6" cy="14" rx="2.8" ry="1.35" transform="rotate(8 31.6 14)" />
                <ellipse cx="31.3" cy="18.6" rx="2.7" ry="1.35" transform="rotate(-10 31.3 18.6)" />
                <ellipse cx="29.7" cy="23" rx="2.6" ry="1.35" transform="rotate(-28 29.7 23)" />
                <ellipse cx="26.8" cy="26.5" rx="2.5" ry="1.3" transform="rotate(-42 26.8 26.5)" />
              </g>
            </svg>
            <span className="rf-t100-rank-wreath-num">{entry.rank}</span>
          </span>
        ) : (
          <span className={`rf-t100-rank-num ${entry.rank <= 10 ? 'is-top' : ''}`}>
            {entry.rank}
          </span>
        )}
        {typeof entry.delta === 'number' && (
          <span className={`rf-t100-delta ${entry.delta < 0 ? 'is-down' : 'is-up'}`}>
            <svg
              className="rf-t100-delta-tri"
              width="7"
              height="5"
              viewBox="0 0 8 6"
              aria-hidden="true"
            >
              {entry.delta < 0 ? (
                <polygon points="0,0 8,0 4,6" fill="currentColor" />
              ) : (
                <polygon points="4,0 8,6 0,6" fill="currentColor" />
              )}
            </svg>
            <span>{Math.abs(entry.delta)}</span>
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
          <p className="rf-t100-sub">
            Meet {month.monthWord}&apos;s {boardMeta.subtitleWord} on Refeir.
          </p>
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
            {month.id === 'dec-2026' && status === 'active' && (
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

      {/* Past Month Winners OR Active Month Prizes */}
      {activePrizeConfig.winners && activePrizeConfig.winners.length > 0 ? (
        <section className="rf-t100-winners-section" aria-label={`${month.monthWord} winners`}>
          <h2 className="rf-t100-winners-heading">{month.monthWord} winners</h2>
          <div className="rf-t100-winners-grid">
            {activePrizeConfig.winners.map(winner => (
              <div key={winner.name} className="rf-t100-winner-item">
                <img
                  src={winner.avatar}
                  alt={winner.name}
                  className="rf-t100-winner-avatar"
                />
                <div className="rf-t100-winner-meta">
                  <div className="rf-t100-winner-name">{winner.name}</div>
                  <div className="rf-t100-winner-prize">{winner.prize}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : activePrizeConfig.prizesAnnounced ? (
        <section className="rf-t100-prizes-showcase" aria-label={`${month.monthWord} prizes`}>
          <div className="rf-t100-prizes-grid">
            {activePrizeConfig.slots.map(slot => (
              <div key={slot.id} className="rf-t100-prizes-item">
                <div className="rf-t100-prizes-visual" aria-hidden={slot.kind !== 'CASH'}>
                  {slot.kind === 'CASH' ? (
                    <span className="rf-t100-prizes-amount">{slot.amountLabel || '$500'}</span>
                  ) : slot.kind === 'AIRPODS' ? (
                    <svg width="48" height="44" viewBox="0 0 48 44" fill="none">
                      <rect x="6" y="13" width="36" height="26" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
                      <path d="M6 21H42" stroke="#E2E8F0" strokeWidth="1.2" />
                      <rect x="20" y="19" width="8" height="2.4" rx="1.2" fill="#CBD5E1" />
                      <circle cx="24" cy="27" r="1.4" fill="#22C55E" />
                      <ellipse cx="16.5" cy="9.5" rx="4.2" ry="3.2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
                      <rect x="14.6" y="11" width="3.2" height="8" rx="1.6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.1" />
                      <ellipse cx="31.5" cy="9.5" rx="4.2" ry="3.2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
                      <rect x="30.2" y="11" width="3.2" height="8" rx="1.6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.1" />
                    </svg>
                  ) : (
                    <svg width="48" height="44" viewBox="0 0 48 44" fill="none">
                      {/* Open lid */}
                      <path
                        d="M9 17C9 11.4772 13.4772 7 19 7H29C34.5228 7 39 11.4772 39 17V20H9V17Z"
                        fill="#FFFFFF"
                        stroke="#CBD5E1"
                        strokeWidth="1.4"
                      />
                      <path d="M17 7.2V19M31 7.2V19" stroke="#E2E8F0" strokeWidth="1.2" />
                      {/* Minimal open treasure (coins + emerald gem) */}
                      <circle cx="18" cy="18.5" r="3" fill="#FEF08A" stroke="#EAB308" strokeWidth="1.1" />
                      <circle cx="30" cy="18.5" r="3" fill="#FEF08A" stroke="#EAB308" strokeWidth="1.1" />
                      <polygon points="24,12 27.5,16 24,20 20.5,16" fill="#22C55E" />
                      {/* Chest body */}
                      <rect x="7" y="20" width="34" height="19" rx="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
                      <path d="M7 24.5H41" stroke="#E2E8F0" strokeWidth="1.2" />
                      {/* Minimal clasp */}
                      <rect x="21" y="21.5" width="6" height="6.5" rx="2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.3" />
                      <circle cx="24" cy="24.8" r="1" fill="#94A3B8" />
                    </svg>
                  )}
                </div>
                <div className="rf-t100-prizes-name">{slot.name}</div>
                <div className="rf-t100-prizes-count">{slot.countLabel}</div>
              </div>
            ))}
          </div>
          <p className="rf-t100-prizes-note">{activePrizeConfig.note}</p>
        </section>
      ) : (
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
      )}

      {/* 2x Qualifying Earnings Banner (controlled from Admin Portal) */}
      {month.id === 'dec-2026' && activePrizeConfig.boostEnabled && (
        <section className="rf-t100-multiplier-card" aria-label={activePrizeConfig.boostTitle || '2x qualifying earnings'}>
          <span className="rf-t100-multiplier-icon" aria-hidden="true">
            <Zap size={17} fill="currentColor" strokeWidth={1.75} />
          </span>
          <div style={{ minWidth: 0 }}>
            <h2 className="rf-t100-multiplier-title">
              {activePrizeConfig.boostTitle || '2x qualifying earnings'}
            </h2>
            <p className="rf-t100-multiplier-desc">
              {activePrizeConfig.boostDesc ||
                'Qualifying earnings received December 15 – 22 (UTC) count 2x toward your campaign rank.'}
            </p>
          </div>
        </section>
      )}

      {/* Current User Earnings / Opted Out / Updating Rank Status (active month only) */}
      {month.id === 'dec-2026' && (status === 'opted_out' ? (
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

          <div className="rf-t100-get-paid-wrap" ref={getPaidWrapRef}>
            <button
              type="button"
              className="rf-t100-get-paid-btn"
              aria-expanded={getPaidOpen}
              aria-haspopup="menu"
              onClick={() => setGetPaidOpen(v => !v)}
            >
              <span>Get paid</span>
              <ArrowUpRight size={16} />
            </button>

            {getPaidOpen && (
              <div className="rf-t100-get-paid-menu" role="menu" aria-label="Get paid options">
                <button
                  type="button"
                  role="menuitem"
                  className="rf-t100-get-paid-opt"
                  onClick={() => {
                    setGetPaidOpen(false);
                    onNavigate('/wallet?tab=billing');
                  }}
                >
                  <span className="rf-t100-get-paid-opt-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7l-5-5Z"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M14 2v5h5"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M12 10.5v7M13.8 12.2c0-.7-.8-1.2-1.8-1.2s-1.8.5-1.8 1.2c0 .8.8 1.1 1.8 1.3s1.8.5 1.8 1.3-.8 1.2-1.8 1.2-1.8-.5-1.8-1.2"
                        stroke="currentColor"
                        strokeWidth="1.65"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <span>Send invoice</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className="rf-t100-get-paid-opt"
                  onClick={() => {
                    setGetPaidOpen(false);
                    onNavigate('/orders?tab=direct');
                  }}
                >
                  <span className="rf-t100-get-paid-opt-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7l-5-5Z"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M14 2v5h5M8.5 14h7M8.5 17.5h4.5"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span>Start project</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className="rf-t100-get-paid-opt"
                  onClick={() => {
                    setGetPaidOpen(false);
                    onNavigate(boardRole === 'SCOUT' ? '/scout-links' : '/wallet?tab=overview');
                  }}
                >
                  <span className="rf-t100-get-paid-opt-icon" aria-hidden="true">
                    <Link2 size={18} strokeWidth={1.85} />
                  </span>
                  <span>Create payment link</span>
                </button>
              </div>
            )}
          </div>
        </section>
      ))}

      {/* Leaderboard */}
      <section aria-label={`${month.monthWord} leaderboard`}>
        <div className="rf-t100-board-head">
          <h2 className="rf-t100-board-title">
            {month.id === 'dec-2026' ? `${month.monthWord} leaderboard` : `${month.monthWord} Top 100`}
          </h2>
          <span className="rf-t100-updated">
            {month.id === 'dec-2026' ? updatedLabel : `Closed · ${month.endDate}, 2026`}
          </span>
        </div>

        <div className="rf-t100-table-cols">
          <span>Rank</span>
          <span>{boardMeta.columnLabel}</span>
        </div>

        <div className="rf-t100-list">{top100.map(renderEntryRow)}</div>

        {/* Top 100 Cutoff Banner & 101–200 Runners-Up (active month only) */}
        {month.id === 'dec-2026' && (
          <>
            <div className="rf-t100-cutoff" role="note" aria-label="Top 100 cutoff">
              <h3 className="rf-t100-cutoff-title">Top 100 cutoff</h3>
              <p className="rf-t100-cutoff-desc">
                The final Top 100 earners each receive one equal entry in the prize draw. Rankings can
                change until {month.endDate}.
              </p>
            </div>

            <div className="rf-t100-table-cols">
              <span>Rank</span>
              <span>{boardMeta.columnLabel}</span>
            </div>

            <div className="rf-t100-list">{runnersUp.map(renderEntryRow)}</div>
          </>
        )}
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
