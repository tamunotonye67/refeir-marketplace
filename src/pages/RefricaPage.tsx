import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Brain,
  Check,
  CheckCircle2,
  Copy,
  History,
  Lock,
  Pencil,
  Plus,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { RefeirAiIcon } from '../components/common/RefeirAiIcon';
import '../styles/refrica.css';

interface RefricaPageProps {
  onNavigate: (path: string) => void;
}

interface RefricaInlineLink {
  label: string;
  path: string;
}

interface RefricaListItem {
  lead?: string;
  text: string;
  iconPencil?: boolean;
}

interface RefricaSection {
  title: string;
  lead?: string;
  listType?: 'bullet' | 'number';
  items?: RefricaListItem[];
}

interface RefricaStructuredContent {
  intro?: string;
  sections?: RefricaSection[];
  outro?: string;
  outroLink?: RefricaInlineLink;
  closing?: string;
}

interface RefricaMessage {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  structured?: RefricaStructuredContent;
  reaction?: 'up' | 'down' | null;
  createdAt: string;
}

interface RefricaChat {
  id: string;
  title: string;
  messages: RefricaMessage[];
  updatedAt: string;
}

const loadStored = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const createEmptyChat = (): RefricaChat => ({
  id: `ref-chat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  title: 'Untitled chat',
  messages: [],
  updatedAt: new Date().toISOString(),
});

const buildRefricaReply = (
  query: string,
  firstName: string,
  activeRole?: string,
  memoryEnabled?: boolean,
  hasPriorChats?: boolean
): { title: string; structured: RefricaStructuredContent } => {
  const q = query.trim().toLowerCase();

  // Polite conversational replies (matches screenshot 7 flow)
  if (/^(thanks|thank you|thx|ty|appreciated|awesome|great|cool)[!.\s]*$/i.test(q)) {
    return {
      title: 'Refeir Workspace Help',
      structured: {
        closing:
          "You're welcome! Let me know if you need help with anything else — whether it's refining your profile, working on a proposal, or anything project-related.",
      },
    };
  }

  if (/^(hi|hello|hey|good morning|good afternoon|good evening)[!.\s]*$/i.test(q)) {
    return {
      title: 'Getting Started on Refeir',
      structured: {
        intro: `Hi ${firstName}! Great to see you${memoryEnabled && hasPriorChats ? ' again' : ''}. Here are a few ways I can help right now:`,
        sections: [
          {
            title: 'Popular Topics',
            listType: 'bullet',
            items: [
              { lead: 'Profile optimization', text: 'Set up your headline, skills, portfolio items, and availability.' },
              { lead: 'Proposals & Job Feeds', text: 'Craft tailored pitches and spot verified client briefs faster.' },
              { lead: 'Escrow & Payouts', text: 'Track milestone protection, USD/NGN payouts, and tax records.' },
            ],
          },
        ],
        closing: 'Ask any question below and I will walk you through the exact steps.',
      },
    };
  }

  // Profile setup / editing (matches screenshots 5, 6, 7 structure)
  if (
    q.includes('profile') ||
    q.includes('bio') ||
    q.includes('portfolio') ||
    q.includes('headline') ||
    q.includes('skill')
  ) {
    return {
      title: 'Setting Up and Editing Your Refeir Profile',
      structured: {
        intro: `Hi ${firstName}! Here's how to set up and update your Refeir profile:`,
        sections: [
          {
            title: 'Getting Started',
            lead: 'To start applying for projects or receiving direct invitations, you will need to add the following basics:',
            listType: 'bullet',
            items: [
              { text: 'A clear profile photo' },
              { text: 'A strong profile overview highlighting outcomes you deliver' },
              { text: 'At least one past project or experience entry' },
              { text: 'Core skills matching your primary discipline' },
            ],
          },
          {
            title: 'Key Steps',
            listType: 'number',
            items: [
              {
                lead: 'Choose your main skills and services',
                text: 'Select your primary discipline and add focused skills so clients and Scouts find you accurately in Search.',
              },
              {
                lead: 'Craft a strong title',
                text: 'Keep it short, specific, and keyword-rich (for example: "Product Designer | Fintech Systems | Design Systems"). Keep key specialties within the first 35 characters so they stay crisp on mobile.',
              },
              {
                lead: 'Build out your portfolio & rate',
                text: 'A 100% completed profile earns higher visibility across Job Feeds, Connect, and Talent Search.',
              },
            ],
          },
          {
            title: 'How to Edit Your Profile',
            listType: 'bullet',
            items: [
              { text: 'Click your profile avatar in the left sidebar' },
              { text: 'Choose My profile from the menu' },
              { text: 'Use the edit pencil icon in any section to update your bio, skills, or portfolio', iconPencil: true },
            ],
          },
        ],
        outro: 'You can also adjust your profile visibility, hourly rates, and availability badge in your ',
        outroLink: { label: 'Profile settings', path: activeRole === 'CLIENT' ? '/settings' : '/account/profile' },
        closing:
          "Don't worry about perfection right away — start with the core essentials and sharpen your showcase over time. Would you like help drafting your overview?",
      },
    };
  }

  // Proposals, Job Feeds & Gigs
  if (
    q.includes('job') ||
    q.includes('gig') ||
    q.includes('proposal') ||
    q.includes('apply') ||
    q.includes('bid') ||
    q.includes('pitch')
  ) {
    return {
      title: 'Finding Work and Writing Strong Proposals',
      structured: {
        intro: `Hi ${firstName}! Here's how to spot the right opportunities on Refeir and win more contracts:`,
        sections: [
          {
            title: 'Discovering Relevant Briefs',
            lead: 'Keep your discovery workflow focused with verified marketplace filters:',
            listType: 'bullet',
            items: [
              { lead: 'Job Feeds', text: 'Browse curated briefs matched to your skills, budget range, and regional preferences.' },
              { lead: 'Save & compare', text: 'Bookmark promising briefs to Saved job posts before drafting a tailored pitch.' },
            ],
          },
          {
            title: 'Structuring a Winning Proposal',
            listType: 'number',
            items: [
              {
                lead: 'Open with the client’s outcome',
                text: 'Reference their specific deliverable in the first two sentences instead of using a generic greeting.',
              },
              {
                lead: 'Include a relevant case study',
                text: 'Link a portfolio sample or Connect work submission showing measurable impact in a similar problem space.',
              },
              {
                lead: 'Propose clear milestones',
                text: 'Break the budget into funded escrow milestones so expectations and timelines stay transparent.',
              },
            ],
          },
        ],
        outro: 'Explore active openings right now in your ',
        outroLink: { label: 'Job Feeds', path: '/jobs' },
        closing: 'Share a project brief description if you would like help outlining a tailored proposal.',
      },
    };
  }

  // Wallet, Payments, Escrow & Withdrawals
  if (
    q.includes('pay') ||
    q.includes('wallet') ||
    q.includes('withdraw') ||
    q.includes('escrow') ||
    q.includes('money') ||
    q.includes('payout') ||
    q.includes('tax') ||
    q.includes('bank')
  ) {
    return {
      title: 'Escrow Protection, Wallet, and Payouts',
      structured: {
        intro: `Hi ${firstName}! Here is how payments and escrow protection work across Refeir:`,
        sections: [
          {
            title: 'Milestone Protection',
            listType: 'bullet',
            items: [
              { lead: 'Pre-funded escrow', text: 'Clients fund each milestone upfront before work starts so earnings are protected.' },
              { lead: 'Fast release', text: 'Once deliverables are approved, funds move directly into your available Refeir wallet balance.' },
            ],
          },
          {
            title: 'Managing Withdrawals',
            listType: 'number',
            items: [
              {
                lead: 'Add a verified payout method',
                text: 'Connect your NGN, USD, KES, GHS, or ZAR bank/transfer account inside Wallet settings.',
              },
              {
                lead: 'Review statements & taxes',
                text: 'Download transaction summaries and tax documentation anytime for clean bookkeeping.',
              },
            ],
          },
        ],
        outro: 'Check your live balance, escrow milestones, and payout methods in ',
        outroLink: { label: 'Wallet & Payments', path: '/wallet' },
        closing: 'Let me know if you have a question about a specific milestone or withdrawal timeline.',
      },
    };
  }

  // Verification & Account Health
  if (
    q.includes('verify') ||
    q.includes('verification') ||
    q.includes('health') ||
    q.includes('2fa') ||
    q.includes('security') ||
    q.includes('trust')
  ) {
    return {
      title: 'Account Verification and Security',
      structured: {
        intro: `Hi ${firstName}! Keeping your account verified protects your payouts and boosts client confidence:`,
        sections: [
          {
            title: 'Recommended Checks',
            listType: 'bullet',
            items: [
              { lead: 'Identity verification', text: 'Complete ID verification to unlock full marketplace trust badges and smooth withdrawals.' },
              { lead: 'Two-step verification', text: 'Enable 2FA in Account Settings to protect wallet actions and team access.' },
              { lead: 'Account Health score', text: 'Track response times, milestone completion, and compliance status in one place.' },
            ],
          },
        ],
        outro: 'Review your current compliance and trust checklist on ',
        outroLink: { label: 'Account Health', path: '/account-health' },
        closing: 'Want guidance on a specific verification step?',
      },
    };
  }

  // Scouts & Referrals
  if (q.includes('scout') || q.includes('refer') || q.includes('commission')) {
    return {
      title: 'Scouts, Referrals, and Commissions',
      structured: {
        intro: `Hi ${firstName}! Here is how Refeir referrals and Scout commissions operate:`,
        sections: [
          {
            title: 'How Referral Tracking Works',
            listType: 'bullet',
            items: [
              { lead: 'Unique invite links', text: 'Generate role-aware tracking links for verified clients and vetted professionals.' },
              { lead: 'Automatic attribution', text: 'Eligible completed contracts automatically credit tracked commissions directly to your Wallet.' },
            ],
          },
        ],
        outro: 'Open your live tracking dashboard via ',
        outroLink: { label: 'Account Settings & Team', path: '/settings' },
        closing: 'Ask anytime if you want help pitching a client or talent referral.',
      },
    };
  }

  // Fallback general Refrica response tailored to query
  const cleanedTopic = query.trim().replace(/[?!.]+$/, '');
  const shortTitle =
    cleanedTopic.length > 44 ? `${cleanedTopic.slice(0, 44).trim()}...` : cleanedTopic || 'Refeir Guidance';

  return {
    title: shortTitle.charAt(0).toUpperCase() + shortTitle.slice(1),
    structured: {
      intro: `Hi ${firstName}! Here is a quick breakdown to help with "${cleanedTopic}":`,
      sections: [
        {
          title: 'Recommended Next Steps',
          listType: 'number',
          items: [
            {
              lead: 'Use workspace navigation',
              text: 'Switch directly between Job Feeds, Connect, Chats, Deals, and Payments using the left navigation rail.',
            },
            {
              lead: 'Keep deliverables verified on-platform',
              text: 'Always track project milestones, files, and client approvals inside your active Refeir contract so Escrow Protection covers every stage.',
            },
            {
              lead: 'Check contract guidelines',
              text: 'Before using external tools on client deliverables, confirm any NDA or AI usage preferences inside your chat thread.',
            },
          ],
        },
      ],
      outro: 'Need deeper documentation or live support? Visit the ',
      outroLink: { label: 'Refeir Help Center', path: '/help' },
      closing: 'You can also follow up below if you want step-by-step help tailored to a specific project or page.',
    },
  };
};

