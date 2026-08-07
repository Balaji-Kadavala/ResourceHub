import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Globe, Share2, Mail, Heart, MessageSquare } from 'lucide-react';

export const Footer = () => {
  return (
    <footer style={{
      background: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border-color)',
      padding: '4rem 0 2rem 0',
      marginTop: 'auto'
    }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2.5rem', marginBottom: '3rem' }}>
          
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'var(--gradient-main)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff'
              }}>
                <BookOpen size={20} />
              </div>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                Resource<span className="gradient-text">Hub</span>
              </span>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              The open-access academic sharing platform for college and university students to upload, organize, search, and exchange notes, previous papers, and ebooks.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '1rem' }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.9rem' }}>
              <li><Link to="/resources" style={{ color: 'var(--text-secondary)' }}>Browse All Resources</Link></li>
              <li><Link to="/upload" style={{ color: 'var(--text-secondary)' }}>Upload Study Material</Link></li>
              <li><Link to="/leaderboard" style={{ color: 'var(--text-secondary)' }}>Student Leaderboard</Link></li>
              <li><Link to="/about" style={{ color: 'var(--text-secondary)' }}>About & Mission</Link></li>
            </ul>
          </div>

          {/* User Roles & Access */}
          <div>
            <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '1rem' }}>Portals</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.9rem' }}>
              <li><Link to="/login" style={{ color: 'var(--text-secondary)' }}>Student Login</Link></li>
              <li><Link to="/register" style={{ color: 'var(--text-secondary)' }}>Student Register</Link></li>
              <li><Link to="/dashboard" style={{ color: 'var(--text-secondary)' }}>Student Dashboard</Link></li>
              <li><Link to="/contact" style={{ color: 'var(--text-secondary)' }}>Contact Support</Link></li>
            </ul>
          </div>

          {/* Newsletter / Social */}
          <div>
            <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '1rem' }}>Stay Connected</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
              Get notified when new exam papers or course notes for your branch are published.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
              <a href="#" style={{ color: 'var(--text-secondary)' }}><Globe size={20} /></a>
              <a href="#" style={{ color: 'var(--text-secondary)' }}><Share2 size={20} /></a>
              <a href="#" style={{ color: 'var(--text-secondary)' }}><MessageSquare size={20} /></a>
              <a href="#" style={{ color: 'var(--text-secondary)' }}><Mail size={20} /></a>
            </div>
          </div>

        </div>

        <hr style={{ border: 0, borderTop: '1px solid var(--border-color)', marginBottom: '2rem' }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <div>
            &copy; {new Date().getFullYear()} Student Resource Hub. All rights reserved. Built for higher education excellence.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            Made with <Heart size={14} style={{ color: '#ef4444' }} /> for University Students worldwide.
          </div>
        </div>
      </div>
    </footer>
  );
};
