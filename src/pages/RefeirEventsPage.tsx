import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Award,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  Trophy,
  Users,
  Video,
  X,
} from 'lucide-react';
import { RefeirLogo } from '../components/common/RefeirLogo';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import '../styles/events.css';

interface RefeirEventsPageProps {
  onNavigate: (path: string) => void;
  onOpenAuth?: (mode: 'LOGIN' | 'SIGNUP') => void;
}

interface EventChallenge {
  id: string;
  brand: string;
  headline: string;
  title: string;
  dateLabel: string;
  prize: string;
  status: 'LIVE' | 'PAST';
  countdown?: string;
  participants: string;
  category: 'Motion & 3D' | 'Product & Web' | 'AI & Video' | 'Brand & Design';
  description: string;
  posterBg: string;
  posterColor: string;
  accentColor?: string;
  isSerif?: boolean;
  hasGrid?: boolean;
  hasSunsetStripe?: boolean;
  hasOrb?: boolean;
  judges: { name: string; role: string }[];
}

const FEATURED_EVENT: EventChallenge = {
  id: 'rive-realm',
  brand: 'R I V E',
  headline: 'REALM CHALLENGE',
  title: 'Rive Realm Challenge',
  dateLabel: 'Live · Ends in 16 days',
  prize: '$10,000',
  status: 'LIVE',
  countdown: '16d left',
  participants: '1,420 builders',
  category: 'Motion & 3D',
  description:
    'Build interactive product animations, state-machine micro-interactions, and responsive motion systems for real Pan-African digital products.',
  posterBg: 'radial-gradient(circle at 50% 35%, #16181D 0%, #050608 75%)',
  posterColor: '#FFFFFF',
  accentColor: '#F59E0B',
  judges: [
    { name: 'Adaeze Nwosu', role: 'Principal Motion Designer' },
    { name: 'Tunde Bakare', role: 'Staff Product Engineer' },
    { name: 'Kofi Mensah', role: 'Interactive Systems Lead' },
  ],
};

