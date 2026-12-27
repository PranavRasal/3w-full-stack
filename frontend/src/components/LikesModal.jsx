import { Heart, X } from 'lucide-react';
import { getInitials, timeAgo } from '../utils/timeAgo';

export default function LikesModal({ post, onClose }) {
  if (!post) return null;
  const likes = post.likes || [];

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Heart size={18} color="var(--accent-pink)" fill="var(--accent-pink)" />
            <span>Likes ({post.likesCount})</span>
          </h2>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="likes-list">
          {likes.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 13.5, textAlign: 'center', padding: '18px 0' }}>
              No likes yet on this post.
            </p>
          ) : (
            likes.map((like) => (
              <div key={like.username} className="like-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="post-avatar" style={{ width: 36, height: 36, fontSize: 13 }}>
                    {like.avatar ? (
                      <img src={like.avatar} alt={like.displayName || like.username} />
                    ) : (
                      getInitials(like.displayName || like.username)
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                      {like.displayName || like.username}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>@{like.username}</div>
                  </div>
                </div>
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  {timeAgo(like.likedAt)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
