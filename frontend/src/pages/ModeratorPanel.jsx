import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Check, X, AlertTriangle, FileText, User, Trash2 } from 'lucide-react';

import { API_BASE } from '../config';

export const ModeratorPanel = () => {
  const { addToast } = useAuth();
  const [activeTab, setActiveTab] = useState('pending'); // pending, reports
  const [pending, setPending] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchModeratorData = async () => {
    setLoading(true);
    try {
      const pendingRes = await fetch(`${API_BASE}/moderator/pending`, { credentials: 'include' });
      const pendingData = await pendingRes.json();

      const reportsRes = await fetch(`${API_BASE}/moderator/reports`, { credentials: 'include' });
      const reportsData = await reportsRes.json();

      if (pendingRes.ok) setPending(pendingData.pending_resources || []);
      if (reportsRes.ok) setReports(reportsData.reports || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModeratorData();
  }, []);

  const handleApprove = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/moderator/approve/${id}`, {
        method: 'POST',
        credentials: 'include'
      });
      if (res.ok) {
        addToast('Resource approved!', 'success');
        fetchModeratorData();
      }
    } catch (err) {
      addToast('Error approving resource', 'error');
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('Reason for rejection:');
    if (!reason) return;

    try {
      const res = await fetch(`${API_BASE}/moderator/reject/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reason })
      });
      if (res.ok) {
        addToast('Resource rejected', 'info');
        fetchModeratorData();
      }
    } catch (err) {
      addToast('Error rejecting resource', 'error');
    }
  };

  const handleResolveReport = async (reportId, action = 'resolved') => {
    try {
      const res = await fetch(`${API_BASE}/moderator/reports/${reportId}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action })
      });
      if (res.ok) {
        addToast('Report resolved', 'success');
        fetchModeratorData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="page-container container">
      
      <div style={{ marginBottom: '2rem' }}>
        <div className="badge" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', padding: '0.4rem 1rem', marginBottom: '0.5rem' }}>
          <ShieldCheck size={14} /> Moderation Portal
        </div>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }}>Moderator Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Review pending student uploads, audit content reports, and enforce academic quality guidelines.</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button 
          onClick={() => setActiveTab('pending')}
          className={`btn ${activeTab === 'pending' ? 'btn-primary' : 'btn-outline'}`}
        >
          Pending Uploads Queue ({pending.length})
        </button>
        <button 
          onClick={() => setActiveTab('reports')}
          className={`btn ${activeTab === 'reports' ? 'btn-primary' : 'btn-outline'}`}
        >
          Flagged Content Reports ({reports.filter(r => r.status === 'pending').length})
        </button>
      </div>

      {/* Queue Content */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading queue...</div>
      ) : activeTab === 'pending' ? (
        pending.length === 0 ? (
          <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
            <Check size={44} className="text-success" style={{ marginBottom: '0.75rem' }} />
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.4rem' }}>Pending Upload Queue Clear!</h3>
            <p style={{ color: 'var(--text-secondary)' }}>No new resources currently awaiting moderator approval.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {pending.map(res => (
              <div key={res.id} className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <span className={`badge badge-${res.file_type.toLowerCase()}`} style={{ marginBottom: '0.35rem' }}>{res.file_type}</span>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{res.title}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Uploaded by {res.author} • {res.subject_name} • Sem {res.semester} ({res.college})
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => handleApprove(res.id)} className="btn btn-primary" style={{ background: '#10b981', padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                    <Check size={16} /> Approve
                  </button>
                  <button onClick={() => handleReject(res.id)} className="btn btn-danger" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                    <X size={16} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        reports.length === 0 ? (
          <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
            <ShieldCheck size={44} className="text-primary" style={{ marginBottom: '0.75rem' }} />
            <h3 style={{ fontSize: '1.2rem' }}>No Flagged Reports</h3>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {reports.map(rep => (
              <div key={rep.id} className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Reported on {rep.created_at}</div>
                  <h4 style={{ fontSize: '1.05rem', color: 'var(--danger)', fontWeight: 700, margin: '0.25rem 0' }}>
                    Reason: {rep.reason}
                  </h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    Target File: <strong>{rep.resource ? rep.resource.title : 'Deleted File'}</strong>
                  </p>
                </div>

                {rep.status === 'pending' ? (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => handleResolveReport(rep.id, 'resolved')} className="btn btn-outline" style={{ fontSize: '0.85rem' }}>
                      Mark Resolved
                    </button>
                    <button onClick={() => handleResolveReport(rep.id, 'delete_resource')} className="btn btn-danger" style={{ fontSize: '0.85rem' }}>
                      <Trash2 size={15} /> Delete File
                    </button>
                  </div>
                ) : (
                  <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>Resolved</span>
                )}
              </div>
            ))}
          </div>
        )
      )}

    </div>
  );
};