const PAST_EVENTS: EventChallenge[] = [
  {
    id: 'squarespace-future',
    brand: 'SQUARESPACE',
    headline: 'CHALLENGE',
    title: 'Squarespace Build the Future Challenge, December 2026',
    dateLabel: 'December 2026',
    prize: '$15,000',
    status: 'PAST',
    participants: '2,180 creators',
    category: 'Product & Web',
    description: 'Editorial portfolio systems and expressive web layouts crafted for independent studios.',
    posterBg: 'linear-gradient(145deg, #111827 0%, #090D16 100%)',
    posterColor: '#FFFFFF',
    accentColor: '#60A5FA',
    hasGrid: true,
    judges: [{ name: 'Chidi Okafor', role: 'Design Director' }],
  },
  {
    id: 'figma-weave',
    brand: 'Figma Weave',
    headline: 'Challenge',
    title: 'Figma Weave Challenge, December 2026',
    dateLabel: 'December 2026',
    prize: '$12,500',
    status: 'PAST',
    participants: '3,040 designers',
    category: 'Brand & Design',
    description: 'Modular design-system tokens and multi-brand component libraries built for scale.',
    posterBg: '#171717',
    posterColor: '#E9FF70',
    accentColor: '#E9FF70',
    hasGrid: true,
    judges: [{ name: 'Zainab Bello', role: 'Design Systems Architect' }],
  },
  {
    id: 'capcut-seedance',
    brand: 'CapCut',
    headline: 'SEEDANCE 2.5 4K',
    title: '4K for Seedance 2.5 Challenge, December 2026',
    dateLabel: 'December 2026',
    prize: '$20,000',
    status: 'PAST',
    participants: '4,110 filmmakers',
    category: 'AI & Video',
    description: 'High-frame-rate storytelling and AI-assisted motion cuts rendered in crisp 4K.',
    posterBg: 'radial-gradient(circle at 50% 45%, #7C2D12 0%, #1C1018 75%)',
    posterColor: '#FFFFFF',
    accentColor: '#FB923C',
    judges: [{ name: 'Nia Kamau', role: 'Commercial Director' }],
  },
  {
    id: 'toast-2026',
    brand: 'EASY LENS',
    headline: 'TOAST TO 2026',
    title: 'Toast To 2026 Challenge, November 2026',
    dateLabel: 'November 2026',
    prize: '$8,000',
    status: 'PAST',
    participants: '1,690 creators',
    category: 'AI & Video',
    description: 'Interactive AR lenses and festive social effects celebrating independent creators.',
    posterBg: '#0D1014',
    posterColor: '#FFFFFF',
    accentColor: '#FACC15',
    judges: [{ name: 'Seyi Adeyemi', role: 'AR Creative Technologist' }],
  },
  {
    id: 'videojs-skins',
    brand: 'VideoJS',
    headline: 'CHALLENGE',
    title: 'Video.js Skins Design Challenge, November 2026',
    dateLabel: 'November 2026',
    prize: '$10,000',
    status: 'PAST',
    participants: '980 developers',
    category: 'Product & Web',
    description: 'Custom open-source video player themes blending tactile controls with fast accessibility.',
    posterBg: '#F4EBDC',
    posterColor: '#111827',
    accentColor: '#EA580C',
    hasSunsetStripe: true,
    judges: [{ name: 'Emeka Eze', role: 'Frontend Architect' }],
  },
  {
    id: 'recraft-styles',
    brand: 'RECRAFT',
    headline: 'CHALLENGE',
    title: 'recraftstyleschallenge, November 2026',
    dateLabel: 'November 2026',
    prize: '$12,000',
    status: 'PAST',
    participants: '2,540 illustrators',
    category: 'Brand & Design',
    description: 'Cohesive vector & 3D illustration style packs for modern product storytelling.',
    posterBg: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)',
    posterColor: '#FFFFFF',
    accentColor: '#FDE047',
    judges: [{ name: 'Amara Diallo', role: 'Brand Illustrator' }],
  },
  {
    id: 'capcut-world-la',
    brand: 'CapCut',
    headline: 'WORLD LA',
    title: 'CapCut World LA Challenge, October 2026',
    dateLabel: 'October 2026',
    prize: '$25,000',
    status: 'PAST',
    participants: '3,890 editors',
    category: 'AI & Video',
    description: 'Short-form documentary edits spotlighting culture, craft, and creative entrepreneurship.',
    posterBg: 'linear-gradient(160deg, #9CA3AF 0%, #78716C 60%, #44403C 100%)',
    posterColor: '#FFFFFF',
    accentColor: '#FDE68A',
    judges: [{ name: 'Tariq Hassan', role: 'Executive Producer' }],
  },
  {
    id: 'base44',
    brand: 'Base44',
    headline: 'CHALLENGE',
    title: 'Base44 Challenge, October 2026',
    dateLabel: 'October 2026',
    prize: '$18,000',
    status: 'PAST',
    participants: '1,870 builders',
    category: 'Product & Web',
    description: 'Full-stack micro-SaaS tools shipped from prompt to production in 72 hours.',
    posterBg: 'linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%)',
    posterColor: '#0F172A',
    accentColor: '#F97316',
    hasGrid: true,
    judges: [{ name: 'Damilola Ogun', role: 'Founding Engineer' }],
  },
  {
    id: 'svgator',
    brand: 'svgator',
    headline: 'CHALLENGE',
    title: 'SVGator Challenge, October 2026',
    dateLabel: 'October 2026',
    prize: '$7,500',
    status: 'PAST',
    participants: '1,120 animators',
    category: 'Motion & 3D',
    description: 'Lightweight interactive SVG animations engineered for sub-50KB web performance.',
    posterBg: 'linear-gradient(135deg, #312E81 0%, #6D28D9 100%)',
    posterColor: '#FFFFFF',
    accentColor: '#38BDF8',
    judges: [{ name: 'Lola Adesina', role: 'Motion Engineer' }],
  },
  {
    id: 'rive-halloween',
    brand: 'R I V E',
    headline: 'HALLOWEEN',
    title: 'Rive Halloween Challenge, October 2026',
    dateLabel: 'October 2026',
    prize: '$10,000',
    status: 'PAST',
    participants: '1,540 animators',
    category: 'Motion & 3D',
    description: 'Playful, interactive spooky characters and physics-driven state machines.',
    posterBg: '#060709',
    posterColor: '#FFFFFF',
    accentColor: '#F59E0B',
    judges: [{ name: 'Adaeze Nwosu', role: 'Principal Motion Designer' }],
  },
  {
    id: 'invideo-editor',
    brand: 'invideo editor',
    headline: 'Challenge',
    title: 'The invideo Editor Challenge, October 2026',
    dateLabel: 'October 2026',
    prize: '$15,000',
    status: 'PAST',
    participants: '2,310 creators',
    category: 'AI & Video',
    description: 'High-converting product launch films edited with precision pacing and typography.',
    posterBg: '#121316',
    posterColor: '#FFFFFF',
    isSerif: true,
    hasGrid: true,
    judges: [{ name: 'Kofi Mensah', role: 'Creative Director' }],
  },
  {
    id: 'lovable',
    brand: 'Lovable',
    headline: 'Challenge',
    title: 'Lovable Challenge, October 2026',
    dateLabel: 'October 2026',
    prize: '$20,000',
    status: 'PAST',
    participants: '2,960 makers',
    category: 'Product & Web',
    description: 'Delightful consumer web apps built with AI-native workflows and human craft.',
    posterBg: 'radial-gradient(circle at 20% 20%, #EC4899 0%, #3B82F6 45%, #090D16 90%)',
    posterColor: '#FFFFFF',
    accentColor: '#F472B6',
    judges: [{ name: 'Tunde Bakare', role: 'Staff Product Engineer' }],
  },
  {
    id: 'cantina',
    brand: 'cantina',
    headline: '$50,000 CHALLENGE',
    title: 'Cantina Challenge, September 2026',
    dateLabel: 'September 2026',
    prize: '$50,000',
    status: 'PAST',
    participants: '4,620 builders',
    category: 'AI & Video',
    description: 'Next-generation multiplayer AI bots and social creative rooms.',
    posterBg: 'linear-gradient(145deg, #064E3B 0%, #05080A 80%)',
    posterColor: '#FFFFFF',
    accentColor: '#4ADE80',
    judges: [{ name: 'Nia Kamau', role: 'AI Product Lead' }],
  },
  {
    id: 'descript',
    brand: 'descript',
    headline: 'CHALLENGE',
    title: 'Descript Challenge, September 2026',
    dateLabel: 'September 2026',
    prize: '$10,000',
    status: 'PAST',
    participants: '1,480 podcasters',
    category: 'AI & Video',
    description: 'Crisp video essays and founder stories cut with text-based timeline workflows.',
    posterBg: '#FCE7DF',
    posterColor: '#6D1433',
    accentColor: '#DC2626',
    judges: [{ name: 'Chidi Okafor', role: 'Story Editor' }],
  },
  {
    id: 'flora-museum',
    brand: 'FLORA',
    headline: 'Museum Archive',
    title: 'Flora Museum Challenge, September 2026',
    dateLabel: 'September 2026',
    prize: '$12,000',
    status: 'PAST',
    participants: '1,340 artists',
    category: 'Brand & Design',
    description: 'Reimagining archival cultural artifacts through generative visual boards.',
    posterBg: '#161616',
    posterColor: '#F5F5F4',
    isSerif: true,
    judges: [{ name: 'Amara Diallo', role: 'Curatorial Designer' }],
  },
  {
    id: 'bubble-free',
    brand: '.bubble',
    headline: 'CHALLENGE',
    title: 'Bubble Free-For-All, August 2026',
    dateLabel: 'August 2026',
    prize: '$15,000',
    status: 'PAST',
    participants: '2,050 founders',
    category: 'Product & Web',
    description: 'Production-ready marketplaces and internal tools shipped without boilerplate.',
    posterBg: 'linear-gradient(135deg, #0EA5E9 0%, #22C55E 65%, #EAB308 100%)',
    posterColor: '#FFFFFF',
    judges: [{ name: 'Emeka Eze', role: 'No-Code Architect' }],
  },
  {
    id: 'spline',
    brand: 'SPLINE',
    headline: '3D CHALLENGE',
    title: 'Spline Challenge, June 2025',
    dateLabel: 'June 2025',
    prize: '$10,000',
    status: 'PAST',
    participants: '1,910 3D artists',
    category: 'Motion & 3D',
    description: 'Real-time interactive 3D scenes embedded directly on the modern web.',
    posterBg: 'radial-gradient(circle at 65% 30%, #374151 0%, #030712 72%)',
    posterColor: '#FFFFFF',
    hasOrb: true,
    judges: [{ name: 'Seyi Adeyemi', role: '3D Creative Lead' }],
  },
  {
    id: 'refeir-creative',
    brand: 'Refeir',
    headline: '$15K Cash Prizes',
    title: 'Refeir Creative Challenge, May 2025',
    dateLabel: 'May 2025',
    prize: '$15,000',
    status: 'PAST',
    participants: '2,740 members',
    category: 'Brand & Design',
    description: 'Our inaugural Pan-African showcase celebrating independent talent, scouts, and studios.',
    posterBg: 'linear-gradient(135deg, #0F2E1E 0%, #1B4332 60%, #2E7D32 100%)',
    posterColor: '#FFFFFF',
    accentColor: '#66BB2A',
    judges: [{ name: 'Refeir Curation Team', role: 'Founding Jury' }],
  },
];

