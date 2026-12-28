import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Briefcase,
  Compass,
  Building2,
  ShieldCheck,
  Zap,
  TrendingUp,
  Award,
  Users,
  Rocket,
  FileText,
  Clock,
  Lock,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { RefeirProModal } from '../components/common/RefeirProModal';
import '../styles/pricing.css';

interface PricingPageProps {
  onNavigate: (path: string) => void;
}

type Role = 'SCOUT' | 'TALENT' | 'CLIENT';

interface RoleTierCard {
  name: string;
  desc: string;
  cta: string;
  lead: string;
  features: string[];
  priceBig: string;
  priceUnit: string;
  example?: string;
  popular?: boolean;
  isPro: boolean;
  actionType: 'NAVIGATE' | 'PRO_MODAL';
  path?: string;
}

interface RoleDeckConfig {
  label: string;
  headline: string;
  subtitle: string;
  altPrompt: string;
  altLinkLabel: string;
  altTarget: Role;
  cards: [RoleTierCard, RoleTierCard];
}

const ROLE_PRICING_DECKS: Record<Role, RoleDeckConfig> = {
  CLIENT: {
    label: 'Clients',
    headline: 'Flexible pricing that scales with your business',
    subtitle:
      "Access scout-vetted African talent for one-time milestones or ongoing projects. It's free to get started—pay only when you fund escrow.",
    altPrompt: 'Looking to work or refer?',
    altLinkLabel: 'Join as talent',
    altTarget: 'TALENT',
    cards: [
      {
        name: 'Free',
        desc: 'Hire for occasional, project-based work',
        cta: 'Get started for free',
        lead: 'Free includes:',
        features: [
          'Marketplace access—vetted talent across Africa',
          'Talent profiles—portfolios, ratings, and work history',
          'Hiring tools—proposals, referrals, and milestone terms',
          'Project workspace—messages, deliverables, and status',
          'Trust Vault escrow—only pay for approved milestones',
        ],
        priceBig: '5%',
        priceUnit: 'escrow protection fee',
        example: 'For example, a $100 milestone costs $105 in total with zero monthly retainer.',
        isPro: false,
        actionType: 'NAVIGATE',
        path: '/marketplace',
      },
      {
        name: 'Business Pro',
        desc: 'Hire for complex, ongoing work at scale',
        cta: 'Get started with Pro',
        lead: 'Everything in Free, plus:',
        popular: true,
        features: [
          'Curated shortlists—scout-vetted talent in 24–48 hours',
          'Expert-Vetted talent—priority access to top African specialists',
          'Refrica AI hiring—automated scopes and brief matching',
          'Consolidated multi-currency billing (USD, NGN, KES, GHS)',
          'Zero dispute administration fees on Trust Vault',
        ],
        priceBig: '$49',
        priceUnit: '/ month · 5% escrow fee',
        example: 'Unlock team seats, priority mediation, and curated scout shortlists.',
        isPro: true,
        actionType: 'PRO_MODAL',
      },
    ],
  },
  TALENT: {
    label: 'Talent',
    headline: 'Grow your freelance business your way',
    subtitle:
      'Find jobs, win more clients through trusted referrals, and get paid reliably via Trust Vault—start free, upgrade plans when you’re ready.',
    altPrompt: 'Looking to hire?',
    altLinkLabel: 'Join as a client',
    altTarget: 'CLIENT',
    cards: [
      {
        name: 'Free',
        desc: 'Best for talent getting started on Refeir',
        cta: 'Get started today',
        lead: 'Free includes:',
        features: [
          'Find opportunities fast—open projects updated in real time',
          'Showcase your portfolio—highlight your best work to win clients',
          'All-in-one workspace—manage proposals, messages, and milestones',
          'Trust Vault protection—get paid reliably for approved work',
          'Keep 95% on direct project proposals and 90% on scout referrals',
        ],
        priceBig: '$0',
        priceUnit: '/ month',
        isPro: false,
        actionType: 'NAVIGATE',
        path: '/dashboard/talent',
      },
      {
        name: 'Talent Pro',
        desc: 'Perfect for experts ready to grow their business',
        cta: 'Get started today',
        lead: 'Everything in Free, plus:',
        popular: true,
        features: [
          'Get 50 Refeir Credits each month—apply to more projects',
          'Receive personalized job alerts—discover relevant briefs faster',
          'Unlock profile & proposal analytics—see who viewed your services',
          'Pay 0% platform fee on direct client invitations',
          'Featured placement in client search results across Africa',
        ],
        priceBig: '$19.99',
        priceUnit: '/ month',
        isPro: true,
        actionType: 'PRO_MODAL',
      },
    ],
  },
  SCOUT: {
    label: 'Scouts',
    headline: 'Earn reliably from your trusted network',
    subtitle:
      'Refer vetted African professionals to live client briefs and earn 10% on every approved milestone—start free, upgrade when you scale.',
    altPrompt: 'Looking to hire?',
    altLinkLabel: 'Join as a client',
    altTarget: 'CLIENT',
    cards: [
      {
        name: 'Free',
        desc: 'Best for scouts starting to refer talent',
        cta: 'Get started today',
        lead: 'Free includes:',
        features: [
          'Earn 10% commission on every approved milestone',
          '0% platform fee on standard referral rates up to 10%',
          'Shareable referral links with automatic attribution',
          'Automatic Trust Vault payout on milestone approval',
          'Multi-currency withdrawals in USD, NGN, KES, or GHS',
        ],
        priceBig: '$0',
        priceUnit: '/ month',
        example: '2% Airfee applies only to custom referral rates above 10%.',
        isPro: false,
        actionType: 'NAVIGATE',
        path: '/dashboard/scout',
      },
      {
        name: 'Scout Pro',
        desc: 'Built for active scouts & talent connectors',
        cta: 'Get started today',
        lead: 'Everything in Free, plus:',
        popular: true,
        features: [
          'Monthly Airfee waiver tokens—keep more on custom referral rates',
          'Refrica AI matching—pair top talent to open briefs faster',
          'Link telemetry & conversion analytics on every referral',
          'Priority referral review and faster escrow payout speed',
          'Verified Scout Pro badge on your public profile',
        ],
        priceBig: '$14.99',
        priceUnit: '/ month',
        isPro: true,
        actionType: 'PRO_MODAL',
      },
    ],
  },
};

