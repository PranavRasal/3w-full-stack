import { useEffect, useState } from 'react';
import { Award, Plus, Star, Trophy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { getInitials } from '../utils/timeAgo';

export default function DesktopSidebar({
  onOpenAuth,
  onOpenCreate,
  onOpenProfile,
  onGoLeaderboard,
}) {
  const { user, isAuthenticated } = useAuth();
  const [topUsers, setTopUsers] = useState([]);

  useEffect(() => {
    let active = true;
    api
      .getLeaderboard(4)
      .then((res) => {
        if (active) setTopUsers(res.leaderboard || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.points]);

  return (
    <aside className="desktop-sidebar">
      {/* Account Summary Card */}
      <div className="sidebar-card">
        {isAuthenticated ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div className="post-avatar" style={{ width: 48, height: 48, fontSize: 17 }}>
                {user.avatar ? (
                  <img src={user.avatar} alt={user.displayName} />
                ) : (
                  getInitials(user.displayName)
                )}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.displayName}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>@{user.username}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <span className={`tier-badge tier-badge--${(user.tier || 'Silver').toLowerCase()}`}>
                <span className="tier-level-dot">{user.level || 2}</span>
                <Award size={12} />
                <span>{user.tier}</span>
              </span>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--accent-yellow)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Star size={14} fill="var(--accent-yellow)" />
                {user.points} Pts
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button type="button" className="primary-btn" onClick={onOpenCreate}>
                <Plus size={16} />
                <span>New Post</span>
              </button>
              <button type="button" className="secondary-btn" onClick={onOpenProfile}>
                View Profile
              </button>
            </div>
          </>
        ) : (
          <>
            <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>Join TaskPlanet Social</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 14 }}>
              Create an account to post text or photos, like, comment, and earn points on the live
              community feed.
            </p>
            <button type="button" className="primary-btn" onClick={onOpenAuth}>
              Sign In / Sign Up (+25 Pts)
            </button>
          </>
        )}
      </div>

      {/* Mini Top Contributors */}
      <div className="sidebar-card">
        <div className="sidebar-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Trophy size={16} color="var(--accent-yellow)" />
            Leader Board
          </span>
          <button
            type="button"
            style={{ fontSize: 12, color: 'var(--accent-blue-bright)', fontWeight: 600 }}
            onClick={onGoLeaderboard}
          >
            View all
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {topUsers.length === 0 ? (
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>No ranked users yet.</p>
          ) : (
            topUsers.map((entry) => (
              <div
                key={entry.username}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                  <span
                    className={`leaderboard-rank ${entry.rank <= 3 ? `leaderboard-rank--${entry.rank}` : ''}`}
                    style={{ width: 23, height: 23, fontSize: 11 }}
                  >
                    {entry.rank}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {entry.displayName}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>@{entry.username}</div>
                  </div>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-yellow)' }}>
                  {entry.points}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Points Guide Card */}
      <div className="sidebar-card">
        <div className="sidebar-title">How Points Work</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5, color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Publish a post</span>
            <strong style={{ color: 'var(--accent-blue-bright)' }}>+10 Pts</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Like a post</span>
            <strong style={{ color: 'var(--like-badge-text)' }}>+5 Pts</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Add a comment</span>
            <strong style={{ color: 'var(--comment-badge-text)' }}>+5 Pts</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Share a post</span>
            <strong style={{ color: 'var(--accent-green)' }}>+2 Pts</strong>
          </div>
        </div>
      </div>
    </aside>
  );
}
