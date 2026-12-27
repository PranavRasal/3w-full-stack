import { useState } from 'react';
import { Loader2, Send, Trash2, X } from 'lucide-react';
import { getInitials, timeAgo } from '../utils/timeAgo';
import { useAuth } from '../context/AuthContext';

export default function CommentsModal({
  post,
  onClose,
  onAddComment,
  onDeleteComment,
  onRequireAuth,
}) {
  const { user, isAuthenticated } = useAuth();
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!post) return null;

  const comments = post.comments || [];

  async function handleSubmit(e) {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }

    const trimmed = text.trim();
    if (!trimmed) return;

    setError('');
    setSubmitting(true);
    try {
      await onAddComment(post._id, trimmed);
      setText('');
    } catch (err) {
      setError(err.message || 'Could not add comment.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Comments ({post.commentsCount})</h2>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="comment-list">
          {comments.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 13.5, textAlign: 'center', padding: '18px 0' }}>
              No comments yet. Be the first to reply and earn +5 Pts!
            </p>
          ) : (
            comments.map((comment) => {
              const canDelete =
                isAuthenticated &&
                (comment.username === user.username || post.authorUsername === user.username);

              return (
                <div key={comment._id || `${comment.username}-${comment.createdAt}`} className="comment-item">
                  <div className="post-avatar" style={{ width: 34, height: 34, fontSize: 12 }}>
                    {comment.avatar ? (
                      <img src={comment.avatar} alt={comment.displayName} />
                    ) : (
                      getInitials(comment.displayName || comment.username)
                    )}
                  </div>

                  <div className="comment-body">
                    <div className="comment-meta">
                      <div>
                        <span className="comment-author">{comment.displayName || comment.username}</span>
                        <span className="comment-handle">@{comment.username}</span>
                      </div>
                      {canDelete && comment._id && (
                        <button
                          type="button"
                          className="more-btn"
                          style={{ width: 24, height: 24 }}
                          title="Delete comment"
                          onClick={() => onDeleteComment(post._id, comment._id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                    <p className="comment-text">{comment.text}</p>
                    <div className="comment-time">{timeAgo(comment.createdAt)}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {error && <div className="form-error">{error}</div>}

        <form className="comment-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="form-input"
            placeholder={isAuthenticated ? 'Write a comment (+5 Pts)...' : 'Sign in to leave a comment...'}
            value={text}
            maxLength={600}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className="comment-send-btn" disabled={submitting} aria-label="Send comment">
            {submitting ? <Loader2 size={17} className="spin" /> : <Send size={17} />}
          </button>
        </form>
      </div>
    </div>
  );
}
