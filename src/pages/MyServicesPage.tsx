import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { createMoney, formatLocalizedMoney } from '../data/currencies';
import '../styles/workspace-pages.css';
import {
  Clock,
  ExternalLink,
  Layers,
  PauseCircle,
  PlayCircle,
  Plus,
  Search
} from 'lucide-react';

interface MyServicesPageProps {
  onNavigate: (path: string) => void;
}

export const MyServicesPage: React.FC<MyServicesPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { servicesList, createService } = useMarketplace();
  const { showToast } = useNotification();

  const userKey = currentUser?.id || 'guest';
  const pausedKey = `refeir_paused_services_${userKey}`;

  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [pausedIds, setPausedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(pausedKey);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Development & Tech');
  const [priceUsd, setPriceUsd] = useState('450');
  const [deliveryDays, setDeliveryDays] = useState('7');
  const [referralPct, setReferralPct] = useState('12');
  const [description, setDescription] = useState('');

  const myServices = useMemo(() => {
    const owned = servicesList.filter(
      s => s.talent_id === currentUser?.id || (currentUser?.first_name && s.talent_name.includes(currentUser.first_name))
    );
    const list = owned.length > 0 ? owned : servicesList.slice(0, 3);
    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter(
      s =>
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.skills.some(sk => sk.toLowerCase().includes(q))
    );
  }, [servicesList, currentUser, search]);

  const togglePause = (id: string, serviceTitle: string) => {
    setPausedIds(prev => {
      const isPaused = prev.includes(id);
      const next = isPaused ? prev.filter(x => x !== id) : [...prev, id];
      try {
        localStorage.setItem(pausedKey, JSON.stringify(next));
      } catch {}
      showToast(
        isPaused ? 'Service activated' : 'Service paused',
        `"${serviceTitle}" is now ${isPaused ? 'visible in Marketplace' : 'paused'}.`,
        'INFO'
      );
      return next;
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast('Missing details', 'Please enter a service title and description.', 'WARNING');
      return;
    }
    const amt = Math.max(25, Number(priceUsd) || 250);
    const days = Math.max(1, Number(deliveryDays) || 7);
    const refPct = Math.min(30, Math.max(5, Number(referralPct) || 10));
    createService({
      talent_id: currentUser?.id || 'user-sarah',
      talent_name: currentUser ? `${currentUser.first_name} ${currentUser.last_name}` : 'Refeir Talent',
      talent_avatar: currentUser?.avatar_url || '',
      talent_country: currentUser?.country || 'Nigeria',
      title: title.trim(),
      category,
      description: description.trim(),
      price: createMoney(amt, 'USD'),
      delivery_days: days,
      referral_percentage: refPct
    });
    setShowCreateModal(false);
    setTitle('');
    setDescription('');
    showToast('Service published', 'Your service listing is now live on Refeir Marketplace.', 'SUCCESS');
  };

  return (
    <div className="rf-ws">
      <div className="rf-ws-head">
        <div>
          <h1 className="rf-ws-title">My services</h1>
          <p className="rf-ws-sub">
            Package fixed-price deliverables with scout referral incentives so clients and scouts can book you directly.
          </p>
        </div>
        <button type="button" className="rf-ws-btn is-primary" onClick={() => setShowCreateModal(true)}>
          <Plus size={16} />
          <span>Create service</span>
        </button>
      </div>

      <div className="rf-ws-toolbar">
        <div className="rf-ws-search">
          <Search size={16} className="rf-ws-search-icon" />
          <input
            type="search"
            className="rf-ws-input"
            placeholder="Search your services..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button type="button" className="rf-ws-btn" onClick={() => onNavigate('/marketplace')}>
          <ExternalLink size={15} />
          <span>Browse Marketplace</span>
        </button>
      </div>

      {myServices.length === 0 ? (
        <div className="rf-ws-empty">
          <Layers size={28} color="#94a3b8" />
          <h3 className="rf-ws-empty-title">No services yet</h3>
          <p className="rf-ws-empty-sub">Create your first packaged service to start receiving direct bookings.</p>
          <button type="button" className="rf-ws-btn is-primary" onClick={() => setShowCreateModal(true)}>
            Create your first service
          </button>
        </div>
      ) : (
        <div className="rf-ws-grid">
          {myServices.map(service => {
            const isPaused = pausedIds.includes(service.id);
            const localizedPrice = formatLocalizedMoney(service.price, currentUser?.country);
            return (
              <article key={service.id} className="rf-ws-card">
                <div className="rf-ws-card-top">
                  <span className="rf-ws-pill">{service.category}</span>
                  <span className={`rf-ws-pill ${isPaused ? 'is-amber' : 'is-green'}`}>
                    {isPaused ? 'Paused' : 'Active'}
                  </span>
                </div>

                <h2 className="rf-ws-card-title">{service.title}</h2>
                <p className="rf-ws-card-desc">{service.description}</p>

                <div className="rf-ws-card-meta">
                  <strong style={{ color: 'var(--rf-cream)' }}>{localizedPrice}</strong>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Clock size={13} />
                    {service.delivery_days}d delivery
                  </span>
                  <span>{service.referral_percentage}% scout commission</span>
                </div>

                <div className="rf-ws-card-actions" style={{ marginTop: 'auto' }}>
                  <button
                    type="button"
                    className="rf-ws-btn"
                    onClick={() => togglePause(service.id, service.title)}
                  >
                    {isPaused ? <PlayCircle size={15} /> : <PauseCircle size={15} />}
                    <span>{isPaused ? 'Resume' : 'Pause'}</span>
                  </button>
                  <button type="button" className="rf-ws-btn" onClick={() => onNavigate('/marketplace')}>
                    View live
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {showCreateModal && (
        <div className="rf-ws-modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <form
            className="rf-ws-modal"
            onClick={e => e.stopPropagation()}
            onSubmit={handleCreate}
          >
            <div className="rf-ws-card-top">
              <h2 className="rf-ws-card-title">Create a packaged service</h2>
              <button type="button" className="rf-ws-btn" onClick={() => setShowCreateModal(false)}>
                Close
              </button>
            </div>

            <div className="rf-ws-field">
              <label htmlFor="srv-title">Service title</label>
              <input
                id="srv-title"
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Full-Stack Next.js MVP in 10 Days"
                required
              />
            </div>

            <div className="rf-ws-field">
              <label htmlFor="srv-cat">Category</label>
              <select id="srv-cat" value={category} onChange={e => setCategory(e.target.value)}>
                <option value="Development & Tech">Development & Tech</option>
                <option value="Design & Creative">Design & Creative</option>
                <option value="Marketing & Growth">Marketing & Growth</option>
                <option value="Finance & Advisory">Finance & Advisory</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.65rem' }}>
              <div className="rf-ws-field">
                <label htmlFor="srv-price">Price (USD)</label>
                <input
                  id="srv-price"
                  type="number"
                  min={25}
                  value={priceUsd}
                  onChange={e => setPriceUsd(e.target.value)}
                />
              </div>
              <div className="rf-ws-field">
                <label htmlFor="srv-days">Delivery (days)</label>
                <input
                  id="srv-days"
                  type="number"
                  min={1}
                  value={deliveryDays}
                  onChange={e => setDeliveryDays(e.target.value)}
                />
              </div>
              <div className="rf-ws-field">
                <label htmlFor="srv-ref">Scout %</label>
                <input
                  id="srv-ref"
                  type="number"
                  min={5}
                  max={30}
                  value={referralPct}
                  onChange={e => setReferralPct(e.target.value)}
                />
              </div>
            </div>

            <div className="rf-ws-field">
              <label htmlFor="srv-desc">What is included</label>
              <textarea
                id="srv-desc"
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Describe deliverables, milestones, and what clients receive..."
                required
              />
            </div>

            <div className="rf-ws-card-actions" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="rf-ws-btn" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
              <button type="submit" className="rf-ws-btn is-primary">
                Publish service
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
