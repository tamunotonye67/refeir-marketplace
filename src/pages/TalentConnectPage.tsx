import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart2,
  Bookmark,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  FileText,
  Ghost,
  Hash,
  Heart,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  Lock,
  MessageCircle,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Repeat2,
  Rocket,
  Search,
  Share,
  ShieldCheck,
  Smile,
  Swords,
  TrendingUp,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import '../styles/talent-connect.css';

interface TalentConnectPageProps {
  onNavigate: (path: string) => void;
}

interface ConnectReply {
  id: string;
  author: string;
  tier?: 'PRO' | 'MAX';
  avatar: string;
  time: string;
  text: string;
  likes: number;
  reposts?: number;
}

interface PollOption {
  id: string;
  label: string;
  votes: number;
}

interface ConnectPost {
  id: string;
  author: string;
  tier?: 'PRO' | 'MAX';
  verifiedBadge?: boolean;
  avatar: string;
  time: string;
  isOwn?: boolean;
  isSubmission?: boolean;
  text: string;
  highlightLink?: { label: string; path?: string };
  tags: string[];
  hasProjectButton?: boolean;
  mediaType?: 'collage3' | 'video' | 'compare' | 'milestone' | 'story4' | 'single';
  images?: string[];
  lottieName?: string;
  videoSrc?: string;
  videoDuration?: string;
  poll?: {
    endsText: string;
    options: PollOption[];
  };
  boosts: number;
  commentsCount: number;
  reposts: number;
  likes: number;
  viewsLabel: string;
  replies: ConnectReply[];
  extraRepliesCount?: number;
}

interface TopicBanner {
  id: string;
  code: string;
  title: string;
  tag: string;
  desc: string;
  metric1Val: string;
  metric1Lbl: string;
  metric2Val: string;
  metric2Lbl: string;
  cover: string;
  avatars: string[];
}

const AVATARS = {
  sabrina: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=180&q=80',
  nazar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=180&q=80',
  sofiia: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=180&q=80',
  mariia: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=180&q=80',
  ihor: 'https://images.unsplash.com/photo-1507152832244-10d45c7eda57?auto=format&fit=crop&w=180&q=80',
  chhavi: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=180&q=80',
  ansh: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=180&q=80',
  polina: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=180&q=80',
};

const SUGGESTED_TOPICS: TopicBanner[] = [
  {
    id: 'topic-figma',
    code: 'W',
    title: '# Figma Weave Challenge',
    tag: 'figmaweave',
    desc: '$25k in prizes for ideas built in Figma Weave',
    metric1Val: '$25K',
    metric1Lbl: 'Prize',
    metric2Val: '2d ago',
    metric2Lbl: 'Ended',
    cover: '/images/project-motion-design.jpg',
    avatars: [AVATARS.nazar, AVATARS.sofiia, AVATARS.sabrina],
  },
  {
    id: 'topic-build',
    code: 'R',
    title: '# Refeir Build the Future',
    tag: 'refeirbuildthefuture',
    desc: 'Show us your vision for the future of web design',
    metric1Val: '$20K',
    metric1Lbl: 'Prize',
    metric2Val: '1d ago',
    metric2Lbl: 'Ended',
    cover: '/images/project-2d-animation.jpg',
    avatars: [AVATARS.mariia, AVATARS.ansh, AVATARS.ihor],
  },
  {
    id: 'topic-2027',
    code: '27',
    title: '# 2027goals Challenge',
    tag: '2027goals',
    desc: 'Share what creative milestones you are going after in 2027',
    metric1Val: '$5K',
    metric1Lbl: 'Pool',
    metric2Val: '14d left',
    metric2Lbl: 'Active',
    cover: '/images/project-brand-identity.jpg',
    avatars: [AVATARS.polina, AVATARS.chhavi, AVATARS.sabrina],
  },
];

const CHALLENGES_LIST = [
  {
    id: 'rive-realm',
    badge: 'R',
    title: 'Rive Realm Challenge',
    prize: '$10K',
    status: '16d left',
    tag: 'riverealm',
    desc: 'Build interactive product animations and micro-interactions using Rive or motion systems for real Pan-African digital products.',
    avatars: [AVATARS.nazar, AVATARS.sofiia, AVATARS.sabrina],
  },
  {
    id: 'refeir-build',
    badge: 'Re',
    title: 'Refeir Build the Future',
    prize: '$20K',
    status: 'Open showcase',
    tag: 'refeirbuildthefuture',
    desc: 'Share live portfolio systems, web concepts, and case studies showing the next wave of independent client work.',
    avatars: [AVATARS.mariia, AVATARS.ansh, AVATARS.ihor],
  },
  {
    id: 'gift-guide',
    badge: 'CG',
    title: 'Creative Gift Guide',
    prize: '$2.5K',
    status: '9d left',
    tag: 'creativegiftguide',
    desc: 'Curate tools, physical objects, and studio gear every creative & builder appreciates.',
    avatars: [AVATARS.polina, AVATARS.chhavi, AVATARS.nazar],
  },
];

interface ChallengeJudge {
  id: string;
  name: string;
  role: string;
  avatar: string;
}

interface ChallengePostItem {
  id: string;
  author: string;
  avatar?: string;
  badgeText?: string;
  date: string;
  isSubmission?: boolean;
  isSocial?: boolean;
  body: string;
  chips: { label: string; isTag?: boolean }[];
  media?: string;
  mediaDuration?: string;
  spooks: number;
  reposts: number;
  likes: number;
  views: string;
}

interface ChallengeSocialItem {
  id: string;
  author: string;
  avatar: string;
  platform: 'X' | 'in' | 'ig';
  time: string;
  body: string;
  media?: string;
  likes: number;
  comments: number;
}

interface ChallengeDetail {
  id: string;
  code: string;
  title: string;
  desc: string;
  prize: string;
  prizeLabel: string;
  timing: string;
  timingLabel: string;
  isEnded: boolean;
  cover: string;
  hashtag: string;
  participants: string[];
  judges: ChallengeJudge[];
  posts: ChallengePostItem[];
  socialPosts: ChallengeSocialItem[];
  guidelines: {
    intro: string;
    briefLead: string;
    briefParagraphs: string[];
    briefImage?: string;
    getStartedTitle: string;
    getStartedIntro: string;
    getStartedSteps: { title: string; body: string }[];
    tips: string[];
    submitIntro: string;
    submitChecklist: { title: string; body: string }[];
    submitNote: string;
    judgeIntro: string;
    criteria: { label: string; desc: string }[];
    prizesIntro: string;
    prizes: { label: string; amount: string }[];
    specialAwards: { title: string; desc: string }[];
    keyDates: { label: string; value: string }[];
    rulesSupport: string[];
    faqs: { q: string; a: string }[];
    socialSummary: string;
    socialTips: string[];
  };
}

