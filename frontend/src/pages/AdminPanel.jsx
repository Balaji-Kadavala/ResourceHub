import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { AnalyticsChart } from '../components/AnalyticsChart';
import { 
  Settings, Users, BarChart2, Bell, Plus, Shield, Key, 
  Trash2, Layers, Building, CheckCircle 
} from 'lucide-react';

import { API_BASE } from '../config';

export const AdminPanel = () => {
  const { addToast } = useAuth();
  const [activeTab, setActiveTab] = useState('analytics'); // analytics, users, announcements, taxonomy
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Announcement Form State
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annPriority, setAnnPriority] = useState('medium');

  // Taxonomy Form State
  const [colleges, setColleges] = useState([]);
  const [newCollegeName, setNewCollegeName] = useState('');
  const [newCollegeCode, setNewCollegeCode] = useState('');

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const analyticsRes = await fetch(`${API_BASE}/admin/analytics`, { credentials: 'include' });
      const analyticsData = await analyticsRes.json();

      const usersRes = await fetch(`${API_BASE}/admin/users`, { credentials: 'include' });
      const usersData = await usersRes.json();

      const annRes = await fetch(`${API_BASE}/admin/announcements`, { credentials: 'include' });
      const annData = await annRes.json();

      const colRes = await fetch(`${API_BASE}/taxonomy/colleges`, { credentials: 'include' });
      const colData = await colRes.json();

      if (analyticsRes.ok) setAnalytics(analyticsData);
      if (usersRes.ok) setUsers(usersData.users || []);
      if (annRes.ok) setAnnouncements(annData.announcements || []);
      if (colRes.ok) setColleges(colData.colleges || []);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleRoleChange = async (userId, role) => {
    try {
      const res = await fetch(`${API_BASE}/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ role })
      });
      if (res.ok) {
        addToast(`Updated user role to ${role}`, 'success');
        fetchAdminData();
      }
    } catch (err) {
      addToast('Failed to update role', 'error');
    }
  };

  const handleStatusChange = async (userId, status) => {
    try {
      const res = await fetch(`${API_BASE}/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        addToast(`User status set to ${status}`, 'info');
        fetchAdminData();
      }
    } catch (err) {
      addToast('Failed to update user status', 'error');
    }
  };

  const handlePublishAnnouncement = async (e) => {
    e.preventDefault();
    if (!annTitle || !annContent) return;

    try {
      const res = await fetch(`${API_BASE}/admin/announcements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ title: annTitle, content: annContent, priority: annPriority })
      });
      if (res.ok) {
        addToast('Announcement published and sent to all students!', 'success');
        setAnnTitle('');
        setAnnContent('');
        fetchAdminData();
      }
    } catch (err) {
      addToast('Error publishing announcement', 'error');
    }
  };

  const handleAddCollege = async (e) => {
    e.preventDefault();
    if (!newCollegeName || !newCollegeCode) return;

    try {
      const res = await fetch(`${API_BASE}/admin/taxonomy/colleges`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: newCollegeName, code: newCollegeCode })
      });
      if (res.ok) {
        addToast('New college added to database!', 'success');
        setNewCollegeName('');
        setNewCollegeCode('');
        fetchAdminData();
      }
    } catch (err) {
      addToast('Failed to add college', 'error');
    }
  };

  return (
    <div className="page-container container">
      
      <div style={{ marginBottom: '2rem' }}>
        <div className="badge" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', padding: '0.4rem 1rem', marginBottom: '0.5rem' }}>
          <Settings size={14} /> System Administration
        </div>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }}>Admin Control Panel</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Manage platform users, system taxonomies, site broadcasts, and view analytics.</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <button 
          onClick={() => setActiveTab('analytics')}
          className={`btn ${activeTab === 'analytics' ? 'btn-primary' : 'btn-outline'}`}
        >
          <BarChart2 size={16} /> Platform Analytics
        </button>
        <button 
          onClick={() => setActiveTab('users')}
          className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-outline'}`}
        >
          <Users size={16} /> Manage Users ({users.length})
        </button>
        <button 
          onClick={() => setActiveTab('announcements')}
          className={`btn ${activeTab === 'announcements' ? 'btn-primary' : 'btn-outline'}`}
        >
          <Bell size={16} /> Site Announcements ({announcements.length})
        </button>
        <button 
          onClick={() => setActiveTab('taxonomy')}
          className={`btn ${activeTab === 'taxonomy' ? 'btn-primary' : 'btn-outline'}`}
        >
          <Building size={16} /> Colleges & Taxonomies
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading admin data...</div>
      ) : activeTab === 'analytics' ? (
        <div>
          {/* Summary Metric Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
            <div className="glass-card">
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>{analytics?.overview?.total_users || 0}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Registered Students</div>
            </div>
            <div className="glass-card">
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--secondary)' }}>{analytics?.overview?.total_resources || 0}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Resource Files</div>
            </div>
            <div className="glass-card">
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#10b981' }}>{analytics?.overview?.total_downloads || 0}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Platform Downloads</div>
            </div>
          </div>

          <AnalyticsChart analyticsData={analytics} />
        </div>
      ) : activeTab === 'users' ? (
        <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <th style={{ padding: '0.85rem' }}>User</th>
                <th style={{ padding: '0.85rem' }}>College & Dept</th>
                <th style={{ padding: '0.85rem' }}>Role</th>
                <th style={{ padding: '0.85rem' }}>Status</th>
                <th style={{ padding: '0.85rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                  <td style={{ padding: '0.85rem' }}>
                    <div style={{ fontWeight: 700 }}>{u.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{u.email}</div>
                  </td>
                  <td style={{ padding: '0.85rem' }}>{u.college} • {u.department}</td>
                  <td style={{ padding: '0.85rem' }}>
                    <select 
                      className="form-select" 
                      value={u.role} 
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', width: 'auto' }}
                    >
                      <option value="Student">Student</option>
                      <option value="Moderator">Moderator</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </td>
                  <td style={{ padding: '0.85rem' }}>
                    <select 
                      className="form-select" 
                      value={u.status} 
                      onChange={(e) => handleStatusChange(u.id, e.target.value)}
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', width: 'auto' }}
                    >
                      <option value="Active">Active</option>
                      <option value="Warned">Warned</option>
                      <option value="Banned">Banned</option>
                    </select>
                  </td>
                  <td style={{ padding: '0.85rem', textAlign: 'right' }}>
                    <span className="badge" style={{ background: 'rgba(59, 130, 246, 0.15)', color: 'var(--primary)' }}>
                      {u.reputation_score} pts
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : activeTab === 'announcements' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.25rem' }}>Publish New Announcement</h3>
            <form onSubmit={handlePublishAnnouncement}>
              <div className="form-group">
                <label className="form-label">Announcement Title</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Mid-Sem Exam Question Papers Uploaded"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  className="form-input" 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Priority Level</label>
                <select className="form-select" value={annPriority} onChange={(e) => setAnnPriority(e.target.value)}>
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority (Urgent Broadcast)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Broadcast Content</label>
                <textarea 
                  rows={4} 
                  required
                  placeholder="Details of announcement..."
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  className="form-textarea" 
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                <Bell size={16} /> Broadcast Announcement
              </button>
            </form>
          </div>

          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1rem' }}>Active Site Announcements</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {announcements.map(ann => (
                <div key={ann.id} className="glass-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                    <h4 style={{ fontWeight: 700, fontSize: '1.05rem' }}>{ann.title}</h4>
                    <span className="badge" style={{ background: ann.priority === 'high' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(59, 130, 246, 0.15)', color: ann.priority === 'high' ? '#ef4444' : 'var(--primary)' }}>
                      {ann.priority}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{ann.content}</p>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Published on {ann.created_at}</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      ) : (
        <div style={{ maxWidth: '600px' }}>
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.25rem' }}>Add New College / Institution</h3>
            <form onSubmit={handleAddCollege}>
              <div className="form-group">
                <label className="form-label">College Full Name</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Harvard School of Engineering"
                  value={newCollegeName}
                  onChange={(e) => setNewCollegeName(e.target.value)}
                  className="form-input" 
                />
              </div>

              <div className="form-group">
                <label className="form-label">College Code / Abbreviation</label>
                <input 
                  type="text" 
                  required 
                  placeholder="HSE"
                  value={newCollegeCode}
                  onChange={(e) => setNewCollegeCode(e.target.value)}
                  className="form-input" 
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                <Plus size={16} /> Add College to Taxonomy
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