export const RefeirEventsPage: React.FC<RefeirEventsPageProps> = ({
  onNavigate,
  onOpenAuth,
}) => {
  const { currentUser } = useAuth();
  const { showToast } = useNotification();

  const [openDropdown, setOpenDropdown] = useState<'PARTNERSHIPS' | 'LABS' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [filterMode, setFilterMode] = useState<'ALL' | 'LIVE' | 'PAST'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedSearchQuery, setAppliedSearchQuery] = useState('');
  const [activeEvent, setActiveEvent] = useState<EventChallenge | null>(null);
  const [joinedIds, setJoinedIds] = useState<string[]>([]);
  const [entryTitle, setEntryTitle] = useState('');
  const [entryUrl, setEntryUrl] = useState('');
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowTopBtn(window.scrollY > 420);
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const [currentDate, setCurrentDate] = useState(() => new Date());

  useEffect(() => {
    const syncDate = window.setInterval(() => {
      const now = new Date();
      setCurrentDate(prev =>
        prev.getDate() === now.getDate() &&
        prev.getMonth() === now.getMonth() &&
        prev.getFullYear() === now.getFullYear()
          ? prev
          : now
      );
    }, 60_000);
    return () => window.clearInterval(syncDate);
  }, []);

  const calendarWindow = useMemo(() => {
    const year = currentDate.getFullYear();
    const monthIndex = currentDate.getMonth();
    const dayOfMonth = currentDate.getDate();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const monthName = currentDate.toLocaleString('en-US', { month: 'long' });
    const monthLower = monthName.toLowerCase();
    const yearShort = String(year).slice(-2);

    // Show days 1..20 during the first 10 days; after 10 days have passed, shift to the remaining 20 days of the month
    const startDay =
      dayOfMonth <= 10 ? 1 : Math.max(1, Math.min(dayOfMonth, daysInMonth - 19));

    const eventByDay = new Map<
      number,
      { day: number; name: string; time: string; lime: boolean; event: EventChallenge }
    >([
      [8, { day: 8, name: 'Rive Kickoff', time: '10:00', lime: false, event: FEATURED_EVENT }],
      [10, { day: 10, name: 'Design Mock', time: '9:00/14:00', lime: true, event: PAST_EVENTS[0] }],
      [15, { day: 15, name: 'Scout Pitch', time: '10:00', lime: false, event: PAST_EVENTS[1] }],
      [22, { day: 22, name: 'Builder Jam', time: '10:00', lime: false, event: PAST_EVENTS[2] }],
      [24, { day: 24, name: 'Live Demo', time: '9:00/14:00', lime: true, event: FEATURED_EVENT }],
      [26, { day: 26, name: 'Colab Sync', time: '13:30', lime: false, event: PAST_EVENTS[17] }],
    ]);

    const cells = Array.from({ length: 20 }, (_, idx) => {
      const day = startDay + idx;
      return {
        day,
        isToday: day === dayOfMonth,
        eventSlot: eventByDay.get(day) ?? null,
      };
    });

    return {
      monthName,
      monthLower,
      yearShort,
      startDay,
      endDay: startDay + 19,
      cells,
    };
  }, [currentDate]);

  const weekAtAGlanceRows = useMemo(() => {
    const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thur', 'Fri', 'Sat'];
    const palette = ['#2E9E75', '#4F46E5', '#EA580C', '#BE185D', '#0284C7'];
    const weeklyTemplates = [
      [
        {
          title: 'AM – Rive Realm Challenge Kickoff',
          venue: 'Refeir Live Stage · Lagos & Remote',
          time: '9:00AM',
        },
        {
          title: 'Pan-African Design Critique Night (By Reservation)',
          venue: 'Refeir Studio Hub, Victoria Island',
          time: '4:00pm',
        },
      ],
      [
        {
          title: 'Scout & Talent Conference Day',
          venue: 'Venue: Landmark Centre, Lagos',
          time: 'Time: 9:00AM',
        },
      ],
      [
        {
          title: 'Portfolio Fair & Creative Showcase',
          venue: 'Refeir Colab Lounge',
          time: '10:00AM',
        },
      ],
      [
        {
          title: 'Ecosystem Hub Tours',
          venue: 'Muster point to be announced',
          time: '',
        },
      ],
      [
        {
          title: 'Refeir Builder Fest',
          venue: 'Balmoral Event Center, Lagos',
          time: '10:00AM',
        },
      ],
    ];

    return [-2, -1, 0, 1, 2].map((offset, idx) => {
      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        currentDate.getDate() + offset
      );
      const dayNumber = date.getDate();
      const monthName = date.toLocaleString('en-US', { month: 'long' });
      const epochDay = Math.floor(
        Date.UTC(date.getFullYear(), date.getMonth(), dayNumber) / 86_400_000
      );
      const templateIdx = ((epochDay % weeklyTemplates.length) + weeklyTemplates.length) % weeklyTemplates.length;

      return {
        key: `${date.getFullYear()}-${date.getMonth()}-${dayNumber}`,
        weekday: weekdayLabels[date.getDay()],
        day: String(dayNumber),
        month: `${monthName}, ${date.getFullYear()}`,
        color: palette[idx % palette.length],
        isToday: offset === 0,
        items: weeklyTemplates[templateIdx],
      };
    });
  }, [currentDate]);

  useEffect(() => {
    const closeMenus = () => setOpenDropdown(null);
    window.addEventListener('click', closeMenus);
    return () => window.removeEventListener('click', closeMenus);
  }, []);

  const mostRecentOngoing = useMemo(() => {
    const year = currentDate.getFullYear();
    const monthIndex = currentDate.getMonth();
    const dayOfMonth = currentDate.getDate();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

    const monthlySchedule = [
      {
        startDay: 1,
        endDay: 8,
        eyebrow: 'R I V E',
        accentWord: 'REALM',
        mainWord: 'CHALLENGE',
        event: FEATURED_EVENT,
      },
      {
        startDay: 8,
        endDay: 10,
        eyebrow: 'R I V E',
        accentWord: 'REALM',
        mainWord: 'CHALLENGE',
        event: FEATURED_EVENT,
      },
      {
        startDay: 10,
        endDay: 15,
        eyebrow: 'S Q U A R E S P A C E',
        accentWord: 'FUTURE',
        mainWord: 'CHALLENGE',
        event: PAST_EVENTS[0],
      },
      {
        startDay: 15,
        endDay: 22,
        eyebrow: 'F I G M A',
        accentWord: 'WEAVE',
        mainWord: 'CHALLENGE',
        event: PAST_EVENTS[1],
      },
      {
        startDay: 22,
        endDay: 24,
        eyebrow: 'C A P C U T',
        accentWord: 'SEEDANCE',
        mainWord: 'CHALLENGE',
        event: PAST_EVENTS[2],
      },
      {
        startDay: 24,
        endDay: 26,
        eyebrow: 'R I V E',
        accentWord: 'REALM',
        mainWord: 'CHALLENGE',
        event: FEATURED_EVENT,
      },
      {
        startDay: 26,
        endDay: daysInMonth,
        eyebrow: 'R E F E I R',
        accentWord: 'COLAB',
        mainWord: 'CHALLENGE',
        event: PAST_EVENTS[17] ?? FEATURED_EVENT,
      },
    ];

    let active = monthlySchedule[0];
    for (const item of monthlySchedule) {
      if (dayOfMonth >= item.startDay) {
        active = item;
      }
    }

    const endDayClamped = Math.min(active.endDay, daysInMonth);
    const targetMs = new Date(year, monthIndex, endDayClamped, 23, 59, 59).getTime();

    return {
      ...active,
      targetMs,
      liveEvent: {
        ...active.event,
        status: 'LIVE' as const,
        dateLabel: `Live · Ends ${currentDate.toLocaleString('en-US', { month: 'short' })} ${endDayClamped}`,
      },
    };
  }, [currentDate]);

  const filteredPastEvents = useMemo(() => {
    const q = appliedSearchQuery.trim().toLowerCase();
    const matches = (ev: EventChallenge) =>
      !q ||
      ev.title.toLowerCase().includes(q) ||
      ev.brand.toLowerCase().includes(q) ||
      ev.category.toLowerCase().includes(q);

    if (filterMode === 'LIVE') {
      return matches(mostRecentOngoing.liveEvent) ? [mostRecentOngoing.liveEvent] : [];
    }
    if (filterMode === 'PAST') {
      return PAST_EVENTS.filter(matches);
    }
    const rest = PAST_EVENTS.filter(ev => ev.id !== mostRecentOngoing.liveEvent.id);
    return [mostRecentOngoing.liveEvent, ...rest].filter(matches);
  }, [filterMode, appliedSearchQuery, mostRecentOngoing.liveEvent]);

  const countdown = useMemo(() => {
    const diff = Math.max(0, Math.floor((mostRecentOngoing.targetMs - nowMs) / 1000));
    return {
      days: Math.floor(diff / 86400),
      hours: Math.floor((diff % 86400) / 3600),
      minutes: Math.floor((diff % 3600) / 60),
      seconds: diff % 60,
    };
  }, [mostRecentOngoing.targetMs, nowMs]);

  const handleJoinCommunity = () => {
    if (currentUser) {
      onNavigate('/connect');
    } else if (onOpenAuth) {
      onOpenAuth('SIGNUP');
    } else {
      onNavigate('/connect');
    }
  };

  const openChallengeInConnect = (ev: EventChallenge) => {
    const params = new URLSearchParams({
      challenge: ev.id,
      title: ev.title,
      brand: ev.brand,
      prize: ev.prize,
      date: ev.dateLabel,
      status: ev.status,
      desc: ev.description,
    });
    onNavigate(`/connect?${params.toString()}`);
  };

  const handleSubmitChallengeEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent) return;
    if (!entryTitle.trim() || !entryUrl.trim()) return;
    setJoinedIds(prev => (prev.includes(activeEvent.id) ? prev : [...prev, activeEvent.id]));
    showToast(
      'Entry Submitted!',
      `Your submission "${entryTitle.trim()}" is now entered into ${activeEvent.title}.`,
      'SUCCESS'
    );
    setEntryTitle('');
    setEntryUrl('');
  };

  return (
    <div className="rf-ev-page">
      {/* Top Navigation */}
      <header className={`rf-ev-nav ${isScrolled ? 'is-scrolled' : ''}`}>
        <div className="rf-ev-nav-inner">
          <div className="rf-ev-nav-left">
            <button
              type="button"
              className="rf-ev-logo-btn"
              onClick={() => onNavigate('/')}
              aria-label="Refeir Home"
            >
              <RefeirLogo variant="full" size="sm" isLight={!isScrolled} showTagline={false} />
            </button>

            <nav className="rf-ev-nav-links" aria-label="Events navigation">
              <button
                type="button"
                className="rf-ev-nav-link"
                onClick={() => onNavigate('/pay-protection')}
              >
                Payments
              </button>

              <div
                className="rf-ev-nav-item"
                onClick={e => e.stopPropagation()}
                onMouseEnter={() => setOpenDropdown('PARTNERSHIPS')}
                onMouseLeave={() => setOpenDropdown(prev => (prev === 'PARTNERSHIPS' ? null : prev))}
              >
                <button
                  type="button"
                  className={`rf-ev-nav-link ${openDropdown === 'PARTNERSHIPS' ? 'is-open' : ''}`}
                  onClick={() =>
                    setOpenDropdown(prev => (prev === 'PARTNERSHIPS' ? null : 'PARTNERSHIPS'))
                  }
                >
                  <span>Partnerships</span>
                </button>
                {openDropdown === 'PARTNERSHIPS' && (
                  <div className="rf-ev-dropdown">
                    <button
                      type="button"
                      className="rf-ev-dropdown-item"
                      onClick={() => {
                        setOpenDropdown(null);
                        setFilterMode('ALL');
                      }}
                    >
                      <span className="rf-ev-dropdown-title">Challenges</span>
                      <span className="rf-ev-dropdown-desc">
                        Kickstart growth with a creator-led challenge
                      </span>
                    </button>
                    <button
                      type="button"
                      className="rf-ev-dropdown-item"
                      onClick={() => {
                        setOpenDropdown(null);
                        onNavigate('/partnerships');
                      }}
                    >
                      <span className="rf-ev-dropdown-title">Expert networks</span>
                      <span className="rf-ev-dropdown-desc">
                        Fuel your product with real people and real earnings
                      </span>
                    </button>
                  </div>
                )}
              </div>

              <div
                className="rf-ev-nav-item"
                onClick={e => e.stopPropagation()}
                onMouseEnter={() => setOpenDropdown('LABS')}
                onMouseLeave={() => setOpenDropdown(prev => (prev === 'LABS' ? null : prev))}
              >
                <button
                  type="button"
                  className={`rf-ev-nav-link ${openDropdown === 'LABS' ? 'is-open' : ''}`}
                  onClick={() => setOpenDropdown(prev => (prev === 'LABS' ? null : 'LABS'))}
                >
                  <span>Refeir Colab</span>
                </button>
                {openDropdown === 'LABS' && (
                  <div className="rf-ev-dropdown">
                    <button
                      type="button"
                      className="rf-ev-dropdown-item"
                      onClick={() => {
                        setOpenDropdown(null);
                        onNavigate('/colab');
                      }}
                    >
                      <span className="rf-ev-dropdown-title">Creative Human Data</span>
                      <span className="rf-ev-dropdown-desc">
                        Fine-tune AI with verified creative experts
                      </span>
                    </button>
                    <button
                      type="button"
                      className="rf-ev-dropdown-item"
                      onClick={() => {
                        setOpenDropdown(null);
                        onNavigate('/top-100');
                      }}
                    >
                      <span className="rf-ev-dropdown-title">Human Creativity Benchmark</span>
                      <span className="rf-ev-dropdown-desc">v1.0 (HCB-2026)</span>
                    </button>
                    <button
                      type="button"
                      className="rf-ev-dropdown-item"
                      onClick={() => {
                        setOpenDropdown(null);
                        onNavigate('/blog');
                      }}
                    >
                      <span className="rf-ev-dropdown-title">Research</span>
                      <span className="rf-ev-dropdown-desc">
                        Refeir Colab benchmark results and field notes on creative evaluation at scale.
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </nav>
          </div>

          <div className="rf-ev-nav-actions">
            {currentUser ? (
              <button
                type="button"
                className="rf-ev-btn-dark"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                onClick={() => onNavigate('/connect')}
              >
                <ArrowLeft size={14} />
                <span>Back to Connect</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="rf-ev-btn-dark"
                  onClick={() => (onOpenAuth ? onOpenAuth('SIGNUP') : onNavigate('/connect'))}
                >
                  Sign up
                </button>
                <button
                  type="button"
                  className="rf-ev-btn-ghost"
                  onClick={() => (onOpenAuth ? onOpenAuth('LOGIN') : onNavigate('/connect'))}
                >
                  Log in
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            className="rf-ev-mobile-toggle"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen(prev => !prev)}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div
            style={{
              padding: '0.75rem 1.25rem 1.15rem',
              borderTop: '1px solid rgba(15, 23, 42, 0.06)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.6rem',
              background: '#FFFFFF',
            }}
          >
            <button
              type="button"
              className="rf-ev-footer-link"
              onClick={() => onNavigate('/pay-protection')}
            >
              Payments
            </button>
            <button
              type="button"
              className="rf-ev-footer-link"
              onClick={() => onNavigate('/partnerships')}
            >
              Partnerships
            </button>
            <button
              type="button"
              className="rf-ev-footer-link"
              onClick={() => onNavigate('/colab')}
            >
              Refeir Colab
            </button>
            <button
              type="button"
              className="rf-ev-btn-dark"
              style={{ marginTop: '0.25rem', width: 'fit-content' }}
              onClick={handleJoinCommunity}
            >
              {currentUser ? 'Back to Connect' : 'Sign up / Join'}
            </button>
          </div>
        )}
      </header>

      {/* Full-Bleed Auditorium Landing Hero */}
      <section className="rf-ev-landing-hero">
        <div className="rf-ev-hero-split">
          <div className="rf-ev-hero">
            <h1 className="rf-ev-hero-title">Refeir Events</h1>
            <p className="rf-ev-hero-sub">
              Don&apos;t miss a single event or challenge, powered by Refeir.
            </p>
            <button
              type="button"
              className="rf-ev-hero-cta"
              onClick={handleJoinCommunity}
            >
              <span>Join the community</span>
              <ArrowUpRight size={16} />
            </button>
          </div>

          <div
            className="rf-ev-cal-poster"
            aria-label={`${calendarWindow.monthName} events calendar (days ${calendarWindow.startDay}–${calendarWindow.endDay})`}
          >
            <div className="rf-ev-cal-header">
              <div className="rf-ev-cal-month">{calendarWindow.monthLower}</div>
              <div className="rf-ev-cal-word">events</div>
            </div>

            <div className="rf-ev-cal-grid">
              {calendarWindow.cells.map(({ day, isToday, eventSlot }) =>
                eventSlot ? (
                  <button
                    key={day}
                    type="button"
                    className={`rf-ev-cal-tile ${eventSlot.lime ? 'is-lime' : ''}${isToday ? ' is-today' : ''}`}
                    onClick={() => openChallengeInConnect(eventSlot.event)}
                    title={`${calendarWindow.monthName} ${day}: ${eventSlot.name} · ${eventSlot.time}`}
                  >
                    <span className="rf-ev-cal-day">{day}</span>
                    <span className="rf-ev-cal-name">{eventSlot.name}</span>
                    <span className="rf-ev-cal-time">{eventSlot.time}</span>
                  </button>
                ) : (
                  <div
                    key={day}
                    className={`rf-ev-cal-empty${isToday ? ' is-today' : ''}`}
                    title={`${calendarWindow.monthName} ${day} · No events`}
                    aria-hidden="true"
                  />
                )
              )}
            </div>

            <div className="rf-ev-cal-brand">
              <span className="rf-ev-cal-brand-text">EVENTS</span>
              <span className="rf-ev-cal-badge">{calendarWindow.yearShort}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Right-to-Left Marquee Ticker */}
      <div className="rf-ev-sticky-marquee" aria-label="Event highlights">
        <div className="rf-ev-marquee-track">
          {[0, 1].map(loopIdx => (
            <div
              key={loopIdx}
              className="rf-ev-marquee-group"
              aria-hidden={loopIdx === 1}
            >
              <span className="rf-ev-marquee-item">
                <Trophy size={15} strokeWidth={2} />
                <span>Global Talent Challenges</span>
              </span>
              <span className="rf-ev-marquee-sep">•</span>
              <span className="rf-ev-marquee-item">
                <ShieldCheck size={15} strokeWidth={2} />
                <span>Refeir Vetted Talent</span>
              </span>
              <span className="rf-ev-marquee-sep">•</span>
              <span className="rf-ev-marquee-item">
                <Video size={15} strokeWidth={2} />
                <span>Live Demo Days</span>
              </span>
              <span className="rf-ev-marquee-sep">•</span>
              <span className="rf-ev-marquee-item">
                <Award size={15} strokeWidth={2} />
                <span>$10K+ Prize Pools</span>
              </span>
              <span className="rf-ev-marquee-sep">•</span>
              <span className="rf-ev-marquee-item">
                <Users size={15} strokeWidth={2} />
                <span>Scout Network Showcases</span>
              </span>
              <span className="rf-ev-marquee-sep">•</span>
              <span className="rf-ev-marquee-item">
                <Bell size={15} strokeWidth={2} />
                <span>Winner Livestream Alerts</span>
              </span>
              <span className="rf-ev-marquee-sep">•</span>
              <span className="rf-ev-marquee-item">
                <Compass size={15} strokeWidth={2} />
                <span>Refeir Colab Sprints</span>
              </span>
              <span className="rf-ev-marquee-sep">•</span>
              <span className="rf-ev-marquee-item">
                <CheckCircle2 size={15} strokeWidth={2} />
                <span>Escrow-Protected Payouts</span>
              </span>
              <span className="rf-ev-marquee-sep">•</span>
            </div>
          ))}
        </div>
      </div>

      <main className="rf-ev-main">

        {/* Ongoing: Week at a glance (left) + Featured Challenge (right) */}
        <section className="rf-ev-ongoing-section" aria-label="Ongoing challenges">
            <div className="rf-ev-ongoing-split">
              <div className="rf-ev-week-card" aria-label="Week at a glance">
                <div className="rf-ev-week-head">
                  <span className="rf-ev-week-dot" aria-hidden="true" />
                  <span>Week at a glance</span>
                </div>

                <div className="rf-ev-week-list">
                  {weekAtAGlanceRows.map(row => (
                    <div
                      key={row.key}
                      className={`rf-ev-week-row${row.isToday ? ' is-today' : ''}`}
                    >
                      <div className="rf-ev-week-date">
                        <div className="rf-ev-week-date-top">
                          <span
                            className="rf-ev-week-pill"
                            style={{ background: row.color }}
                          >
                            {row.weekday}
                          </span>
                          <span className="rf-ev-week-day">{row.day}</span>
                        </div>
                        <span className="rf-ev-week-month">{row.month}</span>
                      </div>

                      <div
                        className="rf-ev-week-events"
                        style={{ borderLeftColor: row.color }}
                      >
                        {row.items.map(item => (
                          <div key={item.title}>
                            <div className="rf-ev-week-item-title">{item.title}</div>
                            {item.venue && (
                              <div className="rf-ev-week-item-meta">
                                <MapPin size={12} color={row.color} style={{ flexShrink: 0 }} />
                                <span>{item.venue}</span>
                              </div>
                            )}
                            {item.time && (
                              <div className="rf-ev-week-item-meta">
                                <Clock size={12} color={row.color} style={{ flexShrink: 0 }} />
                                <span>{item.time}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rf-ev-featured-wrap">
                <h2
                  className="rf-ev-section-title"
                  style={{ textAlign: 'left', marginBottom: '1.25rem' }}
                >
                  Ongoing
                </h2>
                <div
                  className="rf-ev-featured-card"
                  role="button"
                  tabIndex={0}
                  onClick={() => openChallengeInConnect(mostRecentOngoing.liveEvent)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') openChallengeInConnect(mostRecentOngoing.liveEvent);
                  }}
                >
                  <div className="rf-ev-countdown" aria-label="Time remaining">
                    <div className="rf-ev-countdown-unit">
                      <span className="rf-ev-countdown-val">{countdown.days}</span>
                      <span className="rf-ev-countdown-lbl">Days</span>
                    </div>
                    <span className="rf-ev-countdown-sep" aria-hidden="true">:</span>
                    <div className="rf-ev-countdown-unit">
                      <span className="rf-ev-countdown-val">{String(countdown.hours).padStart(2, '0')}</span>
                      <span className="rf-ev-countdown-lbl">Hrs</span>
                    </div>
                    <span className="rf-ev-countdown-sep" aria-hidden="true">:</span>
                    <div className="rf-ev-countdown-unit">
                      <span className="rf-ev-countdown-val">{String(countdown.minutes).padStart(2, '0')}</span>
                      <span className="rf-ev-countdown-lbl">Min</span>
                    </div>
                    <span className="rf-ev-countdown-sep" aria-hidden="true">:</span>
                    <div className="rf-ev-countdown-unit">
                      <span className="rf-ev-countdown-val">{String(countdown.seconds).padStart(2, '0')}</span>
                      <span className="rf-ev-countdown-lbl">Sec</span>
                    </div>
                  </div>
                  <div className="rf-ev-featured-eyebrow">{mostRecentOngoing.eyebrow}</div>
                  <div className="rf-ev-featured-amber">{mostRecentOngoing.accentWord}</div>
                  <div className="rf-ev-featured-main">{mostRecentOngoing.mainWord}</div>
                  <div className="rf-ev-powered">
                    <span>Powered by</span>
                    <RefeirLogo isLight={true} size="sm" className="rf-ev-powered-logo" />
                  </div>
                </div>

                <div className="rf-ev-featured-meta">
                  <h3 className="rf-ev-featured-title">{mostRecentOngoing.liveEvent.title}</h3>
                  <p className="rf-ev-featured-sub">Join to submit</p>
                  <button
                    type="button"
                    className="rf-ev-featured-link"
                    onClick={() => openChallengeInConnect(mostRecentOngoing.liveEvent)}
                  >
                    <span>Join the challenge</span>
                    <span aria-hidden="true">›</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

        {/* All Events & Filter Toolbar */}
        <section aria-label="Events directory">
          <div className="rf-ev-section-head">
            <h2 className="rf-ev-section-title">
              {filterMode === 'LIVE'
                ? 'Ongoing event'
                : filterMode === 'PAST'
                  ? 'All past events'
                  : 'All events'}
            </h2>

            <div className="rf-ev-toolbar">
              <button
                type="button"
                className={`rf-ev-filter-pill ${filterMode === 'ALL' ? 'is-active' : ''}`}
                onClick={() => setFilterMode('ALL')}
              >
                All events
              </button>
              <button
                type="button"
                className={`rf-ev-filter-pill ${filterMode === 'LIVE' ? 'is-active' : ''}`}
                onClick={() => setFilterMode('LIVE')}
              >
                Ongoing (1)
              </button>
              <button
                type="button"
                className={`rf-ev-filter-pill ${filterMode === 'PAST' ? 'is-active' : ''}`}
                onClick={() => setFilterMode('PAST')}
              >
                Past challenges ({PAST_EVENTS.length})
              </button>

              <form
                className="rf-ev-search-wrap"
                onSubmit={e => {
                  e.preventDefault();
                  setAppliedSearchQuery(searchQuery.trim());
                }}
              >
                <input
                  type="search"
                  className="rf-bare-input rf-ev-search-input"
                  placeholder="Search challenges..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  aria-label="Search challenges"
                />
                <button
                  type="submit"
                  className="rf-ev-search-btn"
                  aria-label="Submit search"
                >
                  <Search size={16} />
                </button>
              </form>
            </div>
          </div>

          {filteredPastEvents.length > 0 ? (
            <div className="rf-ev-grid">
              {filteredPastEvents.map(ev => (
                <button
                  key={ev.id}
                  type="button"
                  className="rf-ev-card"
                  onClick={() => openChallengeInConnect(ev)}
                >
                  <div
                    className="rf-ev-poster"
                    style={{
                      background: ev.posterBg,
                      color: ev.posterColor,
                    }}
                  >
                    {ev.hasGrid && (
                      <div
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          inset: 0,
                          backgroundImage:
                            'radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)',
                          backgroundSize: '14px 14px',
                          opacity: 0.55,
                        }}
                      />
                    )}
                    {ev.hasOrb && (
                      <div
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          width: 90,
                          height: 90,
                          borderRadius: '50%',
                          right: -12,
                          top: -12,
                          background:
                            'radial-gradient(circle at 30% 30%, #A855F7 0%, #3B82F6 55%, transparent 80%)',
                          opacity: 0.65,
                        }}
                      />
                    )}
                    {ev.hasSunsetStripe && (
                      <div
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: 0,
                          height: 16,
                          background:
                            'linear-gradient(180deg, #F59E0B 0%, #EA580C 50%, #9A3412 100%)',
                        }}
                      />
                    )}
                    <span
                      className="rf-ev-poster-brand"
                      style={{ color: ev.accentColor || ev.posterColor }}
                    >
                      {ev.brand}
                    </span>
                    <span
                      className="rf-ev-poster-word"
                      style={{
                        fontFamily: ev.isSerif ? 'Georgia, serif' : 'var(--rf-font-display)',
                      }}
                    >
                      {ev.headline}
                    </span>
                    <span className="rf-ev-poster-sub">
                      <span>Powered by</span>
                      <RefeirLogo
                        isLight={!['#111827', '#0F172A', '#6D1433'].includes(ev.posterColor.toUpperCase())}
                        size="sm"
                        className="rf-ev-poster-logo"
                      />
                    </span>
                  </div>
                  <div className="rf-ev-card-title">{ev.title}</div>
                </button>
              ))}
            </div>
          ) : (
            <div
              style={{
                textAlign: 'center',
                padding: '3rem 1rem',
                color: '#64748B',
                fontSize: '0.95rem',
              }}
            >
              No challenges matched &ldquo;{appliedSearchQuery}&rdquo;.
            </div>
          )}
        </section>
      </main>

      {/* Mega Footer */}
      <footer className="rf-ev-footer">
        <div className="rf-ev-footer-inner">
          <div className="rf-ev-footer-grid">
            <div>
              <RefeirLogo variant="full" size="md" showTagline={false} />
            </div>

            <div>
              <div className="rf-ev-footer-group">
                <h3 className="rf-ev-footer-heading">FOR TALENTS</h3>
                <ul className="rf-ev-footer-list">
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/pricing')}>Refeir Pro</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/projects')}>Manage freelance projects</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/verification')}>Get verified as an expert</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/connect')}>Engage in the community</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/jobs')}>Find jobs</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/pay-protection')}>Payments</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/colab')}>Refeir Colab</button></li>
                </ul>
              </div>
              <div className="rf-ev-footer-group">
                <h3 className="rf-ev-footer-heading">FOR COMPANIES</h3>
                <ul className="rf-ev-footer-list">
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/business')}>For companies</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/post-job')}>Post jobs</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/marketplace')}>Discover talent</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/pay-protection')}>Global payments &amp; tax compliance</button></li>
                </ul>
              </div>
            </div>

            <div>
              <div className="rf-ev-footer-group">
                <h3 className="rf-ev-footer-heading">USE CASES</h3>
                <ul className="rf-ev-footer-list">
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/business')}>For companies</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/connect')}>For talents</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/scouts')}>For scouts</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/agencies')}>For agencies</button></li>
                </ul>
              </div>
              <div className="rf-ev-footer-group">
                <h3 className="rf-ev-footer-heading">RESOURCES</h3>
                <ul className="rf-ev-footer-list">
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => setFilterMode('ALL')}>Events &amp; Challenges</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/partnerships')}>Partnerships</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/colab')}>Refeir Colab</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/blog')}>Blog</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/help')}>Help Center</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/referrals')}>Referrals</button></li>
                </ul>
              </div>
            </div>

            <div>
              <div className="rf-ev-footer-group">
                <h3 className="rf-ev-footer-heading">HIRE TALENT</h3>
                <ul className="rf-ev-footer-list">
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/marketplace')}>Explore all</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/top-100')}>Top 100 Talent</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/subcategories/design')}>Design</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/subcategories/engineering')}>Engineering</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/subcategories/marketing')}>Marketing</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/subcategories/video')}>Video &amp; animation</button></li>
                </ul>
              </div>
              <div className="rf-ev-footer-group">
                <h3 className="rf-ev-footer-heading">COMPANY</h3>
                <ul className="rf-ev-footer-list">
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/about')}>About</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/pioneers')}>Refeir Pioneers</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/terms')}>Terms &amp; conditions</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/privacy')}>Privacy policy</button></li>
                  <li><button type="button" className="rf-ev-footer-link" onClick={() => onNavigate('/contact')}>Contact support</button></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="rf-ev-footer-bottom">
            <span>© {currentDate.getFullYear()} Refeir Technologies Ltd.</span>
            <div className="rf-ev-footer-socials" aria-label="Refeir social media">
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Refeir on TikTok"
                className="rf-ev-social-link"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.19 8.19 0 0 0 4.76 1.52V6.82a4.84 4.84 0 0 1-1-.13z" />
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Refeir on X"
                className="rf-ev-social-link"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Refeir on Instagram"
                className="rf-ev-social-link"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Refeir on LinkedIn"
                className="rf-ev-social-link"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Refeir on YouTube"
                className="rf-ev-social-link"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Refeir on Pinterest"
                className="rf-ev-social-link"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 0c-6.627 0-12 5.372-12 12 0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 12-5.373 12-12 0-6.628-5.393-12-12-12z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Back-to-Top Button */}
      {showTopBtn && (
        <button
          type="button"
          className="rf-ev-top-btn"
          aria-label="Scroll back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUp size={18} strokeWidth={2.5} />
        </button>
      )}

      {/* Interactive Event / Challenge Modal */}
      {activeEvent && (
        <div
          className="rf-ev-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeEvent.title}
          onClick={() => setActiveEvent(null)}
        >
          <div className="rf-ev-modal" onClick={e => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1rem',
              }}
            >
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  background:
                    activeEvent.status === 'LIVE'
                      ? 'rgba(46, 125, 50, 0.12)'
                      : 'rgba(15, 23, 42, 0.07)',
                  color: activeEvent.status === 'LIVE' ? '#2E7D32' : '#475569',
                }}
              >
                {activeEvent.status === 'LIVE' ? 'Live Challenge' : 'Past Event Archive'}
              </span>
              <button
                type="button"
                className="rf-toast-close"
                aria-label="Close event details"
                onClick={() => setActiveEvent(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div
              className="rf-ev-poster"
              style={{
                background: activeEvent.posterBg,
                color: activeEvent.posterColor,
                marginBottom: '1.25rem',
                aspectRatio: '16 / 7',
              }}
            >
              <span
                className="rf-ev-poster-brand"
                style={{ color: activeEvent.accentColor || activeEvent.posterColor }}
              >
                {activeEvent.brand}
              </span>
              <span className="rf-ev-poster-word">{activeEvent.headline}</span>
              <span className="rf-ev-poster-sub">
                <span>Powered by</span>
                <RefeirLogo
                  isLight={!['#111827', '#0F172A', '#6D1433'].includes(activeEvent.posterColor.toUpperCase())}
                  size="sm"
                  className="rf-ev-poster-logo"
                />
              </span>
            </div>

            <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.35rem', fontWeight: 700, color: '#0F172A' }}>
              {activeEvent.title}
            </h2>
            <p style={{ margin: '0 0 1rem', fontSize: '0.92rem', color: '#475569', lineHeight: 1.55 }}>
              {activeEvent.description}
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '0.65rem',
                marginBottom: '1.25rem',
              }}
            >
              <div
                style={{
                  padding: '0.75rem',
                  borderRadius: '12px',
                  background: '#F8FAF9',
                  border: '1px solid rgba(18, 43, 26, 0.08)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: '#64748B' }}>
                  <Trophy size={13} color="#2E7D32" />
                  <span>Prize Pool</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: '#122B1A', marginTop: 2 }}>
                  {activeEvent.prize}
                </div>
              </div>
              <div
                style={{
                  padding: '0.75rem',
                  borderRadius: '12px',
                  background: '#F8FAF9',
                  border: '1px solid rgba(18, 43, 26, 0.08)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: '#64748B' }}>
                  <Users size={13} color="#2E7D32" />
                  <span>Participants</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: '#122B1A', marginTop: 2 }}>
                  {activeEvent.participants}
                </div>
              </div>
              <div
                style={{
                  padding: '0.75rem',
                  borderRadius: '12px',
                  background: '#F8FAF9',
                  border: '1px solid rgba(18, 43, 26, 0.08)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: '#64748B' }}>
                  <Calendar size={13} color="#2E7D32" />
                  <span>Timeline</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#122B1A', marginTop: 2 }}>
                  {activeEvent.dateLabel}
                </div>
              </div>
            </div>

            {activeEvent.judges.length > 0 && (
              <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
                  Jury &amp; Hosts
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {activeEvent.judges.map(j => (
                    <span
                      key={j.name}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '0.4rem 0.75rem',
                        borderRadius: '999px',
                        background: '#F4FAF5',
                        border: '1px solid rgba(46, 125, 50, 0.16)',
                        fontSize: '0.8rem',
                        color: '#122B1A',
                        fontWeight: 600,
                      }}
                    >
                      <Award size={13} color="#2E7D32" />
                      {j.name} · <span style={{ fontWeight: 400, color: '#475569' }}>{j.role}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeEvent.status === 'LIVE' ? (
              joinedIds.includes(activeEvent.id) ? (
                <div
                  style={{
                    padding: '1rem',
                    borderRadius: '14px',
                    background: '#F4FAF5',
                    border: '1px solid rgba(46, 125, 50, 0.24)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    color: '#122B1A',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                  }}
                >
                  <CheckCircle2 size={18} color="#2E7D32" />
                  <span>You&apos;ve submitted an entry to {activeEvent.title}. Good luck!</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmitChallengeEntry}
                  style={{
                    padding: '1rem',
                    borderRadius: '14px',
                    background: '#F8FAF9',
                    border: '1px solid rgba(15, 23, 42, 0.08)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.7rem',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#0F172A' }}>
                    Submit your challenge entry
                  </div>
                  <input
                    type="text"
                    required
                    className="rf-input"
                    placeholder="Project title (e.g. Interactive Checkout Motion)"
                    value={entryTitle}
                    onChange={e => setEntryTitle(e.target.value)}
                    style={{
                      padding: '0.6rem 0.85rem',
                      borderRadius: '10px',
                      border: '1px solid rgba(15, 23, 42, 0.14)',
                      fontSize: '0.88rem',
                      background: '#FFFFFF',
                    }}
                  />
                  <input
                    type="url"
                    required
                    className="rf-input"
                    placeholder="Live demo or Rive / GitHub URL (https://...)"
                    value={entryUrl}
                    onChange={e => setEntryUrl(e.target.value)}
                    style={{
                      padding: '0.6rem 0.85rem',
                      borderRadius: '10px',
                      border: '1px solid rgba(15, 23, 42, 0.14)',
                      fontSize: '0.88rem',
                      background: '#FFFFFF',
                    }}
                  />
                  <button type="submit" className="rf-ev-btn-dark" style={{ width: 'fit-content' }}>
                    Submit challenge entry
                  </button>
                </form>
              )
            ) : (
              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="rf-ev-btn-dark"
                  onClick={() => {
                    setActiveEvent(null);
                    onNavigate('/connect');
                  }}
                >
                  Explore winning entries in Connect
                </button>
                <button
                  type="button"
                  className="rf-ev-filter-pill"
                  onClick={() => setActiveEvent(FEATURED_EVENT)}
                >
                  View live challenge instead
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