interface KeyFeatureRow {
  label: string;
  desc: string;
  free: boolean | string;
  pro: boolean | string;
  freeInfo?: string;
}

interface KeyFeatureGroup {
  title: string;
  rows: KeyFeatureRow[];
}

interface RoleComparisonConfig {
  freeName: string;
  freePrice: string;
  proName: string;
  proPrice: string;
  groups: KeyFeatureGroup[];
}

const KEY_FEATURES_BY_ROLE: Record<Role, RoleComparisonConfig> = {
  CLIENT: {
    freeName: 'Free',
    freePrice: '5% escrow fee',
    proName: 'Business Pro',
    proPrice: '$49 / month · 5% escrow fee',
    groups: [
      {
        title: 'Discover trusted talent',
        rows: [
          { label: 'Access to Refeir’s Pan-African marketplace', desc: 'Browse vetted professionals across 54 African countries ready for milestone-based work.', free: true, pro: true },
          { label: 'ID-verified talent only', desc: 'Every talent profile completes government ID and identity checks before accepting escrow contracts.', free: true, pro: true },
          { label: 'Verified reviews and work history', desc: 'Inspect real milestone completion ratings, client testimonials, and verified project portfolios.', free: true, pro: true },
          { label: 'Easily filter to top specialists', desc: 'Filter talent by skill category, country hub, rate range, availability, and verified tier.', free: true, pro: true },
          { label: 'Expert-Vetted talent', desc: 'Priority access to the top vetted specialists screened for complex, high-trust deliverables.', free: false, pro: true },
        ],
      },
      {
        title: 'Move faster with built-in AI',
        rows: [
          { label: 'Guided project brief creation', desc: 'Turn a short idea into a structured milestone brief with clear scope and budgets.', free: true, pro: true },
          { label: 'Automatically invite top candidates to apply', desc: 'Refrica AI matches and notifies relevant vetted talent as soon as your brief goes live.', free: false, pro: true },
          { label: 'Curated shortlists of top candidates', desc: 'Receive scout-vetted shortlists delivered in 24–48 hours tailored to your project requirements.', free: 'Limited access', pro: 'Unlimited access' },
          { label: 'Summarized talent work and milestone logs', desc: 'Digest weekly deliverables, progress updates, and payout history cleanly in one place.', free: 'Limited access', pro: 'Unlimited access' },
        ],
      },
      {
        title: 'Engage the right candidates',
        rows: [
          { label: 'Talent invites per project post', desc: 'Directly invite verified professionals to review and submit proposals on your open brief.', free: '30', pro: '60' },
          { label: 'Direct messages', desc: 'Start conversations with vetted specialists before funding a milestone contract.', free: '5 per day*', pro: '15 per day*' },
          { label: 'Direct contracts', desc: 'Send protected milestone offers directly to talent you already know or worked with.', free: true, pro: true },
        ],
      },
      {
        title: 'Collaborate and hire',
        rows: [
          { label: 'Message, share files, and voice or video call', desc: 'Coordinate deliverables, feedback, and kickoffs inside your Refeir project workspace.', free: true, pro: true },
          { label: 'Built-in milestone tracking tools', desc: 'Track funded milestones, revision windows, and approval status from kickoff to payout.', free: true, pro: true },
          { label: 'Automatic team enrollment with company email', desc: 'Connect your company domain so teammates automatically join your hiring workspace.', free: false, pro: true },
          { label: 'Admin access for multiple users', desc: 'Assign hiring managers, approvers, and finance admins with clear role permissions.', free: false, pro: true },
          { label: 'Advanced team management and permissions', desc: 'Control project visibility, spending approvals, and workspace governance across departments.', free: false, pro: true },
        ],
      },
      {
        title: 'Manage and pay',
        rows: [
          { label: 'Trust Vault escrow protection', desc: 'Funds are locked safely until you inspect and approve each milestone deliverable.', free: true, pro: true },
          { label: 'Payment protection and dispute resolution', desc: 'Structured mediation ensures fair outcomes if a deliverable ever needs review.', free: true, pro: true },
          { label: 'Operational and financial reporting', desc: 'Export milestone receipts, invoices, and multi-currency spend summaries anytime.', free: true, pro: true },
          { label: 'Manage & pay multiple contracts in bulk', desc: 'Approve milestones and settle multi-talent batches in a single consolidated checkout.', free: false, pro: true },
          { label: 'Zero dispute administration fees', desc: 'Priority Trust Vault dispute handling with no administration fee for Business Pro teams.', free: false, pro: true },
          { label: 'Consolidated multi-currency billing', desc: 'Manage invoices cleanly across USD, NGN, KES, and GHS from one central ledger.', free: false, pro: true },
        ],
      },
      {
        title: 'Receive support',
        rows: [
          { label: 'Customer support access', desc: 'Fast help from our Trust & Safety and operations team whenever you need assistance.', free: true, pro: 'Premium access' },
          { label: 'API integration access', desc: 'Connect Refeir hiring workflows and milestone reporting with your internal tools.', free: true, pro: true },
        ],
      },
    ],
  },
  TALENT: {
    freeName: 'Free',
    freePrice: '$0 / month',
    proName: 'Talent Pro',
    proPrice: '$19.99 / month',
    groups: [
      {
        title: 'Connect with clients',
        rows: [
          { label: 'Monthly Refeir Credits', desc: 'Credits used to apply to open client briefs and boost visibility in competitive categories.', free: '0', freeInfo: 'Free accounts can purchase Credits anytime as needed.', pro: '50' },
          { label: 'Additional Credits cost', desc: 'Pay-as-you-go pricing whenever you need extra Refeir Credits beyond your monthly grant.', free: '$0.15', pro: '$0.15' },
          { label: 'Direct Contracts rate', desc: 'Platform fee charged when you invite and invoice your own clients through Refeir Trust Vault.', free: '5%', pro: '0%' },
          { label: 'Offer paid consultations', desc: 'Let clients book paid 1-on-1 discovery or advisory sessions directly from your profile.', free: true, pro: true },
        ],
      },
      {
        title: 'Discover and win opportunities',
        rows: [
          { label: 'Access to Refrica AI', desc: 'Use Refrica AI to polish proposals, scope milestones, and match relevant client briefs faster.', free: 'Limited', pro: 'Unlimited' },
          { label: 'Easily filter to relevant jobs', desc: 'Filter live projects by skill, budget range, currency, region, and scout-referred tags.', free: true, pro: true },
          { label: 'Get insights on your competition', desc: 'See proposal activity, typical bid ranges, and audience analytics to refine your pitch.', free: false, pro: true },
          { label: 'Save jobs for later', desc: 'Bookmark promising briefs and review them when you are ready to apply.', free: true, pro: true },
          { label: 'Personalized job alerts', desc: 'Get instant alerts the moment high-fit client briefs match your skills and rate.', free: false, pro: true },
          { label: 'Boost your proposal visibility', desc: 'Stand out at the top of client shortlists when applying to high-demand projects.', free: true, pro: true },
        ],
      },
      {
        title: 'Optimize your profile',
        rows: [
          { label: 'Showcase your portfolio', desc: 'Display case studies, live demos, and verified milestone outcomes on your public profile.', free: true, pro: true },
          { label: 'Boost your profile', desc: 'Appear higher in search results when clients and scouts look for your specialty.', free: true, pro: true },
          { label: 'Availability badge', desc: 'Signal immediately to clients and scouts when you are open for new projects.', free: true, pro: true },
          { label: 'Always active profile', desc: 'Keep your profile visible in client search even during breaks between active contracts.', free: false, pro: true },
          { label: 'Keep your earnings private', desc: 'Choose to hide individual milestone totals from your public profile view.', free: false, pro: true },
          { label: 'Custom profile URL', desc: 'Claim a clean, shareable Refeir handle to link from LinkedIn, resumes, and portfolios.', free: false, pro: true },
        ],
      },
      {
        title: 'Payments and support',
        rows: [
          { label: 'Easily withdraw earnings', desc: 'Withdraw approved payouts in USD, NGN, KES, or GHS directly to your local bank or wallet.', free: true, pro: true },
          { label: 'Trust Vault protection and dispute resolution', desc: 'Milestone funds are locked before work starts so you are always paid for approved work.', free: true, pro: true },
          { label: 'Know when a client’s payment method is verified', desc: 'Spot verified clients instantly before investing time in a proposal.', free: true, pro: true },
          { label: 'Support access', desc: 'Priority Trust & Safety assistance and faster payout support for Pro talent.', free: false, pro: true },
        ],
      },
    ],
  },
  SCOUT: {
    freeName: 'Free',
    freePrice: '$0 / month',
    proName: 'Scout Pro',
    proPrice: '$14.99 / month',
    groups: [
      {
        title: 'Refer and earn',
        rows: [
          { label: 'Standard referral commission', desc: 'Earn automatically on every milestone delivered by talent you successfully refer.', free: '10%', pro: '10%' },
          { label: 'Platform fee on standard referrals', desc: 'Standard referrals up to 10% carry zero platform deduction on your scout earnings.', free: '0%', pro: '0%' },
          { label: 'Monthly Airfee waiver tokens', desc: 'Waive the 2% Airfee on custom referral rates above 10% each month.', free: '0', freeInfo: 'Free scouts pay 2% Airfee only on custom rates above 10%.', pro: '5' },
          { label: 'Custom referral rate support', desc: 'Negotiate custom introduction percentages directly on high-value enterprise briefs.', free: true, pro: true },
        ],
      },
      {
        title: 'Match faster with Refrica AI',
        rows: [
          { label: 'Access to Refrica AI', desc: 'Draft sharp introductions and pair the right talent from your roster to live briefs.', free: 'Limited', pro: 'Unlimited' },
          { label: 'Automated talent-to-brief matching', desc: 'Surface the strongest matches from your network as soon as a client posts a role.', free: false, pro: true },
          { label: 'Priority dispatch for Refeir Desk briefs', desc: 'Get early access to curated hiring briefs seeking fast scout-vetted shortlists.', free: false, pro: true },
          { label: 'Saved talent rosters', desc: 'Organize trusted engineers, designers, and marketers into shareable shortlists.', free: true, pro: true },
        ],
      },
      {
        title: 'Analytics and visibility',
        rows: [
          { label: 'Link telemetry & click tracking', desc: 'Track clicks, sign-ups, and attribution across your shareable referral links.', free: 'Basic', pro: 'Full' },
          { label: 'Conversion & payout analytics', desc: 'Monitor which skills, channels, and client hubs deliver your highest commission yields.', free: false, pro: true },
          { label: 'Verified Scout Pro badge', desc: 'Build instant trust with clients and talent using your verified Scout Pro credential.', free: false, pro: true },
          { label: 'Featured scout ranking', desc: 'Appear higher in scout directories for clients seeking dedicated sourcing partners.', free: false, pro: true },
        ],
      },
      {
        title: 'Payments and support',
        rows: [
          { label: 'Automatic Trust Vault escrow payouts', desc: 'Your commission releases automatically from escrow the moment a milestone is approved.', free: true, pro: true },
          { label: 'Multi-currency withdrawals', desc: 'Cash out commissions seamlessly in USD, NGN, KES, or GHS.', free: true, pro: true },
          { label: 'Priority referral review & payout speed', desc: 'Expedited verification and settlement for active Scout Pro accounts.', free: false, pro: true },
          { label: 'Support access', desc: 'Direct partner assistance for referral attribution and dispute mediation.', free: false, pro: true },
        ],
      },
    ],
  },
};

