import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { StarRating } from './StarRating';
import { 
  FileText, Download, Heart, Bookmark, Eye, Calendar, User, 
  Share2, AlertTriangle, Layers, Building 
} from 'lucide-react';

export const ResourceCard = ({ resource, onPreview, onLike, onBookmark, onDownload }) => {
  const [liked, setLiked] = useState(resource.is_liked);
  const [likesCount, setLikesCount] = useState(resource.likes_count);
  const [bookmarked, setBookmarked] = useState(resource.is_bookmarked);

  const getBadgeClass = (type) => {
    switch (type.toUpperCase()) {
      case 'PDF': return 'badge-pdf';
      case 'DOCX': return 'badge-docx';
      case 'PPT': return 'badge-ppt';
      case 'ZIP': return 'badge-zip';
      default: return 'badge-image';
    }
  };

  const handleLike = async (e) => {
    e.stopPropagation();
    setLiked(!liked);
    setLikesCount(prev => liked ? prev - 1 : prev + 1);
    if (onLike) onLike(resource.id);
  };

  const handleBookmark = async (e) => {
    e.stopPropagation();
    setBookmarked(!bookmarked);
    if (onBookmark) onBookmark(resource.id);
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      
      {/* Top Bar: File Type Badge & Action Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
        <span className={`badge ${getBadgeClass(resource.file_type)}`}>
          <FileText size={12} /> {resource.file_type}
        </span>
        
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button 
            onClick={handleLike}
            title="Like Resource"
            style={{
              background: liked ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255, 255, 255, 0.08)',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: liked ? '#ef4444' : 'var(--text-muted)',
              cursor: 'pointer',
              transition: 'var(--transition-fast)'
            }}
          >
            <Heart size={16} fill={liked ? '#ef4444' : 'none'} />
          </button>

          <button 
            onClick={handleBookmark}
            title="Bookmark"
            style={{
              background: bookmarked ? 'rgba(139, 92, 246, 0.15)' : 'rgba(255, 255, 255, 0.08)',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: bookmarked ? '#8b5cf6' : 'var(--text-muted)',
              cursor: 'pointer',
              transition: 'var(--transition-fast)'
            }}
          >
            <Bookmark size={16} fill={bookmarked ? '#8b5cf6' : 'none'} />
          </button>
        </div>
      </div>

      {/* Resource Title & Link */}
      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.5rem', lineHeight: 1.4 }}>
        <Link to={`/resources/${resource.id}`} style={{ color: 'var(--text-primary)' }}>
          {resource.title}
        </Link>
      </h3>

      {/* Description excerpt */}
      <p style={{ 
        fontSize: '0.85rem', 
        color: 'var(--text-secondary)', 
        marginBottom: '1rem', 
        display: '-webkit-box', 
        WebkitLineClamp: 2, 
        WebkitBoxOrient: 'vertical', 
        overflow: 'hidden' 
      }}>
        {resource.description || 'No description available for this study resource.'}
      </p>

      {/* Metadata Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <Layers size={13} /> {resource.subject_name}
        </span>
        <span>•</span>
        <span>Sem {resource.semester}</span>
        {resource.college && (
          <>
            <span>•</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Building size={13} /> {resource.college}
            </span>
          </>
        )}
      </div>

      {/* Uploader & Rating Stats */}
      <div style={{ 
        marginTop: 'auto', 
        paddingTop: '0.85rem', 
        borderTop: '1px solid var(--border-color)', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          <User size={14} className="text-primary" />
          <span>{resource.author || 'Anonymous'}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <StarRating rating={Math.round(resource.avg_rating)} readOnly={true} size={14} />
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {resource.avg_rating > 0 ? resource.avg_rating : 'New'}
          </span>
        </div>
      </div>

      {/* Bottom Action Footer */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.85rem' }}>
        <button 
          onClick={() => onPreview && onPreview(resource)}
          className="btn btn-outline"
          style={{ padding: '0.45rem', fontSize: '0.825rem' }}
        >
          <Eye size={14} /> Preview
        </button>
        
        <button 
          onClick={() => onDownload && onDownload(resource)}
          className="btn btn-primary"
          style={{ padding: '0.45rem', fontSize: '0.825rem' }}
        >
          <Download size={14} /> Download ({resource.downloads_count})
        </button>
      </div>

    </div>
  );
};