export const RefricaPage: React.FC<RefricaPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { showToast } = useNotification();

  const userKey = currentUser?.id || 'guest';
  const firstName = currentUser?.first_name || 'Tamunotonye';
  const activeRole = currentUser?.active_role;

  const [onboarded, setOnboarded] = useState<boolean>(() =>
    loadStored(`refrica_onboarded_${userKey}`, false)
  );
  const [memoryTipSeen, setMemoryTipSeen] = useState<boolean>(() =>
    loadStored(`refrica_memory_tip_seen_${userKey}`, false)
  );
  const [memoryEnabled, setMemoryEnabled] = useState<boolean>(() =>
    loadStored(`refrica_memory_enabled_${userKey}`, true)
  );
  const [chats, setChats] = useState<RefricaChat[]>(() => {
    const saved = loadStored<RefricaChat[]>(`refrica_chats_${userKey}`, []);
    return saved.length > 0 ? saved : [createEmptyChat()];
  });
  const [activeChatId, setActiveChatId] = useState<string>(() => {
    const saved = loadStored<RefricaChat[]>(`refrica_chats_${userKey}`, []);
    return saved.length > 0 ? saved[0].id : '';
  });

  // Sync activeChatId if initialized empty
  useEffect(() => {
    if (!activeChatId && chats.length > 0) {
      setActiveChatId(chats[0].id);
    }
  }, [activeChatId, chats]);

  const [prompt, setPrompt] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isRenamingTitle, setIsRenamingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [showMemoryModal, setShowMemoryModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [showScrollDown, setShowScrollDown] = useState(false);

  const threadRef = useRef<HTMLDivElement | null>(null);
  const promptInputRef = useRef<HTMLInputElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  const activeChat = useMemo(
    () => chats.find(c => c.id === activeChatId) || chats[0],
    [chats, activeChatId]
  );

  const hasPriorNonEmptyChats = useMemo(
    () => chats.some(c => c.id !== activeChat?.id && c.messages.length > 0),
    [chats, activeChat?.id]
  );

  const persistChats = (next: RefricaChat[]) => {
    setChats(next);
    try {
      localStorage.setItem(`refrica_chats_${userKey}`, JSON.stringify(next));
    } catch {
      /* ignore storage errors */
    }
  };

  const handleDismissOnboarding = () => {
    setOnboarded(true);
    try {
      localStorage.setItem(`refrica_onboarded_${userKey}`, '1');
    } catch {}
    window.setTimeout(() => promptInputRef.current?.focus(), 60);
  };

  const handleDismissMemoryTip = () => {
    setMemoryTipSeen(true);
    try {
      localStorage.setItem(`refrica_memory_tip_seen_${userKey}`, '1');
    } catch {}
  };

  const handleToggleMemory = () => {
    const next = !memoryEnabled;
    setMemoryEnabled(next);
    try {
      localStorage.setItem(`refrica_memory_enabled_${userKey}`, JSON.stringify(next));
    } catch {}
    showToast(
      next ? 'Refrica memory turned on' : 'Refrica memory paused',
      next
        ? 'Past conversations will personalize your future replies.'
        : 'New conversations will no longer use past chat memory.',
      'INFO'
    );
  };

  const handleClearMemory = () => {
    const fresh = createEmptyChat();
    persistChats([fresh]);
    setActiveChatId(fresh.id);
    setShowMemoryModal(false);
    showToast('Memory cleared', 'All saved Refrica chat history has been removed.', 'SUCCESS');
  };

  const handleNewChat = () => {
    setIsRenamingTitle(false);
    setMobileHistoryOpen(false);
    // Reuse top empty chat if active chat is already empty
    if (activeChat && activeChat.messages.length === 0) {
      promptInputRef.current?.focus();
      return;
    }
    const existingEmpty = chats.find(c => c.messages.length === 0);
    if (existingEmpty) {
      setActiveChatId(existingEmpty.id);
      window.setTimeout(() => promptInputRef.current?.focus(), 40);
      return;
    }
    const fresh = createEmptyChat();
    const next = [fresh, ...chats];
    persistChats(next);
    setActiveChatId(fresh.id);
    window.setTimeout(() => promptInputRef.current?.focus(), 40);
  };

  const handleDeleteChat = (chatId: string) => {
    const filtered = chats.filter(c => c.id !== chatId);
    const next = filtered.length > 0 ? filtered : [createEmptyChat()];
    persistChats(next);
    if (activeChatId === chatId) {
      setActiveChatId(next[0].id);
    }
  };

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const text = prompt.trim();
    if (!text || !activeChat || isThinking) return;

    const userMsg: RefricaMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      text,
      createdAt: new Date().toISOString(),
    };

    const replyData = buildRefricaReply(
      text,
      firstName,
      activeRole,
      memoryEnabled,
      hasPriorNonEmptyChats
    );

    const updatedTitle =
      activeChat.messages.length === 0 && activeChat.title === 'Untitled chat'
        ? replyData.title
        : activeChat.title;

    const withUser = chats.map(c =>
      c.id === activeChat.id
        ? {
            ...c,
            title: updatedTitle,
            messages: [...c.messages, userMsg],
            updatedAt: new Date().toISOString(),
          }
        : c
    );
    persistChats(withUser);
    setPrompt('');
    setIsThinking(true);

    window.setTimeout(() => {
      const assistantMsg: RefricaMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        structured: replyData.structured,
        reaction: null,
        createdAt: new Date().toISOString(),
      };
      setChats(prev => {
        const next = prev.map(c =>
          c.id === activeChat.id
            ? {
                ...c,
                messages: [...c.messages, assistantMsg],
                updatedAt: new Date().toISOString(),
              }
            : c
        );
        try {
          localStorage.setItem(`refrica_chats_${userKey}`, JSON.stringify(next));
        } catch {}
        return next;
      });
      setIsThinking(false);
    }, 420);
  };

  useEffect(() => {
    const el = threadRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [activeChat?.messages.length, isThinking]);

  const handleThreadScroll = () => {
    const el = threadRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollDown(distanceFromBottom > 120);
  };

  const startRename = () => {
    if (!activeChat) return;
    setTitleDraft(activeChat.title);
    setIsRenamingTitle(true);
    window.setTimeout(() => titleInputRef.current?.focus(), 30);
  };

  const commitRename = () => {
    if (!activeChat) {
      setIsRenamingTitle(false);
      return;
    }
    const clean = titleDraft.trim();
    if (clean) {
      const next = chats.map(c => (c.id === activeChat.id ? { ...c, title: clean } : c));
      persistChats(next);
    }
    setIsRenamingTitle(false);
  };

  const handleCopyMessage = (msg: RefricaMessage) => {
    const lines: string[] = [];
    if (msg.text) lines.push(msg.text);
    if (msg.structured) {
      if (msg.structured.intro) lines.push(msg.structured.intro);
      msg.structured.sections?.forEach(sec => {
        lines.push(`\n${sec.title}`);
        if (sec.lead) lines.push(sec.lead);
        sec.items?.forEach((it, idx) => {
          const prefix = sec.listType === 'number' ? `${idx + 1}.` : '-';
          lines.push(`${prefix} ${it.lead ? `${it.lead} — ` : ''}${it.text}`);
        });
      });
      if (msg.structured.outro) {
        lines.push(`\n${msg.structured.outro}${msg.structured.outroLink?.label || ''}.`);
      }
      if (msg.structured.closing) lines.push(`\n${msg.structured.closing}`);
    }
    const plain = lines.join('\n').trim();
    navigator.clipboard?.writeText(plain).catch(() => {});
    setCopiedMsgId(msg.id);
    showToast('Copied response', 'Refrica answer copied to your clipboard.', 'INFO');
    window.setTimeout(() => setCopiedMsgId(prev => (prev === msg.id ? null : prev)), 1800);
  };

  const handleReactMessage = (msgId: string, val: 'up' | 'down') => {
    if (!activeChat) return;
    const next = chats.map(c =>
      c.id === activeChat.id
        ? {
            ...c,
            messages: c.messages.map(m =>
              m.id === msgId ? { ...m, reaction: m.reaction === val ? null : val } : m
            ),
          }
        : c
    );
    persistChats(next);
  };

  const isChatPopulated = Boolean(activeChat && activeChat.messages.length > 0);

  return (
    <div className="rf-ref">
      <div className="rf-ref-shell">
        {/* Mobile Top Controls (< 768px) */}
        <div className="rf-ref-mobile-bar">
          <button
            type="button"
            className="rf-ref-mobile-toggle"
            onClick={() => setMobileHistoryOpen(v => !v)}
          >
            <History size={15} />
            <span>Chats ({chats.length})</span>
          </button>

          <button
            type="button"
            className={`rf-ref-new-chat-btn ${isChatPopulated ? 'is-ready' : ''}`}
            onClick={handleNewChat}
          >
            <Plus size={15} />
            <span>New chat</span>
          </button>
        </div>

        {mobileHistoryOpen && (
          <div
            className="rf-ref-mobile-backdrop"
            onClick={() => setMobileHistoryOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Secondary History & Memory Sidebar */}
        <aside
          className={`rf-ref-sidebar ${mobileHistoryOpen ? 'is-mobile-open' : ''}`}
          aria-label="Refrica conversations"
        >
          <div className="rf-ref-sidebar-top">
            <button
              type="button"
              className={`rf-ref-new-chat-btn ${isChatPopulated ? 'is-ready' : ''}`}
              onClick={handleNewChat}
            >
              <Plus size={16} />
              <span>New chat</span>
            </button>

            <div className="rf-ref-history-group">
              <div className="rf-ref-history-label">Previous 30 days</div>
              <div className="rf-ref-history-list">
                {chats.map(chat => {
                  const isActive = chat.id === activeChat?.id;
                  return (
                    <div key={chat.id} className={`rf-ref-history-row ${isActive ? 'is-active' : ''}`}>
                      <button
                        type="button"
                        className="rf-ref-history-btn"
                        onClick={() => {
                          setActiveChatId(chat.id);
                          setIsRenamingTitle(false);
                          setMobileHistoryOpen(false);
                        }}
                        title={chat.title}
                      >
                        {chat.title}
                      </button>
                      {chats.length > 1 && (
                        <button
                          type="button"
                          className="rf-ref-history-del"
                          aria-label={`Delete ${chat.title}`}
                          title="Delete chat"
                          onClick={e => {
                            e.stopPropagation();
                            handleDeleteChat(chat.id);
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rf-ref-memory-wrap">
            {!memoryTipSeen && (
              <div className="rf-ref-memory-tip" role="dialog" aria-label="Manage your Refrica memory">
                <h3 className="rf-ref-memory-tip-title">Manage your Refrica memory</h3>
                <p className="rf-ref-memory-tip-body">
                  We may use your past Refrica conversations to personalize your future responses. You
                  can turn this off any time.
                </p>
                <div className="rf-ref-memory-tip-foot">
                  <button
                    type="button"
                    className="rf-ref-got-it-btn"
                    onClick={handleDismissMemoryTip}
                  >
                    Got it
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              className="rf-ref-memory-btn"
              onClick={() => {
                if (!memoryTipSeen) handleDismissMemoryTip();
                setShowMemoryModal(true);
              }}
            >
              <Brain size={17} />
              <span>Manage memory</span>
              <span className={`rf-ref-memory-status ${memoryEnabled ? '' : 'is-off'}`}>
                {memoryEnabled ? 'On' : 'Off'}
              </span>
            </button>
          </div>
        </aside>

        {/* Main Workspace Card */}
        <section className="rf-ref-stage" aria-label="Refrica workspace">
          <div className="rf-ref-card">
            {isChatPopulated && activeChat ? (
              <>
                <header className="rf-ref-conv-head">
                  <div className="rf-ref-title-wrap">
                    {isRenamingTitle ? (
                      <input
                        ref={titleInputRef}
                        type="text"
                        className="rf-ref-title-edit-input"
                        value={titleDraft}
                        onChange={e => setTitleDraft(e.target.value)}
                        onBlur={commitRename}
                        onKeyDown={e => {
                          if (e.key === 'Enter') commitRename();
                          if (e.key === 'Escape') setIsRenamingTitle(false);
                        }}
                      />
                    ) : (
                      <>
                        <h1 className="rf-ref-conv-title">{activeChat.title}</h1>
                        <button
                          type="button"
                          className="rf-ref-rename-btn"
                          aria-label="Rename conversation"
                          title="Rename conversation"
                          onClick={startRename}
                        >
                          <SquarePen size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </header>

                <div className="rf-ref-beta-bar">
                  <span className="rf-ref-beta-pill">Beta</span>
                  <span>Try working with Refrica and let us know what you think.</span>
                  <button
                    type="button"
                    className="rf-ref-beta-link"
                    onClick={() => setShowFeedbackModal(true)}
                  >
                    Share feedback
                  </button>
                </div>

                <div
                  ref={threadRef}
                  className="rf-ref-thread"
                  onScroll={handleThreadScroll}
                >
                  {activeChat.messages.map(msg =>
                    msg.role === 'user' ? (
                      <div key={msg.id} className="rf-ref-msg-user-wrap">
                        <div className="rf-ref-msg-user">{msg.text}</div>
                      </div>
                    ) : (
                      <div key={msg.id} className="rf-ref-msg-assistant">
                        {msg.structured?.intro && (
                          <p className="rf-ref-intro">{msg.structured.intro}</p>
                        )}

                        {msg.structured?.sections?.map((sec, idx) => (
                          <div key={idx} className="rf-ref-sec">
                            <h2 className="rf-ref-sec-title">{sec.title}</h2>
                            {sec.lead && <p className="rf-ref-sec-lead">{sec.lead}</p>}
                            <hr className="rf-ref-hr" />
                            {sec.items && sec.items.length > 0 && (
                              sec.listType === 'number' ? (
                                <ol className="rf-ref-list">
                                  {sec.items.map((item, i) => (
                                    <li key={i}>
                                      {item.lead && <strong>{item.lead} — </strong>}
                                      {item.text}
                                    </li>
                                  ))}
                                </ol>
                              ) : (
                                <ul className="rf-ref-list">
                                  {sec.items.map((item, i) => (
                                    <li key={i}>
                                      {item.iconPencil && (
                                        <Pencil
                                          size={13}
                                          style={{
                                            display: 'inline',
                                            verticalAlign: '-2px',
                                            marginRight: 5,
                                          }}
                                        />
                                      )}
                                      {item.lead && <strong>{item.lead} — </strong>}
                                      {item.text}
                                    </li>
                                  ))}
                                </ul>
                              )
                            )}
                          </div>
                        ))}

                        {msg.structured?.outro && (
                          <p className="rf-ref-intro">
                            {msg.structured.outro}
                            {msg.structured.outroLink && (
                              <button
                                type="button"
                                className="rf-ref-inline-link"
                                onClick={() => onNavigate(msg.structured!.outroLink!.path)}
                              >
                                {msg.structured.outroLink.label}
                              </button>
                            )}
                            .
                          </p>
                        )}

                        {msg.structured?.closing && (
                          <p className="rf-ref-intro">{msg.structured.closing}</p>
                        )}

                        {msg.text && !msg.structured && (
                          <p className="rf-ref-intro">{msg.text}</p>
                        )}

                        <div className="rf-ref-msg-actions">
                          <button
                            type="button"
                            className={`rf-ref-act-btn ${copiedMsgId === msg.id ? 'is-active' : ''}`}
                            aria-label="Copy response"
                            title="Copy response"
                            onClick={() => handleCopyMessage(msg)}
                          >
                            {copiedMsgId === msg.id ? <Check size={15} /> : <Copy size={15} />}
                          </button>
                          <button
                            type="button"
                            className={`rf-ref-act-btn ${msg.reaction === 'up' ? 'is-active' : ''}`}
                            aria-label="Helpful response"
                            title="Helpful"
                            onClick={() => handleReactMessage(msg.id, 'up')}
                          >
                            <ThumbsUp size={15} />
                          </button>
                          <button
                            type="button"
                            className={`rf-ref-act-btn ${msg.reaction === 'down' ? 'is-active' : ''}`}
                            aria-label="Needs improvement"
                            title="Needs improvement"
                            onClick={() => handleReactMessage(msg.id, 'down')}
                          >
                            <ThumbsDown size={15} />
                          </button>
                        </div>
                      </div>
                    )
                  )}

                  {isThinking && (
                    <div className="rf-ref-thinking" aria-live="polite">
                      <span className="rf-ref-dots" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                      <span>Refrica is thinking...</span>
                    </div>
                  )}

                  {showScrollDown && (
                    <button
                      type="button"
                      className="rf-ref-scroll-down"
                      aria-label="Scroll to bottom"
                      onClick={() => {
                        threadRef.current?.scrollTo({
                          top: threadRef.current.scrollHeight,
                          behavior: 'smooth',
                        });
                      }}
                    >
                      <ArrowDown size={16} />
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="rf-ref-empty">
                <div className="rf-ref-emblem-wrap">
                  <RefeirAiIcon variant="3d" size={84} />
                </div>
                <h1 className="rf-ref-welcome-h1">
                  {hasPriorNonEmptyChats ? 'Welcome back' : `Hi ${firstName}`}
                </h1>
                <p className="rf-ref-welcome-sub">
                  {hasPriorNonEmptyChats
                    ? 'I can answer common questions and help you understand how Refeir works.'
                    : "I'm Refrica, Refeir's Mindful AI. I'm here to answer your questions about using Refeir."}
                </p>
              </div>
            )}

            <div className="rf-ref-composer-wrap">
              <form
                className={`rf-ref-composer-form ${!isChatPopulated ? 'is-glow' : ''}`}
                onSubmit={handleSend}
              >
                <input
                  ref={promptInputRef}
                  type="text"
                  className="rf-ref-input"
                  placeholder="Ask anything..."
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  aria-label="Ask Refrica anything"
                />
                <button
                  type="submit"
                  className={`rf-ref-send-btn ${prompt.trim() ? 'is-ready' : ''}`}
                  disabled={!prompt.trim() || isThinking}
                  aria-label="Send message"
                >
                  <ArrowRight size={16} />
                </button>
              </form>
              <p className="rf-ref-disclaimer">Generated by Refrica. Check for accuracy.</p>
            </div>
          </div>
        </section>
      </div>

      {/* First-time Onboarding Modal */}
      {!onboarded && (
        <div
          className="rf-ref-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Welcome to Refrica"
        >
          <div className="rf-ref-modal">
            <button
              type="button"
              className="rf-ref-modal-close"
              aria-label="Close welcome dialog"
              onClick={handleDismissOnboarding}
            >
              <X size={19} />
            </button>

            <div>
              <RefeirAiIcon variant="3d" size={70} />
            </div>

            <h2 className="rf-ref-modal-heading">
              Welcome to Refrica,
              <span className="rf-ref-modal-subhead">Here are a few things to know.</span>
            </h2>

            <div className="rf-ref-modal-items">
              <div className="rf-ref-modal-item">
                <div className="rf-ref-modal-item-title">
                  <Users size={16} />
                  <span>Check in with your clients</span>
                </div>
                <p className="rf-ref-modal-item-desc">
                  Make sure all of the tools you use in your work, including AI tools, are
                  appropriate for your contract and are not restricted by your client.
                </p>
              </div>

              <div className="rf-ref-modal-item">
                <div className="rf-ref-modal-item-title">
                  <CheckCircle2 size={16} />
                  <span>Ensure accuracy</span>
                </div>
                <p className="rf-ref-modal-item-desc">
                  Check that any content you post on Refeir or provide to your client is accurate
                  and original.
                </p>
              </div>

              <div className="rf-ref-modal-item">
                <div className="rf-ref-modal-item-title">
                  <Lock size={16} />
                  <span>Understand data sharing</span>
                </div>
                <p className="rf-ref-modal-item-desc">
                  All content and messages are subject to Refeir&apos;s{' '}
                  <button
                    type="button"
                    className="rf-ref-inline-link"
                    onClick={() => onNavigate('/terms')}
                  >
                    Terms of Service
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    className="rf-ref-inline-link"
                    onClick={() => onNavigate('/privacy')}
                  >
                    Privacy Policy
                  </button>
                  .
                </p>
              </div>
            </div>

            <div className="rf-ref-modal-foot">
              <button
                type="button"
                className="rf-ref-primary-pill"
                onClick={handleDismissOnboarding}
              >
                Get started
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manage Memory Modal */}
      {showMemoryModal && (
        <div
          className="rf-ref-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Manage Refrica memory"
          onClick={() => setShowMemoryModal(false)}
        >
          <div className="rf-ref-modal" onClick={e => e.stopPropagation()}>
            <button
              type="button"
              className="rf-ref-modal-close"
              aria-label="Close memory settings"
              onClick={() => setShowMemoryModal(false)}
            >
              <X size={19} />
            </button>

            <h2 className="rf-ref-modal-heading">Manage your Refrica memory</h2>
            <p className="rf-ref-modal-item-desc">
              Refrica can remember context from past chats to personalize guidance around your
              Refeir role, skills, and workflow. You stay in control and can pause or clear history
              anytime.
            </p>

            <div className="rf-ref-switch-row">
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>
                  Remember past Refrica conversations
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)', marginTop: 2 }}>
                  {memoryEnabled ? 'Active — personalizing future responses' : 'Paused'}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={memoryEnabled}
                onClick={handleToggleMemory}
                className={`rf-rail-toggle ${memoryEnabled ? 'is-on' : ''}`}
                aria-label="Toggle Refrica memory"
              >
                <span className="rf-rail-toggle-knob" />
              </button>
            </div>

            <div className="rf-ref-modal-foot">
              <button
                type="button"
                className="rf-ref-secondary-pill"
                onClick={handleClearMemory}
              >
                Clear chat history
              </button>
              <button
                type="button"
                className="rf-ref-primary-pill"
                onClick={() => setShowMemoryModal(false)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Beta Feedback Modal */}
      {showFeedbackModal && (
        <div
          className="rf-ref-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Share feedback on Refrica"
          onClick={() => setShowFeedbackModal(false)}
        >
          <div className="rf-ref-modal" onClick={e => e.stopPropagation()}>
            <button
              type="button"
              className="rf-ref-modal-close"
              aria-label="Close feedback modal"
              onClick={() => setShowFeedbackModal(false)}
            >
              <X size={19} />
            </button>

            <h2 className="rf-ref-modal-heading">Share feedback on Refrica Beta</h2>
            <p className="rf-ref-modal-item-desc">
              Tell us what worked well or what you would like Refrica to help with next across
              Refeir.
            </p>

            <textarea
              className="rf-ref-feedback-textarea"
              placeholder="Share your thoughts..."
              value={feedbackText}
              onChange={e => setFeedbackText(e.target.value)}
            />

            <div className="rf-ref-modal-foot">
              <button
                type="button"
                className="rf-ref-secondary-pill"
                onClick={() => setShowFeedbackModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rf-ref-primary-pill"
                disabled={!feedbackText.trim()}
                onClick={() => {
                  setFeedbackText('');
                  setShowFeedbackModal(false);
                  showToast('Feedback received', 'Thank you for helping improve Refrica.', 'SUCCESS');
                }}
              >
                Submit feedback
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