interface RefeirOneBenefit {
  icon: React.ReactNode;
  text: string;
}

interface RefeirOneGroup {
  title: string;
  items: RefeirOneBenefit[];
}

interface RefeirOneTier {
  id: string;
  name: string;
  role: Role;
  monthlyUsd: number;
  annualMonthlyUsd: number;
  popular?: boolean;
  cta: string;
  note: string;
  lead: string;
  groups: RefeirOneGroup[];
}

const REFEIR_ONE_TIERS: RefeirOneTier[] = [
  {
    id: 'one-pro',
    name: 'One Pro',
    role: 'SCOUT',
    monthlyUsd: 7,
    annualMonthlyUsd: 5.5,
    cta: 'Get One Pro',
    note: 'Includes Talent & Scout starter Pro access',
    lead: 'Our introductory Pro plan:',
    groups: [
      {
        title: 'Marketplace Benefits',
        items: [
          { icon: <Award size={15} />, text: 'Verified Refeir One badge on profile' },
          { icon: <TrendingUp size={15} />, text: 'Higher ranking in Talent & Service search' },
          { icon: <Zap size={15} />, text: '15 bonus Refeir Credits every month' },
          { icon: <Briefcase size={15} />, text: 'Custom profile handle & portfolio showcase' },
        ],
      },
      {
        title: 'Scout & Analytics Benefits',
        items: [
          { icon: <Compass size={15} />, text: '2 Airfee waiver tokens per month' },
          { icon: <FileText size={15} />, text: 'Core link telemetry & click tracking' },
        ],
      },
    ],
  },
  {
    id: 'one-premium',
    name: 'One Premium',
    role: 'TALENT',
    monthlyUsd: 25,
    annualMonthlyUsd: 20,
    popular: true,
    cta: 'Get One Premium',
    note: 'Unlocks Talent Pro + Scout Pro + Refrica AI',
    lead: 'Everything in One Pro, and:',
    groups: [
      {
        title: 'Talent & Agency Benefits',
        items: [
          { icon: <Rocket size={15} />, text: 'Featured placement in client search results' },
          { icon: <Users size={15} />, text: 'Profile Viewers & Service Impression Analytics' },
          { icon: <Zap size={15} />, text: '50 bonus Refeir Credits every month' },
          { icon: <Clock size={15} />, text: 'Priority dispatch for Refeir Desk briefs' },
        ],
      },
      {
        title: 'Scout & Refrica AI Benefits',
        items: [
          { icon: <Compass size={15} />, text: '5 Airfee waiver tokens per month' },
          { icon: <TrendingUp size={15} />, text: 'Refrica AI proposal & brief matching assistant' },
          { icon: <Check size={15} />, text: 'Priority referral review & payout speed' },
        ],
      },
    ],
  },
  {
    id: 'one-super',
    name: 'One Super',
    role: 'CLIENT',
    monthlyUsd: 49,
    annualMonthlyUsd: 39,
    cta: 'Get One Super',
    note: 'Full Talent, Scout, Agency & Client Pro access',
    lead: 'Everything in One Premium, and:',
    groups: [
      {
        title: 'Multi-Role & Client Benefits',
        items: [
          { icon: <Building2 size={15} />, text: 'Switch seamlessly across Talent, Scout, Agency & Client' },
          { icon: <Clock size={15} />, text: 'Refeir Desk Pro: 24-hour curated talent shortlists' },
          { icon: <ShieldCheck size={15} />, text: 'Zero dispute administration fees on Trust Vault' },
          { icon: <Users size={15} />, text: 'Team seats & agency client roster management' },
        ],
      },
      {
        title: 'AI & Priority Benefits',
        items: [
          { icon: <Rocket size={15} />, text: 'Unlimited Refrica AI scopes & pitch drafts' },
          { icon: <TrendingUp size={15} />, text: 'Real-time audience & conversion funnel insights' },
        ],
      },
    ],
  },
  {
    id: 'one-ultra',
    name: 'One Ultra',
    role: 'CLIENT',
    monthlyUsd: 99,
    annualMonthlyUsd: 79,
    cta: 'Get One Ultra',
    note: 'Enterprise multi-seat & concierge access',
    lead: 'Everything in One Super, and:',
    groups: [
      {
        title: 'Enterprise & Concierge Benefits',
        items: [
          { icon: <Award size={15} />, text: 'Dedicated hiring & scouting partner' },
          { icon: <Lock size={15} />, text: 'Custom NDA, IP & consolidated Trust Vault invoicing' },
          { icon: <Rocket size={15} />, text: 'Earliest access to new Refeir & Refrica AI tools' },
          { icon: <ShieldCheck size={15} />, text: 'VIP 2-hour Trust & Safety and payout support' },
        ],
      },
    ],
  },
];

