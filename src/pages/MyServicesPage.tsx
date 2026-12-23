import React, { useState } from 'react';
import {
  ArrowRight,
  ClipboardCheck,
  Eye,
  FileEdit,
  HelpCircle,
  MoreHorizontal,
  Pencil,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { createMoney } from '../data/currencies';
import '../styles/my-services.css';

interface MyServicesPageProps {
  onNavigate: (path: string) => void;
}

type ServiceTab = 'APPROVED' | 'REVIEW' | 'DRAFTS';

interface ServiceItem {
  id: string;
  title: string;
  subtitle?: string;
  thumbType: 'wave' | 'dark' | 'photo';
  thumbUrl?: string;
  views30d: number;
  orders: number;
  visible: boolean;
  status: ServiceTab;
}

const INITIAL_CONSULTATIONS: ServiceItem[] = [
  {
    id: 'cons-1',
    title: 'Video & Audio Consultation',
    subtitle:
      'AI Speech & Audio Generation, AI Video Generation & Editing, App & Website Promo Videos, Article to Video, Intro & Outro Video Animation',
    thumbType: 'wave',
    views30d: 4,
    orders: 0,
    visible: true,
    status: 'APPROVED',
  },
  {
    id: 'cons-2',
    title: 'Design Consultation',
    subtitle:
      'AI-Generated Art, Banner Ad Design, Book Design, Business Card Design, Flyer Design',
    thumbType: 'dark',
    views30d: 3,
    orders: 0,
    visible: true,
    status: 'APPROVED',
  },
];

const INITIAL_PROJECTS: ServiceItem[] = [
  {
    id: 'proj-1',
    title: 'You will get a fantastic book cover design that catches the eyes of your audience.',
    thumbType: 'photo',
    thumbUrl:
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=240&q=80',
    views30d: 5,
    orders: 0,
    visible: true,
    status: 'APPROVED',
  },
];

const EmptyLandscapeArt = () => (
  <svg width="116" height="72" viewBox="0 0 116 72" fill="none" aria-hidden="true">
    <circle cx="62" cy="14" r="8" fill="#D4DFD5" />
    <path d="M12 62C12 40 25 24 41 24C57 24 68 40 68 62H12Z" fill="#CEDACE" />
    <path d="M44 62C44 48 54 38 66 38C78 38 88 48 88 62H44Z" fill="#DCE6DC" />
    <path d="M72 62C72 54 78 48 86 48C94 48 100 54 100 62H72Z" fill="#C4D3C4" />
    <rect x="98" y="40" width="3" height="22" rx="1.5" fill="#7B937E" />
    <circle cx="99.5" cy="36" r="6" fill="#9BB19D" />
    <circle cx="99.5" cy="27" r="4.5" fill="#B6C8B8" />
    <line x1="6" y1="62" x2="110" y2="62" stroke="#DCE6DC" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const GetOrderArt = () => (
  <svg width="120" height="106" viewBox="0 0 120 106" fill="none" aria-hidden="true">
    <path
      d="M40 16L88 10L98 76L50 82L40 16Z"
      fill="#EEF3EE"
      stroke="#E2E8F0"
      strokeWidth="1.5"
    />
    <line x1="52" y1="28" x2="78" y2="24" stroke="#A78BFA" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="54" y1="38" x2="82" y2="34" stroke="#A78BFA" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="56" y1="48" x2="80" y2="44" stroke="#C4B5FD" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="58" y1="58" x2="76" y2="55" stroke="#C4B5FD" strokeWidth="2.5" strokeLinecap="round" />
    <path
      d="M18 68C18 55 28 45 38 45C46 45 50 51 50 59C50 69 44 77 35 77C25 77 18 73 18 68Z"
      fill="#7C5E64"
    />
  </svg>
);

const WorkProjectArt = () => (
  <svg width="126" height="106" viewBox="0 0 126 106" fill="none" aria-hidden="true">
    <rect x="28" y="34" width="66" height="44" rx="5" fill="#143D33" />
    <rect x="33" y="39" width="56" height="34" rx="2" fill="#FFFFFF" />
    <rect x="36" y="42" width="24" height="22" rx="2" fill="#65A30D" />
    <circle cx="44" cy="49" r="3" fill="#FEF08A" />
    <path d="M36 64L45 53L52 60L57 55L60 64H36Z" fill="#166534" />
    <line x1="65" y1="46" x2="84" y2="46" stroke="#F43F5E" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="65" y1="53" x2="82" y2="53" stroke="#FB7185" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="65" y1="60" x2="78" y2="60" stroke="#FDA4AF" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M20 79H102L108 88H14L20 79Z" fill="#CBD5E1" />
    <rect x="64" y="14" width="46" height="30" rx="15" fill="#FFFFFF" stroke="#E2E8F0" />
    <circle cx="78" cy="29" r="2.8" fill="#EC4899" />
    <circle cx="87" cy="29" r="2.8" fill="#EC4899" />
    <circle cx="96" cy="29" r="2.8" fill="#EC4899" />
  </svg>
);

const FinishPaidArt = () => (
  <svg width="116" height="106" viewBox="0 0 116 106" fill="none" aria-hidden="true">
    <rect x="52" y="18" width="6" height="74" rx="3" fill="#E2E8F0" />
    <circle cx="55" cy="14" r="5" fill="#FB923C" />
    <path
      d="M58 21C70 17 82 25 94 21V52C82 56 70 48 58 52V21Z"
      fill="#16A34A"
    />
    <circle cx="44" cy="72" r="15" fill="#16A34A" />
    <path
      d="M37 72L42 77L51 67"
      stroke="#0F172A"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const MyServicesPage: React.FC<MyServicesPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { createService } = useMarketplace();
  const { showToast } = useNotification();

  const [consultations, setConsultations] = useState<ServiceItem[]>(INITIAL_CONSULTATIONS);
  const [projects, setProjects] = useState<ServiceItem[]>(INITIAL_PROJECTS);
  const [consTab, setConsTab] = useState<ServiceTab>('APPROVED');
  const [projTab, setProjTab] = useState<ServiceTab>('APPROVED');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [showCoachmark, setShowCoachmark] = useState<boolean>(true);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<{ kind: 'CONS' | 'PROJ'; item: ServiceItem } | null>(null);
  const [previewItem, setPreviewItem] = useState<ServiceItem | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Design & Creative');
  const [priceUsd, setPriceUsd] = useState('350');
  const [deliveryDays, setDeliveryDays] = useState('5');
  const [description, setDescription] = useState('');

  const consCounts = {
    APPROVED: consultations.filter(c => c.status === 'APPROVED').length,
    REVIEW: consultations.filter(c => c.status === 'REVIEW').length,
    DRAFTS: consultations.filter(c => c.status === 'DRAFTS').length,
  };

  const projCounts = {
    APPROVED: projects.filter(p => p.status === 'APPROVED').length,
    REVIEW: projects.filter(p => p.status === 'REVIEW').length,
    DRAFTS: projects.filter(p => p.status === 'DRAFTS').length,
  };

  const visibleConsultations = consultations.filter(c => c.status === consTab);
  const visibleProjects = projects.filter(p => p.status === projTab);

  const toggleVisibility = (kind: 'CONS' | 'PROJ', id: string) => {
    const updater = (list: ServiceItem[]) =>
      list.map(item => (item.id === id ? { ...item, visible: !item.visible } : item));
    if (kind === 'CONS') setConsultations(updater);
    else setProjects(updater);
  };

  const handleShare = (item: ServiceItem) => {
    setOpenMenuId(null);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/marketplace`).catch(() => {});
    }
    showToast('Link copied', `Share link for "${item.title}" copied to clipboard.`, 'SUCCESS');
  };

  const handleDelete = (kind: 'CONS' | 'PROJ', item: ServiceItem) => {
    setOpenMenuId(null);
    if (kind === 'CONS') setConsultations(prev => prev.filter(c => c.id !== item.id));
    else setProjects(prev => prev.filter(p => p.id !== item.id));
    showToast('Removed', `"${item.title}" was deleted.`, 'INFO');
  };

  const openEdit = (kind: 'CONS' | 'PROJ', item: ServiceItem) => {
    setOpenMenuId(null);
    setEditingItem({ kind, item });
    setTitle(item.title);
    setDescription(item.subtitle || '');
    setShowCreateModal(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Missing title', 'Please enter a service or project title.', 'WARNING');
      return;
    }

    if (editingItem) {
      const updater = (list: ServiceItem[]) =>
        list.map(it =>
          it.id === editingItem.item.id
            ? { ...it, title: title.trim(), subtitle: description.trim() || it.subtitle }
            : it
        );
      if (editingItem.kind === 'CONS') setConsultations(updater);
      else setProjects(updater);
      showToast('Updated', `"${title.trim()}" has been saved.`, 'SUCCESS');
    } else {
      const newProj: ServiceItem = {
        id: `proj-${Date.now()}`,
        title: title.trim(),
        subtitle: description.trim() || undefined,
        thumbType: 'photo',
        thumbUrl:
          'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=240&q=80',
        views30d: 0,
        orders: 0,
        visible: true,
        status: 'APPROVED',
      };
      setProjects(prev => [newProj, ...prev]);
      createService({
        talent_id: currentUser?.id || 'user-sarah',
        talent_name: currentUser ? `${currentUser.first_name} ${currentUser.last_name}` : 'Refeir Talent',
        talent_avatar: currentUser?.avatar_url || '',
        talent_country: currentUser?.country || 'Nigeria',
        title: title.trim(),
        category,
        description: description.trim() || title.trim(),
        price: createMoney(Math.max(25, Number(priceUsd) || 350), 'USD'),
        delivery_days: Math.max(1, Number(deliveryDays) || 5),
        referral_percentage: 10,
      });
      setProjTab('APPROVED');
      showToast('Project created', 'Your project listing is now live under Approved.', 'SUCCESS');
    }

    setShowCreateModal(false);
    setEditingItem(null);
    setTitle('');
    setDescription('');
  };

  const renderThumb = (item: ServiceItem) => {
    if (item.thumbType === 'wave') {
      return (
        <div className="rf-ms-thumb" style={{ background: '#ffffff' }}>
          <svg width="36" height="26" viewBox="0 0 36 26" fill="none" aria-hidden="true">
            <path d="M2 16C8 16 12 20 12 26H2V16Z" fill="#F59E0B" />
            <path d="M2 10C11 10 18 17 18 26H14C14 19 9 14 2 14V10Z" fill="#F59E0B" />
            <path d="M2 4C14 4 24 14 24 26H20C20 16 12 8 2 8V4Z" fill="#F59E0B" />
          </svg>
        </div>
      );
    }
    if (item.thumbType === 'dark') {
      return (
        <div
          className="rf-ms-thumb"
          style={{
            background: '#0f172a',
            color: '#86efac',
            fontSize: '0.75rem',
            fontWeight: 700,
          }}
        >
          rf
        </div>
      );
    }
    return <img className="rf-ms-thumb" src={item.thumbUrl} alt={item.title} />;
  };

  const renderRows = (kind: 'CONS' | 'PROJ', items: ServiceItem[], tab: ServiceTab) => {
    if (items.length === 0) {
      const noun = kind === 'CONS' ? 'consultations' : 'projects';
      const emptyTitle =
        tab === 'REVIEW'
          ? `No ${noun} under review right now`
          : tab === 'DRAFTS'
          ? `No draft ${noun} right now`
          : `No approved ${noun} right now`;
      const emptySub =
        tab === 'DRAFTS'
          ? `Let’s create a new ${kind === 'CONS' ? 'consultation' : 'project'}.`
          : `Create a new ${kind === 'CONS' ? 'consultation' : 'project'} or finish up a draft.`;

      return (
        <div className="rf-ms-empty">
          <EmptyLandscapeArt />
          <h3 className="rf-ms-empty-title">{emptyTitle}</h3>
          <p className="rf-ms-empty-sub">{emptySub}</p>
        </div>
      );
    }

    return (
      <div className="rf-ms-rows">
        {items.map((item, idx) => {
          const isMenuOpen = openMenuId === item.id;
          return (
            <div
              key={item.id}
              className={`rf-ms-row${isMenuOpen ? ' is-highlighted' : ''}`}
            >
              <div className="rf-ms-row-info">
                {renderThumb(item)}
                <div className="rf-ms-row-text">
                  <h3
                    className={`rf-ms-row-title${kind === 'PROJ' ? ' is-green' : ''}`}
                    onClick={() => kind === 'PROJ' && setPreviewItem(item)}
                  >
                    {item.title}
                  </h3>
                  {item.subtitle && <p className="rf-ms-row-sub">{item.subtitle}</p>}
                </div>
              </div>

              <div className="rf-ms-cell-num">{item.views30d}</div>
              <div className="rf-ms-cell-num">{item.orders}</div>
              <div className="rf-ms-cell-center">
                <button
                  type="button"
                  role="switch"
                  aria-checked={item.visible}
                  aria-label={`Toggle visibility for ${item.title}`}
                  className={`rf-ms-switch${item.visible ? ' is-on' : ''}`}
                  onClick={() => toggleVisibility(kind, item.id)}
                >
                  <span className="rf-ms-switch-knob" />
                </button>
              </div>

              <div className="rf-ms-row-actions">
                {kind === 'CONS' && idx === 0 && showCoachmark && (
                  <div className="rf-ms-coachmark" role="dialog" aria-label="Add a video intro">
                    <div className="rf-ms-coach-top">
                      <span>New</span>
                      <button
                        type="button"
                        className="rf-ms-coach-close"
                        aria-label="Dismiss"
                        onClick={() => setShowCoachmark(false)}
                      >
                        <X size={15} />
                      </button>
                    </div>
                    <h4 className="rf-ms-coach-title">Add a video intro</h4>
                    <p className="rf-ms-coach-body">
                      Stand out by recording a brief video introduction. It’s a great way for clients to see what a consultation with you might be like.
                    </p>
                    <div className="rf-ms-coach-foot">
                      <button
                        type="button"
                        className="rf-ms-coach-btn"
                        onClick={() => {
                          setShowCoachmark(false);
                          openEdit('CONS', item);
                        }}
                      >
                        Let’s go
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  className="rf-ms-circle-btn"
                  aria-label="Share"
                  title="Share"
                  onClick={() => handleShare(item)}
                >
                  <Share2 size={14} />
                </button>
                <button
                  type="button"
                  className={`rf-ms-circle-btn${isMenuOpen ? ' is-active' : ''}`}
                  aria-label="More options"
                  title="More options"
                  onClick={() => setOpenMenuId(isMenuOpen ? null : item.id)}
                >
                  <MoreHorizontal size={15} />
                </button>

                {isMenuOpen && (
                  <div className="rf-ms-menu" role="menu">
                    <button
                      type="button"
                      className="rf-ms-menu-item"
                      onClick={() => {
                        setOpenMenuId(null);
                        setPreviewItem(item);
                      }}
                    >
                      <Eye size={15} />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      className="rf-ms-menu-item"
                      onClick={() => handleShare(item)}
                    >
                      <Share2 size={15} />
                      <span>Share</span>
                    </button>
                    <button
                      type="button"
                      className="rf-ms-menu-item"
                      onClick={() => openEdit(kind, item)}
                    >
                      <Pencil size={15} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      className="rf-ms-menu-item"
                      onClick={() => handleDelete(kind, item)}
                    >
                      <Trash2 size={15} />
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="rf-ms-page">
      <h1 className="rf-ms-h1">Create and manage your services</h1>

      {/* Consultations */}
      <section className="rf-ms-section" aria-label="Consultations">
        <div className="rf-ms-sec-head">
          <h2 className="rf-ms-h2">Consultations</h2>
        </div>

        <div className="rf-ms-bar">
          <div className="rf-ms-tabs" role="tablist">
            {(
              [
                { id: 'APPROVED', label: `Approved (${consCounts.APPROVED})` },
                { id: 'REVIEW', label: `Under Review (${consCounts.REVIEW})` },
                { id: 'DRAFTS', label: `Drafts (${consCounts.DRAFTS})` },
              ] as { id: ServiceTab; label: string }[]
            ).map(t => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={consTab === t.id}
                className={`rf-ms-tab${consTab === t.id ? ' is-active' : ''}`}
                onClick={() => setConsTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {visibleConsultations.length > 0 && (
            <div className="rf-ms-col-heads">
              <span>Views (30 days)</span>
              <span className="rf-ms-col-orders">
                Orders <HelpCircle size={13} />
              </span>
              <span>Visible</span>
              <span />
            </div>
          )}
        </div>

        {renderRows('CONS', visibleConsultations, consTab)}
      </section>

      {/* Projects */}
      <section className="rf-ms-section" aria-label="Projects">
        <div className="rf-ms-sec-head">
          <h2 className="rf-ms-h2">Projects</h2>
          <button
            type="button"
            className="rf-ms-create-btn"
            onClick={() => {
              setEditingItem(null);
              setTitle('');
              setDescription('');
              setShowCreateModal(true);
            }}
          >
            Create a project
          </button>
        </div>

        <div className="rf-ms-bar">
          <div className="rf-ms-tabs" role="tablist">
            {(
              [
                { id: 'APPROVED', label: `Approved (${projCounts.APPROVED})` },
                { id: 'REVIEW', label: `Under Review (${projCounts.REVIEW})` },
                { id: 'DRAFTS', label: `Drafts (${projCounts.DRAFTS})` },
              ] as { id: ServiceTab; label: string }[]
            ).map(t => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={projTab === t.id}
                className={`rf-ms-tab${projTab === t.id ? ' is-active' : ''}`}
                onClick={() => setProjTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {visibleProjects.length > 0 && (
            <div className="rf-ms-col-heads">
              <span>Views (30 days)</span>
              <span className="rf-ms-col-orders">
                Orders <HelpCircle size={13} />
              </span>
              <span>Visible</span>
              <span />
            </div>
          )}
        </div>

        {renderRows('PROJ', visibleProjects, projTab)}
      </section>

      {/* How it works */}
      <section className="rf-ms-section" aria-label="How it works">
        <h2 className="rf-ms-h2">How it works</h2>
        <div className="rf-ms-how-grid">
          <div className="rf-ms-how-card">
            <div className="rf-ms-how-art">
              <GetOrderArt />
            </div>
            <h3 className="rf-ms-card-h3">Get an order</h3>
            <p className="rf-ms-card-p">
              Someone purchased your project! Take a look at the work they need done.
            </p>
          </div>

          <div className="rf-ms-how-card">
            <div className="rf-ms-how-art">
              <WorkProjectArt />
            </div>
            <h3 className="rf-ms-card-h3">Work on the project</h3>
            <p className="rf-ms-card-p">
              Work on the client’s project. Send a message or schedule a meeting if you need to connect.
            </p>
          </div>

          <div className="rf-ms-how-card">
            <div className="rf-ms-how-art">
              <FinishPaidArt />
            </div>
            <h3 className="rf-ms-card-h3">Finish up and get paid</h3>
            <p className="rf-ms-card-p">
              Send your work to the client. You’ll get paid when they approve and close the contract.
            </p>
          </div>
        </div>
      </section>

      {/* Tips for success */}
      <section className="rf-ms-section" aria-label="Tips for success">
        <h2 className="rf-ms-h2">Tips for success</h2>
        <div className="rf-ms-tips-grid">
          <article className="rf-ms-tip-card">
            <div className="rf-ms-tip-photo">
              <img
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=700&q=80"
                alt="Use high-quality images or videos"
                loading="lazy"
              />
            </div>
            <h3 className="rf-ms-card-h3">Use high-quality images or videos</h3>
            <p className="rf-ms-card-p">
              Show off your professional skills by adding work from your portfolio.
            </p>
          </article>

          <article className="rf-ms-tip-card">
            <div className="rf-ms-tip-photo">
              <img
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=700&q=80"
                alt="Respond quickly to clients"
                loading="lazy"
              />
            </div>
            <h3 className="rf-ms-card-h3">Respond quickly to clients</h3>
            <p className="rf-ms-card-p">
              Clients can send questions before they buy. Try responding to these messages quickly so you’re more likely to get an order.
            </p>
          </article>

          <article className="rf-ms-tip-card">
            <div className="rf-ms-tip-photo">
              <img
                src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80"
                alt="Share with your social network"
                loading="lazy"
              />
            </div>
            <h3 className="rf-ms-card-h3">Share with your social network</h3>
            <p className="rf-ms-card-p">
              Tell the world that you’re open to new work. Send a link to anyone or share it directly on your social media feeds.
            </p>
          </article>
        </div>
      </section>

      {/* More resources */}
      <section className="rf-ms-section" aria-label="More resources">
        <div className="rf-ms-sec-head">
          <h2 className="rf-ms-h2">More resources</h2>
          <button
            type="button"
            className="rf-ms-all-link"
            onClick={() => onNavigate('/help')}
          >
            <span>See all articles</span>
            <ArrowRight size={15} />
          </button>
        </div>

        <div className="rf-ms-res-grid">
          <button
            type="button"
            className="rf-ms-res-card"
            onClick={() => onNavigate('/help')}
          >
            <FileEdit size={20} className="rf-ms-res-icon" />
            <div>
              <div className="rf-ms-res-eyebrow">Project Catalog</div>
              <div className="rf-ms-res-title">Tips for creating a project</div>
            </div>
          </button>

          <button
            type="button"
            className="rf-ms-res-card"
            onClick={() => onNavigate('/help')}
          >
            <ClipboardCheck size={20} className="rf-ms-res-icon" />
            <div>
              <div className="rf-ms-res-eyebrow">Project Catalog</div>
              <div className="rf-ms-res-title">Learn how we review your projects</div>
            </div>
          </button>
        </div>
      </section>

      {/* Preview Modal */}
      {previewItem && (
        <div className="rf-modal-backdrop" onClick={() => setPreviewItem(null)}>
          <div
            className="rf-modal-content"
            style={{ padding: '1.5rem' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>Service Preview</h3>
              <button type="button" onClick={() => setPreviewItem(null)} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <div style={{ fontWeight: 600, fontSize: '1.05rem', marginBottom: '0.45rem' }}>
              {previewItem.title}
            </div>
            {previewItem.subtitle && (
              <p style={{ margin: '0 0 1rem', fontSize: '0.875rem', color: 'var(--rf-slate-300)', lineHeight: 1.55 }}>
                {previewItem.subtitle}
              </p>
            )}
            <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--rf-slate-300)', marginBottom: '1.25rem' }}>
              <span>Views (30 days): <strong>{previewItem.views30d}</strong></span>
              <span>Orders: <strong>{previewItem.orders}</strong></span>
              <span>Status: <strong>{previewItem.visible ? 'Visible' : 'Hidden'}</strong></span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="rf-ms-create-btn" onClick={() => setPreviewItem(null)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Project Modal */}
      {showCreateModal && (
        <div className="rf-modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div
            className="rf-modal-content"
            style={{ padding: '1.5rem' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>
                {editingItem ? 'Edit service' : 'Create a project'}
              </h3>
              <button type="button" onClick={() => setShowCreateModal(false)} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Title
                </label>
                <div className="rf-ms-input-wrap">
                  <input
                    type="text"
                    className="rf-bare-input"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="e.g. You will get a modern SaaS landing page design"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

              {!editingItem && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={e => setCategory(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.55rem 0.75rem',
                        borderRadius: '10px',
                        border: '1px solid var(--rf-bg-card-border)',
                        background: 'var(--rf-bg-surface)',
                        color: 'var(--rf-cream)',
                      }}
                    >
                      <option>Design & Creative</option>
                      <option>Development & Tech</option>
                      <option>Video & Audio</option>
                      <option>AI & Automation</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                      Price (USD)
                    </label>
                    <div className="rf-ms-input-wrap">
                      <input
                        type="number"
                        className="rf-bare-input"
                        value={priceUsd}
                        onChange={e => setPriceUsd(e.target.value)}
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                      Delivery (days)
                    </label>
                    <div className="rf-ms-input-wrap">
                      <input
                        type="number"
                        className="rf-bare-input"
                        value={deliveryDays}
                        onChange={e => setDeliveryDays(e.target.value)}
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Summary / Specialties
                </label>
                <div className="rf-ms-input-wrap">
                  <textarea
                    rows={3}
                    className="rf-bare-input"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Describe deliverables or consultation topics"
                    style={{ width: '100%', resize: 'vertical' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.25rem' }}>
                <button
                  type="button"
                  className="rf-btn rf-btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="rf-ms-create-btn">
                  {editingItem ? 'Save changes' : 'Publish project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyServicesPage;
