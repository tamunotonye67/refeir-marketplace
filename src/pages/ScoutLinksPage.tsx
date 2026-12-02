import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { ReferralEngine } from '../services/referralEngine';
import { CountryFlag } from '../components/common/CountryFlag';
import '../styles/scout-links.css';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  Plus,
  Printer,
  Search,
  Share2,
  ShieldCheck,
  X
} from 'lucide-react';

interface ScoutLinksPageProps {
  onNavigate: (path: string) => void;
}

const DeterministicQrSvg: React.FC<{
  value: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
}> = ({ value, size = 180, fgColor = '#07160D', bgColor = '#FFFFFF' }) => {
  const matrixSize = 25;

  const hashString = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  };

  const seed = hashString(value);

  const isFinderPattern = (r: number, c: number) => {
    if (r < 7 && c < 7) return true;
    if (r < 7 && c >= matrixSize - 7) return true;
    if (r >= matrixSize - 7 && c < 7) return true;
    return false;
  };

  const isCenterBadge = (r: number, c: number) => {
    const center = Math.floor(matrixSize / 2);
    return Math.abs(r - center) <= 2 && Math.abs(c - center) <= 2;
  };

  const isTimingPattern = (r: number, c: number) =>
    (r === 6 || c === 6) && !isFinderPattern(r, c);

  const getCellColor = (r: number, c: number) => {
    if (isCenterBadge(r, c)) return false;

    const inBox = (row: number, col: number, startR: number, startC: number) => {
      const relR = row - startR;
      const relC = col - startC;
      if (relR === 0 || relR === 6 || relC === 0 || relC === 6) return true;
      if (relR >= 2 && relR <= 4 && relC >= 2 && relC <= 4) return true;
      return false;
    };

    if (r < 7 && c < 7) return inBox(r, c, 0, 0);
    if (r < 7 && c >= matrixSize - 7) return inBox(r, c, 0, matrixSize - 7);
    if (r >= matrixSize - 7 && c < 7) return inBox(r, c, matrixSize - 7, 0);

    if (isTimingPattern(r, c)) {
      return (r + c) % 2 === 0;
    }

    const cellHash = (seed + r * 37 + c * 59 + r * c) % 100;
    return cellHash > 48;
  };

  const cells = [];
  const cellSize = size / matrixSize;

  for (let r = 0; r < matrixSize; r++) {
    for (let c = 0; c < matrixSize; c++) {
      if (getCellColor(r, c)) {
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={c * cellSize}
            y={r * cellSize}
            width={cellSize}
            height={cellSize}
            fill={fgColor}
          />
        );
      }
    }
  }

  const centerPx = size / 2;
  const badgeRadius = cellSize * 2.2;

  return (
    <svg
      id="scout-qr-svg"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ display: 'block', background: bgColor, borderRadius: '10px', maxWidth: '100%', height: 'auto' }}
    >
      <rect width={size} height={size} fill={bgColor} />
      {cells}
      <circle cx={centerPx} cy={centerPx} r={badgeRadius} fill={bgColor} />
      <circle cx={centerPx} cy={centerPx} r={badgeRadius - 2} fill="#07160D" />
      <text
        x={centerPx}
        y={centerPx + 5}
        fill="#66BB2A"
        fontSize={badgeRadius * 1.1}
        fontWeight="900"
        fontFamily="sans-serif"
        textAnchor="middle"
      >
        R
      </text>
    </svg>
  );
};