interface FaqEntry {
  q: string;
  preview: React.ReactNode;
  more?: React.ReactNode;
}

const buildFaqs = (onNavigate: (path: string) => void): FaqEntry[] => [
  {
    q: 'What does Refeir cost for clients?',
    preview: (
      <>
        Joining Refeir and posting projects is free. You only pay a small fee when you fund a
        milestone and pay talent through{' '}
        <button type="button" className="rf-pr-faq-inline-link" onClick={() => onNavigate('/help')}>
          escrow
        </button>
        .
      </>
    ),
    more: (
      <>
        <p>
          For example, if a project costs $100, clients on the Free plan pay a 5% marketplace fee,
          for a total of $105. Funds stay protected until you approve the work.
        </p>
        <p>
          Clients on the Business Pro plan pay a flat monthly subscription to unlock priority
          shortlists, team hiring tools, and dedicated support—with no surprise charges when you
          start a project.
        </p>
      </>
    ),
  },
  {
    q: 'How is the client service fee calculated?',
    preview: (
      <>
        On the{' '}
        <button
          type="button"
          className="rf-pr-faq-inline-link"
          onClick={() => document.getElementById('rf-pr-plans')?.scrollIntoView({ behavior: 'smooth' })}
        >
          Free
        </button>{' '}
        plan, you pay a 5% marketplace fee on every milestone you fund for vetted talent, whether
        the hire came through a scout referral, a direct invite, or a proposal.
      </>
    ),
    more: (
      <p>
        On the{' '}
        <button
          type="button"
          className="rf-pr-faq-inline-link"
          onClick={() => document.getElementById('rf-pr-plans')?.scrollIntoView({ behavior: 'smooth' })}
        >
          Business Pro
        </button>{' '}
        plan, your monthly membership covers advanced hiring controls, multi-member workspace
        access, and faster matching while keeping milestone billing simple and upfront.
      </p>
    ),
  },
  {
    q: 'When do I pay a client service fee?',
    preview: (
      <>
        For both Free and Business Pro plans, you only pay a fee when you fund a milestone. Your
        saved{' '}
        <button
          type="button"
          className="rf-pr-faq-inline-link"
          onClick={() => onNavigate('/settings?tab=billing')}
        >
          billing method
        </button>{' '}
        is charged only when you approve and fund a payment.
      </>
    ),
    more: (
      <p>
        Browsing profiles, reviewing scout referrals, posting jobs, and chatting with talent are
        always free. Pro plan subscriptions bill once every 30 days and can be canceled anytime.
      </p>
    ),
  },
  {
    q: 'Can I change my plan later on?',
    preview: (
      <>
        Yes. You can upgrade your account from Free to Pro at any time. There are no penalties or
        lock-in periods for switching plans.
      </>
    ),
    more: (
      <p>
        Pro plans run on a 30-day cycle. If you downgrade back to Free, your Pro features stay
        active until the end of your current billing cycle. You can manage your plan anytime under{' '}
        <button
          type="button"
          className="rf-pr-faq-inline-link"
          onClick={() => onNavigate('/settings?tab=membership')}
        >
          Settings / membership
        </button>
        .
      </p>
    ),
  },
  {
    q: 'What payment methods do you accept?',
    preview: (
      <>
        To see which payment options are available to you, visit your{' '}
        <button
          type="button"
          className="rf-pr-faq-inline-link"
          onClick={() => onNavigate('/settings?tab=billing')}
        >
          profile settings
        </button>
        . Note: Based on your country, your options may vary. Learn more about{' '}
        <button type="button" className="rf-pr-faq-inline-link" onClick={() => onNavigate('/help')}>
          billing methods
        </button>
        .
      </>
    ),
  },
  {
    q: 'Are there any other fees?',
    preview: (
      <>
        Both Free and Business Pro plans have no upfront cost to join and no hidden fee for
        browsing, shortlisting, or messaging talent.
      </>
    ),
    more: (
      <>
        <p>
          When a scout refers talent to a project, the scout earns 10% of the milestone value once
          approved. That comes out of the milestone payout—not as an extra charge on your bill.
        </p>
        <p>
          If talent wins a project directly through their own proposal (without a scout), they keep
          95% of the milestone and Refeir keeps a 5% platform fee. For direct hires without a scout,
          talent receives 90% and Refeir retains 10%.
        </p>
      </>
    ),
  },
  {
    q: 'How does escrow payout release work?',
    preview: (
      <>
        Every milestone is funded upfront and held safely in Refeir escrow while work is in
        progress. Nobody gets paid until the deliverable is ready and approved.
      </>
    ),
    more: (
      <>
        <p>Once you approve a completed milestone:</p>
        <ul className="rf-pr-faq-list">
          <li>The talent receives their payout straight to their Refeir wallet.</li>
          <li>The referring scout (if there is one) earns their 10% commission automatically.</li>
          <li>If something looks off, you can request revisions or open a review before releasing funds.</li>
        </ul>
      </>
    ),
  },
  {
    q: 'How does Refeir make money?',
    preview: (
      <>
        Refeir earns from a simple fee on completed milestones—5% for clients—plus optional monthly
        Pro plans for clients, talent, and scouts who want extra tools.
      </>
    ),
    more: (
      <p>
        We only earn when real work gets funded and approved. Posting a job, applying for a
        project, or referring someone you trust is free.
      </p>
    ),
  },
];

