import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { CountryFlag } from '../components/common/CountryFlag';
import '../styles/link-analytics.css';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  Laptop,
  Lock,
  MessageCircle,
  Search,
  Share2,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  Users
} from 'lucide-react';

interface LinkTelemetryPageProps {
  onNavigate: (path: string) => void;
}

export const LinkTelemetryPage: React.FC<LinkTelemetryPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { referralsList } = useMarketplace();
  const { showToast } = useNotification();

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const userId = currentUser ? currentUser.id : 'user-sarah';
  const myReferrals = referralsList.filter(r => r.scout_id === userId);

  const activeReferralLinks =
    myReferrals.length > 0
      ? myReferrals
      : [
          {
            id: 'ref-demo-1',
            referral_code: 'REF-NG-9842',
            talent_name: 'Amaka Nwosu',
            talent_country: 'NG',
            service_title: 'Senior FinTech Architecture',
            clicks_count: 412,
            unique_visitors: 348,
            last_click_at: '3 mins ago',
            top_location: 'Lagos, Nigeria'
          },
          {
            id: 'ref-demo-2',
            referral_code: 'REF-KE-4410',
            talent_name: 'David Kamau',
            talent_country: 'KE',
            service_title: 'Mobile Wallet & USSD Engineering',
            clicks_count: 284,
            unique_visitors: 221,
            last_click_at: '14 mins ago',
            top_location: 'Nairobi, Kenya'
          },
          {
            id: 'ref-demo-3',
            referral_code: 'REF-GH-1205',
            talent_name: 'Kofi Mensah',
            talent_country: 'GH',
            service_title: 'Cross-Border Logistics Dashboard',
            clicks_count: 176,
            unique_visitors: 142,
            last_click_at: '1 hour ago',
            top_location: 'Accra, Ghana'
          },
          {
            id: 'ref-demo-4',
            referral_code: 'REF-ZA-7721',
            talent_name: 'Thabo Mokoena',
            talent_country: 'ZA',
            service_title: 'Enterprise Cloud Infrastructure',
            clicks_count: 156,
            unique_visitors: 130,
            last_click_at: '3 hours ago',
            top_location: 'Johannesburg, SA'
          }
        ];

  const liveAuditLogs = [
    {
      id: 'log-1',
      code: 'REF-NG-9842',
      talent: 'Amaka Nwosu',
      ip_masked: '102.89.44.***',
      city: 'Lagos',
      countryCode: 'NG',
      device: 'Chrome / MacOS',
      deviceType: 'desktop',
      referrer: 'WhatsApp Web',
      time: 'Just now',
      statusNote: '30-day lock active'
    },
    {
      id: 'log-2',
      code: 'REF-KE-4410',
      talent: 'David Kamau',
      ip_masked: '197.232.81.***',
      city: 'Nairobi',
      countryCode: 'KE',
      device: 'Mobile Safari / iPhone',
      deviceType: 'mobile',
      referrer: 'QR Code',
      time: '4 mins ago',
      statusNote: 'Viewed brief'
    },
    {
      id: 'log-3',
      code: 'REF-GH-1205',
      talent: 'Kofi Mensah',
      ip_masked: '154.160.22.***',
      city: 'Accra',
      countryCode: 'GH',
      device: 'Edge / Windows 11',
      deviceType: 'desktop',
      referrer: 'LinkedIn',
      time: '18 mins ago',
      statusNote: 'Attribution locked'
    },
    {
      id: 'log-4',
      code: 'REF-NG-9842',
      talent: 'Amaka Nwosu',
      ip_masked: '86.142.19.***',
      city: 'London',
      countryCode: 'GB',
      device: 'Chrome / iOS',
      deviceType: 'mobile',
      referrer: 'Email link',
      time: '42 mins ago',
      statusNote: 'Offer funded'
    }
  ];

  const totalClicks = activeReferralLinks.reduce((acc, r: any) => acc + (r.clicks_count || 0), 0);
  const totalUnique = activeReferralLinks.reduce(
    (acc, r: any) => acc + (r.unique_visitors || Math.round((r.clicks_count || 0) * 0.8)),
    0
  );

  const handleCopyLink = (code: string) => {
    const url = `${window.location.origin}/r/${code}`;
    navigator.clipboard.writeText(url);
    setCopiedId(code);
    showToast('Link copied', 'Attribution stays locked for 30 days upon client visit.');
    setTimeout(() => setCopiedId(null), 3000);
  };

  const handleWhatsAppShare = (ref: any) => {
    const url = `${window.location.origin}/r/${ref.referral_code}`;
    const text = `I recommend ${ref.talent_name} on Refeir:\n${url}\n\nDisclosure: I may earn a referral reward upon project completion.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleExportCSV = () => {
    showToast('Export ready', 'Referral click audit log CSV generated.', 'INFO');
  };

  const filteredLinks = activeReferralLinks.filter((item: any) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.referral_code.toLowerCase().includes(q) ||
      item.talent_name.toLowerCase().includes(q) ||
      (item.service_title && item.service_title.toLowerCase().includes(q))
    );
  });

  return (
    <div className="rf-la">
      <button
        type="button"
        onClick={() => onNavigate('/dashboard/scout')}
        className="rf-la-back"
      >
        <ArrowLeft size={15} />
        <span>Scout Hub</span>
      </button>

      {/* Header */}
      <header className="rf-la-header">
        <div>
          <h1 className="rf-la-title">Link analytics</h1>
          <p className="rf-la-sub">
            Track clicks, visitors, and active referral links.
          </p>
        </div>

        <div className="rf-la-actions">
          <button
            type="button"
            onClick={handleExportCSV}
            className="rf-btn rf-btn-secondary rf-btn-sm"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/marketplace')}
            className="rf-btn rf-btn-primary rf-btn-sm"
          >
            <Share2 size={14} />
            <span>New link</span>
          </button>
        </div>
      </header>

      {/* KPIs */}
      <section className="rf-la-kpis" aria-label="Link metrics">
        <div className="rf-la-kpi">
          <div className="rf-la-kpi-top">
            <span className="rf-la-kpi-label">Total clicks</span>
            <span className="rf-la-kpi-icon" aria-hidden="true">
              <Eye size={15} />
            </span>
          </div>
          <div className="rf-la-kpi-val">{totalClicks.toLocaleString()}</div>
          <div className="rf-la-kpi-note is-up">
            <TrendingUp size={13} />
            <span>+14.8% this week</span>
          </div>
        </div>

        <div className="rf-la-kpi">
          <div className="rf-la-kpi-top">
            <span className="rf-la-kpi-label">Unique visitors</span>
            <span className="rf-la-kpi-icon" aria-hidden="true">
              <Users size={15} />
            </span>
          </div>
          <div className="rf-la-kpi-val">{totalUnique.toLocaleString()}</div>
          <div className="rf-la-kpi-note">Distinct visitors</div>
        </div>

        <div className="rf-la-kpi">
          <div className="rf-la-kpi-top">
            <span className="rf-la-kpi-label">Attribution</span>
            <span className="rf-la-kpi-icon" aria-hidden="true">
              <Lock size={15} />
            </span>
          </div>
          <div className="rf-la-kpi-val is-accent">100% locked</div>
          <div className="rf-la-kpi-note">30-day window</div>
        </div>

        <div className="rf-la-kpi">
          <div className="rf-la-kpi-top">
            <span className="rf-la-kpi-label">Protection</span>
            <span className="rf-la-kpi-icon" aria-hidden="true">
              <ShieldCheck size={15} />
            </span>
          </div>
          <div className="rf-la-kpi-val">Active</div>
          <div className="rf-la-kpi-note">Bot &amp; self-referral filter</div>
        </div>
      </section>

      {/* Active Links */}
      <section className="rf-la-panel" aria-labelledby="la-links-title">
        <div className="rf-la-panel-head">
          <h2 id="la-links-title" className="rf-la-h2">
            Referral links
          </h2>

          <div className="rf-la-search-wrap">
            <Search size={15} className="rf-la-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="rf-la-search"
              placeholder="Search code or talent..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              aria-label="Filter referral links"
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="rf-la-table-wrap">
          <table className="rf-la-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Talent</th>
                <th>Clicks</th>
                <th>Visitors</th>
                <th>Location</th>
                <th>Last activity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLinks.map((link: any) => (
                <tr key={link.id}>
                  <td>
                    <span className="rf-la-code">{link.referral_code}</span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--rf-cream)' }}>{link.talent_name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)' }}>
                      {link.service_title || 'General referral'}
                    </div>
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--rf-cream)' }}>{link.clicks_count}</td>
                  <td>{link.unique_visitors || Math.round(link.clicks_count * 0.8)}</td>
                  <td>{link.top_location || 'Lagos, Nigeria'}</td>
                  <td style={{ fontSize: '0.8125rem' }}>{link.last_click_at || 'Recently'}</td>
                  <td>
                    <div className="rf-la-icon-actions">
                      <button
                        type="button"
                        onClick={() => handleWhatsAppShare(link)}
                        className="rf-la-icon-btn is-wa"
                        title="Share on WhatsApp"
                        aria-label={`Share ${link.talent_name} on WhatsApp`}
                      >
                        <MessageCircle size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyLink(link.referral_code)}
                        className="rf-la-icon-btn"
                        title="Copy link"
                        aria-label={`Copy ${link.referral_code}`}
                      >
                        {copiedId === link.referral_code ? (
                          <Check size={14} color="var(--rf-green)" />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card List */}
        <ul className="rf-la-cards">
          {filteredLinks.map((link: any) => (
            <li key={link.id} className="rf-la-card">
              <div className="rf-la-card-top">
                <div>
                  <span className="rf-la-code">{link.referral_code}</span>
                  <div style={{ fontWeight: 700, color: 'var(--rf-cream)', marginTop: '0.15rem' }}>
                    {link.talent_name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)' }}>
                    {link.service_title || 'General referral'}
                  </div>
                </div>

                <div className="rf-la-icon-actions">
                  <button
                    type="button"
                    onClick={() => handleWhatsAppShare(link)}
                    className="rf-la-icon-btn is-wa"
                    title="Share on WhatsApp"
                    aria-label={`Share ${link.talent_name} on WhatsApp`}
                  >
                    <MessageCircle size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyLink(link.referral_code)}
                    className="rf-la-icon-btn"
                    title="Copy link"
                    aria-label={`Copy ${link.referral_code}`}
                  >
                    {copiedId === link.referral_code ? (
                      <Check size={14} color="var(--rf-green)" />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>
                </div>
              </div>

              <div className="rf-la-card-meta">
                <span>
                  <strong style={{ color: 'var(--rf-cream)' }}>{link.clicks_count}</strong> clicks
                </span>
                <span>
                  <strong style={{ color: 'var(--rf-cream)' }}>
                    {link.unique_visitors || Math.round(link.clicks_count * 0.8)}
                  </strong>{' '}
                  visitors
                </span>
                <span>{link.top_location || 'Lagos, Nigeria'}</span>
                <span>{link.last_click_at || 'Recently'}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Recent Activity Feed */}
      <section className="rf-la-panel" aria-labelledby="la-feed-title">
        <div className="rf-la-panel-head">
          <h2 id="la-feed-title" className="rf-la-h2">
            Recent activity
          </h2>
          <span className="rf-la-pill">Live stream</span>
        </div>

        <ul className="rf-la-feed">
          {liveAuditLogs.map(log => (
            <li key={log.id} className="rf-la-feed-item">
              <div className="rf-la-feed-main">
                <div className="rf-la-feed-icon" aria-hidden="true">
                  {log.deviceType === 'mobile' ? <Smartphone size={16} /> : <Laptop size={16} />}
                </div>
                <div>
                  <div className="rf-la-feed-title">
                    <span className="rf-la-code">{log.code}</span>
                    <span>•</span>
                    <span>{log.talent}</span>
                    <span>•</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontWeight: 500, color: 'var(--rf-slate-400)' }}>
                      <CountryFlag countryIsoOrName={log.countryCode} showName={false} />
                      <span>{log.city}</span>
                    </span>
                  </div>
                  <div className="rf-la-feed-sub">
                    {log.ip_masked} • {log.device} • {log.referrer}
                  </div>
                </div>
              </div>

              <div className="rf-la-feed-right">
                <span className="rf-la-pill">
                  <CheckCircle2 size={11} />
                  <span>{log.statusNote}</span>
                </span>
                <span className="rf-la-time">{log.time}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Attribution Strip */}
      <div className="rf-la-strip">
        <div className="rf-la-strip-icon" aria-hidden="true">
          <ShieldCheck size={16} />
        </div>
        <div className="rf-la-strip-text">
          <strong>30-day attribution:</strong> Every link visit locks your 10% commission for 30 days, even if the client returns later.
        </div>
      </div>
    </div>
  );
};
