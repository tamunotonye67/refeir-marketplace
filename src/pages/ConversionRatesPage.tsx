import React, { useState } from 'react';
import { useNotification } from '../context/NotificationContext';
import '../styles/conversions.css';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Clock,
  Download,
  Target,
  Users,
  Zap
} from 'lucide-react';

interface ConversionRatesPageProps {
  onNavigate: (path: string) => void;
}

export const ConversionRatesPage: React.FC<ConversionRatesPageProps> = ({ onNavigate }) => {
  const { showToast } = useNotification();
  const [timeRange, setTimeRange] = useState<'30d' | '90d' | 'ytd' | 'all'>('30d');

  const funnelStages = [
    {
      step: 1,
      name: 'Link clicks',
      count: '1,428',
      pctNum: 100,
      percentage: '100%',
      dropoff: '—',
      desc: 'Unique visitors opening your referral links'
    },
    {
      step: 2,
      name: 'Profile views',
      count: '684',
      pctNum: 47.9,
      percentage: '47.9%',
      dropoff: '-52.1%',
      desc: 'Clients viewing talent portfolios and reviews'
    },
    {
      step: 3,
      name: 'Chats started',
      count: '248',
      pctNum: 17.4,
      percentage: '17.4%',
      dropoff: '-30.5%',
      desc: 'Direct scoping conversations started'
    },
    {
      step: 4,
      name: 'Offers funded',
      count: '96',
      pctNum: 6.7,
      percentage: '6.7%',
      dropoff: '-10.7%',
      desc: 'Accepted contracts funded for milestones'
    },
    {
      step: 5,
      name: 'Paid milestones',
      count: '88',
      pctNum: 6.2,
      percentage: '6.2%',
      dropoff: '-0.5%',
      desc: 'Completed work with 10% commission paid'
    }
  ];

  const categoryConversions = [
    {
      category: 'Software & Mobile',
      referralCount: 42,
      conversionRate: 24.5,
      avgProjectValue: '₦3,850,000',
      totalEarned: '₦1,617,000',
      avgVelocityDays: '6 days'
    },
    {
      category: 'AI & Data Science',
      referralCount: 28,
      conversionRate: 21.0,
      avgProjectValue: '₦4,400,000',
      totalEarned: '₦1,232,000',
      avgVelocityDays: '5 days'
    },
    {
      category: 'UI/UX & Design',
      referralCount: 36,
      conversionRate: 18.2,
      avgProjectValue: '₦2,100,000',
      totalEarned: '₦756,000',
      avgVelocityDays: '4 days'
    },
    {
      category: 'Growth & Marketing',
      referralCount: 19,
      conversionRate: 14.6,
      avgProjectValue: '₦2,600,000',
      totalEarned: '₦494,000',
      avgVelocityDays: '8 days'
    }
  ];

  const handleExport = () => {
    showToast('Report exported', 'Your conversion summary CSV is ready.', 'INFO');
  };

  return (
    <div className="rf-cv">
      <button
        type="button"
        onClick={() => onNavigate('/dashboard/scout')}
        className="rf-cv-back"
      >
        <ArrowLeft size={15} />
        <span>Scout Hub</span>
      </button>

      {/* Header */}
      <header className="rf-cv-header">
        <div>
          <h1 className="rf-cv-title">Conversions</h1>
          <p className="rf-cv-sub">
            Track how your referrals move from clicks to paid milestones.
          </p>
        </div>

        <div className="rf-cv-controls">
          <div className="rf-cv-tabs" role="tablist" aria-label="Timeframe">
            {(['30d', '90d', 'ytd', 'all'] as const).map(p => (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={timeRange === p}
                onClick={() => setTimeRange(p)}
                className={`rf-cv-tab ${timeRange === p ? 'is-active' : ''}`}
              >
                {p === 'all' ? 'All' : p.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="rf-btn rf-btn-secondary rf-btn-sm"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </header>

      {/* KPI Metrics */}
      <section className="rf-cv-kpis" aria-label="Conversion metrics">
        <div className="rf-cv-kpi">
          <div className="rf-cv-kpi-top">
            <span className="rf-cv-kpi-label">Conversion rate</span>
            <span className="rf-cv-kpi-icon" aria-hidden="true">
              <Target size={15} />
            </span>
          </div>
          <div className="rf-cv-kpi-val is-accent">18.4%</div>
          <div className="rf-cv-kpi-note">Top 10% of Scouts</div>
        </div>

        <div className="rf-cv-kpi">
          <div className="rf-cv-kpi-top">
            <span className="rf-cv-kpi-label">Chat rate</span>
            <span className="rf-cv-kpi-icon" aria-hidden="true">
              <Users size={15} />
            </span>
          </div>
          <div className="rf-cv-kpi-val">36.2%</div>
          <div className="rf-cv-kpi-note">Visitors starting a chat</div>
        </div>

        <div className="rf-cv-kpi">
          <div className="rf-cv-kpi-top">
            <span className="rf-cv-kpi-label">Funded rate</span>
            <span className="rf-cv-kpi-icon" aria-hidden="true">
              <Zap size={15} />
            </span>
          </div>
          <div className="rf-cv-kpi-val">91.6%</div>
          <div className="rf-cv-kpi-note">Accepted offers funded</div>
        </div>

        <div className="rf-cv-kpi">
          <div className="rf-cv-kpi-top">
            <span className="rf-cv-kpi-label">Avg. time to payout</span>
            <span className="rf-cv-kpi-icon" aria-hidden="true">
              <Clock size={15} />
            </span>
          </div>
          <div className="rf-cv-kpi-val">5.4 days</div>
          <div className="rf-cv-kpi-note">Click to first payout</div>
        </div>
      </section>

      {/* Referral Funnel */}
      <section className="rf-cv-panel" aria-labelledby="cv-funnel-title">
        <h2 id="cv-funnel-title" className="rf-cv-h2">
          Referral funnel
        </h2>

        <ul className="rf-cv-funnel">
          {funnelStages.map(stage => (
            <li key={stage.step} className="rf-cv-stage">
              <div className="rf-cv-stage-main">
                <span className="rf-cv-step-num">{stage.step}</span>
                <div>
                  <div className="rf-cv-stage-title">{stage.name}</div>
                  <div className="rf-cv-stage-desc">{stage.desc}</div>
                </div>
              </div>

              <div className="rf-cv-bar-track" aria-hidden="true">
                <div className="rf-cv-bar-fill" style={{ width: `${stage.pctNum}%` }} />
              </div>

              <div className="rf-cv-stage-metrics">
                <span className="rf-cv-stage-count">{stage.count}</span>
                <span className="rf-cv-stage-pct">{stage.percentage}</span>
                <span className={`rf-cv-stage-drop ${stage.dropoff !== '—' ? 'is-neg' : ''}`}>
                  {stage.dropoff}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* By Specialty */}
      <section className="rf-cv-panel" aria-labelledby="cv-cat-title">
        <h2 id="cv-cat-title" className="rf-cv-h2">
          By specialty
        </h2>

        <div className="rf-cv-table-wrap">
          <table className="rf-cv-table">
            <thead>
              <tr>
                <th>Specialty</th>
                <th>Referrals</th>
                <th>Close rate</th>
                <th>Avg. contract</th>
                <th>Time to pay</th>
                <th>Commission</th>
              </tr>
            </thead>
            <tbody>
              {categoryConversions.map((cat, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 700, color: 'var(--rf-cream)' }}>{cat.category}</td>
                  <td>{cat.referralCount}</td>
                  <td>
                    <span className="rf-cv-pill">{cat.conversionRate}%</span>
                  </td>
                  <td>{cat.avgProjectValue}</td>
                  <td>{cat.avgVelocityDays}</td>
                  <td style={{ fontWeight: 800, color: 'var(--rf-green)' }}>{cat.totalEarned}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <ul className="rf-cv-cards">
          {categoryConversions.map((cat, idx) => (
            <li key={idx} className="rf-cv-card">
              <div className="rf-cv-card-top">
                <span className="rf-cv-card-title">{cat.category}</span>
                <span className="rf-cv-pill">{cat.conversionRate}%</span>
              </div>
              <div className="rf-cv-card-grid">
                <div>
                  Referrals
                  <b>{cat.referralCount}</b>
                </div>
                <div>
                  Avg. contract
                  <b>{cat.avgProjectValue}</b>
                </div>
                <div>
                  Time to pay
                  <b>{cat.avgVelocityDays}</b>
                </div>
                <div>
                  Commission
                  <b style={{ color: 'var(--rf-green)' }}>{cat.totalEarned}</b>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Tip Strip */}
      <div className="rf-cv-strip">
        <div className="rf-cv-strip-icon" aria-hidden="true">
          <BookOpen size={16} />
        </div>
        <div className="rf-cv-strip-text">
          <strong>Tip:</strong> Referrals shared with a short personal note convert <strong>3.4× higher</strong> than plain links.
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/marketplace')}
          className="rf-btn rf-btn-primary rf-btn-sm"
        >
          <span>Browse talent</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};
