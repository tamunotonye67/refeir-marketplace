import React from 'react';
import { Service } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { CountryFlag } from '../common/CountryFlag';
import { formatLocalizedMoney } from '../../data/currencies';
import '../../styles/service-card.css';
import { Award, Clock, RefreshCw, Share2, ShieldCheck, ShoppingBag } from 'lucide-react';

interface ServiceCardProps {
  service: Service;
  onSelect: (service: Service) => void;
  onRefer: (service: Service) => void;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  service,
  onSelect,
  onRefer
}) => {
  const { currentUser } = useAuth();
  const activeRole = currentUser?.active_role;

  return (
    <article className="rf-sc">
      {/* Cover Image */}
      <div className="rf-sc-media">
        <img
          src={service.image_url}
          alt={service.title}
          className="rf-sc-img"
        />

        {activeRole === 'CLIENT' ? (
          <span className="rf-sc-badge is-client">
            <ShieldCheck size={12} />
            <span>0% fee • Protected</span>
          </span>
        ) : (
          <span className="rf-sc-badge">
            <Award size={12} />
            <span>{service.referral_percentage}% referral</span>
          </span>
        )}
      </div>

      {/* Body */}
      <div className="rf-sc-body">
        <div className="rf-sc-author">
          <div className="rf-sc-author-left">
            <img
              src={service.talent_avatar}
              alt={service.talent_name}
              className="rf-sc-avatar"
            />
            <span className="rf-sc-author-name">{service.talent_name}</span>
          </div>
          <CountryFlag countryIsoOrName={service.talent_country} />
        </div>

        <h4 onClick={() => onSelect(service)} className="rf-sc-title">
          {service.title}
        </h4>

        <div className="rf-sc-meta">
          <span className="rf-sc-meta-item">
            <Clock size={13} />
            <span>{service.delivery_days}d delivery</span>
          </span>
          <span className="rf-sc-meta-item">
            <RefreshCw size={13} />
            <span>{service.revisions} revisions</span>
          </span>
        </div>

        <div className="rf-sc-foot">
          <div>
            <div className="rf-sc-price-label">From</div>
            <div className="rf-sc-price">{formatLocalizedMoney(service.price, currentUser?.country, true)}</div>
          </div>

          <div className="rf-sc-actions">
            {activeRole === 'CLIENT' ? (
              <button
                type="button"
                onClick={() => onSelect(service)}
                className="rf-btn rf-btn-primary rf-btn-sm"
                title="Order service"
              >
                <ShoppingBag size={13} />
                <span>Order</span>
              </button>
            ) : activeRole === 'SCOUT' ? (
              <>
                <button
                  type="button"
                  onClick={() => onRefer(service)}
                  className="rf-btn rf-btn-mint rf-btn-sm"
                  title="Refer this service"
                >
                  <Share2 size={12} />
                  <span>Refer ({service.referral_percentage}%)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelect(service)}
                  className="rf-btn rf-btn-secondary rf-btn-sm"
                >
                  <span>Details</span>
                </button>
              </>
            ) : activeRole === 'TALENT' ? (
              <button
                type="button"
                onClick={() => onSelect(service)}
                className="rf-btn rf-btn-secondary rf-btn-sm"
              >
                <span>View</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onRefer(service)}
                  className="rf-btn rf-btn-mint rf-btn-sm"
                >
                  <span>Refer</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelect(service)}
                  className="rf-btn rf-btn-secondary rf-btn-sm"
                >
                  <span>Order</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
