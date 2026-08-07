import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  BookOpen, Sun, Moon, Upload, User, LogOut, LayoutDashboard, 
  ShieldCheck, Settings, Menu, X, Award, Search 
} from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    setUserDropdownOpen(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      height: '70px',
      background: 'var(--bg-glass)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-glass)',
      zIndex: 999,
      display: 'flex',
      alignItems: 'center'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'var(--gradient-main)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            boxShadow: 'var(--shadow-glow)'
          }}>
            <BookOpen size={24} />
          </div>
          <div>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              Resource<span className="gradient-text">Hub</span>
            </span>
            <span style={{ display: 'block', fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: '-3px' }}>
              Student Academic Network
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <div className="desktop-links" style={{ display: 'flex', alignItems: 'center', gap: '1.75rem' }}>
          <Link to="/" style={{ color: isActive('/') ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.925rem' }}>Home</Link>
          <Link to="/resources" style={{ color: isActive('/resources') ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.925rem' }}>Resources</Link>
          <Link to="/leaderboard" style={{ color: isActive('/leaderboard') ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.925rem' }}>Leaderboard</Link>
          <Link to="/about" style={{ color: isActive('/about') ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.925rem' }}>About</Link>
          <Link to="/contact" style={{ color: isActive('/contact') ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.925rem' }}>Contact</Link>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          
          {/* Upload Button */}
          <Link to="/upload" className="btn btn-primary" style={{ padding: '0.5rem 1.1rem', fontSize: '0.875rem' }}>
            <Upload size={16} />
            <span>Upload</span>
          </Link>

          {/* Theme Switcher Toggle */}
          <button 
            onClick={toggleTheme} 
            className="btn btn-outline"
            style={{ padding: '0.5rem', borderRadius: '50%', width: '38px', height: '38px' }}
            title="Toggle Dark/Light Mode"
          >
            {theme === 'dark' ? <Sun size={18} style={{ color: '#f59e0b' }} /> : <Moon size={18} style={{ color: '#8b5cf6' }} />}
          </button>

          {/* User Auth Dropdown */}
          {user ? (
            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  background: 'var(--bg-glass-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-full)',
                  padding: '0.35rem 0.85rem 0.35rem 0.35rem',
                  cursor: 'pointer',
                  color: 'var(--text-primary)'
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'var(--gradient-main)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.85rem'
                }}>
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{user.name.split(' ')[0]}</span>
                <span className="badge" style={{ background: user.role === 'Admin' ? 'rgba(239, 68, 68, 0.2)' : (user.role === 'Moderator' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)'), color: user.role === 'Admin' ? '#ef4444' : (user.role === 'Moderator' ? '#f59e0b' : '#3b82f6'), fontSize: '0.65rem' }}>
                  {user.role}
                </span>
              </button>

              {userDropdownOpen && (
                <div style={{
                  position: 'absolute',
                  top: '120%',
                  right: 0,
                  width: '220px',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-lg)',
                  padding: '0.5rem',
                  zIndex: 1000
                }}>
                  <Link to="/dashboard" onClick={() => setUserDropdownOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.6rem 0.8rem', color: 'var(--text-primary)', borderRadius: 'var(--radius-sm)', textDecoration: 'none' }}>
                    <LayoutDashboard size={16} /> Dashboard
                  </Link>
                  <Link to="/profile" onClick={() => setUserDropdownOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.6rem 0.8rem', color: 'var(--text-primary)', borderRadius: 'var(--radius-sm)', textDecoration: 'none' }}>
                    <User size={16} /> My Profile
                  </Link>
                  
                  {user.role === 'Moderator' && (
                    <Link to="/moderator" onClick={() => setUserDropdownOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.6rem 0.8rem', color: '#f59e0b', borderRadius: 'var(--radius-sm)', textDecoration: 'none' }}>
                      <ShieldCheck size={16} /> Moderator Queue
                    </Link>
                  )}
                  {user.role === 'Admin' && (
                    <Link to="/admin" onClick={() => setUserDropdownOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.6rem 0.8rem', color: '#ef4444', borderRadius: 'var(--radius-sm)', textDecoration: 'none' }}>
                      <Settings size={16} /> Admin Panel
                    </Link>
                  )}
                  <hr style={{ border: 0, borderTop: '1px solid var(--border-color)', margin: '0.4rem 0' }} />
                  <button 
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      padding: '0.6rem 0.8rem',
                      color: 'var(--danger)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      textAlign: 'left'
                    }}
                  >
                    <LogOut size={16} /> Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-outline" style={{ padding: '0.45rem 0.95rem', fontSize: '0.85rem' }}>Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '0.45rem 0.95rem', fontSize: '0.85rem' }}>Register</Link>
            </div>
          )}

          {/* Mobile Hamburger Toggle */}
          <button 
            className="mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', display: 'none' }}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </nav>
  );
};