const CHALLENGE_DETAILS: Record<string, ChallengeDetail> = {
  'topic-figma': {
    id: 'topic-figma',
    code: 'W',
    title: 'Figma Weave Challenge',
    desc: '$25k in prizes for ideas built in Figma Weave',
    prize: '$25K',
    prizeLabel: 'Cash prize',
    timing: '2 days ago',
    timingLabel: 'Ended',
    isEnded: true,
    cover: '/images/project-motion-design.jpg',
    hashtag: 'figmaweavechallenge',
    participants: [AVATARS.nazar, AVATARS.sofiia, AVATARS.sabrina, AVATARS.mariia, AVATARS.ansh],
    judges: [
      { id: 'j-lior', name: 'Lior Albeck', role: 'Co-founder and VP of Product, Figma Weave', avatar: AVATARS.nazar },
      { id: 'j-itay', name: 'Itay Schiff', role: 'Co-founder and Chief Creative Officer, Figma Weave', avatar: AVATARS.ansh },
      { id: 'j-chad', name: 'Chad Colby', role: 'Director of Motion Design, Figma', avatar: AVATARS.ihor },
      { id: 'j-ashley', name: 'Ashley McGetrick', role: 'Designer Advocate, Figma Weave', avatar: AVATARS.sofiia },
      { id: 'j-mara', name: 'Mara Dilts', role: 'Community Manager, Figma Weave', avatar: AVATARS.mariia },
      { id: 'j-andrew', name: 'Andrew Forbes', role: 'Director, Growth Marketing, Figma', avatar: AVATARS.chhavi },
    ],
    posts: [
      {
        id: 'fw-1',
        author: 'Figma Weave',
        badgeText: 'W',
        date: 'Nov 30',
        isSocial: true,
        body: "We can't wait for the first Figma Weave Challenge to launch!\n\nCheck back in on December 7th at 12pm ET to join and review the guidelines.",
        chips: [{ label: 'Figma Weave' }, { label: '# figmaweavechallenge', isTag: true }],
        media: '/images/project-motion-design.jpg',
        mediaDuration: '0:01 / 0:12',
        spooks: 77,
        reposts: 14,
        likes: 196,
        views: '62.5K',
      },
      {
        id: 'fw-2',
        author: 'Andrew Forbes',
        avatar: AVATARS.nazar,
        date: 'Dec 9',
        isSocial: true,
        body: 'Need some inspiration for your submission?',
        chips: [{ label: '# figmaweavechallenge', isTag: true }],
        media: '/images/project-3d-product.jpg',
        mediaDuration: '0:02 / 0:29',
        spooks: 17,
        reposts: 11,
        likes: 54,
        views: '10.4K',
      },
      {
        id: 'fw-3',
        author: 'Andrew Forbes',
        avatar: AVATARS.nazar,
        date: 'Dec 8',
        isSocial: true,
        body: "Loving all the submissions so far!! Keep them coming. We can't wait to judge them.",
        chips: [{ label: '# figmaweavechallenge', isTag: true }],
        spooks: 14,
        reposts: 10,
        likes: 53,
        views: '11.3K',
      },
      {
        id: 'fw-4',
        author: 'Aleksei Kolychev',
        avatar: AVATARS.ansh,
        date: 'Dec 12',
        isSubmission: true,
        body: "With the world feeling a little heavy lately, I wanted to make something light and fun.\n\nMeet Captain Fuzz and Clayscope!\nIt's an absurd adventure through handmade clay worlds, fueled by strange technology, pure curiosity, and a hunger for discovery.",
        chips: [{ label: 'View project' }, { label: '# figmaweavechallenge', isTag: true }],
        media: '/images/project-2d-animation.jpg',
        mediaDuration: '0:00 / 1:59',
        spooks: 29,
        reposts: 6,
        likes: 88,
        views: '14.8K',
      },
    ],
    socialPosts: [
      {
        id: 'fws-1',
        author: 'Toms World',
        avatar: AVATARS.nazar,
        platform: 'X',
        time: '4d',
        body: 'Clay to Lamp\n\nOne lump of clay. Zero music. Six glowing lamps.',
        media: '/images/project-3d-product.jpg',
        likes: 314,
        comments: 67,
      },
      {
        id: 'fws-2',
        author: 'Anca-Gabriela',
        avatar: AVATARS.sofiia,
        platform: 'X',
        time: '8d',
        body: "Before I Met You.\n\nInspired by my own journey, I turned a single ball of clay into a story about loving someone before you've even met them.",
        media: '/images/project-motion-design.jpg',
        likes: 85,
        comments: 13,
      },
      {
        id: 'fws-3',
        author: 'lbsblk',
        avatar: AVATARS.ansh,
        platform: 'in',
        time: '5d',
        body: 'For the Figma Weave Challenge on Refeir, I thought it would be fun to put the tools inside the story. So I designed the main character in Figma and brought him to life in Figma Weave.',
        likes: 303,
        comments: 42,
      },
      {
        id: 'fws-4',
        author: 'Lola | AI Photography & Video',
        avatar: AVATARS.mariia,
        platform: 'X',
        time: '3d',
        body: 'This whole film started as one ball of clay.\n\nIt became a swallow that carries good news for the year ahead, and lights up the winter sky.',
        media: '/images/project-2d-animation.jpg',
        likes: 74,
        comments: 29,
      },
      {
        id: 'fws-5',
        author: 'Aymducking | Creator',
        avatar: AVATARS.ihor,
        platform: 'X',
        time: '3d',
        body: 'Clay ball becomes a kaiju. Second ball becomes a robot. Then they face off in a miniature clay arena.\n\nCLAYREX wins...',
        media: '/images/project-brand-identity.jpg',
        likes: 74,
        comments: 33,
      },
      {
        id: 'fws-6',
        author: 'sebas',
        avatar: AVATARS.chhavi,
        platform: 'ig',
        time: '6d',
        body: 'Two little clay balls climb out of posters on a 1974 street, meet, and run off together. They race as cars, fly as eagles, and dive as whales.',
        media: '/images/project-motion-design.jpg',
        likes: 33,
        comments: 1,
      },
    ],
    guidelines: {
      intro: "We're partnering with Refeir to see what you can make with Figma Weave and a ball of clay. There's $25,000 in prizes for the top three films and standout entries in special categories, including Most Inventive Workflow, and Best Transformation.",
      briefLead: 'One ball of clay. Endless possibilities.',
      briefParagraphs: [
        'Make a short film in Figma Weave that starts with a ball of clay. What happens next is up to you.',
        'Maybe it becomes a creature trying to get through its first day at work. A city that builds itself, then folds back into a ball. Or a very elaborate way to make a coffee cup. You could make a comedy, a miniature sci-fi epic, or an experiment in texture and motion.',
        'We want to see where you take it and the care you put into getting there. Think about how a character moves, when a scene cuts, or how long to hold a shot before the reveal. Those decisions are what make the film feel like yours.',
        "Use the supplied ball of clay as the starting point for your film's opening shot. You're free to crop the image, change the color or environment, and reinterpret the clay however you like.",
      ],
      briefImage: '/images/project-2d-animation.jpg',
      getStartedTitle: 'Get started with Figma Weave and the contest',
      getStartedIntro: 'Figma Weave is a creative production platform that gives you the tools to take on ambitious ideas and the control to make them your own. It combines leading models with professional editing tools on a node-based canvas, where you can explore different directions and refine the details.',
      getStartedSteps: [
        { title: 'Join the contest on Refeir.', body: 'Click Join challenge at the top of this page and agree to the Official Rules to participate.' },
        { title: 'Check your email for your credit code.', body: 'When the contest opens, your welcome email includes a personal single-use code for 4,000 free Weave credits (worth roughly $40).' },
        { title: 'Create your Weave account or sign in.', body: 'Open the credit redemption page and sign in or create a free account.' },
        { title: 'Redeem your free credits.', body: 'Enter the code from your welcome email on the redemption page to add your 4,000 contest credits.' },
      ],
      tips: [
        'Before generating clips, sketch out the main moments of your film so you know what each shot needs to do and can make the most of your credits. As you refine the shots, be specific about what you want to change and what should stay the same.',
        'If you like a character but want a different setting, say so in your prompt, then compare a few versions on the canvas.',
      ],
      submitIntro: 'Submit your entry through the contest page on Refeir by December 13, 2026, at 11:59 p.m. PT. Up to 3 submissions are allowed per person.',
      submitChecklist: [
        { title: 'Your finished film.', body: 'An original short film made in Figma Weave that responds to the brief and opens with your interpretation of the supplied ball of clay.' },
        { title: 'A short description.', body: 'Tell us about your idea and how you made it in Weave. Credit any source assets you used.' },
        { title: 'A public social post.', body: 'Share your finished film on Instagram, X, or LinkedIn with a short explanation and include #FigmaWeaveContest. Include the post URL in your entry.' },
        { title: 'Your workflow.', body: 'Make the workflow you used to make your film public and share the link, or publish it on Figma Community.' },
      ],
      submitNote: 'Entries must be created during the submission period from December 7 to December 13 — work created before the contest opens is not eligible for entry.',
      judgeIntro: 'The main prizes are judged on your finished film’s idea, storytelling, and craft. Workflows are also considered for the Most Inventive Workflow award. Judges give equal weight to idea and originality, storytelling, and craft.',
      criteria: [
        { label: 'Idea and originality:', desc: 'An original response to the brief, with a point of view we can see in the film.' },
        { label: 'Storytelling:', desc: 'A film that holds our attention, with pacing and an ending that suit the idea.' },
        { label: 'Craft:', desc: 'Care in the details, from composition and movement to the way shots fit together.' },
      ],
      prizesIntro: "There's $25,000 in prizes for the top three films and standout entries in special categories, including Most Inventive Workflow, and Best Transformation.",
      prizes: [
        { label: 'First', amount: '$10,000' },
        { label: 'Second', amount: '$6,000' },
        { label: 'Third', amount: '$4,000' },
        { label: 'Most Inventive Workflow', amount: '$2,500' },
        { label: 'Best Transformation', amount: '$2,500' },
      ],
      specialAwards: [
        { title: 'Most Inventive Workflow', desc: "A clever, reusable workflow that shows what's possible in Weave. Include a public link to your workflow and a short explanation of how it works in your entry." },
        { title: 'Best Transformation', desc: 'One ball of clay, taken somewhere we never expected. Celebrates an imaginative transformation brought to life with strong visual craft.' },
      ],
      keyDates: [
        { label: 'Contest begins and submissions open:', value: 'December 7, 2026, at 12:00 a.m. PT' },
        { label: 'Submissions close:', value: 'December 13, 2026, at 11:59 p.m. PT' },
        { label: 'Judging:', value: 'December 14–16, 2026' },
        { label: 'Winners announced:', value: 'December 17th, 2026 at 12pm ET' },
      ],
      rulesSupport: [
        'Issues with your submission? Reach out via Refeir Help Center or support@refeir.africa.',
        'There is no cost or entry fee to participate in the contest. You must be at least 18 years of age to participate. This contest is void where prohibited.',
        'Refeir shares your registration and entry details with the challenge partner solely to administer judging and prize fulfillment.',
      ],
      faqs: [
        { q: 'Can I do my final editing and export in another tool?', a: 'Yes. As long as your film is made in Figma Weave, you can do the final edit and export in another tool.' },
        { q: 'Can I add music to my film, including generated music?', a: 'Yes. You can add music, including audio and music created with other tools.' },
        { q: 'Is there a maximum length? Should my film be vertical or horizontal?', a: "There's no maximum length, but aim for a couple of minutes. Your film can be vertical or horizontal." },
        { q: "I've freelanced for Figma Weave before. Can I still enter and win prizes?", a: 'Yes. Past freelancers for Figma Weave can enter and are eligible for prizes.' },
      ],
      socialSummary: "You're required to post your finished film publicly on Instagram, X, or LinkedIn (tag #FigmaWeaveChallenge and @figmaweave). Once you submit, you'll be prompted to add your social post link. Note: this is required to qualify for the prize pool.",
      socialTips: [
        'Share your finished film directly in the post',
        'Add 1-2 sentences about your idea and how you made it in Figma Weave',
        'Tag #FigmaWeaveChallenge and @figmaweave',
        'Optional: a short process clip or screenshot of your Weave canvas',
      ],
    },
  },
  'topic-build': {
    id: 'topic-build',
    code: 'R',
    title: 'Refeir Build the Future',
    desc: 'Show us your vision for the future of web design',
    prize: '$20K',
    prizeLabel: 'Cash prize',
    timing: '1 day ago',
    timingLabel: 'Ended',
    isEnded: true,
    cover: '/images/project-2d-animation.jpg',
    hashtag: 'refeirbuildthefuture',
    participants: [AVATARS.mariia, AVATARS.ansh, AVATARS.ihor, AVATARS.sofiia, AVATARS.polina],
    judges: [
      { id: 'j-tunde', name: 'Tunde Adeyemi', role: 'Principal Design Engineer, Refeir', avatar: AVATARS.ansh },
      { id: 'j-amara', name: 'Amara Nwosu', role: 'Head of Product Design, Refeir', avatar: AVATARS.sofiia },
      { id: 'j-kofi', name: 'Kofi Mensah', role: 'Staff Frontend Architect, Accra', avatar: AVATARS.nazar },
      { id: 'j-zainab', name: 'Zainab Bello', role: 'Design Systems Lead, Lagos', avatar: AVATARS.mariia },
      { id: 'j-chidi', name: 'Chidi Okafor', role: 'Creative Director, Studio Kora', avatar: AVATARS.ihor },
    ],
    posts: [
      {
        id: 'rb-1',
        author: 'Refeir Design Team',
        badgeText: 'R',
        date: 'Dec 1',
        isSocial: true,
        body: 'Refeir Build the Future is officially live!\n\nShow us how independent designers and engineers across Africa and the world are reimagining modern web experiences.',
        chips: [{ label: 'Refeir' }, { label: '# refeirbuildthefuture', isTag: true }],
        media: '/images/project-2d-animation.jpg',
        mediaDuration: '0:01 / 0:18',
        spooks: 64,
        reposts: 19,
        likes: 214,
        views: '54.2K',
      },
      {
        id: 'rb-2',
        author: 'Zainab Bello',
        avatar: AVATARS.mariia,
        date: 'Dec 10',
        isSubmission: true,
        body: 'Built an adaptive fintech checkout & escrow workspace designed for low-bandwidth mobile connections across West & East Africa.',
        chips: [{ label: 'View project' }, { label: '# refeirbuildthefuture', isTag: true }],
        media: '/images/project-brand-identity.jpg',
        spooks: 33,
        reposts: 9,
        likes: 112,
        views: '18.1K',
      },
    ],
    socialPosts: [
      {
        id: 'rbs-1',
        author: 'Kofi Mensah',
        avatar: AVATARS.nazar,
        platform: 'X',
        time: '2d',
        body: 'Just shipped our mobile-first escrow checkout prototype for #refeirbuildthefuture — zero-layout-shift transitions even on 3G.',
        media: '/images/project-brand-identity.jpg',
        likes: 128,
        comments: 19,
      },
      {
        id: 'rbs-2',
        author: 'Zainab Bello',
        avatar: AVATARS.mariia,
        platform: 'in',
        time: '3d',
        body: 'Sharing a walkthrough of the adaptive design tokens and light/dark theme architecture we built for Refeir Build the Future.',
        media: '/images/project-2d-animation.jpg',
        likes: 94,
        comments: 15,
      },
    ],
    guidelines: {
      intro: "We're inviting designers, frontend engineers, and product builders to showcase the next generation of web design. There's $20,000 in prizes for the top three builds and standout special category entries.",
      briefLead: 'Design for speed, clarity, and real-world impact.',
      briefParagraphs: [
        'Build a live web experience, interactive portfolio system, or product concept that solves a real workflow problem for global or Pan-African teams.',
        'Focus on crisp typography, responsive layouts across desktop and mobile, and thoughtful micro-interactions that feel effortless.',
      ],
      briefImage: '/images/project-brand-identity.jpg',
      getStartedTitle: 'Get started with Refeir Build the Future',
      getStartedIntro: 'You can build with any modern web stack — React, Next.js, Vite, WebGL, or Framer — and publish your walkthrough directly on Refeir Connect.',
      getStartedSteps: [
        { title: 'Pick a real problem.', body: 'Choose a workflow in fintech, talent collaboration, commerce, or creative tooling.' },
        { title: 'Build a live interactive demo.', body: 'Deploy a working link or record a clear interactive walkthrough.' },
        { title: 'Publish on Refeir Connect.', body: 'Share your post with #refeirbuildthefuture and attach your project link.' },
        { title: 'Share publicly.', body: 'Post your build on X or LinkedIn tagging @refeirafrica to complete your entry.' },
      ],
      tips: [
        'Test your layout on mobile (320px–640px) as well as desktop — judges review responsiveness closely.',
        'Include a short 30-second video or interactive preview so visitors can immediately experience your work.',
      ],
      submitIntro: 'Submit your entry on Refeir Connect before the closing deadline. Up to 2 submissions are allowed per creator or studio.',
      submitChecklist: [
        { title: 'Live demo or walkthrough.', body: 'A working URL or crisp screen recording demonstrating real interactions.' },
        { title: 'Short case study.', body: 'Explain the problem, design decisions, and stack used.' },
        { title: 'Public social share.', body: 'Post with #refeirbuildthefuture and link your Connect entry.' },
      ],
      submitNote: 'Entries must be original work published during the active challenge window.',
      judgeIntro: 'Judges evaluate every entry on interaction craft, practical usability, and visual originality.',
      criteria: [
        { label: 'Interaction quality & responsiveness:', desc: 'Smooth transitions, fast load times, and zero layout bugs across viewports.' },
        { label: 'Usability & accessibility:', desc: 'Clear hierarchy, legible contrast, and intuitive navigation.' },
        { label: 'Visual polish & originality:', desc: 'Distinctive aesthetic direction that elevates the user experience.' },
      ],
      prizesIntro: '$20,000 in total prizes across the top three overall winners and two specialist awards.',
      prizes: [
        { label: 'First', amount: '$8,000' },
        { label: 'Second', amount: '$5,000' },
        { label: 'Third', amount: '$3,000' },
        { label: 'Best Mobile Experience', amount: '$2,000' },
        { label: 'Best Design System', amount: '$2,000' },
      ],
      specialAwards: [
        { title: 'Best Mobile Experience', desc: 'Awarded to the entry that feels truly native and effortless on small mobile screens.' },
        { title: 'Best Design System', desc: 'Celebrates cohesive components, tokens, and light/dark theme craftsmanship.' },
      ],
      keyDates: [
        { label: 'Challenge opens:', value: 'December 1, 2026' },
        { label: 'Submissions close:', value: 'December 14, 2026' },
        { label: 'Winners announced:', value: 'December 18, 2026' },
      ],
      rulesSupport: [
        'Need help with your entry? Contact Refeir Support anytime.',
        'Open to individual builders and teams aged 18+ worldwide. Free to enter.',
      ],
      faqs: [
        { q: 'Can I submit a client-ready template or SaaS prototype?', a: 'Yes, both full web apps and interactive prototypes are welcome as long as they are original.' },
        { q: 'Can teams enter?', a: 'Yes, teams of up to 3 creators may submit together and split prizes.' },
      ],
      socialSummary: 'Share your build publicly on X or LinkedIn with #refeirbuildthefuture and @refeirafrica to qualify for the prize pool.',
      socialTips: [
        'Attach a 15–30s screen recording of the live interface',
        'Mention the design or engineering challenge you solved',
        'Tag #refeirbuildthefuture and @refeirafrica',
      ],
    },
  },
  'topic-2027': {
    id: 'topic-2027',
    code: '27',
    title: '2027goals Challenge',
    desc: 'Share what creative milestones you are going after in 2027',
    prize: '$5K',
    prizeLabel: 'Prize pool',
    timing: '14 days left',
    timingLabel: 'Active',
    isEnded: false,
    cover: '/images/project-brand-identity.jpg',
    hashtag: '2027goals',
    participants: [AVATARS.polina, AVATARS.chhavi, AVATARS.sabrina, AVATARS.nazar],
    judges: [
      { id: 'j-polina', name: 'Polina K.', role: 'Community Lead, Refeir Connect', avatar: AVATARS.polina },
      { id: 'j-chhavi', name: 'Chhavi S.', role: 'Creator Partnerships, Refeir', avatar: AVATARS.chhavi },
      { id: 'j-sabrina', name: 'Sabrina M.', role: 'Brand Strategist & Mentor', avatar: AVATARS.sabrina },
    ],
    posts: [
      {
        id: 'g27-1',
        author: 'Refeir Connect',
        badgeText: '27',
        date: 'Dec 14',
        isSocial: true,
        body: 'What are you shipping, learning, or building in 2027?\n\nShare your roadmap with #2027goals for a chance at the $5K creator grant pool.',
        chips: [{ label: 'Refeir Connect' }, { label: '# 2027goals', isTag: true }],
        media: '/images/project-brand-identity.jpg',
        spooks: 41,
        reposts: 12,
        likes: 148,
        views: '29.4K',
      },
      {
        id: 'g27-2',
        author: 'Kelechi Okafor',
        avatar: AVATARS.ansh,
        date: 'Dec 15',
        isSubmission: true,
        body: 'My 2027 goal: ship 4 open-source Pan-African UI kits and mentor 15 junior product designers into their first global remote contracts.',
        chips: [{ label: 'View project' }, { label: '# 2027goals', isTag: true }],
        spooks: 22,
        reposts: 7,
        likes: 91,
        views: '9.8K',
      },
    ],
    socialPosts: [
      {
        id: 'g27s-1',
        author: 'Kelechi Okafor',
        avatar: AVATARS.ansh,
        platform: 'X',
        time: '1d',
        body: 'Putting my 2027 creative roadmap out in the open for #2027goals on @refeirafrica. Excited to ship 4 open-source UI kits!',
        media: '/images/project-brand-identity.jpg',
        likes: 64,
        comments: 11,
      },
      {
        id: 'g27s-2',
        author: 'Sabrina M.',
        avatar: AVATARS.sabrina,
        platform: 'in',
        time: '2d',
        body: 'My top 3 milestones for 2027: launch our Lagos design studio, mentor 10 product designers, and build cross-border brand systems.',
        likes: 49,
        comments: 8,
      },
    ],
    guidelines: {
      intro: 'Share your 2027 creative, engineering, or studio milestones with the Refeir community for a chance at $5,000 in creator grants.',
      briefLead: 'Put your 2027 roadmap into the world.',
      briefParagraphs: [
        'Whether you are launching an agency, shipping your first SaaS product, or mastering a new craft, break down your top 3 milestones and attach a visual moodboard or preview.',
      ],
      getStartedTitle: 'Get started with #2027goals',
      getStartedIntro: 'Joining takes less than 5 minutes — just write your milestone post and tag #2027goals.',
      getStartedSteps: [
        { title: 'Outline 3 concrete milestones.', body: 'Be specific about what you want to ship or achieve in 2027.' },
        { title: 'Add a visual or prototype.', body: 'Attach a moodboard, sketch, or current work-in-progress.' },
        { title: 'Post with #2027goals.', body: 'Publish on Refeir Connect while submissions are open.' },
      ],
      tips: [
        'Specific, measurable goals stand out most to judges and potential clients.',
      ],
      submitIntro: 'Submissions are open for the next 14 days. One entry per member.',
      submitChecklist: [
        { title: 'Milestone breakdown.', body: 'Clear summary of your 2027 goals and next steps.' },
        { title: 'Supporting visual.', body: 'Image, video, or portfolio link.' },
      ],
      submitNote: 'Open to all active Refeir talents, scouts, and agencies.',
      judgeIntro: 'Entries are evaluated on clarity, ambition, and community resonance.',
      criteria: [
        { label: 'Clarity & ambition:', desc: 'Actionable milestones with a clear path forward.' },
        { label: 'Visual presentation:', desc: 'Thoughtful imagery or work-in-progress showcase.' },
      ],
      prizesIntro: '$5,000 grant pool split across 5 standout creator roadmaps ($1,000 each).',
      prizes: [
        { label: '5 Creator Grant Winners', amount: '$1,000 each' },
      ],
      specialAwards: [],
      keyDates: [
        { label: 'Submissions close:', value: 'In 14 days' },
        { label: 'Grants awarded:', value: 'January 5, 2027' },
      ],
      rulesSupport: [
        'Free to enter for all Refeir members aged 18+.',
      ],
      faqs: [
        { q: 'Can I update my post after sharing?', a: 'Yes, you can refine your roadmap anytime before the deadline.' },
      ],
      socialSummary: 'Share your 2027 roadmap on LinkedIn or X with #2027goals and @refeirafrica to inspire other builders.',
      socialTips: [
        'Tag #2027goals and @refeirafrica',
        'Include your moodboard or preview image',
      ],
    },
  },
};

const TRENDING_TOPICS = [
  {
    tag: 'creativegiftguide',
    desc: 'Creatives know what creatives want. Share your picks.',
    contributors: '484',
    posts: 84,
  },
  {
    tag: 'holidaydesign',
    desc: 'Tis the season. Show us your festive work!',
    contributors: '1.3k',
    posts: 411,
  },
  {
    tag: '2027goals',
    desc: "Tell us what you're going after in 2027.",
    contributors: '323',
    posts: 68,
  },
];

const INITIAL_POSTS: ConnectPost[] = [
  {
    id: 'post-sabrina',
    author: 'Sabrina Polanco',
    tier: 'MAX',
    verifiedBadge: true,
    avatar: AVATARS.sabrina,
    time: 'Dec 1',
    text: `What are you dragging into January that you could drop in December?\n\nI love the end of the year for a creative reset. Close the 47 tabs. Give myself credit for what I actually made. Make one last thing just because I want to.\n\nSo I turned my own list into Creative's Advent Calendar, 24 small rituals for resetting your mind, clearing open loops, and protecting a little quiet before the new year hits.`,
    tags: ['adventcalendar', 'holidays'],
    mediaType: 'collage3',
    images: [
      '/images/project-brand-identity.jpg',
      '/images/project-logo-mockup.jpg',
      '/images/consultation-preview.jpg',
    ],
    boosts: 36,
    commentsCount: 31,
    reposts: 3,
    likes: 154,
    viewsLabel: '21.7K',
    replies: [
      {
        id: 'rep-nazar',
        author: 'Nazar Koliano',
        tier: 'PRO',
        avatar: AVATARS.nazar,
        time: 'Dec 1',
        text: 'closing the 47 tabs is the hardest one on that list',
        likes: 20,
      },
    ],
    extraRepliesCount: 30,
  },
  {
    id: 'post-sofiia-daydream',
    author: 'Sofiia Tatara',
    tier: 'PRO',
    avatar: AVATARS.sofiia,
    time: 'Dec 11',
    isSubmission: true,
    text: `is my portfolio dressed as a late-90s desktop that never quite logged off.\n\nEvery page is a window: About opens like a readme, Work is a folder of five projects, and Contact is a links.txt next to a real form. I wanted it to feel like poking around someone's late-night studio notes.`,
    highlightLink: { label: 'Desktop Daydream' },
    hasProjectButton: true,
    tags: ['refeirbuildthefuture'],
    mediaType: 'video',
    videoSrc: '/hero-video.mp4',
    videoDuration: '0:23',
    boosts: 5,
    commentsCount: 18,
    reposts: 0,
    likes: 69,
    viewsLabel: '3.6K',
    replies: [
      {
        id: 'rep-mariia',
        author: 'Mariia Tsvek',
        avatar: AVATARS.mariia,
        time: 'Dec 11',
        text: 'Desktop Daydream is such a dreamy portfolio',
        likes: 7,
      },
    ],
    extraRepliesCount: 17,
  },
  {
    id: 'post-sofiia-poll',
    author: 'Sofiia Tatara',
    tier: 'PRO',
    avatar: AVATARS.sofiia,
    time: '2d',
    text: `I designed the hero A2 poster for SIGNAL 27, a two-day international design and creative-tech conference. Same brief, same copy, two completely different directions:\n\nA — Swiss.\nB — Brutal.\n\nA or B?`,
    tags: ['Figma', 'posterdesign'],
    mediaType: 'compare',
    poll: {
      endsText: 'Ends in 6h',
      options: [
        { id: 'swiss', label: 'Swiss', votes: 34 },
        { id: 'brutal', label: 'Brutal', votes: 48 },
      ],
    },
    boosts: 5,
    commentsCount: 25,
    reposts: 0,
    likes: 54,
    viewsLabel: '5.2K',
    replies: [
      {
        id: 'rep-ihor',
        author: 'Ihor Zapletniuk',
        avatar: AVATARS.ihor,
        time: '21h',
        text: 'Brutal looks amazing!',
        likes: 4,
        reposts: 1,
      },
    ],
    extraRepliesCount: 24,
  },
  {
    id: 'post-chhavi',
    author: 'Chhavi Malik',
    tier: 'PRO',
    verifiedBadge: true,
    avatar: AVATARS.chhavi,
    time: 'Dec 7',
    text: 'Christmas came early, I guess :)',
    tags: ['50k', 'refeirearnings'],
    mediaType: 'milestone',
    videoDuration: '0:10',
    boosts: 15,
    commentsCount: 56,
    reposts: 1,
    likes: 141,
    viewsLabel: '8K',
    replies: [
      {
        id: 'rep-ansh',
        author: 'Ansh Jamdagni',
        tier: 'PRO',
        avatar: AVATARS.ansh,
        time: 'Dec 8',
        text: 'Welcome to the club 🙌',
        likes: 16,
      },
    ],
    extraRepliesCount: 55,
  },
  {
    id: 'post-polina',
    author: 'Polina Dubenko',
    tier: 'PRO',
    avatar: AVATARS.polina,
    time: 'Nov 27',
    text: 'nunu — Instagram Stories for a Skincare Brand',
    highlightLink: { label: 'Check it out', path: '/my-services' },
    tags: ['Instagram Creation', 'Social Media Director', 'Social Media Strategy'],
    mediaType: 'story4',
    images: [
      '/images/project-brand-identity.jpg',
      '/images/project-motion-design.jpg',
      '/images/project-logo-mockup.jpg',
      '/images/consultation-preview.jpg',
    ],
    boosts: 12,
    commentsCount: 14,
    reposts: 2,
    likes: 88,
    viewsLabel: '4.1K',
    replies: [],
  },
  {
    id: 'post-topic-prem',
    author: 'Prem Shandilya',
    tier: 'PRO',
    avatar: AVATARS.ansh,
    time: '1d',
    text: `2026 is almost over and I want to meet more builders before it ends\n\nIf you're a designer, developer, experimenting with new ideas or building your own products, I'd love to connect with like-minded people :)\n\nLet's connect and grow together.. 🚀 🤝\n\nMy today's experimentation — which UI direction wins this Fair Combat?`,
    tags: ['creativegiftguide', 'holidaydesign', '2027goals'],
    mediaType: 'compare',
    images: [
      '/images/project-brand-identity.jpg',
      '/images/project-motion-design.jpg',
    ],
    poll: {
      endsText: 'Ends in 14h',
      options: [
        { id: 'voice-mode', label: 'Voice mode', votes: 8 },
        { id: 'invoice-status', label: 'Invoice status', votes: 9 },
      ],
    },
    boosts: 4,
    commentsCount: 7,
    reposts: 1,
    likes: 16,
    viewsLabel: '723',
    replies: [
      {
        id: 'rep-dev-creator',
        author: 'Dev Creator',
        avatar: AVATARS.ihor,
        time: '1d',
        text: "Great way to close out 2026! I enjoy meeting builders who solve real problems. Let's connect and grow together!",
        likes: 2,
        reposts: 0,
      },
    ],
    extraRepliesCount: 6,
  },
  {
    id: 'post-topic-israel',
    author: 'Israel Digitals',
    avatar: AVATARS.nazar,
    time: '19h',
    text: 'Amazing work on these year-end product drops 🙌 Clean visual hierarchy beats loud gradients every single time.',
    highlightLink: { label: 'Browse featured work', path: '/my-services' },
    tags: ['creativegiftguide', 'holidaydesign'],
    boosts: 3,
    commentsCount: 4,
    reposts: 1,
    likes: 28,
    viewsLabel: '412',
    replies: [],
  },
  {
    id: 'post-topic-goals',
    author: 'Kiran Patel',
    tier: 'PRO',
    verifiedBadge: true,
    avatar: AVATARS.mariia,
    time: '5h',
    text: 'Shipping three new productized design systems and mentoring five junior creatives in Q1. What milestone is sitting at the top of your 2027 board?',
    tags: ['2027goals', 'holidaydesign'],
    boosts: 9,
    commentsCount: 12,
    reposts: 2,
    likes: 47,
    viewsLabel: '1.1K',
    replies: [],
  },
];

