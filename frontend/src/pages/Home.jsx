import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ResourceCard } from '../components/ResourceCard';
import { ResourcePreviewModal } from '../components/ResourcePreviewModal';
import { 
  Search, BookOpen, Upload, Award, Users, Download, FileText, 
  CheckCircle, ArrowRight, ShieldCheck, Sparkles, HelpCircle, Mail 
} from 'lucide-react';

import { API_BASE, SERVER_BASE } from '../config';

export const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [trending, setTrending] = useState([]);
  const [recent, setRecent] = useState([]);
  const [previewResource, setPreviewResource] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_BASE}/resources/trending`)
      .then(res => res.json())
      .then(data => setTrending(data.resources || []))
      .catch(err => console.error(err));

    fetch(`${API_BASE}/resources/recent`)
      .then(res => res.json())
      .then(data => setRecent(data.resources || []))
      .catch(err => console.error(err));
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/resources?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleDownload = (resource) => {
    window.location.href = `${API_BASE}/resources/${resource.id}/download`;
  };

  return (
    <div className="page-container" style={{ paddingTop: '5.5rem' }}>
      
      {/* Hero Section */}
      <section style={{
        position: 'relative',
        padding: '4.5rem 0 5rem 0',
        textAlign: 'center',
        background: 'radial-gradient(circle at 50% 20%, rgba(59, 130, 246, 0.15) 0%, rgba(139, 92, 246, 0.05) 50%, transparent 80%)',
        overflow: 'hidden'
      }}>
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          
          <div className="badge" style={{ background: 'rgba(59, 130, 246, 0.12)', color: 'var(--primary)', border: '1px solid rgba(59, 130, 246, 0.3)', marginBottom: '1.25rem', padding: '0.4rem 1rem' }}>
            <Sparkles size={14} /> Ultimate Academic Knowledge Network
          </div>

          <h1 style={{ fontSize: 'clamp(2.4rem, 5vw, 3.8rem)', fontWeight: 800, lineHeight: 1.15, marginBottom: '1.25rem', maxWidth: '900px', margin: '0 auto 1.25rem auto' }}>
            Upload, Share & Ace Exams with <br />
            <span className="gradient-text">Verified Student Resources</span>
          </h1>

          <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', maxWidth: '680px', margin: '0 auto 2.5rem auto', lineHeight: 1.6 }}>
            Access thousands of handwritten lecture notes, previous question papers, lab manuals, ebooks, and solved assignments contributed by top students across universities.
          </p>

          {/* Interactive Global Search Bar */}
          <form onSubmit={handleSearchSubmit} style={{ maxWidth: '680px', margin: '0 auto 2.5rem auto', display: 'flex', gap: '0.5rem', background: 'var(--bg-glass-card)', backdropFilter: 'blur(16px)', padding: '0.5rem', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-glass)', boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1, paddingLeft: '1rem', gap: '0.6rem' }}>
              <Search size={20} className="text-muted" />
              <input 
                type="text"
                placeholder="Search by subject, notes title, semester, or tags (e.g. DSA, SQL)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '100%', background: 'none', border: 'none', color: 'var(--text-primary)', outline: 'none', fontSize: '0.95rem' }}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ borderRadius: 'var(--radius-full)', padding: '0.75rem 1.6rem' }}>
              Search Notes
            </button>
          </form>

          {/* Key Stat Counters Bar */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1.5rem', maxWidth: '800px', margin: '0 auto' }}>
            <div className="glass-card" style={{ padding: '1rem', textAlign: 'center' }}>
              <h3 style={{ fontSize: '1.8rem', color: 'var(--primary)', fontWeight: 800 }}>5,000+</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Verified Notes</p>
            </div>
            <div className="glass-card" style={{ padding: '1rem', textAlign: 'center' }}>
              <h3 style={{ fontSize: '1.8rem', color: 'var(--secondary)', fontWeight: 800 }}>12,000+</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Student Members</p>
            </div>
            <div className="glass-card" style={{ padding: '1rem', textAlign: 'center' }}>
              <h3 style={{ fontSize: '1.8rem', color: '#10b981', fontWeight: 800 }}>45,000+</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Downloads</p>
            </div>
            <div className="glass-card" style={{ padding: '1rem', textAlign: 'center' }}>
              <h3 style={{ fontSize: '1.8rem', color: '#f59e0b', fontWeight: 800 }}>98%</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Exam Pass Rate</p>
            </div>
          </div>

        </div>
      </section>

      {/* Popular Subjects Section */}
      <section className="container" style={{ padding: '4rem 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Popular Academic Disciplines</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Explore categorized study resources by core engineering and science subjects.</p>
          </div>
          <Link to="/resources" className="btn btn-outline">View All Subjects <ArrowRight size={16} /></Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
          {[
            { name: 'Data Structures & Algorithms', code: 'CS201', count: '142 Notes', icon: BookOpen, color: '#3b82f6' },
            { name: 'Database Management Systems', code: 'CS301', count: '98 Notes', icon: FileText, color: '#8b5cf6' },
            { name: 'Machine Learning & AI', code: 'DS501', count: '115 Notes', icon: Sparkles, color: '#06b6d4' },
            { name: 'Operating Systems', code: 'CS302', count: '76 Notes', icon: ShieldCheck, color: '#10b981' }
          ].map((subj, i) => (
            <Link key={i} to={`/resources?q=${encodeURIComponent(subj.name)}`} className="glass-card" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${subj.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: subj.color }}>
                <subj.icon size={24} />
              </div>
              <div>
                <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '0.2rem' }}>{subj.name}</h4>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{subj.code} • {subj.count}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Resources Cards */}
      <section className="container" style={{ padding: '2rem 1.5rem 4rem 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Trending Study Materials</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Most downloaded and highest-rated notes this semester.</p>
          </div>
          <Link to="/resources?sort=downloads" className="btn btn-outline">Browse All Notes <ArrowRight size={16} /></Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {trending.map(res => (
            <ResourceCard 
              key={res.id} 
              resource={res} 
              onPreview={(r) => setPreviewResource(r)}
              onDownload={(r) => handleDownload(r)}
            />
          ))}
        </div>
      </section>

      {/* Website Features Grid */}
      <section style={{ background: 'var(--bg-secondary)', padding: '5rem 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '650px', margin: '0 auto 3.5rem auto' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.75rem' }}>Why Students Love ResourceHub</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Built specifically for university academics to make study material accessible, organized, and collaborative.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem' }}>
            <div className="glass-card" style={{ padding: '2rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', marginBottom: '1.25rem' }}>
                <FileText size={26} />
              </div>
              <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Instant Document Previewer</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Read PDFs, lectures, and images directly in your browser without wasting storage space or downloading unnecessary files.
              </p>
            </div>

            <div className="glass-card" style={{ padding: '2rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--secondary)', marginBottom: '1.25rem' }}>
                <Award size={26} />
              </div>
              <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Gamified Leaderboard</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Earn reputation points, unlock top contributor badges, and gain recognition for helping your fellow college classmates.
              </p>
            </div>

            <div className="glass-card" style={{ padding: '2rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', marginBottom: '1.25rem' }}>
                <ShieldCheck size={26} />
              </div>
              <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Peer & Moderator Verified</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                All uploaded materials undergo moderator verification and peer review ratings so you always study from quality notes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="container" style={{ padding: '5rem 1.5rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '650px', margin: '0 auto 3rem auto' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Frequently Asked Questions</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Everything you need to know about uploading and downloading notes.</p>
        </div>

        <div style={{ maxWidth: '750px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[
            { q: 'Is downloading study resources completely free?', a: 'Yes! All public notes, previous question papers, and lab manuals are 100% free for students.' },
            { q: 'What file formats can I upload?', a: 'You can upload PDF, DOCX, PPT, ZIP, Images, and Video lectures up to 50MB per file.' },
            { q: 'How do I earn reputation points on the leaderboard?', a: 'You earn points when you upload resources (+15 pts), when someone downloads your file (+2 pts), and when students like (+5 pts) or rate your notes.' }
          ].map((faq, idx) => (
            <div key={idx} className="glass-card" style={{ padding: '1.25rem 1.5rem' }}>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <HelpCircle size={18} className="text-primary" /> {faq.q}
              </h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', paddingLeft: '1.6rem' }}>{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Document Preview Modal Component */}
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
