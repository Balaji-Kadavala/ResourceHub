import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ResourceCard } from '../components/ResourceCard';
import { ResourcePreviewModal } from '../components/ResourcePreviewModal';
import { 
  User, Upload, Bookmark, Heart, Download, Award, Bell, 
  FileText, Sparkles, Plus, Clock, ShieldCheck 
} from 'lucide-react';

import { API_BASE } from '../config';

export const Dashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('uploads'); // uploads, bookmarks, activity
  const [myResources, setMyResources] = useState([]);
  const [bookmarkedResources, setBookmarkedResources] = useState([]);
  const [previewResource, setPreviewResource] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetch(`${API_BASE}/resources?author=${encodeURIComponent(user.name)}`)
        .then(res => res.json())
        .then(data => setMyResources(data.resources || []))
        .catch(err => console.error(err));

      fetch(`${API_BASE}/resources`)
        .then(res => res.json())
        .then(data => {
          const bms = (data.resources || []).filter(r => r.is_bookmarked);
          setBookmarkedResources(bms);
        })
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [user]);

  const handleDownload = (resource) => {
    window.location.href = `${API_BASE}/resources/${resource.id}/download`;
  };

  const getReputationBadge = (score = 0) => {
    if (score > 300) return { title: 'Master Contributor', color: '#ef4444' };
    if (score > 150) return { title: 'Scholar Scholar', color: '#f59e0b' };
    return { title: 'Active Student', color: '#3b82f6' };
  };

  const badgeInfo = getReputationBadge(user?.reputation_score);

  return (
    <div className="page-container container">
      
      {/* Welcome Card Banner */}
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', background: 'radial-gradient(circle at 90% 10%, rgba(139, 92, 246, 0.15), transparent)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'var(--gradient-main)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.75rem',
              fontWeight: 800,
              boxShadow: 'var(--shadow-glow)'
            }}>
              {user?.name ? user.name.charAt(0) : 'S'}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Welcome back, {user?.name}!</h2>
                <span className="badge" style={{ background: `${badgeInfo.color}20`, color: badgeInfo.color, border: `1px solid ${badgeInfo.color}40` }}>
                  <Award size={12} /> {badgeInfo.title}
                </span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem' }}>
                {user?.college || 'University Student'} • {user?.department || 'General'} (Sem {user?.semester || 1})
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/upload" className="btn btn-primary">
              <Plus size={16} /> Upload New Material
            </Link>
            <Link to="/profile" className="btn btn-outline">
              <User size={16} /> Edit Profile
            </Link>
          </div>

        </div>
      </div>

      {/* Metrics Statistics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.15)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FileText size={22} />
          </div>
          <div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{myResources.length}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Uploaded Notes</div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Download size={22} />
          </div>
          <div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>
              {myResources.reduce((acc, r) => acc + (r.downloads_count || 0), 0)}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Downloads</div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Heart size={22} />
          </div>
          <div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>
              {myResources.reduce((acc, r) => acc + (r.likes_count || 0), 0)}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Likes Received</div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Award size={22} />
          </div>
          <div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{user?.reputation_score || 0}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Reputation Score</div>
          </div>
        </div>
      </div>

      {/* Tabs Control */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem', paddingBottom: '0.5rem' }}>
        <button 
          onClick={() => setActiveTab('uploads')}
          className={`btn ${activeTab === 'uploads' ? 'btn-primary' : 'btn-outline'}`}
          style={{ padding: '0.5rem 1.25rem', fontSize: '0.875rem' }}
        >
          <FileText size={16} /> My Uploads ({myResources.length})
        </button>
        <button 
          onClick={() => setActiveTab('bookmarks')}
          className={`btn ${activeTab === 'bookmarks' ? 'btn-primary' : 'btn-outline'}`}
          style={{ padding: '0.5rem 1.25rem', fontSize: '0.875rem' }}
        >
          <Bookmark size={16} /> Saved Bookmarks ({bookmarkedResources.length})
        </button>
      </div>

      {/* Tab Content Feed */}
      {activeTab === 'uploads' && (
        myResources.length === 0 ? (
          <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
            <FileText size={42} className="text-muted" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>You haven't uploaded any study materials yet!</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Share your lecture notes, previous exam papers, or lab manuals to help your classmates and earn contribution points.
            </p>
            <Link to="/upload" className="btn btn-primary"><Plus size={16} /> Upload Your First Resource</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {myResources.map(r => (
              <ResourceCard 
                key={r.id} 
                resource={r} 
                onPreview={(res) => setPreviewResource(res)}
                onDownload={handleDownload}
              />
            ))}
          </div>
        )
      )}

      {activeTab === 'bookmarks' && (
        bookmarkedResources.length === 0 ? (
          <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
            <Bookmark size={42} className="text-muted" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>No bookmarked study resources.</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Browse resources and click the bookmark icon to save important notes for quick access during revision.
            </p>
            <Link to="/resources" className="btn btn-primary">Browse Study Materials</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {bookmarkedResources.map(r => (
              <ResourceCard 
                key={r.id} 
                resource={r} 
                onPreview={(res) => setPreviewResource(res)}
                onDownload={handleDownload}
              />
            ))}
          </div>
        )
      )}

      {previewResource && (
        <ResourcePreviewModal 
          resource={previewResource}
          onClose={() => setPreviewResource(null)}
          onDownload={handleDownload}
        />
      )}

    </div>
  );
};
