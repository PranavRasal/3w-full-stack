import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Heart,
  Link2,
  MessageSquareText,
  MoreHorizontal,
  Rocket,
  Share2,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { getInitials, timeAgo } from '../utils/timeAgo';

function TierBadge({ tier = 'Silver', level = 2 }) {
  const safeTier = tier.toLowerCase();
  return (
    <span className={`tier-badge tier-badge--${safeTier}`}>
      <span className="tier-level-dot">{level}</span>
      <Award size={12} />
      <span>{tier}</span>
    </span>
  );
}

export default function PostCard({
  post,
  onLike,
  onOpenComments,
  onOpenLikes,
  onShare,
  onFollow,
  onDelete,
  onOpenImage,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close dropdown menu when clicking outside
  useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const likedUsernames = post.likedByUsernames || (post.likes || []).map((l) => l.username);
  const likesPreview =
    likedUsernames.length === 0
      ? null
      : likedUsernames.length === 1
      ? `@${likedUsernames[0]}`
      : likedUsernames.length === 2
      ? `@${likedUsernames[0]} and @${likedUsernames[1]}`
      : `@${likedUsernames[0]} and ${likedUsernames.length - 1} others`;

  return (
    <article className="post-card" id={`post-${post._id}`}>
      {post.isBoosted && (
        <div className="post-boosted-badge">
          <Rocket size={14} />
          <span>Boosted</span>
        </div>
      )}

      {/* Author Header */}
      <div className="post-header">
        <div className="post-author-group">
          <div className="post-avatar">
            {post.authorAvatar ? (
              <img src={post.authorAvatar} alt={post.authorDisplayName} />
            ) : (
              getInitials(post.authorDisplayName || post.authorUsername)
            )}
          </div>

          <div className="post-author-meta">
            <div className="post-name-row">
              <span className="post-author-name">{post.authorDisplayName}</span>
              <TierBadge tier={post.authorTier} level={post.authorLevel} />
            </div>
            <div className="post-handle">@{post.authorUsername}</div>
            <div className="post-time">{timeAgo(post.createdAt)}</div>
          </div>
        </div>

        <div className="post-header-actions" ref={menuRef}>
          {!post.isOwner && (
            <button
              type="button"
              className={`follow-btn ${post.isFollowingAuthor ? 'follow-btn--following' : ''}`}
              onClick={() => onFollow(post.authorUsername)}
            >
              {post.isFollowingAuthor ? 'Following' : 'Follow'}
            </button>
          )}

          <button
            type="button"
            className="more-btn"
            aria-label="Post options"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <MoreHorizontal size={20} />
          </button>

          {menuOpen && (
            <div className="post-dropdown">
              <button
                type="button"
                className="post-dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenLikes(post);
                }}
              >
                <Users size={15} />
                <span>View Likes ({post.likesCount})</span>
              </button>
              <button
                type="button"
                className="post-dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  onShare(post);
                }}
              >
                <Link2 size={15} />
                <span>Copy Post Link</span>
              </button>
              {post.isOwner && (
                <button
                  type="button"
                  className="post-dropdown-item post-dropdown-item--danger"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete(post._id);
                  }}
                >
                  <Trash2 size={15} />
                  <span>Delete Post</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Post Content */}
      <div className="post-body">
        {post.text && <p className="post-text">{post.text}</p>}

        {post.image && (
          <div className="post-image-wrap" onClick={() => onOpenImage(post.image)}>
            <img src={post.image} alt="Post attachment" className="post-image" loading="lazy" />
          </div>
        )}
      </div>

      {/* Purple Promo Banner matching reference screenshot */}
      <div
        className="promo-banner"
        role="button"
        tabIndex={0}
        onClick={() => onOpenComments(post)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onOpenComments(post);
        }}
      >
        <div className="promo-banner-left">
          <Sparkles size={15} />
          <span>Like + Comment to earn +5 Pts</span>
        </div>
        <span className="promo-banner-count">
          {post.promoCount || 0}/{post.promoGoal || 15}
        </span>
      </div>

      {/* Engagement Footer */}
      <div className="post-actions">
        <button
          type="button"
          className={`action-btn ${post.isLiked ? 'action-btn--liked' : ''}`}
          onClick={() => onLike(post._id)}
          aria-label={post.isLiked ? 'Unlike post' : 'Like post'}
        >
          <Heart
            size={20}
            strokeWidth={2}
            fill={post.isLiked ? 'currentColor' : 'none'}
          />
          <span>{post.likesCount}</span>
          <span className="pts-chip pts-chip--like">+5</span>
        </button>

        <button
          type="button"
          className="action-btn"
          onClick={() => onOpenComments(post)}
          aria-label="Open comments"
        >
          <MessageSquareText size={19} strokeWidth={2} />
          <span>{post.commentsCount}</span>
          <span className="pts-chip pts-chip--comment">+5</span>
        </button>

        <button
          type="button"
          className="action-btn"
          onClick={() => onShare(post)}
          aria-label="Share post"
        >
          <Share2 size={19} strokeWidth={2} />
          <span>{post.sharesCount || 0}</span>
        </button>
      </div>

      {/* Shows usernames who liked the post directly beneath actions */}
      {likesPreview && (
        <div className="liked-by-strip">
          <span>Liked by</span>
          <button type="button" onClick={() => onOpenLikes(post)}>
            {likesPreview}
          </button>
        </div>
      )}
    </article>
  );
}
