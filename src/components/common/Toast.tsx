import React from 'react';
import { useNotification } from '../../context/NotificationContext';
import { CheckCircle2, AlertCircle, Info, X, Award } from 'lucide-react';

export const Toast: React.FC = () => {
  const { activeToast, clearToast } = useNotification();

  if (!activeToast) return null;

  const accentColor =
    activeToast.type === 'SUCCESS' || activeToast.type === 'REWARD'
      ? '#16a34a'
      : activeToast.type === 'ERROR'
      ? '#ef4444'
      : activeToast.type === 'WARNING'
      ? '#f59e0b'
      : '#3b82f6';

  const getIcon = () => {
    switch (activeToast.type) {
      case 'SUCCESS':
        return <CheckCircle2 size={18} color="#16a34a" strokeWidth={2.3} />;
      case 'ERROR':
        return <AlertCircle size={18} color="#ef4444" strokeWidth={2.3} />;
      case 'REWARD':
        return <Award size={18} color="#16a34a" strokeWidth={2.3} />;
      case 'WARNING':
        return <AlertCircle size={18} color="#f59e0b" strokeWidth={2.3} />;
      default:
        return <Info size={18} color="#3b82f6" strokeWidth={2.3} />;
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.94)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderLeft: `4px solid ${accentColor}`,
        borderRadius: '14px',
        padding: '0.875rem 1rem',
        boxShadow: '0 20px 44px -12px rgba(0, 0, 0, 0.42)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        width: 'min(calc(100vw - 24px), 380px)',
        boxSizing: 'border-box',
        animation: 'rfFadeIn 0.22s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
      role="alert"
    >
      <div
        style={{
          width: '34px',
          height: '34px',
          borderRadius: '10px',
          background: `${accentColor}1f`,
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0
        }}
      >
        {getIcon()}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h4
          style={{
            margin: '0 0 2px',
            fontSize: '0.875rem',
            fontWeight: 700,
            color: '#f8fafc',
            lineHeight: 1.25
          }}
        >
          {activeToast.title}
        </h4>
        <p
          style={{
            margin: 0,
            fontSize: '0.8125rem',
            color: '#cbd5e1',
            lineHeight: 1.4
          }}
        >
          {activeToast.message}
        </p>
      </div>
      <button
        type="button"
        onClick={clearToast}
        style={{
          appearance: 'none',
          background: 'rgba(255, 255, 255, 0.08)',
          border: 'none',
          borderRadius: '8px',
          width: '26px',
          height: '26px',
          display: 'grid',
          placeItems: 'center',
          color: '#94a3b8',
          cursor: 'pointer',
          flexShrink: 0
        }}
        aria-label="Close notification"
      >
        <X size={14} />
      </button>
    </div>
  );
};

export const ToastContainer = Toast;

