import React from 'react';
import { useNotification } from '../../context/NotificationContext';
import { X } from 'lucide-react';

export const Toast: React.FC = () => {
  const { activeToast, clearToast } = useNotification();

  if (!activeToast) return null;

  return (
    <div
      className="rf-toast-card rf-toast"
      role="alert"
      aria-live="polite"
    >
      <div className="rf-toast-header">
        <h4 className="rf-toast-title">
          {activeToast.title}
        </h4>
        <button
          type="button"
          onClick={clearToast}
          className="rf-toast-close"
          aria-label="Close notification"
        >
          <X size={16} strokeWidth={1.75} />
        </button>
      </div>
      <p className="rf-toast-message">
        {activeToast.message}
      </p>
    </div>
  );
};

export const ToastContainer = Toast;