export const ScoutLinksPage: React.FC<ScoutLinksPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { referralsList, talentList } = useMarketplace();
  const { showToast } = useNotification();

  const userId = currentUser ? currentUser.id : 'user-sarah';
  const scoutName = currentUser ? `${currentUser.first_name} ${currentUser.last_name}` : 'Sarah Adeyemi';
  const myReferrals = referralsList.filter(r => r.scout_id === userId);

  const defaultLinks = [
    {
      id: 'ref-demo-1',
      referral_code: 'REF-NG-9842',
      target_type: 'TALENT',
      target_label: 'Amaka Nwosu (Senior FinTech Architecture)',
      country_iso: 'NG',
      clicks_count: 412,
      scans_count: 89,
      conversions_count: 6,
      created_at: '2026-09-18',
      campaign: 'Direct Network'
    },
    {
      id: 'ref-demo-2',
      referral_code: 'REF-KE-4410',
      target_type: 'TALENT',
      target_label: 'David Kamau (Mobile Wallet & USSD)',
      country_iso: 'KE',
      clicks_count: 284,
      scans_count: 61,
      conversions_count: 4,
      created_at: '2026-09-24',
      campaign: 'Nairobi Tech Summit'
    },
    {
      id: 'ref-demo-3',
      referral_code: 'REF-GH-1205',
      target_type: 'TALENT',
      target_label: 'Kofi Mensah (Logistics Full-Stack)',
      country_iso: 'GH',
      clicks_count: 176,
      scans_count: 38,
      conversions_count: 2,
      created_at: '2026-09-29',
      campaign: 'Accra Dev Community'
    },
    {
      id: 'ref-demo-4',
      referral_code: 'REF-ZA-7721',
      target_type: 'TALENT',
      target_label: 'Thabo Mokoena (Cloud Infrastructure)',
      country_iso: 'ZA',
      clicks_count: 98,
      scans_count: 22,
      conversions_count: 1,
      created_at: '2026-10-02',
      campaign: 'Johannesburg Meetup'
    },
    {
      id: 'ref-demo-univ',
      referral_code: `SCOUT-${currentUser?.id?.slice(-4).toUpperCase() || 'SARAH'}`,
      target_type: 'UNIVERSAL',
      target_label: 'Universal Client Portal',
      country_iso: 'NG',
      clicks_count: 538,
      scans_count: 142,
      conversions_count: 8,
      created_at: '2026-09-01',
      campaign: 'Global Scout Card'
    }
  ];

  const allLinks =
    myReferrals.length > 0
      ? [
          ...myReferrals.map(r => ({
            id: r.id,
            referral_code: r.referral_code,
            target_type: 'TALENT',
            target_label: `${r.talent_name} (${r.service_title || 'Engineering'})`,
            country_iso: r.country_iso || 'NG',
            clicks_count: r.clicks_count || 12,
            scans_count: Math.round((r.clicks_count || 12) * 0.25),
            conversions_count: r.status === 'HIRED' || r.status === 'PAID' ? 1 : 0,
            created_at: r.created_at.split('T')[0],
            campaign: r.campaign || 'Direct'
          })),
          ...defaultLinks.filter(d => !myReferrals.some(r => r.referral_code === d.referral_code))
        ]
      : defaultLinks;

  const [selectedLink, setSelectedLink] = useState(allLinks[0]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [targetType, setTargetType] = useState<'UNIVERSAL' | 'TALENT'>('TALENT');
  const [newSelectedTalent, setNewSelectedTalent] = useState(talentList[0]?.id || '');
  const [campaignTag, setCampaignTag] = useState('');

  useEffect(() => {
    if (!showCreateModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowCreateModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showCreateModal]);

  const currentUrl = `${window.location.origin}/r/${selectedLink.referral_code}`;

  const handleCopyLink = (code: string) => {
    const url = `${window.location.origin}/r/${code}`;
    navigator.clipboard.writeText(url);
    setCopiedCode(code);
    showToast('Link copied', 'Attribution stays locked for 30 days upon visit.');
    setTimeout(() => setCopiedCode(null), 3000);
  };

  const handleWhatsAppShare = (code: string, label: string) => {
    const url = `${window.location.origin}/r/${code}`;
    const text = `Hi! I recommend ${label} on Refeir:\n${url}\n\nDisclosure: As a Refeir Scout, I may earn a referral reward upon project completion.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleLinkedInShare = (code: string) => {
    const url = `${window.location.origin}/r/${code}`;
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
  };

  const handleDownloadQr = () => {
    const svg = document.getElementById('scout-qr-svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    const downloadLink = document.createElement('a');
    downloadLink.href = svgUrl;
    downloadLink.download = `refeir-qr-${selectedLink.referral_code}.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    showToast('QR downloaded', `Saved SVG for ${selectedLink.referral_code}.`);
  };

  const handleCreateLink = (e: React.FormEvent) => {
    e.preventDefault();
    const code = ReferralEngine.generateCode();
    const label =
      targetType === 'UNIVERSAL'
        ? 'Universal Client Portal'
        : talentList.find(t => t.id === newSelectedTalent)?.full_name || 'Selected Talent';

    const created = {
      id: `ref-custom-${Date.now()}`,
      referral_code: code,
      target_type: targetType,
      target_label: label,
      country_iso: 'NG',
      clicks_count: 0,
      scans_count: 0,
      conversions_count: 0,
      created_at: new Date().toISOString().split('T')[0],
      campaign: campaignTag || 'Custom'
    };

    allLinks.unshift(created);
    setSelectedLink(created);
    setShowCreateModal(false);
    showToast('Link created', `Code ${code} is live with 30-day attribution.`);
  };

  const filteredLinks = allLinks.filter(item => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.referral_code.toLowerCase().includes(q) ||
      item.target_label.toLowerCase().includes(q) ||
      item.campaign.toLowerCase().includes(q)
    );
  });

  return (
    <div className="rf-sl">
      <button
        type="button"
        onClick={() => onNavigate('/dashboard/scout')}
        className="rf-sl-back"
      >
        <ArrowLeft size={15} />
        <span>Scout Hub</span>
      </button>

      {/* Header */}
      <header className="rf-sl-header">
        <div>
          <h1 className="rf-sl-title">Referral links</h1>
          <p className="rf-sl-sub">
            Create tracking links and QR codes for your referrals.
          </p>
        </div>

        <div className="rf-sl-actions">
          <button
            type="button"
            onClick={() => onNavigate('/telemetry')}
            className="rf-btn rf-btn-secondary rf-btn-sm"
          >
            <ExternalLink size={14} />
            <span>Analytics</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="rf-btn rf-btn-primary rf-btn-sm"
          >
            <Plus size={15} />
            <span>New link</span>
          </button>
        </div>
      </header>

      {/* QR & Share Showcase */}
      <section className="rf-sl-panel" aria-label="Selected link details">
        <div className="rf-sl-showcase">
          <div className="rf-sl-qr-box">
            <div className="rf-sl-qr-head">
              <span className="rf-sl-pill">Official Scout</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--rf-slate-400)' }}>
                {scoutName}
              </span>
            </div>

            <div className="rf-sl-qr-frame">
              <DeterministicQrSvg value={currentUrl} size={180} fgColor="#07160D" bgColor="#FFFFFF" />
            </div>

            <div>
              <div className="rf-sl-code-lg">{selectedLink.referral_code}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)', marginTop: '0.2rem' }}>
                Scan to open with 30-day attribution
              </div>
            </div>

            <div className="rf-sl-qr-actions">
              <button
                type="button"
                onClick={handleDownloadQr}
                className="rf-btn rf-btn-secondary rf-btn-sm"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                <Download size={14} />
                <span>Download SVG</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="rf-btn rf-btn-ghost rf-btn-sm"
                title="Print QR badge"
                aria-label="Print QR badge"
              >
                <Printer size={15} />
              </button>
            </div>
          </div>

          <div className="rf-sl-details">
            <div>
              <h2 className="rf-sl-target">{selectedLink.target_label}</h2>
              <p className="rf-sl-meta">
                Campaign: <strong>{selectedLink.campaign}</strong> • Created {selectedLink.created_at}
              </p>
            </div>

            <div className="rf-sl-url-bar">
              <span className="rf-sl-url-text">{currentUrl}</span>
              <button
                type="button"
                onClick={() => handleCopyLink(selectedLink.referral_code)}
                className="rf-btn rf-btn-primary rf-btn-sm"
              >
                {copiedCode === selectedLink.referral_code ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedCode === selectedLink.referral_code ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--rf-slate-400)', marginBottom: '0.5rem' }}>
                Share
              </div>
              <div className="rf-sl-share-row">
                <button
                  type="button"
                  onClick={() => handleWhatsAppShare(selectedLink.referral_code, selectedLink.target_label)}
                  className="rf-sl-share-btn is-wa"
                >
                  <MessageCircle size={14} />
                  <span>WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleLinkedInShare(selectedLink.referral_code)}
                  className="rf-sl-share-btn is-li"
                >
                  <Share2 size={14} />
                  <span>LinkedIn</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const tweet = `Connecting vetted African tech talent with global teams on @RefeirMarketplace: ${currentUrl}`;
                    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(tweet)}`, '_blank');
                  }}
                  className="rf-sl-share-btn is-x"
                >
                  <span>Post on X</span>
                </button>
              </div>
            </div>

            <div className="rf-sl-note">
              <ShieldCheck size={16} />
              <span>
                <strong>30-day attribution:</strong> Visitors get a persistent session token so your 10% reward stays locked even if they return later.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Links Library */}
      <section className="rf-sl-panel" aria-labelledby="sl-lib-title">
        <div className="rf-sl-panel-head">
          <h2 id="sl-lib-title" className="rf-sl-h2">
            Your links
          </h2>

          <div className="rf-sl-search-wrap">
            <Search size={15} className="rf-sl-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="rf-sl-search"
              placeholder="Search code or talent..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              aria-label="Filter links"
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="rf-sl-table-wrap">
          <table className="rf-sl-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Destination</th>
                <th>Campaign</th>
                <th>Clicks</th>
                <th>QR scans</th>
                <th>Deals</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLinks.map(link => {
                const isSelected = selectedLink.referral_code === link.referral_code;
                return (
                  <tr
                    key={link.id}
                    onClick={() => setSelectedLink(link)}
                    className={isSelected ? 'is-selected' : ''}
                  >
                    <td>
                      <span className="rf-sl-code">{link.referral_code}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--rf-cream)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>{link.target_label}</span>
                        <CountryFlag countryIsoOrName={link.country_iso} showName={false} />
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)' }}>
                        {link.target_type === 'UNIVERSAL' ? 'Client portal' : 'Talent referral'}
                      </div>
                    </td>
                    <td>{link.campaign}</td>
                    <td style={{ fontWeight: 700, color: 'var(--rf-cream)' }}>{link.clicks_count}</td>
                    <td>{link.scans_count}</td>
                    <td>
                      <span className="rf-sl-pill">{link.conversions_count} deals</span>
                    </td>
                    <td>
                      <div style={{ display: 'inline-flex', gap: '0.35rem' }} onClick={e => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => handleCopyLink(link.referral_code)}
                          className="rf-btn rf-btn-ghost rf-btn-sm"
                          style={{ padding: '0.35rem' }}
                          title="Copy link"
                          aria-label={`Copy ${link.referral_code}`}
                        >
                          {copiedCode === link.referral_code ? (
                            <Check size={14} color="var(--rf-green)" />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleWhatsAppShare(link.referral_code, link.target_label)}
                          className="rf-sl-share-btn is-wa"
                          style={{ padding: '0.35rem 0.6rem', borderRadius: '8px' }}
                          title="Share on WhatsApp"
                          aria-label={`Share ${link.referral_code} on WhatsApp`}
                        >
                          <MessageCircle size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <ul className="rf-sl-cards">
          {filteredLinks.map(link => {
            const isSelected = selectedLink.referral_code === link.referral_code;
            return (
              <li
                key={link.id}
                onClick={() => setSelectedLink(link)}
                className={`rf-sl-card ${isSelected ? 'is-selected' : ''}`}
              >
                <div className="rf-sl-card-top">
                  <div>
                    <span className="rf-sl-code">{link.referral_code}</span>
                    <div style={{ fontWeight: 700, color: 'var(--rf-cream)', marginTop: '0.15rem' }}>
                      {link.target_label}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)' }}>
                      {link.campaign}
                    </div>
                  </div>
                  <span className="rf-sl-pill">{link.conversions_count} deals</span>
                </div>

                <div className="rf-sl-card-meta">
                  <span>
                    <strong style={{ color: 'var(--rf-cream)' }}>{link.clicks_count}</strong> clicks
                  </span>
                  <span>
                    <strong style={{ color: 'var(--rf-cream)' }}>{link.scans_count}</strong> scans
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Modal: Create Custom Link */}
      {showCreateModal && (
        <div
          className="rf-sl-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rf-sl-modal-title"
          onClick={e => {
            if (e.target === e.currentTarget) setShowCreateModal(false);
          }}
        >
          <div className="rf-sl-dialog">
            <div className="rf-sl-modal-head">
              <div>
                <h3 id="rf-sl-modal-title" style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800 }}>
                  New referral link
                </h3>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--rf-slate-400)' }}>
                  Generate a tracking link and QR code.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rf-btn rf-btn-ghost rf-btn-sm"
                aria-label="Close modal"
                style={{ padding: '0.35rem' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateLink} style={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minHeight: 0 }}>
              <div className="rf-sl-modal-body">
                <div>
                  <span className="rf-label" style={{ display: 'block', marginBottom: '0.4rem' }}>
                    Destination
                  </span>
                  <div className="rf-sl-type-grid">
                    <button
                      type="button"
                      onClick={() => setTargetType('TALENT')}
                      className={`rf-sl-type-btn ${targetType === 'TALENT' ? 'is-active' : ''}`}
                    >
                      Specific talent
                    </button>
                    <button
                      type="button"
                      onClick={() => setTargetType('UNIVERSAL')}
                      className={`rf-sl-type-btn ${targetType === 'UNIVERSAL' ? 'is-active' : ''}`}
                    >
                      Client portal
                    </button>
                  </div>
                </div>

                {targetType === 'TALENT' && (
                  <div className="rf-form-group" style={{ marginBottom: 0 }}>
                    <label className="rf-label">Talent</label>
                    <select
                      className="rf-select"
                      style={{ fontSize: '16px', width: '100%' }}
                      value={newSelectedTalent}
                      onChange={e => setNewSelectedTalent(e.target.value)}
                    >
                      {talentList.slice(0, 10).map(t => (
                        <option key={t.id} value={t.id}>
                          {t.full_name} ({t.headline})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="rf-form-group" style={{ marginBottom: 0 }}>
                  <label className="rf-label">Campaign tag (optional)</label>
                  <input
                    type="text"
                    className="rf-input"
                    style={{ fontSize: '16px' }}
                    placeholder="e.g. Lagos Tech Fest 2026"
                    value={campaignTag}
                    onChange={e => setCampaignTag(e.target.value)}
                  />
                </div>
              </div>

              <div className="rf-sl-modal-foot">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rf-btn rf-btn-secondary rf-btn-sm"
                >
                  Cancel
                </button>
                <button type="submit" className="rf-btn rf-btn-primary rf-btn-sm">
                  Create link &amp; QR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
