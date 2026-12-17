import React from 'react';
import { useNotification } from '../../context/NotificationContext';
import { CheckCircle2, AlertCircle, Info, X, Award } from 'lucide-react';

export const Toast: React.FC = () => {
  const { activeToast, clearToast } = useNotification();

  if (!activeToast) return null;

  const accentColor =
    activeToast.type === 'SUCCESS' || activeToast.type === 'REWARD'
      ? '#2E7D32'
      : activeToast.type === 'ERROR'
      ? '#DC2626'
      : activeToast.type === 'WARNING'
      ? '#D97706'
      : '#2E7D32';

  const iconBg =
    activeToast.type === 'SUCCESS' || activeToast.type === 'REWARD'
      ? 'rgba(46, 125, 50, 0.12)'
      : activeToast.type === 'ERROR'
      ? 'rgba(220, 38, 38, 0.10)'
      : activeToast.type === 'WARNING'
      ? 'rgba(246, 178, 26, 0.18)'
      : 'rgba(102, 187, 42, 0.14)';

  const getIcon = () => {
    switch (activeToast.type) {
      case 'SUCCESS':
        return <CheckCircle2 size={18} color="#2E7D32" strokeWidth={2.3} />;
      case 'ERROR':
        return <AlertCircle size={18} color="#DC2626" strokeWidth={2.3} />;
      case 'REWARD':
        return <Award size={18} color="#2E7D32" strokeWidth={2.3} />;
      case 'WARNING':
        return <AlertCircle size={18} color="#D97706" strokeWidth={2.3} />;
      default:
        return <Info size={18} color="#2E7D32" strokeWidth={2.3} />;
    }
  };

  return (
    <div
      className="rf-toast-card rf-toast"
      style={{
        borderLeft: `4px solid ${accentColor}`
      }}
      role="alert"
    >
      <div
        style={{
          width: '34px',
          height: '34px',
          borderRadius: '10px',
          background: iconBg,
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0
        }}
      >
        {getIcon()}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h4 className="rf-toast-title">
          {activeToast.title}
        </h4>
        <p className="rf-toast-message">
          {activeToast.message}
        </p>
      </div>
      <button
        type="button"
        onClick={clearToast}
        className="rf-toast-close"
        aria-label="Close notification"
      >
        <X size={14} />
      </button>
    </div>
  );
};

export const ToastContainer = Toast;

