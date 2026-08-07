import React from 'react';
import { TrendingUp, BarChart2, PieChart } from 'lucide-react';

export const AnalyticsChart = ({ analyticsData }) => {
  if (!analyticsData) return null;

  const { monthly_stats = [], file_types = {}, popular_subjects = [] } = analyticsData;

  const maxVal = Math.max(...monthly_stats.map(s => Math.max(s.uploads, s.downloads)), 10);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
      
      {/* Monthly Activity Bar Chart */}
      <div className="glass-card">
        <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <TrendingUp size={18} className="text-primary" /> Monthly Uploads vs Downloads
        </h4>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1.25rem', height: '180px', paddingTop: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
          {monthly_stats.map((item, idx) => {
            const uploadHeight = (item.uploads / maxVal) * 140;
            const downloadHeight = (item.downloads / maxVal) * 140;

            return (
              <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', height: '100%', justifyContent: 'flex-end' }}>
                <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end', height: '140px' }}>
                  <div 
                    title={`Uploads: ${item.uploads}`}
                    style={{
                      width: '12px',
                      height: `${Math.max(uploadHeight, 8)}px`,
                      background: 'var(--primary)',
                      borderRadius: '4px 4px 0 0',
                      transition: 'height 0.4s ease'
                    }}
                  />
                  <div 
                    title={`Downloads: ${item.downloads}`}
                    style={{
                      width: '12px',
                      height: `${Math.max(downloadHeight, 8)}px`,
                      background: 'var(--secondary)',
                      borderRadius: '4px 4px 0 0',
                      transition: 'height 0.4s ease'
                    }}
                  />
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>{item.month}</span>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '0.85rem', fontSize: '0.8rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '10px', height: '10px', background: 'var(--primary)', borderRadius: '2px' }}></span> Uploads
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '10px', height: '10px', background: 'var(--secondary)', borderRadius: '2px' }}></span> Downloads
          </span>
        </div>
      </div>

      {/* File Format Distribution Breakdown */}
      <div className="glass-card">
        <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <PieChart size={18} className="text-secondary" /> Format Distribution
        </h4>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '0.5rem' }}>
          {Object.entries(file_types).map(([type, count]) => {
            const colors = { PDF: '#ef4444', DOCX: '#3b82f6', PPT: '#f59e0b', ZIP: '#8b5cf6', Image: '#10b981' };
            const color = colors[type] || '#06b6d4';
            const total = Object.values(file_types).reduce((a, b) => a + b, 0) || 1;
            const pct = Math.round((count / total) * 100);

            return (
              <div key={type}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem', fontWeight: 600 }}>
                  <span>{type} Files</span>
                  <span style={{ color: 'var(--text-muted)' }}>{count} ({pct}%)</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: '4px', transition: 'width 0.5s ease' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