export const PricingPage: React.FC<PricingPageProps> = ({ onNavigate }) => {
  const [activePricingRole, setActivePricingRole] = useState<Role>('CLIENT');
  const [showProModal, setShowProModal] = useState(false);
  const [proRole, setProRole] = useState<Role>('TALENT');
  const [expandedFaqs, setExpandedFaqs] = useState<Record<number, boolean>>({});
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'ANNUAL'>('MONTHLY');
  const [oneCarouselIndex, setOneCarouselIndex] = useState<number>(0);

  const [openFeatureKey, setOpenFeatureKey] = useState<string | null>(null);
  const activeDeck = ROLE_PRICING_DECKS[activePricingRole];
  const activeComparison = KEY_FEATURES_BY_ROLE[activePricingRole];

  const openProModalForRole = (role: Role) => {
    setProRole(role);
    setShowProModal(true);
  };

  return (
    <div className="rf-pr-page">
      {/* Pricing Showcase Hero */}
      <section className="rf-pr-showcase-hero">
        <div className="rf-pr-showcase-copy">
          <h1 className="rf-pr-showcase-title">
            Unlock more projects, top talent, and referral rewards
          </h1>
          <p className="rf-pr-showcase-sub">
            Everything you need to hire, refer &amp; get paid
          </p>
          <div className="rf-pr-compare-cta-row">
            <button
              type="button"
              className="rf-pr-compare-cta-btn"
              onClick={() => {
                document.getElementById('rf-pr-plans')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              <span>Compare plans</span>
              <ChevronDown size={24} strokeWidth={2.2} className="rf-pr-compare-cta-icon" />
            </button>
          </div>
        </div>

        <svg
          className="rf-pr-doodle-arrow"
          viewBox="0 0 460 270"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            className="rf-pr-doodle-shaft"
            d="M454 18 C392 14 344 74 300 132 C258 188 232 214 210 192 C190 172 208 140 232 152 C256 164 246 210 198 222 C142 236 78 230 14 222"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray="8 8"
          />
          <path
            d="M32 208 L12 222 L30 238"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="rf-pr-portrait-wrap">
          <div className="rf-pr-portrait-orb" aria-hidden="true" />
          <img
            src="/images/zainab-scout-portrait.png"
            alt="Smiling woman wearing big stylish glasses with arms folded"
            className="rf-pr-portrait-img"
            loading="eager"
          />
          <div className="rf-pr-portrait-fade" aria-hidden="true" />
        </div>
      </section>

      {/* Clean 3-Column Platform Highlights Strip */}
      <section className="rf-pr-stats-strip" aria-label="Refeir pricing highlights">
        <div className="rf-pr-stat-item">
          <div className="rf-pr-stat-value">10%</div>
          <div className="rf-pr-stat-label">scout referral commission</div>
        </div>
        <div className="rf-pr-stat-item">
          <div className="rf-pr-stat-value">100%</div>
          <div className="rf-pr-stat-label">escrow-protected milestones</div>
        </div>
        <div className="rf-pr-stat-item">
          <div className="rf-pr-stat-value">5%</div>
          <div className="rf-pr-stat-label">simple client marketplace fee</div>
        </div>
      </section>

      {/* Segmented Role Switcher + Centered Hero */}
      <section id="rf-pr-plans" className="rf-pr-hero-centered">
        <div className="rf-pr-role-switcher" role="tablist" aria-label="Pricing by role">
          {(['CLIENT', 'TALENT', 'SCOUT'] as Role[]).map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={activePricingRole === r}
              className={`rf-pr-role-tab${activePricingRole === r ? ' is-active' : ''}`}
              onClick={() => setActivePricingRole(r)}
            >
              {ROLE_PRICING_DECKS[r].label}
            </button>
          ))}
        </div>

        <h2 className="rf-pr-title-lg">{activeDeck.headline}</h2>
        <p className="rf-pr-subtitle-centered">{activeDeck.subtitle}</p>
        <p className="rf-pr-alt-link">
          {activeDeck.altPrompt}{' '}
          <button type="button" onClick={() => setActivePricingRole(activeDeck.altTarget)}>
            {activeDeck.altLinkLabel}
          </button>
        </p>
      </section>

      {/* 2-Card Free vs Pro Comparison */}
      <section className="rf-pr-two-wrap">
        {/* Subtle Flat Stepped-Arch Backdrop with Whisper-Soft Diagonal Pattern */}
        <div className="rf-pr-arch-backdrop" aria-hidden="true">
          <svg
            className="rf-pr-arch-svg"
            viewBox="0 0 1440 340"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Soft radial glow concentrated gently behind the gap between the two cards */}
              <radialGradient id="rfPrArchGlow" cx="50%" cy="98%" r="48%" fx="50%" fy="98%">
                <stop offset="0%" stopColor="var(--pr-arch-glow, #E4F2E2)" stopOpacity="0.88" />
                <stop offset="48%" stopColor="var(--pr-arch-mid, #F1F6F1)" stopOpacity="0.58" />
                <stop offset="82%" stopColor="var(--pr-arch-edge, #F7F8F8)" stopOpacity="0.24" />
                <stop offset="100%" stopColor="var(--pr-arch-edge, #F7F8F8)" stopOpacity="0" />
              </radialGradient>

              <pattern
                id="rfPrArchStripes"
                width="16"
                height="16"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(42)"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="16"
                  stroke="var(--pr-arch-stripe, rgba(46, 125, 50, 0.04))"
                  strokeWidth="1"
                />
              </pattern>

              {/* Vertical fade so the top edge dissolves seamlessly into white (never a sharp dome) */}
              <linearGradient id="rfPrArchTopFade" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="white" stopOpacity="0" />
                <stop offset="28%" stopColor="white" stopOpacity="0.35" />
                <stop offset="68%" stopColor="white" stopOpacity="0.92" />
                <stop offset="100%" stopColor="white" stopOpacity="1" />
              </linearGradient>

              <linearGradient id="rfPrArchStrokeFade" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="white" stopOpacity="0" />
                <stop offset="45%" stopColor="white" stopOpacity="0.1" />
                <stop offset="72%" stopColor="white" stopOpacity="0.7" />
                <stop offset="100%" stopColor="white" stopOpacity="0.9" />
              </linearGradient>

              <mask id="rfPrArchFillMask">
                <rect x="0" y="0" width="1440" height="340" fill="url(#rfPrArchTopFade)" />
              </mask>

              <mask id="rfPrArchStrokeMask">
                <rect x="0" y="0" width="1440" height="340" fill="url(#rfPrArchStrokeFade)" />
              </mask>

              <path
                id="rfPrArchShape"
                d="M 0,339 L 0,292 L 70,292 Q 100,292 108,262 Q 116,232 146,232 L 154,232 Q 190,145 340,78 Q 520,10 720,10 Q 920,10 1100,78 Q 1250,145 1286,232 L 1294,232 Q 1324,232 1332,262 Q 1340,292 1370,292 L 1440,292 L 1440,339 Z"
              />
            </defs>

            <use href="#rfPrArchShape" fill="url(#rfPrArchGlow)" mask="url(#rfPrArchFillMask)" />
            <use
              href="#rfPrArchShape"
              fill="url(#rfPrArchStripes)"
              mask="url(#rfPrArchFillMask)"
            />
            <use
              href="#rfPrArchShape"
              fill="none"
              stroke="var(--pr-arch-stroke, rgba(15, 23, 42, 0.065))"
              strokeWidth="1"
              mask="url(#rfPrArchStrokeMask)"
            />
            <line
              x1="0"
              y1="339"
              x2="1440"
              y2="339"
              stroke="var(--pr-arch-stroke, rgba(15, 23, 42, 0.06))"
              strokeWidth="1"
            />
          </svg>
        </div>

        <div className="rf-pr-two-grid">
          {activeDeck.cards.map((card) => (
            <article
              key={card.name}
              className={`rf-pr-tier-card${card.isPro ? ' is-pro' : ''}`}
            >
              {card.popular && <span className="rf-pr-popular-ribbon">Popular</span>}

              <h2 className="rf-pr-tier-title">{card.name}</h2>
              <p className="rf-pr-tier-desc">{card.desc}</p>

              <button
                type="button"
                className={`rf-pr-tier-cta${card.isPro ? ' is-pro' : ''}`}
                onClick={() => {
                  if (card.actionType === 'PRO_MODAL') {
                    openProModalForRole(activePricingRole);
                  } else {
                    onNavigate(card.path || '/marketplace');
                  }
                }}
              >
                {card.cta}
              </button>

              <div className="rf-pr-tier-lead">{card.lead}</div>

              <ul className="rf-pr-tier-list">
                {card.features.map((f) => (
                  <li key={f}>
                    <Check size={16} strokeWidth={2.25} className="rf-pr-check" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="rf-pr-tier-foot">
                <div className="rf-pr-tier-price-row">
                  <span className="rf-pr-tier-price-big">{card.priceBig}</span>
                  <span className="rf-pr-tier-price-unit">{card.priceUnit}</span>
                </div>
                {card.example && <p className="rf-pr-tier-example">{card.example}</p>}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Key Features Sticky Comparison Matrix */}
      <section className="rf-pr-compare-section" aria-label="Key Features comparison">
        <div className="rf-pr-compare-table">
          {/* Sticky Header Row (stays pinned beneath navbar while scrolling feature groups) */}
          <div className="rf-pr-compare-sticky-head">
            <div className="rf-pr-compare-title-cell">
              <h2 className="rf-pr-compare-heading">Key Features</h2>
            </div>

            <div className="rf-pr-compare-plan-cell">
              <div className="rf-pr-compare-plan-name">{activeComparison.freeName}</div>
              <div className="rf-pr-compare-plan-price">{activeComparison.freePrice}</div>
              <button
                type="button"
                className="rf-pr-compare-btn"
                onClick={() => onNavigate('/signup')}
              >
                Sign up
              </button>
            </div>

            <div className="rf-pr-compare-plan-cell is-pro-col is-pro-top">
              <div className="rf-pr-compare-plan-name">{activeComparison.proName}</div>
              <div className="rf-pr-compare-plan-price">{activeComparison.proPrice}</div>
              <button
                type="button"
                className="rf-pr-compare-btn is-pro"
                onClick={() => openProModalForRole(activePricingRole)}
              >
                Sign up
              </button>
            </div>
          </div>

          {/* Scrollable Feature Groups */}
          <div className="rf-pr-compare-body">
            {activeComparison.groups.map((group, gIdx) => {
              const isLastGroup = gIdx === activeComparison.groups.length - 1;
              return (
                <div key={group.title} className="rf-pr-compare-group">
                  <div className="rf-pr-compare-row is-group-header">
                    <div className="rf-pr-compare-label-cell is-group-title">{group.title}</div>
                    <div className="rf-pr-compare-val-cell" />
                    <div className="rf-pr-compare-val-cell is-pro-col" />
                  </div>

                  {group.rows.map((row, rIdx) => {
                    const rowKey = `${activePricingRole}-${gIdx}-${rIdx}`;
                    const isOpen = openFeatureKey === rowKey;
                    const isVeryLastRow = isLastGroup && rIdx === group.rows.length - 1;

                    const renderValue = (val: boolean | string, info?: string) => {
                      if (val === true) {
                        return (
                          <CheckCircle2
                            size={20}
                            strokeWidth={1.75}
                            className="rf-pr-compare-check"
                            aria-label="Included"
                          />
                        );
                      }
                      if (val === false) {
                        return <span className="rf-pr-compare-empty" aria-label="Not included" />;
                      }
                      return (
                        <span className="rf-pr-compare-text-val">
                          <span>{val}</span>
                          {info && (
                            <span title={info} className="rf-pr-compare-info" aria-label={info}>
                              <Info size={14} strokeWidth={1.75} />
                            </span>
                          )}
                        </span>
                      );
                    };

                    return (
                      <div
                        key={row.label}
                        className={`rf-pr-compare-row${isVeryLastRow ? ' is-last-row' : ''}`}
                      >
                        <div className={`rf-pr-compare-label-cell${isOpen ? ' is-open' : ''}`}>
                          <button
                            type="button"
                            className={`rf-pr-compare-label-btn${isOpen ? ' is-open' : ''}`}
                            aria-expanded={isOpen}
                            onClick={() => setOpenFeatureKey(isOpen ? null : rowKey)}
                          >
                            <span>{row.label}</span>
                            <ChevronDown size={16} className="rf-pr-compare-chevron" />
                          </button>
                          {isOpen && <p className="rf-pr-compare-desc">{row.desc}</p>}
                        </div>

                        <div className="rf-pr-compare-val-cell">
                          {renderValue(row.free, row.freeInfo)}
                        </div>

                        <div
                          className={`rf-pr-compare-val-cell is-pro-col${isVeryLastRow ? ' is-pro-bottom' : ''}`}
                        >
                          {renderValue(row.pro)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Refeir One — Unified Multi-Role Subscription */}
      <section className="rf-pr-section rf-one-section" id="refeir-one">
        <div className="rf-one-shell">
          <div className="rf-one-topbar">
            <div className="rf-one-brand-icons" aria-label="Included workspaces">
              <span className="rf-one-role-dot" title="Talent">
                <Briefcase size={15} />
              </span>
              <span className="rf-one-role-dot" title="Scout">
                <Compass size={15} />
              </span>
              <span className="rf-one-role-dot" title="Agency">
                <Building2 size={15} />
              </span>
              <span className="rf-one-role-dot" title="Client">
                <ShieldCheck size={15} />
              </span>
            </div>

            <div className="rf-one-heading-wrap">
              <h2 className="rf-one-title">Refeir One</h2>
              <p className="rf-one-subtitle">
                One membership across Talent, Scout, Agency &amp; Client workspaces
              </p>
            </div>

            <div className="rf-one-billing-wrap">
              <div className="rf-one-billing-toggle" role="tablist" aria-label="Billing interval">
                <button
                  type="button"
                  role="tab"
                  aria-selected={billingCycle === 'MONTHLY'}
                  className={`rf-one-billing-btn${billingCycle === 'MONTHLY' ? ' is-active' : ''}`}
                  onClick={() => setBillingCycle('MONTHLY')}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={billingCycle === 'ANNUAL'}
                  className={`rf-one-billing-btn${billingCycle === 'ANNUAL' ? ' is-active' : ''}`}
                  onClick={() => setBillingCycle('ANNUAL')}
                >
                  Annual
                  <span className="rf-one-save-pill">-20%</span>
                </button>
              </div>
            </div>
          </div>

          <div className="rf-one-carousel-wrap">
            {oneCarouselIndex > 0 && (
              <button
                type="button"
                className="rf-one-nav-btn is-prev"
                aria-label="Previous Refeir One plans"
                onClick={() => setOneCarouselIndex(0)}
              >
                <ChevronLeft size={18} />
              </button>
            )}

            <div className="rf-one-viewport">
              <div
                className="rf-one-track"
                style={{
                  '--rf-one-index': oneCarouselIndex,
                } as React.CSSProperties}
              >
                {REFEIR_ONE_TIERS.map((tier) => {
                  const unitUsd =
                    billingCycle === 'ANNUAL' ? tier.annualMonthlyUsd : tier.monthlyUsd;
                  return (
                    <article
                      key={tier.id}
                      className={`rf-one-card${tier.popular ? ' is-popular' : ''}`}
                    >
                      <div className="rf-one-card-head">
                        <h3 className="rf-one-tier-name">{tier.name}</h3>
                        {tier.popular && (
                          <span className="rf-one-popular-badge">Most popular</span>
                        )}
                      </div>

                      <div className="rf-one-price-line">
                        <span className="rf-one-price-amt">${Math.round(unitUsd).toLocaleString()}</span>
                        <span className="rf-one-price-unit">/month</span>
                      </div>

                      <button
                        type="button"
                        className={`rf-one-cta${tier.popular ? ' is-popular' : ''}`}
                        onClick={() => openProModalForRole(tier.role)}
                      >
                        {tier.cta}
                      </button>
                      <p className="rf-one-cta-note">{tier.note}</p>

                      <div className="rf-one-tier-lead">{tier.lead}</div>

                      {tier.groups.map((grp) => (
                        <div key={grp.title} className="rf-one-group">
                          <div className="rf-one-group-title">{grp.title}</div>
                          <ul className="rf-one-benefits">
                            {grp.items.map((item) => (
                              <li key={item.text} className="rf-one-benefit-item">
                                <span className="rf-one-benefit-icon">{item.icon}</span>
                                <span>{item.text}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </article>
                  );
                })}
              </div>
            </div>

            {oneCarouselIndex < 1 && (
              <button
                type="button"
                className="rf-one-nav-btn is-next"
                aria-label="Next Refeir One plans"
                onClick={() => setOneCarouselIndex(1)}
              >
                <ChevronRight size={18} />
              </button>
            )}
          </div>

          <p className="rf-one-disclaimer">
            Prices shown do not include applicable taxes or fees. Refeir One subscriptions auto-renew until canceled. Cancel anytime from Account Settings at least 24 hours prior to renewal. Local NGN, KES, GHS, and USD billing supported.
          </p>
        </div>
      </section>

      {/* Enterprise Split Card with Photo */}
      <section className="rf-pr-section">
        <div className="rf-pr-enterprise">
          <div className="rf-pr-enterprise-text">
            <h2 className="rf-pr-h2">Hiring a full team?</h2>
            <p className="rf-pr-sub">
              Refeir Business gives you scout-vetted shortlists in 48 hours, consolidated invoicing, and dedicated account management.
            </p>
            <div>
              <button
                type="button"
                className="rf-pr-btn is-primary"
                onClick={() => onNavigate('/business')}
              >
                Explore Refeir Business <ArrowRight size={16} />
              </button>
            </div>
          </div>
          <div className="rf-pr-enterprise-photo">
            <img
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80"
              alt="Engineering team working together"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* FAQ — 2-Column Rounded Panel */}
      <section className="rf-pr-faq-panel" aria-labelledby="rf-pr-faq-heading">
        <div className="rf-pr-faq-grid">
          <div className="rf-pr-faq-left">
            <h2 id="rf-pr-faq-heading" className="rf-pr-faq-title">
              Frequently asked questions
            </h2>
          </div>

          <div className="rf-pr-faq-right">
            {buildFaqs(onNavigate).map((item, i) => {
              const isExpanded = Boolean(expandedFaqs[i]);
              return (
                <article key={item.q} className="rf-pr-faq-item">
                  <h3 className="rf-pr-faq-q">{item.q}</h3>
                  <div className="rf-pr-faq-body">
                    <p>{item.preview}</p>
                    {item.more && isExpanded && (
                      <div className="rf-pr-faq-more">{item.more}</div>
                    )}
                  </div>
                  {item.more && (
                    <button
                      type="button"
                      className="rf-pr-faq-toggle"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedFaqs((prev) => ({
                          ...prev,
                          [i]: !prev[i],
                        }))
                      }
                    >
                      {isExpanded ? 'Read less' : 'Read more'}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <RefeirProModal
        isOpen={showProModal}
        onClose={() => setShowProModal(false)}
        defaultRole={proRole}
      />
    </div>
  );
};

export default PricingPage;
