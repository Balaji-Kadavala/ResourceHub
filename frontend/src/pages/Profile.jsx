import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Building, BookOpen, Save, Key, Shield, Award } from 'lucide-react';

import { API_BASE } from '../config';

export const Profile = () => {
  const { user, fetchCurrentUser, addToast } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [college, setCollege] = useState(user?.college || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [semester, setSemester] = useState(user?.semester || 1);
  const [bio, setBio] = useState(user?.bio || '');
  const [loading, setLoading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('college', college);
      formData.append('department', department);
      formData.append('semester', semester);
      formData.append('bio', bio);

      const res = await fetch(`${API_BASE}/auth/profile`, {
        method: 'PUT',
        credentials: 'include',
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update profile');

      addToast('Profile updated successfully!', 'success');
      fetchCurrentUser();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/auth/change-password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ current_password: currentPassword, new_password: newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to change password');

      addToast('Password updated successfully!', 'success');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="page-container container" style={{ maxWidth: '800px' }}>
      
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }}>Account Profile Settings</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Manage your academic profile details and security credentials.</p>
      </div>

      <div style={{ display: 'grid', gap: '2rem' }}>
        
        {/* Profile Card & Info */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
            <div style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              background: 'var(--gradient-main)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem',
              fontWeight: 800,
              boxShadow: 'var(--shadow-glow)'
            }}>
              {user?.name ? user.name.charAt(0) : 'U'}
            </div>

            <div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{user?.name}</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{user?.email}</p>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem' }}>
                <span className="badge" style={{ background: 'rgba(59, 130, 246, 0.15)', color: 'var(--primary)' }}>
                  {user?.role}
                </span>
                <span className="badge" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
                  <Award size={12} /> {user?.reputation_score || 0} Points
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleProfileUpdate}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="form-input" 
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">College / University</label>
                <input 
                  type="text" 
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  className="form-input" 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Department / Branch</label>
                <input 
                  type="text" 
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="form-input" 
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Academic Bio</label>
              <textarea 
                rows={3}
                placeholder="Share your academic interests or goals..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="form-textarea" 
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary">
              <Save size={16} /> Save Profile Changes
            </button>
          </form>

        </div>

        {/* Change Password Panel */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Key size={18} className="text-secondary" /> Change Security Password
          </h3>

          <form onSubmit={handleChangePassword}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input 
                  type="password" 
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="form-input" 
                />
              </div>

              <div className="form-group">
                <label className="form-label">New Password</label>
                <input 
                  type="password" 
                  required
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="form-input" 
                />
              </div>
            </div>

            <button type="submit" className="btn btn-outline">
              Update Password
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
