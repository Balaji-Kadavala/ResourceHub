import React, { useState, useEffect } from 'react';
import { Award, Trophy, Medal, Star, User, BookOpen } from 'lucide-react';

import { API_BASE } from '../config';

export const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/leaderboard`)
      .then(res => res.json())
      .then(data => setLeaderboard(data.leaderboard || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const getRankBadge = (rank) => {
    if (rank === 1) return <Trophy size={20} style={{ color: '#f59e0b' }} />;
    if (rank === 2) return <Medal size={20} style={{ color: '#94a3b8' }} />;
    if (rank === 3) return <Medal size={20} style={{ color: '#b45309' }} />;
    return <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-muted)' }}>#{rank}</span>;
  };

  return (
    <div className="page-container container" style={{ maxWidth: '900px' }}>
      
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div className="badge" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', padding: '0.4rem 1rem', marginBottom: '0.75rem' }}>
          <Trophy size={14} /> Student Honor Roll
        </div>
        <h1 style={{ fontSize: '2.4rem', fontWeight: 800 }}>Student Leaderboard</h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '580px', margin: '0.5rem auto 0 auto' }}>
          Top student contributors ranked by resource uploads, downloads, and community peer ratings.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading student rankings...</div>
      ) : (
        <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <th style={{ padding: '0.85rem 1rem' }}>Rank</th>
                <th style={{ padding: '0.85rem 1rem' }}>Student Contributor</th>
                <th style={{ padding: '0.85rem 1rem' }}>College & Dept</th>
                <th style={{ padding: '0.85rem 1rem' }}>Notes Uploaded</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Reputation Score</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((student) => (
                <tr key={student.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.95rem' }}>
                  <td style={{ padding: '1rem', width: '70px', textAlign: 'center' }}>
                    {getRankBadge(student.rank)}
                  </td>
                  
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        background: 'var(--gradient-main)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700
                      }}>
                        {student.name ? student.name.charAt(0) : 'U'}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700 }}>{student.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{student.role}</div>
                      </div>
                    </div>
                  </td>

                  <td style={{ padding: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    <div>{student.college || 'University'}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{student.department || 'General'}</div>
                  </td>

                  <td style={{ padding: '1rem', fontWeight: 600 }}>
                    {student.uploads_count || 0} files
                  </td>

                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <span className="badge" style={{ background: 'rgba(59, 130, 246, 0.15)', color: 'var(--primary)', fontSize: '0.9rem', padding: '0.35rem 0.85rem' }}>
                      <Star size={13} fill="var(--primary)" /> {student.reputation_score} pts
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
};
