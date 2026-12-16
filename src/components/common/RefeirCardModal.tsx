import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Wifi, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import '../../styles/refeir-card-modal.css';

interface RefeirCardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RefeirCardModal: React.FC<RefeirCardModalProps> = ({ isOpen, onClose }) => {
  const { currentUser } = useAuth();
  const { showToast } = useNotification();
  const userKey = currentUser?.id || 'guest';
  const storageKey = `refeir_card_waitlist_${userKey}`;

  const [joined, setJoined] = useState(() => {
    try {
      return localStorage.getItem(storageKey) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      setJoined(localStorage.getItem(storageKey) === '1');
    } catch {}
  }, [storageKey]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cardHolder =
    currentUser?.first_name && currentUser.first_name !== 'New'
      ? `${currentUser.first_name} ${currentUser.last_name || ''}`.trim().toUpperCase()
      : 'ALEX MORGAN';

  const handleWaitlist = () => {
    if (joined) {
      showToast('Already on the waitlist', 'We will notify you as soon as Refeir Card is ready.', 'INFO');
      return;
    }
    setJoined(true);
    try {
      localStorage.setItem(storageKey, '1');
    } catch {}
    showToast(
      'Joined Refeir Card waitlist!',
      'You will be notified as soon as Refeir Card is available for your account.',
      'SUCCESS'
    );
  };

  return (
    <div
      className="rf-rcm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Refeir Card"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="rf-rcm-dialog">
        {/* Subtle sweeping curved line accent */}
        <svg className="rf-rcm-arc" viewBox="0 0 500 540" fill="none" aria-hidden="true">
          <path
            d="M-40 160 C 120 40, 340 40, 540 180"
            stroke="rgba(52, 211, 153, 0.35)"
            strokeWidth="1"
          />
          <path
            d="M-30 430 C 140 330, 360 390, 530 270"
            stroke="rgba(102, 187, 42, 0.28)"
            strokeWidth="1"
          />
        </svg>

        <div className="rf-rcm-head">
          <div className="rf-rcm-head-left">
            <span className="rf-rcm-head-title">Refeir Card</span>
            <span className="rf-rcm-badge">COMING SOON</span>
          </div>
          <button
            type="button"
            className="rf-rcm-close"
            onClick={onClose}
            aria-label="Close Refeir Card modal"
          >
            <X size={16} />
          </button>
        </div>

        <div className="rf-rcm-card-stage">
          <div className="rf-rcm-orb" aria-hidden="true" />
          <div className="rf-rcm-card">
            <div className="rf-rcm-card-top">
              <img
                src="/Refeir-LogoWhite.png"
                alt="Refeir"
                className="rf-rcm-card-logo"
              />
            </div>

            <div className="rf-rcm-card-mid">
              <div className="rf-rcm-chip" aria-hidden="true">
                <svg viewBox="0 0 36 26" fill="none" width="100%" height="100%">
                  <rect
                    x="0.5"
                    y="0.5"
                    width="35"
                    height="25"
                    rx="4.5"
                    stroke="rgba(15,23,42,0.28)"
                  />
                  <line x1="12" y1="0.5" x2="12" y2="25.5" stroke="rgba(15,23,42,0.28)" />
                  <line x1="24" y1="0.5" x2="24" y2="25.5" stroke="rgba(15,23,42,0.28)" />
                  <line x1="0.5" y1="8.5" x2="12" y2="8.5" stroke="rgba(15,23,42,0.28)" />
                  <line x1="0.5" y1="17.5" x2="12" y2="17.5" stroke="rgba(15,23,42,0.28)" />
                  <line x1="24" y1="8.5" x2="35.5" y2="8.5" stroke="rgba(15,23,42,0.28)" />
                  <line x1="24" y1="17.5" x2="35.5" y2="17.5" stroke="rgba(15,23,42,0.28)" />
                  <path
                    d="M12 7.5 Q18 6 24 7.5 M12 18.5 Q18 20 24 18.5"
                    stroke="rgba(15,23,42,0.26)"
                    fill="none"
                  />
                </svg>
              </div>
              <Wifi
                size={16}
                style={{ transform: 'rotate(90deg)', color: 'rgba(255,255,255,0.78)' }}
                aria-hidden="true"
              />
            </div>

            <div className="rf-rcm-card-chip-row">
              <span className="rf-rcm-card-num">•••• &nbsp;•••• &nbsp;•••• &nbsp;4242</span>
            </div>

            <div className="rf-rcm-card-bottom">
              <div className="rf-rcm-card-meta-group">
                <div className="rf-rcm-card-meta">
                  <span className="rf-rcm-card-lbl">CARDHOLDER</span>
                  <span className="rf-rcm-card-val">{cardHolder}</span>
                </div>
                <div className="rf-rcm-card-meta">
                  <span className="rf-rcm-card-lbl">VALID THRU</span>
                  <span className="rf-rcm-card-val">12/28</span>
                </div>
              </div>

              <div className="rf-rcm-visa-wrap">
                <span className="rf-rcm-debit">DEBIT</span>
                <span className="rf-rcm-visa">VISA</span>
              </div>
            </div>
          </div>
        </div>

        <div className="rf-rcm-copy">
          <h2 className="rf-rcm-title">
            Your Refeir earnings.
            <br />
            Everyday spending.
          </h2>
          <p className="rf-rcm-sub">
            Spend directly from your Refeir wallet, instantly, online or in person.
          </p>
        </div>

        <div className="rf-rcm-cta-wrap">
          <button
            type="button"
            className={`rf-rcm-cta ${joined ? 'is-joined' : ''}`}
            onClick={handleWaitlist}
          >
            {joined ? (
              <>
                <Check size={17} />
                <span>You&apos;re on the waitlist</span>
              </>
            ) : (
              <>
                <span>Join the waitlist</span>
                <ArrowRight size={17} />
              </>
            )}
          </button>
          <p className="rf-rcm-note">Get notified once it&apos;s available for you</p>
        </div>
      </div>
    </div>
  );
};
