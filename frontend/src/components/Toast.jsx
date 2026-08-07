import React from 'react';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

export const Toast = () => {
  const { toasts, removeToast } = useAuth();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          {t.type === 'success' && <CheckCircle size={20} className="text-success" />}
          {t.type === 'error' && <AlertCircle size={20} className="text-danger" />}
          {t.type === 'warning' && <AlertCircle size={20} className="text-warning" />}
          {t.type === 'info' && <Info size={20} className="text-primary" />}
          <span style={{ flex: 1, fontSize: '0.9rem' }}>{t.message}</span>
          <button 
            onClick={() => removeToast(t.id)} 
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};
