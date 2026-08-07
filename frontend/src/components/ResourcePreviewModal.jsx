import React from 'react';
import { X, Download, FileText, User, Building, Calendar, Layers, ExternalLink } from 'lucide-react';
import { StarRating } from './StarRating';

import { SERVER_BASE } from '../config';

export const ResourcePreviewModal = ({ resource, onClose, onDownload }) => {
  if (!resource) return null;

  const fileUrl = `${SERVER_BASE}/uploads/resources/${resource.file_path}`;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '850px', width: '90%' }}>
        
        {/* Modal Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
              <span className={`badge badge-${resource.file_type.toLowerCase()}`}>
                {resource.file_type}
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Uploaded on {resource.created_at ? resource.created_at.split(' ')[0] : 'Recently'}
              </span>
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>{resource.title}</h2>
          </div>
          
          <button 
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            <X size={24} />
          </button>
        </div>

        {/* Live Preview Viewer Box */}
        <div style={{
          background: 'var(--bg-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: '1.5rem',
          minHeight: '280px',
          maxHeight: '400px',
          overflowY: 'auto',
          marginBottom: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {resource.file_type === 'PDF' ? (
            <div style={{ width: '100%', textAlign: 'center' }}>
              <iframe 
                src={`${fileUrl}#toolbar=0`} 
                title="PDF Preview"
                style={{ width: '100%', height: '320px', border: 'none', borderRadius: 'var(--radius-sm)' }}
              />
              <p style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                PDF Preview embedded. Click Download below to save offline.
              </p>
            </div>
          ) : resource.file_type === 'Image' ? (
            <img 
              src={fileUrl} 
              alt={resource.title} 
              style={{ maxWidth: '100%', maxHeight: '320px', borderRadius: 'var(--radius-sm)', objectFit: 'contain' }} 
            />
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <FileText size={54} className="text-primary" style={{ marginBottom: '0.75rem', opacity: 0.8 }} />
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>{resource.file_name}</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto' }}>
                Preview available for PDF & Image formats. {resource.file_type} documents can be downloaded for offline viewing.
              </p>
            </div>
          )}
        </div>

        {/* Resource Details Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', background: 'var(--bg-glass-card)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Uploader</div>
            <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <User size={14} /> {resource.author || 'Anonymous'}
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Subject & Dept</div>
            <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Layers size={14} /> {resource.subject_name} ({resource.department_name})
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Rating & Downloads</div>
            <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <StarRating rating={Math.round(resource.avg_rating)} readOnly={true} size={14} />
              <span>({resource.downloads_count} downloads)</span>
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button onClick={onClose} className="btn btn-outline">Close</button>
          <button 
            onClick={() => onDownload && onDownload(resource)} 
            className="btn btn-primary"
          >
            <Download size={16} /> Download File ({resource.file_type})
          </button>
        </div>

      </div>
    </div>
  );
};