const SAFE_EMOJIS = ['😍', '🙌', '😊', '👍', '🧠', '💯', '🔥', '🎉', '😂', '🚀'];

const loadStored = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export const TalentConnectPage: React.FC<TalentConnectPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { showToast } = useNotification();

  const userKey = currentUser?.id || 'guest';
  const firstName = currentUser?.first_name || 'Creator';
  const fullName = `${currentUser?.first_name || ''} ${currentUser?.last_name || ''}`.trim() || 'Refeir Talent';
  const initials =
    `${currentUser?.first_name?.charAt(0) || ''}${currentUser?.last_name?.charAt(0) || ''}`.toUpperCase() || 'R';

  const [viewFilter, setViewFilter] = useState<'ALL' | 'YOUR_POSTS' | 'SAVED'>('ALL');
  const [yourPostsTab, setYourPostsTab] = useState<'RECENT' | 'TRENDING'>('RECENT');
  const [topicFeedTab, setTopicFeedTab] = useState<'TRENDING' | 'RECENT'>('TRENDING');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showTopicsModal, setShowTopicsModal] = useState(false);
  const [topicSearch, setTopicSearch] = useState('');
  const [topicsCollapsed, setTopicsCollapsed] = useState(false);
  const [followedTopics, setFollowedTopics] = useState<string[]>(() =>
    loadStored(`refeir_connect_followed_topics_${userKey}`, [])
  );

  const [posts, setPosts] = useState<ConnectPost[]>(() => {
    const stored = loadStored(`refeir_connect_posts_${userKey}`, INITIAL_POSTS);
    const existingIds = new Set(stored.map(p => p.id));
    const missingTopicSeeds = INITIAL_POSTS.filter(
      p => p.id.startsWith('post-topic-') && !existingIds.has(p.id)
    );
    return missingTopicSeeds.length > 0 ? [...stored, ...missingTopicSeeds] : stored;
  });
  const [likedIds, setLikedIds] = useState<string[]>(() =>
    loadStored(`refeir_connect_likes_${userKey}`, [])
  );
  const [boostedIds, setBoostedIds] = useState<string[]>(() =>
    loadStored(`refeir_connect_boosts_${userKey}`, [])
  );
  const [repostedIds, setRepostedIds] = useState<string[]>(() =>
    loadStored(`refeir_connect_reposts_${userKey}`, [])
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadStored(`refeir_connect_saved_${userKey}`, [])
  );
  const [followedAuthors, setFollowedAuthors] = useState<string[]>(() =>
    loadStored(`refeir_connect_follows_${userKey}`, [])
  );
  const [pollVotes, setPollVotes] = useState<Record<string, string>>(() =>
    loadStored(`refeir_connect_polls_${userKey}`, {})
  );

  // Composer state
  const [composerExpanded, setComposerExpanded] = useState(false);
  const [featureWorkOnProfile, setFeatureWorkOnProfile] = useState(false);
  const [isDraggingMedia, setIsDraggingMedia] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [draftTags, setDraftTags] = useState<string[]>([]);
  const [showTagsModal, setShowTagsModal] = useState(false);
  const [pendingTags, setPendingTags] = useState<string[]>([]);
  const [tagDropdownOpen, setTagDropdownOpen] = useState(false);
  const [tagInputVal, setTagInputVal] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showPollBuilder, setShowPollBuilder] = useState(false);
  const [pollOptA, setPollOptA] = useState('');
  const [pollOptB, setPollOptB] = useState('');
  const [combatDuration, setCombatDuration] = useState<'2d' | '24h' | '7d'>('2d');
  const [combatVisualA, setCombatVisualA] = useState<string | null>(null);
  const [combatVisualB, setCombatVisualB] = useState<string | null>(null);
  const [draftImage, setDraftImage] = useState<string | null>(null);
  const [draftVideo, setDraftVideo] = useState<string | null>(null);
  const [draftLottieName, setDraftLottieName] = useState<string | null>(null);
  const [mediaModalTarget, setMediaModalTarget] = useState<
    null | 'COMPOSER' | 'COMBAT_A' | 'COMBAT_B'
  >(null);
  const [mediaModalTab, setMediaModalTab] = useState<'UPLOAD' | 'GALLERY'>('UPLOAD');
  const [mediaModalDragging, setMediaModalDragging] = useState(false);
  const [selectedGalleryUrl, setSelectedGalleryUrl] = useState<string | null>(null);
  const [savedGallery, setSavedGallery] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(`refeir_connect_gallery_${userKey}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Per-post UI states
  const [expandedPosts, setExpandedPosts] = useState<Record<string, boolean>>({});
  const [openMenuPostId, setOpenMenuPostId] = useState<string | null>(null);
  const [openReplyPostId, setOpenReplyPostId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [mutedVideo, setMutedVideo] = useState(true);
  const [showChallengesModal, setShowChallengesModal] = useState(false);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('challenge');
  });
  const [challengeQueryMeta, setChallengeQueryMeta] = useState<{
    id: string;
    title?: string;
    brand?: string;
    prize?: string;
    date?: string;
    status?: string;
    desc?: string;
  } | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('challenge');
    if (!id) return null;
    return {
      id,
      title: params.get('title') || undefined,
      brand: params.get('brand') || undefined,
      prize: params.get('prize') || undefined,
      date: params.get('date') || undefined,
      status: params.get('status') || undefined,
      desc: params.get('desc') || undefined,
    };
  });
  const [importedPortfolioUrl, setImportedPortfolioUrl] = useState<string>(() => {
    return currentUser?.portfolio_url || localStorage.getItem('refeir_imported_portfolio') || '';
  });
  const [portfolioImportFailed, setPortfolioImportFailed] = useState(false);
  const [dismissedPortfolioBanner, setDismissedPortfolioBanner] = useState(false);
  const [showPortfolioImportModal, setShowPortfolioImportModal] = useState(false);
  const [portfolioLinkDraft, setPortfolioLinkDraft] = useState('');
  const [challengeTab, setChallengeTab] = useState<'TRENDING' | 'RECENT' | 'SOCIAL' | 'GUIDELINES'>('TRENDING');
  const [rsvpedChallenges, setRsvpedChallenges] = useState<string[]>([]);
  const [followedJudges, setFollowedJudges] = useState<string[]>([]);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [carouselCanScrollLeft, setCarouselCanScrollLeft] = useState(false);
  const [carouselCanScrollRight, setCarouselCanScrollRight] = useState(true);
  const [spookBurstKey, setSpookBurstKey] = useState(0);
  const [spookAnimating, setSpookAnimating] = useState(false);
  const [postSpookAnim, setPostSpookAnim] = useState<{ id: string; seq: number } | null>(null);

  React.useEffect(() => {
    const syncChallengeFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const id = params.get('challenge');
      if (id) {
        setSelectedChallengeId(id);
        setChallengeQueryMeta({
          id,
          title: params.get('title') || undefined,
          brand: params.get('brand') || undefined,
          prize: params.get('prize') || undefined,
          date: params.get('date') || undefined,
          status: params.get('status') || undefined,
          desc: params.get('desc') || undefined,
        });
        setDismissedPortfolioBanner(false);
      }
    };
    window.addEventListener('popstate', syncChallengeFromUrl);
    return () => window.removeEventListener('popstate', syncChallengeFromUrl);
  }, []);

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const spookAudioCtxRef = useRef<AudioContext | null>(null);
  const spookTimerRef = useRef<number | null>(null);
  const postSpookTimerRef = useRef<number | null>(null);

  const updateCarouselEdges = () => {
    const el = carouselRef.current;
    if (!el) return;
    setCarouselCanScrollLeft(el.scrollLeft > 4);
    setCarouselCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  React.useEffect(() => {
    const raf = window.requestAnimationFrame(updateCarouselEdges);
    window.addEventListener('resize', updateCarouselEdges);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateCarouselEdges);
    };
  }, [topicsCollapsed]);
  const composerRef = useRef<HTMLElement | null>(null);
  const composerInputRef = useRef<HTMLTextAreaElement | null>(null);
  const emojiWrapRef = useRef<HTMLDivElement | null>(null);
  const emojiPopoverRef = useRef<HTMLDivElement | null>(null);
  const tagPickerWrapRef = useRef<HTMLDivElement | null>(null);
  const tagModalInputRef = useRef<HTMLInputElement | null>(null);
  const topicSearchRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const combatInputARef = useRef<HTMLInputElement | null>(null);
  const combatInputBRef = useRef<HTMLInputElement | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const composerHasContentRef = useRef(false);
  composerHasContentRef.current = Boolean(
    draftText.trim() ||
      draftImage ||
      draftVideo ||
      draftLottieName ||
      showPollBuilder ||
      showTagsModal ||
      mediaModalTarget ||
      draftTags.length > 0
  );

  React.useEffect(() => {
    const onDocDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        emojiWrapRef.current &&
        !emojiWrapRef.current.contains(target) &&
        (!emojiPopoverRef.current || !emojiPopoverRef.current.contains(target))
      ) {
        setShowEmojiPicker(false);
      }
      if (tagPickerWrapRef.current && !tagPickerWrapRef.current.contains(e.target as Node)) {
        setTagDropdownOpen(false);
      }
      if (
        composerRef.current &&
        !composerRef.current.contains(e.target as Node) &&
        !composerHasContentRef.current
      ) {
        setComposerExpanded(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowTopicsModal(false);
        setShowChallengesModal(false);
        setShowTagsModal(false);
        setMediaModalTarget(null);
        setTagDropdownOpen(false);
        setLightboxImage(null);
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  React.useEffect(() => {
    if (!showTopicsModal) return;
    const t = window.setTimeout(() => topicSearchRef.current?.focus(), 40);
    return () => window.clearTimeout(t);
  }, [showTopicsModal]);

  React.useEffect(() => {
    if (!showTagsModal) return;
    const t = window.setTimeout(() => tagModalInputRef.current?.focus(), 40);
    return () => window.clearTimeout(t);
  }, [showTagsModal]);

  const dailyBoostLimit = 2;
  const boostsRemaining = Math.max(0, dailyBoostLimit - boostedIds.length);

  const persist = (key: string, val: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      /* ignore storage failure */
    }
  };

  const myGalleryItems = useMemo(() => {
    const list: string[] = [];
    if (currentUser?.avatar_url) list.push(currentUser.avatar_url);
    savedGallery.forEach(src => {
      if (src && !list.includes(src)) list.push(src);
    });
    if (list.length === 0) {
      list.push('/images/project-brand-identity.jpg');
    }
    return list;
  }, [currentUser?.avatar_url, savedGallery]);

  const addToSavedGallery = (src: string) => {
    if (!src || src === currentUser?.avatar_url) return;
    setSavedGallery(prev => {
      if (prev.includes(src)) return prev;
      const next = [src, ...prev].slice(0, 12);
      persist(`refeir_connect_gallery_${userKey}`, next);
      return next;
    });
  };

  const openMediaModal = (target: 'COMPOSER' | 'COMBAT_A' | 'COMBAT_B') => {
    setMediaModalTarget(target);
    setMediaModalTab('UPLOAD');
    setMediaModalDragging(false);
    setSelectedGalleryUrl(null);
  };

  const applyMediaUrlToTarget = (
    target: 'COMPOSER' | 'COMBAT_A' | 'COMBAT_B',
    url: string,
    isVideo = false
  ) => {
    if (target === 'COMBAT_A') {
      setCombatVisualA(url);
    } else if (target === 'COMBAT_B') {
      setCombatVisualB(url);
    } else if (isVideo) {
      setDraftVideo(url);
      setDraftImage(null);
      setDraftLottieName(null);
    } else {
      setDraftImage(url);
      setDraftVideo(null);
      setDraftLottieName(null);
    }
    setMediaModalTarget(null);
    setSelectedGalleryUrl(null);
  };

  const processMediaFile = (
    file: File,
    target: 'COMPOSER' | 'COMBAT_A' | 'COMBAT_B' = 'COMPOSER'
  ) => {
    if (target === 'COMPOSER' && (file.name.endsWith('.json') || file.name.endsWith('.lottie'))) {
      setDraftLottieName(file.name);
      setDraftImage(null);
      setDraftVideo(null);
      setMediaModalTarget(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const isVid = file.type.startsWith('video/');
        if (!isVid) {
          addToSavedGallery(reader.result);
        }
        applyMediaUrlToTarget(target, reader.result, isVid);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleMediaPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processMediaFile(file, mediaModalTarget || 'COMPOSER');
    e.target.value = '';
  };

  const handleCombatImagePick = (
    slot: 'A' | 'B',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processMediaFile(file, slot === 'A' ? 'COMBAT_A' : 'COMBAT_B');
    e.target.value = '';
  };

  const openTagsModal = () => {
    setPendingTags(draftTags.slice(0, 3));
    setTagInputVal('');
    setTagDropdownOpen(false);
    setShowTagsModal(true);
  };

  const addPendingTag = (raw: string) => {
    const clean = raw.replace(/^#+/, '').trim();
    if (!clean) return;
    setPendingTags(prev => {
      if (prev.some(t => t.toLowerCase() === clean.toLowerCase()) || prev.length >= 3) {
        return prev;
      }
      return [...prev, clean];
    });
    setTagInputVal('');
  };

  const togglePendingTag = (raw: string) => {
    const clean = raw.replace(/^#+/, '').trim();
    if (!clean) return;
    setPendingTags(prev => {
      const exists = prev.some(t => t.toLowerCase() === clean.toLowerCase());
      if (exists) {
        return prev.filter(t => t.toLowerCase() !== clean.toLowerCase());
      }
      if (prev.length >= 3) return prev;
      return [...prev, clean];
    });
  };

  const handleSaveTags = () => {
    const next = pendingTags.slice(0, 3);
    setDraftTags(next);
    if (next.length > 0) {
      setComposerExpanded(true);
    }
    setShowTagsModal(false);
    setTagDropdownOpen(false);
    setTagInputVal('');
  };

  const handleCreatePost = () => {
    const trimmed = draftText.trim();
    const hasFairCombat = showPollBuilder && (combatVisualA || combatVisualB || (pollOptA.trim() && pollOptB.trim()));
    if (!trimmed && !draftImage && !draftVideo && !draftLottieName && !hasFairCombat) return;

    const validPoll =
      showPollBuilder && (pollOptA.trim() || pollOptB.trim() || combatVisualA || combatVisualB)
        ? {
            endsText: `Ends in ${combatDuration}`,
            options: [
              { id: 'opt-a', label: pollOptA.trim() || 'Contender A', votes: 1 },
              { id: 'opt-b', label: pollOptB.trim() || 'Contender B', votes: 0 },
            ],
          }
        : undefined;

    const compareImages =
      hasFairCombat && (combatVisualA || combatVisualB)
        ? [
            combatVisualA || '/images/project-brand-identity.jpg',
            combatVisualB || '/images/project-motion-design.jpg',
          ]
        : undefined;

    const newPost: ConnectPost = {
      id: `post-${Date.now()}`,
      author: fullName,
      tier: currentUser?.is_pro ? 'PRO' : undefined,
      avatar: currentUser?.avatar_url || AVATARS.sabrina,
      time: 'Just now',
      isOwn: true,
      isSubmission: featureWorkOnProfile,
      text: trimmed,
      tags: draftTags.length ? draftTags : selectedTag ? [selectedTag] : [],
      mediaType: compareImages
        ? 'compare'
        : draftVideo
          ? 'video'
          : draftImage
            ? 'single'
            : undefined,
      images: compareImages || (draftImage ? [draftImage] : undefined),
      videoSrc: draftVideo || undefined,
      lottieName: draftLottieName || undefined,
      poll: validPoll,
      boosts: 0,
      commentsCount: 0,
      reposts: 0,
      likes: 0,
      viewsLabel: '1',
      replies: [],
    };

    const nextPosts = [newPost, ...posts];
    setPosts(nextPosts);
    persist(`refeir_connect_posts_${userKey}`, nextPosts);

    setDraftText('');
    setDraftTags(selectedTag ? [selectedTag] : []);
    setPendingTags([]);
    setShowTagsModal(false);
    setTagDropdownOpen(false);
    setShowEmojiPicker(false);
    setShowPollBuilder(false);
    setFeatureWorkOnProfile(false);
    setPollOptA('');
    setPollOptB('');
    setCombatDuration('2d');
    setCombatVisualA(null);
    setCombatVisualB(null);
    setDraftImage(null);
    setDraftVideo(null);
    setDraftLottieName(null);
    setViewFilter('ALL');
    showToast(
      featureWorkOnProfile ? 'Published & Featured' : 'Published to Connect',
      featureWorkOnProfile
        ? 'Your post is live and highlighted for your profile.'
        : 'Your post is now live in the feed.',
      'SUCCESS'
    );
  };

  const toggleLike = (postId: string) => {
    const active = likedIds.includes(postId);
    const next = active ? likedIds.filter(id => id !== postId) : [...likedIds, postId];
    setLikedIds(next);
    persist(`refeir_connect_likes_${userKey}`, next);
  };

  const playSpookSound = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!spookAudioCtxRef.current || spookAudioCtxRef.current.state === 'closed') {
        spookAudioCtxRef.current = new AudioCtx();
      }
      const ctx = spookAudioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      const now = ctx.currentTime;
      const oscMain = ctx.createOscillator();
      const oscAir = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const masterGain = ctx.createGain();

      // Haunting "OoooOOOOooo" spectral glide with vibrato
      oscMain.type = 'sine';
      oscMain.frequency.setValueAtTime(520, now);
      oscMain.frequency.exponentialRampToValueAtTime(690, now + 0.18);
      oscMain.frequency.exponentialRampToValueAtTime(340, now + 0.58);
      oscMain.frequency.exponentialRampToValueAtTime(210, now + 0.92);

      oscAir.type = 'triangle';
      oscAir.frequency.setValueAtTime(260, now);
      oscAir.frequency.exponentialRampToValueAtTime(345, now + 0.18);
      oscAir.frequency.exponentialRampToValueAtTime(170, now + 0.92);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(7.2, now);
      lfoGain.gain.setValueAtTime(28, now);
      lfo.connect(lfoGain);
      lfoGain.connect(oscMain.frequency);

      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.exponentialRampToValueAtTime(0.14, now + 0.1);
      masterGain.gain.exponentialRampToValueAtTime(0.08, now + 0.52);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.94);

      oscMain.connect(masterGain);
      oscAir.connect(masterGain);
      masterGain.connect(ctx.destination);

      lfo.start(now);
      oscMain.start(now);
      oscAir.start(now);

      lfo.stop(now + 0.95);
      oscMain.stop(now + 0.95);
      oscAir.stop(now + 0.95);
    } catch {
      /* ignore Web Audio failures */
    }
  };

  const triggerPracticeSpook = () => {
    playSpookSound();
    setSpookBurstKey(k => k + 1);
    setSpookAnimating(true);
    if (spookTimerRef.current) window.clearTimeout(spookTimerRef.current);
    spookTimerRef.current = window.setTimeout(() => {
      setSpookAnimating(false);
    }, 960);
    showToast(
      'Practice a Spook',
      `Boo! Tap the Ghost icon on any favorite post in your feed to spend one of your ${boostsRemaining}/${dailyBoostLimit} daily spooks.`,
      'INFO'
    );
  };

  const toggleBoost = (postId: string) => {
    const active = boostedIds.includes(postId);
    if (!active && boostsRemaining === 0) {
      showToast(
        'Daily spooks used',
        'You have used all 2/2 daily spooks for today. Save them for your favorites tomorrow!',
        'INFO'
      );
      return;
    }
    const next = active ? boostedIds.filter(id => id !== postId) : [...boostedIds, postId];
    setBoostedIds(next);
    persist(`refeir_connect_boosts_${userKey}`, next);
    if (!active) {
      playSpookSound();
      setPostSpookAnim(prev => ({ id: postId, seq: (prev?.seq || 0) + 1 }));
      if (postSpookTimerRef.current) window.clearTimeout(postSpookTimerRef.current);
      postSpookTimerRef.current = window.setTimeout(() => {
        setPostSpookAnim(null);
      }, 960);
      showToast(
        'Spooked!',
        `${dailyBoostLimit - next.length}/${dailyBoostLimit} spooks available today.`,
        'SUCCESS'
      );
    }
  };

  const toggleRepost = (postId: string) => {
    const active = repostedIds.includes(postId);
    const next = active ? repostedIds.filter(id => id !== postId) : [...repostedIds, postId];
    setRepostedIds(next);
    persist(`refeir_connect_reposts_${userKey}`, next);
  };

  const toggleSave = (postId: string) => {
    const active = savedIds.includes(postId);
    const next = active ? savedIds.filter(id => id !== postId) : [...savedIds, postId];
    setSavedIds(next);
    persist(`refeir_connect_saved_${userKey}`, next);
    showToast(active ? 'Removed from saved' : 'Saved post', active ? 'Removed from your bookmarks.' : 'Added to your Connect bookmarks.', 'INFO');
  };

  const toggleFollow = (author: string) => {
    const active = followedAuthors.includes(author);
    const next = active ? followedAuthors.filter(a => a !== author) : [...followedAuthors, author];
    setFollowedAuthors(next);
    persist(`refeir_connect_follows_${userKey}`, next);
  };

  const handleVote = (postId: string, optionId: string) => {
    const next = { ...pollVotes, [postId]: optionId };
    setPollVotes(next);
    persist(`refeir_connect_polls_${userKey}`, next);
  };

  const handleAddReply = (postId: string) => {
    const text = (replyDrafts[postId] || '').trim();
    if (!text) return;
    const newReply: ConnectReply = {
      id: `rep-${Date.now()}`,
      author: fullName,
      tier: currentUser?.is_pro ? 'PRO' : undefined,
      avatar: currentUser?.avatar_url || AVATARS.sabrina,
      time: 'Just now',
      text,
      likes: 0,
    };
    const nextPosts = posts.map(p =>
      p.id === postId
        ? { ...p, replies: [...p.replies, newReply], commentsCount: p.commentsCount + 1 }
        : p
    );
    setPosts(nextPosts);
    persist(`refeir_connect_posts_${userKey}`, nextPosts);
    setReplyDrafts(prev => ({ ...prev, [postId]: '' }));
  };

  const toggleVideoPlay = (postId: string) => {
    const vid = videoRefs.current[postId];
    if (vid) {
      if (vid.paused) {
        vid.play().catch(() => {});
        setPlayingVideoId(postId);
      } else {
        vid.pause();
        setPlayingVideoId(null);
      }
      return;
    }
    setPlayingVideoId(prev => (prev === postId ? null : postId));
  };

  const topicDirectory = useMemo(() => {
    const trendMap = new Map(
      TRENDING_TOPICS.map(t => [t.tag.toLowerCase(), { contributors: t.contributors, posts: t.posts }])
    );
    const seen = new Set<string>();
    const list: { tag: string; contributors: string; posts: number }[] = [];
    TRENDING_TOPICS.forEach(t => {
      seen.add(t.tag.toLowerCase());
      list.push({ tag: t.tag, contributors: t.contributors, posts: t.posts });
    });
    posts.forEach(p => {
      p.tags.forEach(tag => {
        const key = tag.toLowerCase();
        if (seen.has(key)) return;
        seen.add(key);
        const match = trendMap.get(key);
        list.push({
          tag,
          contributors: match?.contributors || '140',
          posts: match?.posts || posts.filter(x => x.tags.includes(tag)).length * 18,
        });
      });
    });
    const q = topicSearch.trim().toLowerCase();
    if (!q) return list.slice(0, 3);
    return list.filter(item => item.tag.toLowerCase().includes(q));
  }, [posts, topicSearch]);

  const availableTagOptions = useMemo(() => {
    const seen = new Set<string>();
    const all: string[] = [];
    const pushTag = (raw: string) => {
      const clean = raw.replace(/^#+/, '').trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      all.push(clean);
    };
    (currentUser?.skills || []).forEach(pushTag);
    [
      'JavaScript',
      'Framer',
      'Figma',
      'React',
      'TypeScript',
      'Product Design',
      'UI/UX Design',
      'Motion Design',
      'Microsoft Word',
      'Branding',
      'Webflow',
    ].forEach(pushTag);
    TRENDING_TOPICS.forEach(t => pushTag(t.tag));
    SUGGESTED_TOPICS.forEach(t => pushTag(t.tag));
    CHALLENGES_LIST.forEach(c => pushTag(c.tag));
    posts.forEach(p => p.tags.forEach(pushTag));

    const q = tagInputVal.replace(/^#+/, '').trim().toLowerCase();
    if (!q) return all;
    return all.filter(t => t.toLowerCase().includes(q));
  }, [currentUser?.skills, posts, tagInputVal]);

  const toggleFollowTopic = (tag: string) => {
    const exists = followedTopics.some(t => t.toLowerCase() === tag.toLowerCase());
    const next = exists
      ? followedTopics.filter(t => t.toLowerCase() !== tag.toLowerCase())
      : [...followedTopics, tag];
    setFollowedTopics(next);
    persist(`refeir_connect_followed_topics_${userKey}`, next);
    showToast(
      exists ? 'Topic removed' : 'Topic followed',
      exists ? `Unfollowed #${tag}` : `Added #${tag} to your Connect topics`,
      'INFO'
    );
  };

  const selectTopic = (tag: string) => {
    setViewFilter('ALL');
    setShowTopicsModal(false);
    setSelectedTag(tag);
    setTopicFeedTab('TRENDING');
    setComposerExpanded(false);
    setDraftTags([tag]);
  };

  const exitTopicView = () => {
    setSelectedTag(null);
    setDraftTags([]);
  };

  const visiblePosts = useMemo(() => {
    const filtered = posts.filter(post => {
      if (viewFilter === 'YOUR_POSTS' && !post.isOwn) return false;
      if (viewFilter === 'SAVED' && !savedIds.includes(post.id)) return false;
      if (viewFilter === 'ALL' && selectedTag) {
        const needle = selectedTag.toLowerCase();
        const tagHit = post.tags.some(t => t.toLowerCase() === needle);
        const textHit = post.text.toLowerCase().includes(needle);
        if (!tagHit && !textHit) return false;
      }
      return true;
    });
    if (
      (viewFilter === 'YOUR_POSTS' && yourPostsTab === 'TRENDING') ||
      (viewFilter === 'ALL' && selectedTag && topicFeedTab === 'TRENDING')
    ) {
      return [...filtered].sort(
        (a, b) =>
          b.likes + b.boosts * 2 + b.commentsCount + b.reposts -
          (a.likes + a.boosts * 2 + a.commentsCount + a.reposts)
      );
    }
    return filtered;
  }, [posts, viewFilter, yourPostsTab, topicFeedTab, savedIds, selectedTag]);

  const scrollCarousel = (dir: 'left' | 'right' = 'right') => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir === 'left' ? -280 : 280, behavior: 'smooth' });
  };

  const startChallengeEntry = (tag: string) => {
    setShowChallengesModal(false);
    setDraftTags(prev => (prev.includes(tag) || prev.length >= 3 ? prev : [...prev, tag]));
    setComposerExpanded(true);
    showToast('Challenge tag added', `Added #${tag} to your post composer.`, 'INFO');
  };

  const renderUtilityRow = (variantClass: string) => (
    <div className={`rf-cn-utils ${variantClass}`}>
      <div className="rf-cn-spook-wrap">
        <button
          type="button"
          className={`rf-cn-util-pill rf-cn-spook-pill ${spookAnimating ? 'is-practicing' : ''}`}
          onClick={triggerPracticeSpook}
          aria-label={`${boostsRemaining}/${dailyBoostLimit} spooks available today`}
        >
          <span
            key={`pill-${spookBurstKey}`}
            className={`rf-cn-spook-icon-stage ${spookAnimating ? 'is-animated' : ''}`}
          >
            <Ghost size={15} />
            {spookBurstKey > 0 && spookAnimating && (
              <span className="rf-cn-ghost-phantom" aria-hidden="true">
                <Ghost size={20} />
              </span>
            )}
          </span>
          <span>
            {boostsRemaining}/{dailyBoostLimit} spooks
          </span>
        </button>

        <div className="rf-cn-spook-tooltip" role="tooltip">
          <div className="rf-cn-spook-tip-head">
            <Ghost size={14} />
            <span>
              {boostsRemaining}/{dailyBoostLimit} SPOOKS AVAILABLE TODAY
            </span>
          </div>
          <p className="rf-cn-spook-tip-body">
            You have limited spooks. Save it for your most absolute favorite content!
          </p>
          <p className="rf-cn-spook-tip-sub">Click to practice.</p>
        </div>
      </div>

      <button
        type="button"
        className={`rf-cn-util-pill ${viewFilter === 'YOUR_POSTS' ? 'is-active' : ''}`}
        onClick={() => {
          setShowTopicsModal(false);
          setSelectedChallengeId(null);
          setViewFilter(prev => (prev === 'YOUR_POSTS' ? 'ALL' : 'YOUR_POSTS'));
        }}
      >
        <CircleUserRound size={15} />
        <span>Your posts</span>
      </button>

      <button
        type="button"
        className={`rf-cn-util-pill rf-cn-util-icon ${viewFilter === 'SAVED' ? 'is-active' : ''}`}
        onClick={() => {
          setShowTopicsModal(false);
          setSelectedChallengeId(null);
          setViewFilter(prev => (prev === 'SAVED' ? 'ALL' : 'SAVED'));
        }}
        aria-label="Saved Connect posts"
        title="Saved posts"
      >
        <Bookmark size={15} />
      </button>
    </div>
  );

  const selectedChallenge: ChallengeDetail | null = useMemo(() => {
    if (!selectedChallengeId) return null;
    if (CHALLENGE_DETAILS[selectedChallengeId]) {
      return CHALLENGE_DETAILS[selectedChallengeId];
    }
    const isEnded = challengeQueryMeta?.status !== 'LIVE';
    const baseTemplate = isEnded
      ? CHALLENGE_DETAILS['topic-figma']
      : CHALLENGE_DETAILS['topic-build'];
    const rawTitle =
      challengeQueryMeta?.title ||
      selectedChallengeId
        .split('-')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
    const brandCode = (challengeQueryMeta?.brand || rawTitle).trim().slice(0, 2).toUpperCase();

    return {
      ...baseTemplate,
      id: selectedChallengeId,
      code: brandCode || 'R',
      title: rawTitle,
      desc:
        challengeQueryMeta?.desc ||
        baseTemplate.desc,
      prize: challengeQueryMeta?.prize || '$10K',
      prizeLabel: 'Cash prize',
      isEnded,
      timing: isEnded ? challengeQueryMeta?.date || 'Ended' : '16d left',
      timingLabel: isEnded ? 'Ended' : 'Remaining',
      hashtag: selectedChallengeId.replace(/[^a-z0-9]/gi, '').toLowerCase(),
    };
  }, [selectedChallengeId, challengeQueryMeta]);

  const challengePosts = useMemo(() => {
    if (!selectedChallenge) return [];
    if (challengeTab === 'SOCIAL') {
      return selectedChallenge.posts.filter(p => p.isSocial || !p.isSubmission);
    }
    if (challengeTab === 'RECENT') {
      return [...selectedChallenge.posts].reverse();
    }
    return selectedChallenge.posts;
  }, [selectedChallenge, challengeTab]);

  const showPortfolioAlert =
    Boolean(selectedChallenge) &&
    !dismissedPortfolioBanner &&
    (!importedPortfolioUrl || portfolioImportFailed);

  return (
    <div className="rf-cn">
      {showPortfolioAlert && (
        <div className="rf-cn-portfolio-alert" role="status">
          <div className="rf-cn-portfolio-alert-left">
            <span className="rf-cn-portfolio-alert-icon" aria-hidden="true">
              <AlertCircle size={17} strokeWidth={2.2} />
            </span>
            <div className="rf-cn-portfolio-alert-copy">
              <strong>We couldn&apos;t import your portfolio</strong>
              <span>
                Check that the link opens a public page, then try again. You can also add your work manually.
              </span>
            </div>
          </div>
          <div className="rf-cn-portfolio-alert-actions">
            <button
              type="button"
              className="rf-cn-portfolio-retry"
              onClick={() => {
                setPortfolioLinkDraft(importedPortfolioUrl || '');
                setShowPortfolioImportModal(true);
              }}
            >
              Try another link
            </button>
            <button
              type="button"
              className="rf-cn-portfolio-close"
              aria-label="Dismiss portfolio notice"
              onClick={() => setDismissedPortfolioBanner(true)}
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
      <div className="rf-cn-layout">
        {/* Main Feed Column */}
        <div className="rf-cn-main">
          {selectedChallenge ? (
            <div className="rf-cn-ch-shell">
              <div
                className="rf-cn-ch-hero"
                style={{ backgroundImage: `url(${selectedChallenge.cover})` }}
              >
                <div className="rf-cn-ch-hero-top">
                  <button
                    type="button"
                    className="rf-cn-ch-back"
                    aria-label="Back to Connect feed"
                    onClick={() => setSelectedChallengeId(null)}
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <div className="rf-cn-ch-hero-title">
                    <span className="rf-cn-ch-hero-badge">{selectedChallenge.code}</span>
                    <span># {selectedChallenge.title}</span>
                  </div>
                </div>

                <p className="rf-cn-ch-hero-desc">{selectedChallenge.desc}</p>

                <div className="rf-cn-ch-stats-wrap">
                  <div className="rf-cn-ch-stats-box">
                    <div className="rf-cn-ch-stat">
                      <span className="rf-cn-ch-stat-val">{selectedChallenge.prize}</span>
                      <span className="rf-cn-ch-stat-lbl">{selectedChallenge.prizeLabel}</span>
                    </div>
                    <span className="rf-cn-ch-stat-div" aria-hidden="true" />
                    <div className="rf-cn-ch-stat">
                      <span className="rf-cn-ch-stat-val">{selectedChallenge.timing}</span>
                      <span className="rf-cn-ch-stat-lbl">{selectedChallenge.timingLabel}</span>
                    </div>
                  </div>
                </div>

                <div className="rf-cn-ch-status-banner">
                  <div className="rf-cn-ch-status-head">
                    {selectedChallenge.isEnded ? <Lock size={14} /> : <CheckCircle2 size={14} />}
                    <span>
                      {selectedChallenge.isEnded
                        ? 'Submissions are now closed'
                        : 'Submissions are open'}
                    </span>
                  </div>
                  <div className="rf-cn-ch-status-sub">
                    <span className="rf-cn-avatar-stack">
                      {selectedChallenge.participants.map((av, idx) => (
                        <img key={idx} src={av} alt="" />
                      ))}
                    </span>
                    <span>
                      {selectedChallenge.isEnded
                        ? 'Thank you to everyone who participated.'
                        : `Tag your post with #${selectedChallenge.hashtag} to enter.`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rf-cn-ch-tabs" role="tablist" aria-label="Challenge sections">
                {(['TRENDING', 'RECENT', 'SOCIAL', 'GUIDELINES'] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={challengeTab === tab}
                    className={`rf-cn-ch-tab ${challengeTab === tab ? 'is-active' : ''}`}
                    onClick={() => setChallengeTab(tab)}
                  >
                    {tab === 'TRENDING'
                      ? 'Trending'
                      : tab === 'RECENT'
                        ? 'Recent'
                        : tab === 'SOCIAL'
                          ? 'Social'
                          : 'Guidelines'}
                  </button>
                ))}
              </div>

              {challengeTab === 'GUIDELINES' ? (
                <div className="rf-cn-ch-guidelines">
                  <div className="rf-cn-ch-guide-header">
                    <h2 className="rf-cn-ch-guide-title">Guidelines</h2>
                    <p className="rf-cn-ch-guide-sub">Everything you need to know to participate</p>
                  </div>

                  <div className="rf-cn-ch-guide-block">
                    <p>{selectedChallenge.guidelines.intro}</p>
                  </div>

                  <div className="rf-cn-ch-guide-block">
                    <h3 className="rf-cn-ch-guide-heading">
                      <FileText size={18} />
                      <span>The brief</span>
                    </h3>
                    <p className="rf-cn-ch-guide-lead">{selectedChallenge.guidelines.briefLead}</p>
                    {selectedChallenge.guidelines.briefParagraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                    {selectedChallenge.guidelines.briefImage && (
                      <img
                        src={selectedChallenge.guidelines.briefImage}
                        alt={selectedChallenge.title}
                        className="rf-cn-ch-guide-img"
                      />
                    )}
                  </div>

                  <div className="rf-cn-ch-guide-block">
                    <h3 className="rf-cn-ch-guide-heading">
                      <Rocket size={18} />
                      <span>{selectedChallenge.guidelines.getStartedTitle}</span>
                    </h3>
                    <p>{selectedChallenge.guidelines.getStartedIntro}</p>
                    <p>How to get started:</p>
                    <ol>
                      {selectedChallenge.guidelines.getStartedSteps.map((step, idx) => (
                        <li key={idx}>
                          <strong>{step.title}</strong> {step.body}
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="rf-cn-ch-guide-block">
                    <h3 className="rf-cn-ch-guide-heading">
                      <Lightbulb size={18} />
                      <span>A few tips before you start</span>
                    </h3>
                    {selectedChallenge.guidelines.tips.map((tip, idx) => (
                      <p key={idx}>{tip}</p>
                    ))}
                  </div>

                  <div className="rf-cn-ch-guide-block">
                    <h3 className="rf-cn-ch-guide-heading">
                      <CheckCircle2 size={18} />
                      <span>What to submit</span>
                    </h3>
                    <p>{selectedChallenge.guidelines.submitIntro}</p>
                    <p>To qualify, your entry must meet all of the following:</p>
                    <ol>
                      {selectedChallenge.guidelines.submitChecklist.map((item, idx) => (
                        <li key={idx}>
                          <strong>{item.title}</strong> {item.body}
                        </li>
                      ))}
                    </ol>
                    <p>{selectedChallenge.guidelines.submitNote}</p>
                  </div>

                  <div className="rf-cn-ch-guide-block">
                    <h3 className="rf-cn-ch-guide-heading">
                      <Award size={18} />
                      <span>How we&apos;ll judge</span>
                    </h3>
                    <p>{selectedChallenge.guidelines.judgeIntro}</p>
                    <ul>
                      {selectedChallenge.guidelines.criteria.map((c, idx) => (
                        <li key={idx}>
                          <strong>{c.label}</strong> {c.desc}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rf-cn-ch-guide-block">
                    <h3 className="rf-cn-ch-guide-heading">
                      <Trophy size={18} />
                      <span>Prizes and judges</span>
                    </h3>
                    <p>{selectedChallenge.guidelines.prizesIntro}</p>
                    <ul>
                      {selectedChallenge.guidelines.prizes.map((pz, idx) => (
                        <li key={idx}>
                          <strong>{pz.label}:</strong> {pz.amount}
                        </li>
                      ))}
                    </ul>
                    {selectedChallenge.guidelines.specialAwards.map((aw, idx) => (
                      <div key={idx} style={{ marginTop: '0.35rem' }}>
                        <p>
                          <strong>{aw.title}</strong>
                        </p>
                        <p>{aw.desc}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rf-cn-ch-guide-block">
                    <h3 className="rf-cn-ch-guide-heading">
                      <Award size={18} />
                      <span>Meet the judges</span>
                    </h3>
                    <ul>
                      {selectedChallenge.judges.map(j => (
                        <li key={j.id}>
                          <strong>{j.name}:</strong> {j.role}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rf-cn-ch-guide-block">
                    <h3 className="rf-cn-ch-guide-heading">
                      <Calendar size={18} />
                      <span>Key dates</span>
                    </h3>
                    <ul>
                      {selectedChallenge.guidelines.keyDates.map((kd, idx) => (
                        <li key={idx}>
                          <strong>{kd.label}</strong> {kd.value}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rf-cn-ch-guide-block">
                    <h3 className="rf-cn-ch-guide-heading">
                      <ShieldCheck size={18} />
                      <span>Rules, privacy, and support</span>
                    </h3>
                    {selectedChallenge.guidelines.rulesSupport.map((rs, idx) => (
                      <p key={idx}>{rs}</p>
                    ))}
                  </div>

                  <div className="rf-cn-ch-guide-block">
                    <h3 className="rf-cn-ch-guide-heading">
                      <span>FAQ&apos;s</span>
                    </h3>
                    {selectedChallenge.guidelines.faqs.map((f, idx) => (
                      <div key={idx} className="rf-cn-ch-faq-item">
                        <p className="rf-cn-ch-faq-q">{f.q}</p>
                        <p className="rf-cn-ch-faq-a">{f.a}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rf-cn-ch-guide-section-sep">
                    <div className="rf-cn-ch-guide-header">
                      <h3 className="rf-cn-ch-guide-title">Social sharing guidelines</h3>
                      <p className="rf-cn-ch-guide-sub">
                        What to include when sharing your submission publicly
                      </p>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--rf-cream)' }}>
                      {selectedChallenge.guidelines.socialSummary}
                    </p>
                    <div className="rf-cn-ch-guide-block">
                      <p className="rf-cn-ch-guide-lead">
                        → Tips on what makes a great social post:
                      </p>
                      <ul>
                        {selectedChallenge.guidelines.socialTips.map((tip, idx) => (
                          <li key={idx}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="rf-cn-ch-guide-section-sep">
                    <div className="rf-cn-ch-guide-header">
                      <h3 className="rf-cn-ch-guide-title">Meet the judges</h3>
                      <p className="rf-cn-ch-guide-sub">
                        Industry experts who will evaluate your submissions
                      </p>
                    </div>
                    <div className="rf-cn-ch-judges-grid">
                      {selectedChallenge.judges.map(judge => {
                        const isFollowing = followedJudges.includes(judge.id);
                        return (
                          <div key={judge.id} className="rf-cn-ch-judge-row">
                            <div className="rf-cn-ch-judge-left">
                              <img src={judge.avatar} alt={judge.name} />
                              <div style={{ minWidth: 0 }}>
                                <div className="rf-cn-ch-judge-name">{judge.name}</div>
                                <div className="rf-cn-ch-judge-role">{judge.role}</div>
                              </div>
                            </div>
                            <button
                              type="button"
                              className={`rf-cn-ch-judge-follow ${isFollowing ? 'is-following' : ''}`}
                              onClick={() =>
                                setFollowedJudges(prev =>
                                  isFollowing ? prev.filter(id => id !== judge.id) : [...prev, judge.id]
                                )
                              }
                            >
                              {isFollowing ? 'Following' : 'Follow'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                    <p className="rf-cn-ch-guide-footer-note">
                      By submitting to the challenge you agree to the terms &amp; conditions.
                    </p>
                  </div>
                </div>
              ) : challengeTab === 'SOCIAL' ? (
                <div className="rf-cn-ch-social-wrap">
                  <div className="rf-cn-ch-guide-header">
                    <h2 className="rf-cn-ch-guide-title">Social posts</h2>
                    <p className="rf-cn-ch-guide-sub">From creators across the internet</p>
                  </div>

                  <div className="rf-cn-ch-social-masonry">
                    {selectedChallenge.socialPosts.map(sp => {
                      const isLiked = likedIds.includes(sp.id);
                      return (
                        <article key={sp.id} className="rf-cn-ch-social-card">
                          <div className="rf-cn-ch-social-head">
                            <img src={sp.avatar} alt={sp.author} />
                            <span className="rf-cn-ch-social-author">{sp.author}</span>
                            <span className="rf-cn-ch-social-plat" title={sp.platform}>
                              {sp.platform}
                            </span>
                            <span className="rf-cn-ch-social-time">· {sp.time}</span>
                          </div>

                          <p className="rf-cn-ch-social-body">{sp.body}</p>

                          {sp.media && (
                            <div className="rf-cn-ch-social-media">
                              <img src={sp.media} alt={sp.author} />
                            </div>
                          )}

                          <div className="rf-cn-ch-social-foot">
                            <button
                              type="button"
                              className={`rf-cn-act-btn ${isLiked ? 'is-liked' : ''}`}
                              onClick={() => toggleLike(sp.id)}
                            >
                              <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} />
                              <span>{sp.likes + (isLiked ? 1 : 0)}</span>
                            </button>
                            <span className="rf-cn-act-btn">
                              <MessageCircle size={14} />
                              <span>{sp.comments}</span>
                            </span>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  {challengePosts.map(cpost => {
                    const isLiked = likedIds.includes(cpost.id);
                    const isReposted = repostedIds.includes(cpost.id);
                    const isSaved = savedIds.includes(cpost.id);
                    const isFollowingAuthor = followedAuthors.includes(cpost.author);
                    return (
                      <article key={cpost.id} className="rf-cn-ch-post">
                        <div className="rf-cn-ch-post-head">
                          <div className="rf-cn-ch-post-author">
                            {cpost.avatar ? (
                              <img
                                src={cpost.avatar}
                                alt={cpost.author}
                                className="rf-cn-ch-post-avatar"
                              />
                            ) : (
                              <span className="rf-cn-ch-post-avatar-badge">
                                {cpost.badgeText || cpost.author.charAt(0)}
                              </span>
                            )}
                            <div className="rf-cn-ch-post-meta">
                              <span className="rf-cn-ch-post-name">{cpost.author}</span>
                              <span className="rf-cn-ch-post-date">· {cpost.date}</span>
                            </div>
                          </div>

                          <div className="rf-cn-ch-post-right">
                            {cpost.isSubmission && (
                              <span className="rf-cn-ch-sub-pill">Submission</span>
                            )}
                            <button
                              type="button"
                              className={`rf-cn-ch-judge-follow ${isFollowingAuthor ? 'is-following' : ''}`}
                              onClick={() => toggleFollow(cpost.author)}
                            >
                              {isFollowingAuthor ? 'Following' : 'Follow'}
                            </button>
                            <MoreHorizontal size={16} color="var(--rf-slate-500)" />
                          </div>
                        </div>

                        <p className="rf-cn-ch-post-body">{cpost.body}</p>

                        {cpost.chips.length > 0 && (
                          <div className="rf-cn-ch-chips">
                            {cpost.chips.map((chip, idx) => (
                              <button
                                key={idx}
                                type="button"
                                className="rf-cn-ch-chip"
                                onClick={() => {
                                  if (chip.isTag) {
                                    setSelectedChallengeId(null);
                                    selectTopic(chip.label.replace(/^#\s*/, ''));
                                  } else {
                                    showToast(chip.label, `Viewing ${cpost.author}'s showcase`, 'INFO');
                                  }
                                }}
                              >
                                {chip.label}
                              </button>
                            ))}
                          </div>
                        )}

                        {cpost.media && (
                          <div className="rf-cn-ch-media">
                            <img src={cpost.media} alt={cpost.author} />
                            {cpost.mediaDuration && (
                              <span className="rf-cn-ch-media-badge">
                                <Play size={11} fill="currentColor" />
                                <span>{cpost.mediaDuration}</span>
                              </span>
                            )}
                          </div>
                        )}

                        <div className="rf-cn-actions">
                          <div className="rf-cn-actions-left">
                            <button
                              type="button"
                              className="rf-cn-act-btn"
                              onClick={() => toggleBoost(cpost.id)}
                            >
                              <Ghost size={15} />
                              <span>{cpost.spooks}</span>
                            </button>
                            <button
                              type="button"
                              className={`rf-cn-act-btn ${isReposted ? 'is-reposted' : ''}`}
                              onClick={() => toggleRepost(cpost.id)}
                            >
                              <Repeat2 size={15} />
                              <span>{cpost.reposts + (isReposted ? 1 : 0)}</span>
                            </button>
                            <button
                              type="button"
                              className={`rf-cn-act-btn ${isLiked ? 'is-liked' : ''}`}
                              onClick={() => toggleLike(cpost.id)}
                            >
                              <Heart size={15} fill={isLiked ? 'currentColor' : 'none'} />
                              <span>{cpost.likes + (isLiked ? 1 : 0)}</span>
                            </button>
                            <span className="rf-cn-act-btn">
                              <BarChart2 size={15} />
                              <span>{cpost.views}</span>
                            </span>
                          </div>
                          <div className="rf-cn-actions-right">
                            <button
                              type="button"
                              className={`rf-cn-act-btn ${isSaved ? 'is-saved' : ''}`}
                              aria-label="Bookmark post"
                              onClick={() => toggleSave(cpost.id)}
                            >
                              <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} />
                            </button>
                            <button
                              type="button"
                              className="rf-cn-act-btn"
                              aria-label="Share post"
                              onClick={() => showToast('Link copied', 'Challenge post link copied.', 'SUCCESS')}
                            >
                              <Share size={15} />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <>
          {viewFilter !== 'SAVED' && !selectedTag && (
            <div className="rf-cn-topbar">
              <div className="rf-cn-tabs" role="tablist" aria-label="Connect feed views">
                <button
                  type="button"
                  role="tab"
                  aria-selected={!showTopicsModal && viewFilter === 'ALL'}
                  className={`rf-cn-tab ${!showTopicsModal && viewFilter === 'ALL' ? 'is-active' : ''}`}
                  onClick={() => {
                    setShowTopicsModal(false);
                    setSelectedTag(null);
                    setViewFilter('ALL');
                  }}
                >
                  <span>For you</span>
                </button>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-expanded={showTopicsModal}
                  className={`rf-cn-tab ${showTopicsModal ? 'is-active' : ''}`}
                  onClick={() => {
                    setTopicSearch('');
                    setShowTopicsModal(true);
                  }}
                >
                  <Search size={15} />
                  <span>Topics</span>
                </button>
              </div>

              {renderUtilityRow('rf-cn-utils-mobile')}
            </div>
          )}

          {viewFilter === 'ALL' && (
            <>
          {/* Post Composer */}
          <section
            ref={composerRef}
            className="rf-cn-composer"
            aria-label={selectedTag ? `Create a post in #${selectedTag}` : 'Create a Connect post'}
          >
            {selectedTag && (
              <div className="rf-cn-topic-head">
                <button
                  type="button"
                  className="rf-cn-bm-back"
                  aria-label="Back to Connect feed"
                  onClick={exitTopicView}
                >
                  <ArrowLeft size={18} />
                </button>
                <div className="rf-cn-topic-head-title">
                  <span className="rf-cn-trending-hash">#</span>
                  <span>{selectedTag}</span>
                </div>
                <button
                  type="button"
                  className={`rf-cn-follow-pill ${
                    followedTopics.some(t => t.toLowerCase() === selectedTag.toLowerCase())
                      ? 'is-following'
                      : ''
                  }`}
                  onClick={() => toggleFollowTopic(selectedTag)}
                >
                  {followedTopics.some(t => t.toLowerCase() === selectedTag.toLowerCase())
                    ? 'Following'
                    : 'Follow'}
                </button>
              </div>
            )}

            <div className="rf-cn-composer-top">
              <div className="rf-cn-avatar">
                {currentUser?.avatar_url ? (
                  <img src={currentUser.avatar_url} alt={fullName} />
                ) : (
                  <span>{initials}</span>
                )}
              </div>
              <textarea
                ref={composerInputRef}
                className="rf-cn-composer-input rf-bare-input"
                placeholder={
                  showPollBuilder
                    ? 'Ask a question to frame the Fair Combat'
                    : selectedTag
                      ? `Share your thoughts on #${selectedTag}...`
                      : `What are you working on, ${firstName}?`
                }
                value={draftText}
                onFocus={() => setComposerExpanded(true)}
                onChange={e => {
                  setComposerExpanded(true);
                  setDraftText(e.target.value);
                }}
                rows={showPollBuilder ? 1 : 2}
              />

              {showEmojiPicker && (
                <div
                  ref={emojiPopoverRef}
                  className="rf-cn-emoji-popover"
                  role="listbox"
                  aria-label="Pick emoji"
                >
                  {SAFE_EMOJIS.map(em => (
                    <button
                      key={em}
                      type="button"
                      className="rf-cn-emoji-btn"
                      onClick={() => {
                        setDraftText(prev => `${prev}${em}`);
                        setShowEmojiPicker(false);
                      }}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {(composerExpanded ||
              draftImage ||
              draftVideo ||
              draftLottieName ||
              showPollBuilder ||
              draftTags.length > 0) && (
              <div className="rf-cn-composer-extras">

                {composerExpanded &&
                  !draftImage &&
                  !draftVideo &&
                  !draftLottieName &&
                  !showPollBuilder && (
                    <div
                      className={`rf-cn-dropzone ${isDraggingMedia ? 'is-dragover' : ''}`}
                      onClick={() => openMediaModal('COMPOSER')}
                      onDragOver={e => {
                        e.preventDefault();
                        setIsDraggingMedia(true);
                      }}
                      onDragLeave={() => setIsDraggingMedia(false)}
                      onDrop={e => {
                        e.preventDefault();
                        setIsDraggingMedia(false);
                        const f = e.dataTransfer.files?.[0];
                        if (f) processMediaFile(f, 'COMPOSER');
                      }}
                    >
                      <ImageIcon size={22} />
                      <p className="rf-cn-dropzone-title">
                        Share progress, updates, or highlights
                      </p>
                      <p className="rf-cn-dropzone-sub">
                        Drop a file or{' '}
                        <button
                          type="button"
                          className="rf-cn-dropzone-browse"
                          onClick={e => {
                            e.stopPropagation();
                            openMediaModal('COMPOSER');
                          }}
                        >
                          Browse
                        </button>
                      </p>
                    </div>
                  )}

                {draftImage && (
                  <div className="rf-cn-media-preview">
                    <img src={draftImage} alt="Upload preview" />
                    <button
                      type="button"
                      className="rf-cn-media-remove"
                      aria-label="Remove image"
                      onClick={() => setDraftImage(null)}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {draftVideo && (
                  <div className="rf-cn-media-preview">
                    <video src={draftVideo} controls muted playsInline />
                    <button
                      type="button"
                      className="rf-cn-media-remove"
                      aria-label="Remove video"
                      onClick={() => setDraftVideo(null)}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {draftLottieName && (
                  <div className="rf-cn-lottie-chip">
                    <Layers size={15} color="#108a00" />
                    <span>Lottie attached: {draftLottieName}</span>
                    <button
                      type="button"
                      className="rf-cn-icon-ghost"
                      aria-label="Remove Lottie"
                      onClick={() => setDraftLottieName(null)}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {showPollBuilder && (
                  <div className="rf-cn-poll-builder">
                    <input
                      ref={combatInputARef}
                      type="file"
                      accept="image/*,image/gif"
                      hidden
                      onChange={e => handleCombatImagePick('A', e)}
                    />
                    <input
                      ref={combatInputBRef}
                      type="file"
                      accept="image/*,image/gif"
                      hidden
                      onChange={e => handleCombatImagePick('B', e)}
                    />
                    <div className="rf-cn-combat-grid">
                      <div className="rf-cn-combat-slot">
                        <div
                          role="button"
                          tabIndex={0}
                          className="rf-cn-combat-drop"
                          onClick={() => openMediaModal('COMBAT_A')}
                          onKeyDown={e => {
                            if (e.key === 'Enter' || e.key === ' ') openMediaModal('COMBAT_A');
                          }}
                          onDragOver={e => e.preventDefault()}
                          onDrop={e => {
                            e.preventDefault();
                            const f = e.dataTransfer.files?.[0];
                            if (f) processMediaFile(f, 'COMBAT_A');
                          }}
                        >
                          {combatVisualA ? (
                            <>
                              <img src={combatVisualA} alt="Contender A" />
                              <button
                                type="button"
                                className="rf-cn-media-remove"
                                aria-label="Remove contender A media"
                                onClick={e => {
                                  e.stopPropagation();
                                  setCombatVisualA(null);
                                }}
                              >
                                <X size={14} />
                              </button>
                            </>
                          ) : (
                            <>
                              <ImageIcon size={22} />
                              <span>Upload contender A</span>
                            </>
                          )}
                        </div>
                        <div className="rf-cn-combat-label-wrap">
                          <input
                            type="text"
                            className="rf-bare-input"
                            maxLength={20}
                            placeholder="Contender A label"
                            value={pollOptA}
                            onChange={e => setPollOptA(e.target.value)}
                          />
                          <span className="rf-cn-combat-count">{pollOptA.length}/20</span>
                        </div>
                      </div>

                      <span className="rf-cn-combat-vs" aria-hidden="true">
                        VS
                      </span>

                      <div className="rf-cn-combat-slot">
                        <div
                          role="button"
                          tabIndex={0}
                          className="rf-cn-combat-drop"
                          onClick={() => openMediaModal('COMBAT_B')}
                          onKeyDown={e => {
                            if (e.key === 'Enter' || e.key === ' ') openMediaModal('COMBAT_B');
                          }}
                          onDragOver={e => e.preventDefault()}
                          onDrop={e => {
                            e.preventDefault();
                            const f = e.dataTransfer.files?.[0];
                            if (f) processMediaFile(f, 'COMBAT_B');
                          }}
                        >
                          {combatVisualB ? (
                            <>
                              <img src={combatVisualB} alt="Contender B" />
                              <button
                                type="button"
                                className="rf-cn-media-remove"
                                aria-label="Remove contender B media"
                                onClick={e => {
                                  e.stopPropagation();
                                  setCombatVisualB(null);
                                }}
                              >
                                <X size={14} />
                              </button>
                            </>
                          ) : (
                            <>
                              <ImageIcon size={22} />
                              <span>Upload contender B</span>
                            </>
                          )}
                        </div>
                        <div className="rf-cn-combat-label-wrap">
                          <input
                            type="text"
                            className="rf-bare-input"
                            maxLength={20}
                            placeholder="Contender B label"
                            value={pollOptB}
                            onChange={e => setPollOptB(e.target.value)}
                          />
                          <span className="rf-cn-combat-count">{pollOptB.length}/20</span>
                        </div>
                      </div>
                    </div>

                    <div className="rf-cn-combat-foot">
                      <button
                        type="button"
                        className="rf-cn-combat-duration"
                        onClick={() =>
                          setCombatDuration(prev =>
                            prev === '2d' ? '7d' : prev === '7d' ? '24h' : '2d'
                          )
                        }
                        title="Click to change combat duration"
                      >
                        Ends in {combatDuration}
                      </button>
                      <button
                        type="button"
                        className="rf-cn-remove-combat"
                        onClick={() => {
                          setShowPollBuilder(false);
                          setCombatVisualA(null);
                          setCombatVisualB(null);
                          setPollOptA('');
                          setPollOptB('');
                        }}
                      >
                        Remove combat
                      </button>
                    </div>
                  </div>
                )}

                {draftTags.length > 0 && (
                  <div className="rf-cn-tag-row">
                    {draftTags.map(t => (
                      <button
                        key={t}
                        type="button"
                        className="rf-cn-chip is-active"
                        onClick={() => setDraftTags(prev => prev.filter(x => x !== t))}
                        title="Remove tag"
                      >
                        #{t} <X size={12} />
                      </button>
                    ))}
                  </div>
                )}

                {composerExpanded && (
                  <div className="rf-cn-composer-post-row">
                    <button
                      type="button"
                      className="rf-cn-post-btn"
                      disabled={
                        !draftText.trim() &&
                        !draftImage &&
                        !draftVideo &&
                        !draftLottieName &&
                        !(showPollBuilder && (combatVisualA || combatVisualB || (pollOptA.trim() && pollOptB.trim())))
                      }
                      onClick={() => {
                        handleCreatePost();
                        setComposerExpanded(false);
                      }}
                    >
                      Post
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className={`rf-cn-composer-foot ${composerExpanded ? 'is-expanded' : ''}`}>
              <div className="rf-cn-composer-tools">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,image/gif,video/*,.json,.lottie"
                  hidden
                  onChange={handleMediaPick}
                />

                <div className="rf-cn-tool-wrap">
                  <button
                    type="button"
                    className={`rf-cn-tool-btn ${!showPollBuilder && (draftImage || draftVideo || draftLottieName) ? 'is-active' : ''}`}
                    disabled={showPollBuilder}
                    onClick={() => {
                      setComposerExpanded(true);
                      openMediaModal('COMPOSER');
                    }}
                    aria-label="Add an image/GIF, video, or Lottie file"
                  >
                    <ImageIcon size={17} />
                  </button>
                  {!showPollBuilder && (
                    <div className="rf-cn-tooltip" role="tooltip">
                      <span className="rf-cn-tooltip-desc">
                        Add an image/GIF, video, or Lottie file
                      </span>
                    </div>
                  )}
                </div>

                <div className="rf-cn-tool-wrap">
                  <button
                    type="button"
                    className="rf-cn-tool-btn"
                    disabled={showPollBuilder}
                    onClick={() => {
                      setComposerExpanded(true);
                      setShowPollBuilder(true);
                    }}
                    aria-label="Fair Combat: Match two visuals head-to-head and let the community vote on the winner"
                  >
                    <Swords size={17} />
                  </button>
                  {!showPollBuilder && (
                    <div className="rf-cn-tooltip" role="tooltip">
                      <span className="rf-cn-tooltip-title">Fair Combat</span>
                      <span className="rf-cn-tooltip-desc">
                        Match two visuals head-to-head and let the community vote on the winner.
                      </span>
                    </div>
                  )}
                </div>

                <div className="rf-cn-tool-wrap" ref={emojiWrapRef}>
                  <button
                    type="button"
                    className={`rf-cn-tool-btn ${showEmojiPicker ? 'is-active' : ''}`}
                    onClick={() => {
                      setComposerExpanded(true);
                      setShowEmojiPicker(v => !v);
                    }}
                    aria-label="Insert emoji"
                    aria-expanded={showEmojiPicker}
                  >
                    <Smile size={17} />
                  </button>
                </div>

                <span className="rf-cn-tool-divider" aria-hidden="true" />

                <button
                  type="button"
                  className={`rf-cn-tool-btn ${showTagsModal || draftTags.length > 0 ? 'is-active' : ''}`}
                  onClick={openTagsModal}
                >
                  <Hash size={15} />
                  <span>{selectedTag || draftTags.length > 0 ? 'Edit tags' : 'Add tags'}</span>
                </button>
              </div>

              {composerExpanded && !showPollBuilder ? (
                <div className="rf-cn-feature-row">
                  <div className="rf-cn-feature-hint">
                    <span>Want this on your profile?</span>
                    <strong>Continue as work</strong>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={featureWorkOnProfile}
                    className="rf-cn-feature-toggle"
                    onClick={() => setFeatureWorkOnProfile(v => !v)}
                  >
                    <span className={`rf-cn-switch ${featureWorkOnProfile ? 'is-on' : ''}`}>
                      <span className="rf-cn-switch-knob" />
                    </span>
                    <span>Feature work on profile</span>
                  </button>
                </div>
              ) : !composerExpanded ? (
                <button
                  type="button"
                  className="rf-cn-post-btn"
                  disabled={
                    !draftText.trim() &&
                    !draftImage &&
                    !draftVideo &&
                    !draftLottieName &&
                    !(showPollBuilder && (combatVisualA || combatVisualB || (pollOptA.trim() && pollOptB.trim())))
                  }
                  onClick={handleCreatePost}
                >
                  Post
                </button>
              ) : null}
            </div>
          </section>

          {/* Suggested Topics Carousel */}
          {!selectedTag && (
          <section aria-label="Suggested topics">
            <div className="rf-cn-section-head">
              <span className="rf-cn-kicker">SUGGESTED TOPICS</span>
              <button
                type="button"
                className="rf-cn-collapse-btn"
                aria-label={topicsCollapsed ? 'Expand suggested topics' : 'Collapse suggested topics'}
                onClick={() => setTopicsCollapsed(v => !v)}
              >
                <ChevronDown
                  size={16}
                  style={{
                    transform: topicsCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
                    transition: 'transform 160ms ease',
                  }}
                />
              </button>
            </div>

            {!topicsCollapsed && (
              <div className="rf-cn-carousel-wrap" style={{ marginTop: '0.55rem' }}>
                <div
                  className="rf-cn-carousel"
                  ref={carouselRef}
                  onScroll={updateCarouselEdges}
                >
                  {SUGGESTED_TOPICS.map(topic => (
                    <button
                      key={topic.id}
                      type="button"
                      className="rf-cn-topic-card"
                      style={{ backgroundImage: `url(${topic.cover})` }}
                      onClick={() => {
                        setSelectedChallengeId(topic.id);
                        setChallengeTab('TRENDING');
                        setSelectedTag(null);
                        setViewFilter('ALL');
                      }}
                    >
                      <div>
                        <div className="rf-cn-topic-top">
                          <span className="rf-cn-topic-brand">
                            <span className="rf-cn-topic-badge-sq">{topic.code}</span>
                            <span className="rf-cn-topic-title-text">
                              {topic.title.startsWith('#') ? (
                                <>
                                  <span className="rf-cn-topic-hash-sym">#</span>
                                  {topic.title.slice(1).trimStart()}
                                </>
                              ) : (
                                topic.title
                              )}
                            </span>
                          </span>
                          <ArrowRight size={16} />
                        </div>
                        <p className="rf-cn-topic-desc">{topic.desc}</p>
                      </div>

                      <div className="rf-cn-topic-foot">
                        <div className="rf-cn-topic-metrics">
                          <div>
                            <div className="rf-cn-topic-val">{topic.metric1Val}</div>
                            <div className="rf-cn-topic-lbl">{topic.metric1Lbl}</div>
                          </div>
                          <div>
                            <div className="rf-cn-topic-val">{topic.metric2Val}</div>
                            <div className="rf-cn-topic-lbl">{topic.metric2Lbl}</div>
                          </div>
                        </div>
                        <span className="rf-cn-avatar-stack">
                          {topic.avatars.map((av, idx) => (
                            <img key={idx} src={av} alt="" />
                          ))}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                {carouselCanScrollLeft && (
                  <>
                    <div className="rf-cn-carousel-fade is-left" aria-hidden="true" />
                    <button
                      type="button"
                      className="rf-cn-carousel-prev"
                      onClick={() => scrollCarousel('left')}
                      aria-label="Scroll suggested topics left"
                    >
                      <ChevronLeft size={16} />
                    </button>
                  </>
                )}

                {carouselCanScrollRight && (
                  <>
                    <div className="rf-cn-carousel-fade is-right" aria-hidden="true" />
                    <button
                      type="button"
                      className="rf-cn-carousel-next"
                      onClick={() => scrollCarousel('right')}
                      aria-label="Scroll suggested topics right"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </>
                )}
              </div>
            )}
          </section>
          )}
            </>
          )}

          {/* Feed List / Topic Feed / Your Posts / Bookmarks Panel */}
          <div className={viewFilter !== 'ALL' || selectedTag ? 'rf-cn-yp-card' : 'rf-cn-feed'}>
            {viewFilter === 'ALL' && selectedTag && (
              <div className="rf-cn-yp-tabs" role="tablist" aria-label="Sort topic posts">
                <button
                  type="button"
                  role="tab"
                  aria-selected={topicFeedTab === 'TRENDING'}
                  className={`rf-cn-yp-tab ${topicFeedTab === 'TRENDING' ? 'is-active' : ''}`}
                  onClick={() => setTopicFeedTab('TRENDING')}
                >
                  Trending
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={topicFeedTab === 'RECENT'}
                  className={`rf-cn-yp-tab ${topicFeedTab === 'RECENT' ? 'is-active' : ''}`}
                  onClick={() => setTopicFeedTab('RECENT')}
                >
                  Recent
                </button>
              </div>
            )}

            {viewFilter === 'YOUR_POSTS' && (
              <div className="rf-cn-yp-tabs" role="tablist" aria-label="Sort your posts">
                <button
                  type="button"
                  role="tab"
                  aria-selected={yourPostsTab === 'RECENT'}
                  className={`rf-cn-yp-tab ${yourPostsTab === 'RECENT' ? 'is-active' : ''}`}
                  onClick={() => setYourPostsTab('RECENT')}
                >
                  Recent
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={yourPostsTab === 'TRENDING'}
                  className={`rf-cn-yp-tab ${yourPostsTab === 'TRENDING' ? 'is-active' : ''}`}
                  onClick={() => setYourPostsTab('TRENDING')}
                >
                  Trending
                </button>
              </div>
            )}

            {viewFilter === 'SAVED' && (
              <div className="rf-cn-bm-head">
                <button
                  type="button"
                  className="rf-cn-bm-back"
                  aria-label="Back to Connect feed"
                  onClick={() => setViewFilter('ALL')}
                >
                  <ArrowLeft size={18} />
                </button>
                <h2 className="rf-cn-bm-title">
                  Bookmarks <span>({visiblePosts.length})</span>
                </h2>
                <span aria-hidden="true" />
              </div>
            )}

            {visiblePosts.length === 0 ? (
              viewFilter === 'YOUR_POSTS' ? (
                <div className="rf-cn-yp-empty">
                  <div className="rf-cn-yp-art" aria-hidden="true">
                    <div className="rf-cn-yp-art-rail">
                      <Heart size={15} />
                      <MessageCircle size={15} />
                      <Bookmark size={15} />
                    </div>
                    <div className="rf-cn-yp-art-wire">
                      <div className="rf-cn-yp-wire-line" />
                      <div className="rf-cn-yp-wire-line is-short" />
                      <div className="rf-cn-yp-wire-media" />
                    </div>
                  </div>
                  <p className="rf-cn-yp-empty-title">Post your work and get discovered</p>
                  <p className="rf-cn-yp-empty-sub">Share what you&apos;ve been working on</p>
                  <button
                    type="button"
                    className="rf-cn-yp-new-btn"
                    onClick={() => {
                      setViewFilter('ALL');
                      setSelectedTag(null);
                      setComposerExpanded(true);
                      window.setTimeout(() => composerInputRef.current?.focus(), 40);
                    }}
                  >
                    New post
                  </button>
                </div>
              ) : viewFilter === 'SAVED' ? (
                <div className="rf-cn-yp-empty">
                  <Bookmark size={28} strokeWidth={1.6} className="rf-cn-bm-empty-icon" />
                  <p className="rf-cn-yp-empty-title">You don&apos;t have any bookmarks</p>
                  <p className="rf-cn-yp-empty-sub">
                    Any posts that you bookmark will be found here.
                  </p>
                </div>
              ) : (
                <div className="rf-cn-post" style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                  <p className="rf-cn-author-name" style={{ margin: '0 0 0.25rem' }}>
                    No posts match this view yet
                  </p>
                  <p className="rf-cn-time" style={{ margin: '0 0 0.75rem' }}>
                    Clear the filter or explore another topic.
                  </p>
                  <div>
                    <button
                      type="button"
                      className="rf-cn-util-pill"
                      onClick={() => {
                        setViewFilter('ALL');
                        setSelectedTag(null);
                        setTopicSearch('');
                      }}
                    >
                      Back to For you feed
                    </button>
                  </div>
                </div>
              )
            ) : (
              <div className="rf-cn-feed">
                {visiblePosts.map(post => {
                const isLiked = likedIds.includes(post.id);
                const isBoosted = boostedIds.includes(post.id);
                const isReposted = repostedIds.includes(post.id);
                const isSaved = savedIds.includes(post.id);
                const isFollowing = followedAuthors.includes(post.author);
                const isExpanded = Boolean(expandedPosts[post.id]);
                const shouldTruncate = post.text.length > 220;
                const displayText =
                  shouldTruncate && !isExpanded ? `${post.text.slice(0, 215)}...` : post.text;
                const chosenPoll = pollVotes[post.id];
                const totalPollVotes = post.poll
                  ? post.poll.options.reduce(
                      (acc, opt) => acc + opt.votes + (chosenPoll === opt.id ? 1 : 0),
                      0
                    )
                  : 0;

                return (
                  <article key={post.id} className="rf-cn-post">
                    <div className="rf-cn-post-head">
                      <div className="rf-cn-author-left">
                        <div className="rf-cn-author-avatar-box">
                          <div className="rf-cn-avatar">
                            <img src={post.avatar} alt={post.author} />
                          </div>
                          {post.verifiedBadge && (
                            <span className="rf-cn-author-corner" title="Verified Refeir Talent">
                              <CheckCircle2 size={10} />
                            </span>
                          )}
                        </div>
                        <div className="rf-cn-author-meta">
                          <span className="rf-cn-author-name">{post.author}</span>
                          {post.tier && (
                            <span
                              className={`rf-cn-tier-badge ${post.tier === 'MAX' ? 'is-max' : 'is-pro'}`}
                            >
                              {post.tier}
                            </span>
                          )}
                          <span className="rf-cn-time">· {post.time}</span>
                        </div>
                      </div>

                      <div className="rf-cn-post-head-right">
                        {post.isSubmission && (
                          <span className="rf-cn-submission-pill">
                            <Layers size={13} />
                            <span>Submission</span>
                          </span>
                        )}
                        {!post.isOwn && (
                          <button
                            type="button"
                            className={`rf-cn-follow-btn ${isFollowing ? 'is-following' : ''}`}
                            onClick={() => toggleFollow(post.author)}
                          >
                            {isFollowing ? 'Following' : 'Follow'}
                          </button>
                        )}
                        <div className="rf-cn-more-wrap">
                          <button
                            type="button"
                            className="rf-cn-icon-ghost"
                            aria-label="Post options"
                            onClick={() =>
                              setOpenMenuPostId(prev => (prev === post.id ? null : post.id))
                            }
                          >
                            <MoreHorizontal size={16} />
                          </button>
                          {openMenuPostId === post.id && (
                            <div className="rf-cn-dropdown">
                              <button
                                type="button"
                                onClick={() => {
                                  toggleSave(post.id);
                                  setOpenMenuPostId(null);
                                }}
                              >
                                {isSaved ? 'Remove bookmark' : 'Save post'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard?.writeText(window.location.href);
                                  showToast('Link copied', 'Post link copied to clipboard.', 'INFO');
                                  setOpenMenuPostId(null);
                                }}
                              >
                                Copy link
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="rf-cn-post-body">
                      <p className="rf-cn-post-text">
                        {post.highlightLink && !post.highlightLink.path ? (
                          <>
                            <button
                              type="button"
                              className="rf-cn-inline-link"
                              onClick={() => onNavigate('/my-services')}
                            >
                              {post.highlightLink.label}
                            </button>{' '}
                          </>
                        ) : null}
                        {displayText}
                      </p>

                      {post.highlightLink && post.highlightLink.path && (
                        <div>
                          <button
                            type="button"
                            className="rf-cn-inline-link"
                            onClick={() => onNavigate(post.highlightLink!.path!)}
                          >
                            {post.highlightLink.label}
                          </button>
                        </div>
                      )}

                      {shouldTruncate && (
                        <button
                          type="button"
                          className="rf-cn-show-more"
                          onClick={() =>
                            setExpandedPosts(prev => ({ ...prev, [post.id]: !isExpanded }))
                          }
                        >
                          {isExpanded ? 'Show less' : 'Show more'}
                        </button>
                      )}

                      {(post.hasProjectButton || post.tags.length > 0) && (
                        <div className="rf-cn-chips">
                          {post.hasProjectButton && (
                            <button
                              type="button"
                              className="rf-cn-chip"
                              onClick={() => onNavigate('/account/profile')}
                            >
                              View project
                            </button>
                          )}
                          {post.tags.map(tag => (
                            <button
                              key={tag}
                              type="button"
                              className={`rf-cn-chip ${selectedTag?.toLowerCase() === tag.toLowerCase() ? 'is-active' : ''}`}
                              onClick={() =>
                                selectedTag?.toLowerCase() === tag.toLowerCase()
                                  ? exitTopicView()
                                  : selectTopic(tag)
                              }
                            >
                              {tag.includes(' ') ? tag : `# ${tag}`}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Media Variants */}
                      {post.mediaType === 'collage3' && post.images && (
                        <div className="rf-cn-collage-3">
                          {post.images.slice(0, 3).map((src, idx) => (
                            <button
                              key={idx}
                              type="button"
                              className="rf-cn-collage-item"
                              onClick={() => setLightboxImage(src)}
                              aria-label="Preview project image"
                            >
                              <img src={src} alt="" />
                            </button>
                          ))}
                        </div>
                      )}

                      {post.mediaType === 'single' && post.images?.[0] && (
                        <button
                          type="button"
                          className="rf-cn-collage-item"
                          style={{ borderRadius: 14, maxHeight: 320, width: '100%' }}
                          onClick={() => setLightboxImage(post.images![0])}
                        >
                          <img src={post.images[0]} alt="" style={{ maxHeight: 320 }} />
                        </button>
                      )}

                      {post.mediaType === 'video' && post.videoSrc && (
                        <div className="rf-cn-video-box">
                          <video
                            ref={el => {
                              videoRefs.current[post.id] = el;
                            }}
                            src={post.videoSrc}
                            poster="/images/project-motion-design.jpg"
                            muted={mutedVideo}
                            loop
                            playsInline
                          />
                          <div className="rf-cn-video-bar">
                            <button
                              type="button"
                              className="rf-cn-video-ctrl"
                              onClick={() => toggleVideoPlay(post.id)}
                            >
                              {playingVideoId === post.id ? <Pause size={13} /> : <Play size={13} />}
                              <span>0:03 / {post.videoDuration || '0:23'}</span>
                            </button>
                            <button
                              type="button"
                              className="rf-cn-video-ctrl"
                              onClick={() => setMutedVideo(v => !v)}
                              aria-label="Toggle mute"
                            >
                              {mutedVideo ? <VolumeX size={13} /> : <Volume2 size={13} />}
                            </button>
                          </div>
                        </div>
                      )}

                      {post.lottieName && (
                        <div className="rf-cn-lottie-chip">
                          <Layers size={15} color="#108a00" />
                          <span>Lottie animation · {post.lottieName}</span>
                        </div>
                      )}

                      {post.mediaType === 'compare' && (
                        post.images && post.images.length >= 2 ? (
                          <div className="rf-cn-compare-grid">
                            {post.images.slice(0, 2).map((src, idx) => (
                              <button
                                key={idx}
                                type="button"
                                className="rf-cn-compare-photo"
                                onClick={() => setLightboxImage(src)}
                                aria-label={`Preview Contender ${idx === 0 ? 'A' : 'B'}`}
                              >
                                <img src={src} alt={`Contender ${idx === 0 ? 'A' : 'B'}`} />
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div className="rf-cn-compare-grid">
                            <div className="rf-cn-poster-card is-swiss">
                              <div style={{ fontSize: '0.72rem', opacity: 0.85, fontWeight: 600 }}>
                                SIGNAL 27
                              </div>
                              <div style={{ fontSize: '2.2rem', fontWeight: 900, lineHeight: 0.95 }}>
                                S2
                                <br />
                                27
                              </div>
                              <div style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                                May 14–15, 2027
                              </div>
                            </div>
                            <div className="rf-cn-poster-card is-brutal">
                              <div style={{ fontSize: '0.72rem', opacity: 0.7, fontWeight: 600 }}>
                                DIRECTION B
                              </div>
                              <div
                                style={{
                                  fontSize: '2.35rem',
                                  fontWeight: 900,
                                  lineHeight: 0.95,
                                  letterSpacing: '-0.04em',
                                }}
                              >
                                27
                                <br />
                                SIGNAL
                              </div>
                              <div style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                                May 14–15, 2027
                              </div>
                            </div>
                          </div>
                        )
                      )}

                      {post.poll && (
                        <>
                          <div className="rf-cn-poll-row">
                            {post.poll.options.map(opt => {
                              const votes = opt.votes + (chosenPoll === opt.id ? 1 : 0);
                              const pct = totalPollVotes
                                ? Math.round((votes / totalPollVotes) * 100)
                                : 0;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  className={`rf-cn-poll-opt ${chosenPoll === opt.id ? 'is-picked' : ''}`}
                                  onClick={() => handleVote(post.id, opt.id)}
                                >
                                  {chosenPoll && (
                                    <div
                                      className="rf-cn-poll-fill"
                                      style={{ width: `${pct}%` }}
                                    />
                                  )}
                                  <span>
                                    {opt.label}
                                    {chosenPoll ? ` · ${pct}%` : ''}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          <div className="rf-cn-poll-meta">
                            Fair Combat · {totalPollVotes} votes · {post.poll.endsText}
                          </div>
                        </>
                      )}

                      {post.mediaType === 'milestone' && (
                        <div className="rf-cn-milestone-stage">
                          <div className="rf-cn-milestone-logo">
                            <ShieldCheck size={18} color="#66BB2A" />
                            <span>refeir</span>
                          </div>
                          <div className="rf-cn-milestone-pill">
                            <span>💸</span>
                            <span>$50K EARNED</span>
                          </div>
                          <div className="rf-cn-video-bar">
                            <button
                              type="button"
                              className="rf-cn-video-ctrl"
                              onClick={() => toggleVideoPlay(post.id)}
                            >
                              {playingVideoId === post.id ? <Pause size={13} /> : <Play size={13} />}
                              <span>0:04 / {post.videoDuration || '0:10'}</span>
                            </button>
                            <button
                              type="button"
                              className="rf-cn-video-ctrl"
                              onClick={() => setMutedVideo(v => !v)}
                              aria-label="Toggle sound"
                            >
                              {mutedVideo ? <VolumeX size={13} /> : <Volume2 size={13} />}
                            </button>
                          </div>
                        </div>
                      )}

                      {post.mediaType === 'story4' && post.images && (
                        <div className="rf-cn-strip-frame">
                          <div
                            className="rf-cn-story-card is-photo"
                            style={{ backgroundImage: `url(${post.images[0]})` }}
                          >
                            <span />
                            <strong style={{ fontSize: '0.9rem' }}>nunu</strong>
                          </div>
                          <div className="rf-cn-story-card">
                            <span style={{ fontSize: '0.62rem', opacity: 0.65 }}>JOURNAL</span>
                            <strong style={{ fontSize: '0.92rem', lineHeight: 1.15 }}>
                              Morning, slowly.
                            </strong>
                            <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>nunu</span>
                          </div>
                          <div
                            className="rf-cn-story-card is-photo"
                            style={{ backgroundImage: `url(${post.images[2]})` }}
                          >
                            <span />
                            <span style={{ fontSize: '0.76rem', fontWeight: 600 }}>
                              Made monthly, in small batches.
                            </span>
                            <strong style={{ fontSize: '0.82rem' }}>nunu</strong>
                          </div>
                          <div className="rf-cn-story-card">
                            <span style={{ fontSize: '0.62rem', fontWeight: 700 }}>CLEANSING OIL</span>
                            <strong style={{ fontSize: '0.78rem' }}>Botanical Ritual</strong>
                            <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>nunu</span>
                          </div>
                        </div>
                      )}

                      {/* Engagement Actions */}
                      <div className="rf-cn-actions">
                        <div className="rf-cn-actions-left">
                          <button
                            type="button"
                            className={`rf-cn-act-btn ${isBoosted ? 'is-boosted' : ''}`}
                            onClick={() => toggleBoost(post.id)}
                            title="Spook post"
                            aria-label="Spook post"
                          >
                            <span
                              key={postSpookAnim?.id === post.id ? `spook-${postSpookAnim.seq}` : 'idle'}
                              className={`rf-cn-spook-icon-stage ${
                                postSpookAnim?.id === post.id ? 'is-animated' : ''
                              }`}
                            >
                              <Ghost size={15} />
                              {postSpookAnim?.id === post.id && (
                                <span className="rf-cn-ghost-phantom" aria-hidden="true">
                                  <Ghost size={19} />
                                </span>
                              )}
                            </span>
                            <span>{post.boosts + (isBoosted ? 1 : 0)}</span>
                          </button>

                          <button
                            type="button"
                            className="rf-cn-act-btn"
                            onClick={() =>
                              setOpenReplyPostId(prev => (prev === post.id ? null : post.id))
                            }
                            title="Reply"
                          >
                            <MessageCircle size={15} />
                            <span>{post.commentsCount}</span>
                          </button>

                          <button
                            type="button"
                            className={`rf-cn-act-btn ${isReposted ? 'is-reposted' : ''}`}
                            onClick={() => toggleRepost(post.id)}
                            title="Repost"
                          >
                            <Repeat2 size={15} />
                            {(post.reposts > 0 || isReposted) && (
                              <span>{post.reposts + (isReposted ? 1 : 0)}</span>
                            )}
                          </button>

                          <button
                            type="button"
                            className={`rf-cn-act-btn ${isLiked ? 'is-liked' : ''}`}
                            onClick={() => toggleLike(post.id)}
                            title="Like"
                          >
                            <Heart size={15} fill={isLiked ? '#e11d48' : 'none'} />
                            <span>{post.likes + (isLiked ? 1 : 0)}</span>
                          </button>

                          <span className="rf-cn-act-btn" style={{ cursor: 'default' }}>
                            <BarChart2 size={15} />
                            <span>{post.viewsLabel}</span>
                          </span>
                        </div>

                        <div className="rf-cn-actions-right">
                          <button
                            type="button"
                            className={`rf-cn-act-btn ${isSaved ? 'is-saved' : ''}`}
                            onClick={() => toggleSave(post.id)}
                            aria-label="Bookmark post"
                          >
                            <Bookmark size={15} fill={isSaved ? '#108a00' : 'none'} />
                          </button>
                          <button
                            type="button"
                            className="rf-cn-act-btn"
                            onClick={() => {
                              navigator.clipboard?.writeText(window.location.href);
                              showToast('Shared', 'Post link copied to clipboard.', 'INFO');
                            }}
                            aria-label="Share post"
                          >
                            <Share size={15} />
                          </button>
                        </div>
                      </div>

                      {/* Reply Input */}
                      {openReplyPostId === post.id && (
                        <form
                          className="rf-cn-reply-form"
                          onSubmit={e => {
                            e.preventDefault();
                            handleAddReply(post.id);
                          }}
                        >
                          <input
                            type="text"
                            className="rf-cn-reply-input"
                            placeholder="Write a reply..."
                            value={replyDrafts[post.id] || ''}
                            onChange={e =>
                              setReplyDrafts(prev => ({ ...prev, [post.id]: e.target.value }))
                            }
                          />
                          <button type="submit" className="rf-cn-post-btn" style={{ padding: '0.45rem 1rem' }}>
                            Reply
                          </button>
                        </form>
                      )}

                      {/* Highlighted Threaded Replies */}
                      {post.replies.map(rep => (
                        <div key={rep.id} className="rf-cn-thread">
                          <div className="rf-cn-thread-rail">
                            <div className="rf-cn-avatar" style={{ width: 32, height: 32, flex: '0 0 32px' }}>
                              <img src={rep.avatar} alt={rep.author} />
                            </div>
                            <div className="rf-cn-thread-line" />
                          </div>
                          <div className="rf-cn-thread-body">
                            <div className="rf-cn-author-meta">
                              <span className="rf-cn-author-name">{rep.author}</span>
                              {rep.tier && <span className="rf-cn-tier-badge is-pro">{rep.tier}</span>}
                              <span className="rf-cn-time">· {rep.time}</span>
                            </div>
                            <p className="rf-cn-post-text" style={{ fontSize: '0.9rem' }}>
                              {rep.text}
                            </p>
                            <div className="rf-cn-actions">
                              <div className="rf-cn-actions-left">
                                <button
                                  type="button"
                                  className="rf-cn-act-btn"
                                  onClick={() => setOpenReplyPostId(post.id)}
                                >
                                  <MessageCircle size={14} />
                                </button>
                                <span className="rf-cn-act-btn" style={{ cursor: 'default' }}>
                                  <Repeat2 size={14} />
                                  {rep.reposts ? <span>{rep.reposts}</span> : null}
                                </span>
                                <span className="rf-cn-act-btn" style={{ cursor: 'default' }}>
                                  <Heart size={14} />
                                  {rep.likes > 0 && <span>{rep.likes}</span>}
                                </span>
                                <span className="rf-cn-act-btn" style={{ cursor: 'default' }}>
                                  <BarChart2 size={14} />
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}

                      {post.extraRepliesCount && post.extraRepliesCount > 0 && (
                        <button
                          type="button"
                          className="rf-cn-thread-more"
                          onClick={() =>
                            setOpenReplyPostId(prev => (prev === post.id ? null : post.id))
                          }
                        >
                          Show {post.extraRepliesCount} more replies
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
              </div>
            )}
          </div>
            </>
          )}
        </div>

        {/* Right Sidebar */}
        <aside className="rf-cn-side" aria-label="Challenges and trending topics">
          {renderUtilityRow('rf-cn-utils-desktop')}

          {selectedChallenge ? (
            <div className="rf-cn-ch-side-stack">
              <button
                type="button"
                className="rf-cn-ch-side-link"
                onClick={() => window.open('/events', '_blank', 'noopener,noreferrer')}
              >
                <span className="rf-cn-ch-side-link-left">
                  <Layers size={16} />
                  <span>View all challenges</span>
                </span>
                <ArrowUpRight size={16} />
              </button>

              <button
                type="button"
                className={`rf-cn-ch-side-link ${rsvpedChallenges.includes(selectedChallenge.id) ? 'is-rsvped' : ''}`}
                onClick={() => {
                  const isAlready = rsvpedChallenges.includes(selectedChallenge.id);
                  setRsvpedChallenges(prev =>
                    isAlready ? prev.filter(id => id !== selectedChallenge.id) : [...prev, selectedChallenge.id]
                  );
                  showToast(
                    isAlready ? 'RSVP removed' : 'RSVP confirmed',
                    isAlready
                      ? `Removed livestream RSVP for ${selectedChallenge.title}.`
                      : `You're on the list for the ${selectedChallenge.title} winners livestream.`,
                    'SUCCESS'
                  );
                }}
              >
                <span className="rf-cn-ch-side-link-left">
                  <Calendar size={16} />
                  <span>
                    {rsvpedChallenges.includes(selectedChallenge.id)
                      ? 'RSVPed to winners livestream'
                      : 'RSVP to the winners livestream'}
                  </span>
                </span>
                {rsvpedChallenges.includes(selectedChallenge.id) ? (
                  <Check size={16} />
                ) : (
                  <ArrowUpRight size={16} />
                )}
              </button>

              <section className="rf-cn-trending-box" aria-label="Challenge judges">
                <div className="rf-cn-kicker">
                  <span>JUDGES</span>
                </div>
                <div className="rf-cn-ch-judges">
                  {selectedChallenge.judges.map(judge => {
                    const isFollowing = followedJudges.includes(judge.id);
                    return (
                      <div key={judge.id} className="rf-cn-ch-judge-row">
                        <div className="rf-cn-ch-judge-left">
                          <img src={judge.avatar} alt={judge.name} />
                          <div style={{ minWidth: 0 }}>
                            <div className="rf-cn-ch-judge-name">{judge.name}</div>
                            <div className="rf-cn-ch-judge-role">{judge.role}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          className={`rf-cn-ch-judge-follow ${isFollowing ? 'is-following' : ''}`}
                          onClick={() =>
                            setFollowedJudges(prev =>
                              isFollowing ? prev.filter(id => id !== judge.id) : [...prev, judge.id]
                            )
                          }
                        >
                          {isFollowing ? 'Following' : 'Follow'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          ) : (
            <>
          <section className="rf-cn-challenges-card">
            <div className="rf-cn-section-head">
              <span className="rf-cn-kicker">CHALLENGES</span>
              <button
                type="button"
                className="rf-cn-view-all"
                onClick={() => window.open('/events', '_blank', 'noopener,noreferrer')}
              >
                View all
              </button>
            </div>

            <button
              type="button"
              className="rf-cn-challenge-row"
              onClick={() => window.open('/events', '_blank', 'noopener,noreferrer')}
            >
              <div className="rf-cn-challenge-left">
                <span className="rf-cn-challenge-logo">R</span>
                <div>
                  <div className="rf-cn-challenge-name">Rive Realm Challenge</div>
                  <div className="rf-cn-challenge-sub">$10K · 16d left</div>
                </div>
              </div>
              <span className="rf-cn-avatar-stack">
                {CHALLENGES_LIST[0].avatars.map((av, idx) => (
                  <img key={idx} src={av} alt="" />
                ))}
              </span>
            </button>
          </section>

          <section className="rf-cn-trending-box">
            <div className="rf-cn-kicker">
              <span>TRENDING</span>
              <TrendingUp size={13} />
            </div>

            {TRENDING_TOPICS.map(item => {
              const isSelected =
                viewFilter === 'ALL' &&
                selectedTag?.toLowerCase() === item.tag.toLowerCase();
              return (
                <button
                  key={item.tag}
                  type="button"
                  className={`rf-cn-trending-item ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => (isSelected ? exitTopicView() : selectTopic(item.tag))}
                >
                  <span className="rf-cn-trending-tag">
                    <span className="rf-cn-trending-hash">#</span>
                    <span>{item.tag}</span>
                  </span>
                  <span className="rf-cn-trending-desc">{item.desc}</span>
                </button>
              );
            })}
          </section>
            </>
          )}
        </aside>
      </div>

      {/* Topics Search Modal */}
      {showTopicsModal && (
        <div
          className="rf-cn-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Search for topics"
          onClick={() => setShowTopicsModal(false)}
        >
          <div className="rf-cn-topics-modal" onClick={e => e.stopPropagation()}>
            <div className="rf-cn-topics-modal-head">
              <input
                ref={topicSearchRef}
                type="search"
                className="rf-cn-topics-modal-input rf-bare-input"
                placeholder="Search for topics"
                value={topicSearch}
                onChange={e => setTopicSearch(e.target.value)}
              />
            </div>

            <div className="rf-cn-topics-modal-body">
              <div className="rf-cn-kicker">
                <span>{topicSearch.trim() ? 'TOPICS' : 'TRENDING'}</span>
                <TrendingUp size={13} />
              </div>

              <div className="rf-cn-topic-list">
                {topicDirectory.length === 0 ? (
                  <p className="rf-cn-time" style={{ margin: '0.5rem 0' }}>
                    No matching topics found.
                  </p>
                ) : (
                  topicDirectory.map(item => {
                    const isAdded = followedTopics.includes(item.tag);
                    return (
                      <div key={item.tag} className="rf-cn-topic-list-row">
                        <button
                          type="button"
                          className="rf-cn-topic-list-main"
                          onClick={() => selectTopic(item.tag)}
                        >
                          <span className="rf-cn-topic-hash">#</span>
                          <div>
                            <span className="rf-cn-topic-list-name">{item.tag}</span>
                            <span className="rf-cn-topic-list-meta">
                              {item.contributors} contributors · {item.posts} posts
                            </span>
                          </div>
                        </button>
                        <button
                          type="button"
                          className={`rf-cn-topic-add-btn ${isAdded ? 'is-added' : ''}`}
                          aria-label={isAdded ? `Unfollow ${item.tag}` : `Follow ${item.tag}`}
                          onClick={() => toggleFollowTopic(item.tag)}
                        >
                          {isAdded ? <Check size={16} /> : <Plus size={16} />}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Tags Modal */}
      {showTagsModal && (
        <div
          className="rf-cn-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Add tags"
          onClick={() => {
            setShowTagsModal(false);
            setTagDropdownOpen(false);
          }}
        >
          <div className="rf-cn-tags-modal" onClick={e => e.stopPropagation()}>
            <div className="rf-cn-tags-modal-head">
              <h2 className="rf-cn-tags-modal-title">Add tags</h2>
              <button
                type="button"
                className="rf-cn-tags-close"
                aria-label="Close modal"
                onClick={() => {
                  setShowTagsModal(false);
                  setTagDropdownOpen(false);
                }}
              >
                <X size={19} />
              </button>
            </div>

            <div className="rf-cn-tags-picker" ref={tagPickerWrapRef}>
              <div className="rf-cn-tags-combo">
                <div
                  className={`rf-cn-tags-field ${tagDropdownOpen ? 'is-open' : ''}`}
                  onClick={() => {
                    setTagDropdownOpen(true);
                    tagModalInputRef.current?.focus();
                  }}
                >
                  <div className="rf-cn-tags-field-inner">
                    {pendingTags.map(tag => (
                      <span key={tag} className="rf-cn-tags-pill">
                        <span>{tag}</span>
                        <button
                          type="button"
                          className="rf-cn-tags-pill-rm"
                          aria-label={`Remove ${tag}`}
                          onClick={e => {
                            e.stopPropagation();
                            togglePendingTag(tag);
                          }}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                    <input
                      ref={tagModalInputRef}
                      type="text"
                      className="rf-cn-tags-field-input rf-bare-input"
                      placeholder={
                        pendingTags.length === 0
                          ? 'Add tags to your post'
                          : pendingTags.length < 3
                            ? 'Add another tag'
                            : ''
                      }
                      value={tagInputVal}
                      disabled={pendingTags.length >= 3}
                      onChange={e => {
                        setTagInputVal(e.target.value);
                        setTagDropdownOpen(true);
                      }}
                      onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ',') {
                          e.preventDefault();
                          addPendingTag(tagInputVal);
                        } else if (e.key === 'Backspace' && !tagInputVal && pendingTags.length > 0) {
                          setPendingTags(prev => prev.slice(0, -1));
                        }
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className={`rf-cn-tags-chevron ${tagDropdownOpen ? 'is-open' : ''}`}
                    aria-label="Toggle tag options"
                    aria-expanded={tagDropdownOpen}
                    onClick={e => {
                      e.stopPropagation();
                      setTagDropdownOpen(v => !v);
                    }}
                  >
                    <ChevronDown size={17} />
                  </button>
                </div>

                {tagDropdownOpen && (
                  <div className="rf-cn-tags-dropdown" role="listbox" aria-label="Suggested for you">
                    <div className="rf-cn-tags-dropdown-label">
                      {tagInputVal.replace(/^#+/, '').trim() ? 'Matching tags' : 'Suggested for you'}
                    </div>

                    {tagInputVal.replace(/^#+/, '').trim() &&
                      !availableTagOptions.some(
                        t => t.toLowerCase() === tagInputVal.replace(/^#+/, '').trim().toLowerCase()
                      ) &&
                      pendingTags.length < 3 && (
                        <button
                          type="button"
                          className="rf-cn-tags-option is-create"
                          onClick={() => addPendingTag(tagInputVal)}
                        >
                          <span>+ Add {tagInputVal.replace(/^#+/, '').trim()}</span>
                        </button>
                      )}

                    {availableTagOptions.length === 0 && !tagInputVal.trim() ? (
                      <div className="rf-cn-tags-empty">No suggested tags found.</div>
                    ) : (
                      availableTagOptions.map(tag => {
                        const selected = pendingTags.some(t => t.toLowerCase() === tag.toLowerCase());
                        const disabledOption = !selected && pendingTags.length >= 3;
                        return (
                          <button
                            key={tag}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            disabled={disabledOption}
                            className={`rf-cn-tags-option ${selected ? 'is-selected' : ''}`}
                            onClick={() => togglePendingTag(tag)}
                          >
                            <span>{tag}</span>
                            {selected && <Check size={15} />}
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              <div className="rf-cn-tags-counter">{pendingTags.length}/3</div>
            </div>

            <div className="rf-cn-tags-modal-foot">
              <button
                type="button"
                className="rf-cn-tags-save-btn"
                disabled={pendingTags.length === 0 && draftTags.length === 0}
                onClick={handleSaveTags}
              >
                Save tags
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Challenges Modal */}
      {showChallengesModal && (
        <div
          className="rf-cn-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Connect challenges"
          onClick={() => setShowChallengesModal(false)}
        >
          <div className="rf-cn-modal" onClick={e => e.stopPropagation()}>
            <div className="rf-cn-section-head">
              <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>
                Active Challenges
              </h2>
              <button
                type="button"
                className="rf-cn-icon-ghost"
                aria-label="Close modal"
                onClick={() => setShowChallengesModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            {CHALLENGES_LIST.map(ch => (
              <div
                key={ch.id}
                style={{
                  border: '1px solid var(--rf-navy-border)',
                  borderRadius: 14,
                  padding: '0.9rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                }}
              >
                <div className="rf-cn-section-head">
                  <div className="rf-cn-challenge-left">
                    <span className="rf-cn-challenge-logo">{ch.badge}</span>
                    <div>
                      <div className="rf-cn-challenge-name">{ch.title}</div>
                      <div className="rf-cn-challenge-sub">
                        {ch.prize} · {ch.status}
                      </div>
                    </div>
                  </div>
                  <span className="rf-cn-avatar-stack">
                    {ch.avatars.map((av, idx) => (
                      <img key={idx} src={av} alt="" />
                    ))}
                  </span>
                </div>
                <p className="rf-cn-trending-desc" style={{ margin: 0 }}>
                  {ch.desc}
                </p>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="rf-cn-post-btn"
                    style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem' }}
                    onClick={() => startChallengeEntry(ch.tag)}
                  >
                    Submit entry
                  </button>
                  <button
                    type="button"
                    className="rf-cn-util-pill"
                    style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}
                    onClick={() => {
                      setSelectedTag(ch.tag);
                      setShowChallengesModal(false);
                    }}
                  >
                    Filter submissions
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Portfolio Link Import Modal */}
      {showPortfolioImportModal && (
        <div
          className="rf-cn-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Import portfolio link"
          onClick={() => setShowPortfolioImportModal(false)}
        >
          <div className="rf-cn-modal" onClick={e => e.stopPropagation()}>
            <div className="rf-cn-section-head">
              <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                Import your portfolio
              </h2>
              <button
                type="button"
                className="rf-cn-icon-ghost"
                aria-label="Close modal"
                onClick={() => setShowPortfolioImportModal(false)}
              >
                <X size={18} />
              </button>
            </div>
            <p className="rf-cn-trending-desc" style={{ margin: '0.25rem 0 0.85rem' }}>
              Paste a public portfolio URL (GitHub, Behance, Dribbble, or personal site) to attach your work to challenge entries.
            </p>
            <form
              onSubmit={e => {
                e.preventDefault();
                const trimmed = portfolioLinkDraft.trim();
                const isValidPublicUrl =
                  /^https:\/\/[^\s.]+\.[^\s]+/i.test(trimmed) &&
                  !/localhost|127\.0\.0\.1/i.test(trimmed);
                if (!isValidPublicUrl) {
                  setPortfolioImportFailed(true);
                  setDismissedPortfolioBanner(false);
                  setShowPortfolioImportModal(false);
                  showToast(
                    'Import unsuccessful',
                    "We couldn't import that portfolio link. Check that it is a public https:// URL.",
                    'WARNING'
                  );
                  return;
                }
                localStorage.setItem('refeir_imported_portfolio', trimmed);
                setImportedPortfolioUrl(trimmed);
                setPortfolioImportFailed(false);
                setDismissedPortfolioBanner(true);
                setShowPortfolioImportModal(false);
                showToast('Portfolio Linked!', 'Your public portfolio is ready for challenge submissions.', 'SUCCESS');
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
            >
              <input
                type="url"
                required
                className="rf-input"
                placeholder="https://yourportfolio.com"
                value={portfolioLinkDraft}
                onChange={e => setPortfolioLinkDraft(e.target.value)}
                style={{
                  padding: '0.65rem 0.85rem',
                  borderRadius: '10px',
                  border: '1px solid var(--rf-navy-border)',
                  fontSize: '0.9rem',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="rf-cn-util-pill"
                  onClick={() => setShowPortfolioImportModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="rf-cn-post-btn">
                  Import portfolio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Lightbox */}
      {lightboxImage && (
        <div
          className="rf-cn-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="rf-cn-modal"
            style={{ width: 'min(760px, calc(100vw - 1rem))', padding: '0.75rem' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="rf-cn-section-head">
              <span className="rf-cn-kicker">Preview</span>
              <button
                type="button"
                className="rf-cn-icon-ghost"
                aria-label="Close preview"
                onClick={() => setLightboxImage(null)}
              >
                <X size={18} />
              </button>
            </div>
            <img
              src={lightboxImage}
              alt="Full preview"
              style={{
                width: '100%',
                maxHeight: '72vh',
                objectFit: 'contain',
                borderRadius: 12,
                display: 'block',
              }}
            />
          </div>
        </div>
      )}

      {/* Upload / My Gallery Media Picker Modal */}
      {mediaModalTarget && (
        <div
          className="rf-cn-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Upload or select media"
          onClick={() => setMediaModalTarget(null)}
        >
          <div className="rf-cn-media-modal" onClick={e => e.stopPropagation()}>
            <div className="rf-cn-media-modal-head">
              <div className="rf-cn-media-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mediaModalTab === 'UPLOAD'}
                  className={`rf-cn-media-tab ${mediaModalTab === 'UPLOAD' ? 'is-active' : ''}`}
                  onClick={() => setMediaModalTab('UPLOAD')}
                >
                  Upload
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mediaModalTab === 'GALLERY'}
                  className={`rf-cn-media-tab ${mediaModalTab === 'GALLERY' ? 'is-active' : ''}`}
                  onClick={() => setMediaModalTab('GALLERY')}
                >
                  My gallery
                </button>
              </div>
              <button
                type="button"
                className="rf-cn-tags-close"
                aria-label="Close media dialog"
                onClick={() => setMediaModalTarget(null)}
              >
                <X size={18} />
              </button>
            </div>

            {mediaModalTab === 'UPLOAD' ? (
              <div
                role="button"
                tabIndex={0}
                className={`rf-cn-media-upload-box ${mediaModalDragging ? 'is-dragover' : ''}`}
                onClick={() => {
                  if (mediaModalTarget === 'COMBAT_A') combatInputARef.current?.click();
                  else if (mediaModalTarget === 'COMBAT_B') combatInputBRef.current?.click();
                  else fileInputRef.current?.click();
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    if (mediaModalTarget === 'COMBAT_A') combatInputARef.current?.click();
                    else if (mediaModalTarget === 'COMBAT_B') combatInputBRef.current?.click();
                    else fileInputRef.current?.click();
                  }
                }}
                onDragOver={e => {
                  e.preventDefault();
                  setMediaModalDragging(true);
                }}
                onDragLeave={() => setMediaModalDragging(false)}
                onDrop={e => {
                  e.preventDefault();
                  setMediaModalDragging(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f && mediaModalTarget) processMediaFile(f, mediaModalTarget);
                }}
              >
                <ImageIcon size={24} />
                <p className="rf-cn-media-upload-title">
                  Upload a new image, video, or{' '}
                  <span style={{ textDecoration: 'underline', fontWeight: 600 }}>browse</span>
                </p>
                <p className="rf-cn-media-upload-sub">
                  Choose an image (png, jpg, gif) or video (mp4) in a 4:3, 5:4, 9:16, or 16:9
                  aspect ratio.
                </p>
                <p className="rf-cn-media-upload-limit">Max 500MB.</p>
              </div>
            ) : (
              <>
                <div className="rf-cn-gallery-grid">
                  {myGalleryItems.map((src, idx) => {
                    const checked = selectedGalleryUrl === src;
                    return (
                      <button
                        key={`${src}-${idx}`}
                        type="button"
                        className={`rf-cn-gallery-card ${checked ? 'is-selected' : ''}`}
                        onClick={() => setSelectedGalleryUrl(prev => (prev === src ? null : src))}
                        aria-pressed={checked}
                      >
                        <img src={src} alt={`Gallery item ${idx + 1}`} />
                        <span className="rf-cn-gallery-check" aria-hidden="true">
                          {checked && <Check size={13} strokeWidth={2.5} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="rf-cn-media-modal-foot">
                  <button
                    type="button"
                    className="rf-cn-tags-save-btn"
                    disabled={!selectedGalleryUrl}
                    onClick={() => {
                      if (selectedGalleryUrl && mediaModalTarget) {
                        applyMediaUrlToTarget(mediaModalTarget, selectedGalleryUrl, false);
                      }
                    }}
                  >
                    Add
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
