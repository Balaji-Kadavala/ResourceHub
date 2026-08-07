import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { StarRating } from '../components/StarRating';
import { CommentSection } from '../components/CommentSection';
import { ResourceCard } from '../components/ResourceCard';
import { 
  FileText, Download, Heart, Bookmark, Share2, Flag, Eye, 
  User, Building, Calendar, Layers, CheckCircle 
} from 'lucide-react';

import { API_BASE, SERVER_BASE } from '../config';

export const ResourceDetail = () => {
  const { id } = useParams();
  const { user, addToast } = useAuth();
  const [resource, setResource] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userRating, setUserRating] = useState(0);

  const fetchDetail = async () => {
    try {
      const res = await fetch(`${API_BASE}/resources/${id}`, { credentials: 'include' });
      const data = await res.json();
      if (res.ok) {
        setResource(data.resource);
        setRelated(data.related || []);
        setUserRating(data.resource.user_rating || 0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const handleDownload = () => {
    window.location.href = `${API_BASE}/resources/${id}/download`;
  };

  const handleRating = async (score) => {
    if (!user) {
      addToast('Please login to rate study resources.', 'warning');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/resources/${id}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ rating: score })
      });
      const data = await res.json();
      if (res.ok) {
        setUserRating(score);
        addToast('Rating submitted successfully!', 'success');
        fetchDetail();
      }
    } catch (err) {
      addToast('Failed to submit rating.', 'error');
    }
  };

  const handleReport = async () => {
    if (!user) {
      addToast('Please login to submit reports.', 'warning');
      return;
    }
    const reason = prompt("Please state the reason for reporting this file:");
    if (!reason) return;

    try {
      const res = await fetch(`${API_BASE}/resources/${id}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reason })
      });
      if (res.ok) {
        addToast('Report submitted to moderators.', 'info');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="page-container container" style={{ textAlign: 'center', padding: '4rem' }}>Loading document details...</div>;
  }

  if (!resource) {
    return <div className="page-container container" style={{ textAlign: 'center', padding: '4rem' }}>Resource not found.</div>;
  }

  const fileUrl = `http://127.0.0.1:5000/uploads/resources/${resource.file_path}`;

  return (
    <div className="page-container container">
      
      {/* Header Info */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
          <span className={`badge badge-${resource.file_type.toLowerCase()}`}>{resource.file_type}</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{resource.created_at}</span>
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>{resource.title}</h1>
        <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{resource.description}</p>
      </div>

      {/* Main Preview Box */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        {resource.file_type === 'PDF' ? (
          <iframe 
            src={`${fileUrl}#toolbar=1`} 
            title="Resource PDF Preview"
            style={{ width: '100%', height: '500px', border: 'none', borderRadius: 'var(--radius-md)' }}
          />
        ) : resource.file_type === 'Image' ? (
          <img src={fileUrl} alt={resource.title} style={{ maxWidth: '100%', maxHeight: '500px', margin: '0 auto', display: 'block', borderRadius: 'var(--radius-md)' }} />
        ) : (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <FileText size={64} className="text-primary" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{resource.file_name}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Preview for {resource.file_type} documents is ready to download.
            </p>
            <button onClick={handleDownload} className="btn btn-primary">
              <Download size={18} /> Download Document
            </button>
          </div>
        )}
      </div>

      {/* Grid: Actions & Uploader Profile */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        
        {/* Rating & Download Actions Card */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Resource Rating & Download</h3>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)' }}>
              {resource.avg_rating > 0 ? resource.avg_rating : 'N/A'}
            </div>
            <div>
              <StarRating rating={Math.round(resource.avg_rating)} readOnly={true} size={20} />
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                Based on {resource.ratings_count} ratings
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>Rate this study resource:</div>
            <StarRating rating={userRating} onRate={handleRating} size={24} />
          </div>

          <button onClick={handleDownload} className="btn btn-primary" style={{ width: '100%', padding: '0.8rem' }}>
            <Download size={18} /> Download Resource ({resource.downloads_count})
          </button>
        </div>

        {/* Uploader Card */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Uploaded By</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: 'var(--gradient-main)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.4rem',
              fontWeight: 800
            }}>
              {resource.author ? resource.author.charAt(0) : 'U'}
            </div>
            <div>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{resource.author || 'Anonymous'}</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{resource.college}</p>
              <span className="badge" style={{ background: 'rgba(59, 130, 246, 0.15)', color: 'var(--primary)', marginTop: '0.25rem' }}>
                Verified Contributor
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
            <button onClick={handleReport} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
              <Flag size={14} /> Report File
            </button>
          </div>
        </div>

      </div>

      {/* Discussion Thread */}
      <CommentSection resourceId={id} />

      {/* Related Resources */}
      {related.length > 0 && (
        <div style={{ marginTop: '3.5rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.5rem' }}>Related Study Materials</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {related.map(r => (
              <ResourceCard key={r.id} resource={r} onDownload={() => window.location.href = `http://127.0.0.1:5000/api/resources/${r.id}/download`} />
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
