import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Phone, MapPin, Send, MessageSquare } from 'lucide-react';

export const Contact = () => {
  const { addToast } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    addToast('Thank you! Your message has been sent to our student support team.', 'success');
  };

  return (
    <div className="page-container container" style={{ maxWidth: '900px' }}>
      
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.4rem', fontWeight: 800 }}>Contact & Support</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Have questions, copyright inquiries, or feedback? Send us a message.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        
        {/* Contact Form */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          {submitted ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <Send size={44} className="text-success" style={{ marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Message Sent!</h3>
              <p style={{ color: 'var(--text-secondary)' }}>We usually respond within 24 business hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Your Name</label>
                <input 
                  type="text" 
                  required 
                  placeholder="Student Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-input" 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  required 
                  placeholder="student@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input" 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Message</label>
                <textarea 
                  rows={4} 
                  required 
                  placeholder="Describe your question or feedback..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="form-textarea" 
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
                <Send size={16} /> Send Message
              </button>
            </form>
          )}
        </div>

        {/* Info & Map Box */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          <div className="glass-card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Contact Information</h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Mail size={18} className="text-primary" /> support@resourcehub.edu
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Phone size={18} className="text-primary" /> +1 (800) 555-STUDENT
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <MapPin size={18} className="text-primary" /> Academic Technology Center, Campus Quad
              </li>
            </ul>
          </div>

          {/* Google Maps Placeholder */}
          <div className="glass-card" style={{ padding: '1rem', minHeight: '200px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
            <MapPin size={36} className="text-muted" style={{ marginBottom: '0.5rem' }} />
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>University Campus Quad Location</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Interactive Map View (Campus Map Integration)</p>
          </div>

        </div>

      </div>

    </div>
  );
};
