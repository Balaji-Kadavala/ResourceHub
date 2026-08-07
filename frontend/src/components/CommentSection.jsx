import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, ThumbsUp, Reply, Trash2, Send, CornerDownRight } from 'lucide-react';

import { API_BASE } from '../config';

export const CommentSection = ({ resourceId }) => {
  const { user, addToast } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [replyToId, setReplyToId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchComments = async () => {
    try {
      const res = await fetch(`${API_BASE}/comments/${resourceId}`, { credentials: 'include' });
      const data = await res.json();
      if (res.ok) {
        setComments(data.comments || []);
      }
    } catch (err) {
      console.error('Error fetching comments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [resourceId]);

  const handlePostComment = async (e, parentId = null) => {
    e.preventDefault();
    if (!user) {
      addToast('Please login to post comments.', 'warning');
      return;
    }

    const content = parentId ? replyText : newComment;
    if (!content.trim()) return;

    try {
      const res = await fetch(`${API_BASE}/comments/${resourceId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ content, parent_id: parentId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to post comment');

      addToast('Comment posted!', 'success');
      if (parentId) {
        setReplyToId(null);
        setReplyText('');
      } else {
        setNewComment('');
      }
      fetchComments();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleLikeComment = async (commentId) => {
    if (!user) {
      addToast('Please login to like comments.', 'warning');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/comments/${commentId}/like`, {
        method: 'POST',
        credentials: 'include'
      });
      if (res.ok) {
        fetchComments();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const res = await fetch(`${API_BASE}/comments/${commentId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (res.ok) {
        addToast('Comment deleted', 'info');
        fetchComments();
      }
    } catch (err) {
      addToast('Failed to delete comment', 'error');
    }
  };

  const renderComment = (comment, isReply = false) => (
    <div key={comment.id} style={{ 
      background: isReply ? 'rgba(255, 255, 255, 0.03)' : 'var(--bg-glass-card)', 
      border: '1px solid var(--border-color)', 
      borderRadius: 'var(--radius-md)', 
      padding: '1rem', 
      marginBottom: '0.85rem',
      marginLeft: isReply ? '1.5rem' : '0'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            background: 'var(--gradient-main)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.75rem',
            fontWeight: 700
          }}>
            {comment.user ? comment.user.name.charAt(0) : 'U'}
          </div>
          <span style={{ fontWeight: 700, fontSize: '0.875rem' }}>{comment.user ? comment.user.name : 'Student'}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{comment.created_at}</span>
        </div>

        {user && (user.id === comment.user?.id || ['Admin', 'Moderator'].includes(user.role)) && (
          <button 
            onClick={() => handleDeleteComment(comment.id)}
            style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', opacity: 0.8 }}
            title="Delete comment"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.6rem', lineHeight: 1.5 }}>
        {comment.content}
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.78rem' }}>
        <button 
          onClick={() => handleLikeComment(comment.id)}
          style={{ 
            background: 'none', 
            border: 'none', 
            cursor: 'pointer', 
            color: comment.is_liked ? 'var(--primary)' : 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.3rem',
            fontWeight: 600
          }}
        >
          <ThumbsUp size={13} fill={comment.is_liked ? 'var(--primary)' : 'none'} /> {comment.likes_count}
        </button>

        {!isReply && (
          <button 
            onClick={() => setReplyToId(replyToId === comment.id ? null : comment.id)}
            style={{ 
              background: 'none', 
              border: 'none', 
              cursor: 'pointer', 
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontWeight: 600
            }}
          >
            <Reply size={13} /> Reply
          </button>
        )}
      </div>

      {/* Reply Input */}
      {replyToId === comment.id && (
        <form onSubmit={(e) => handlePostComment(e, comment.id)} style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
          <input 
            type="text" 
            placeholder="Write a reply..." 
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            className="form-input" 
            style={{ padding: '0.45rem 0.75rem', fontSize: '0.85rem' }}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}>
            <Send size={14} />
          </button>
        </form>
      )}

      {/* Nested Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div style={{ marginTop: '0.75rem' }}>
          {comment.replies.map(reply => renderComment(reply, true))}
        </div>
      )}
    </div>
  );

  return (
    <div style={{ marginTop: '2.5rem' }}>
      <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <MessageSquare size={18} className="text-primary" /> Discussion & Comments ({comments.length})
      </h3>

      {/* Post New Comment Box */}
      {user ? (
        <form onSubmit={(e) => handlePostComment(e)} style={{ marginBottom: '1.5rem' }}>
          <div className="form-group" style={{ marginBottom: '0.5rem' }}>
            <textarea 
              rows={3} 
              placeholder="Ask a question or leave feedback on this study resource..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="form-textarea"
              style={{ fontSize: '0.9rem' }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1.25rem' }}>
              <Send size={15} /> Post Comment
            </button>
          </div>
        </form>
      ) : (
        <div className="glass-panel" style={{ padding: '1rem', textAlign: 'center', marginBottom: '1.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Please login to join the student discussion and post comments.
        </div>
      )}

      {/* Comments Feed */}
      {loading ? (
        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Loading discussion...</div>
      ) : comments.length === 0 ? (
        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>
          No comments yet. Be the first student to leave feedback on this note!
        </div>
      ) : (
        comments.map(c => renderComment(c))
      )}
    </div>
  );
};
