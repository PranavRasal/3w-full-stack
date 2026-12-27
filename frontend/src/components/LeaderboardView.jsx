import { useEffect, useState } from 'react';
import { Award, Star, Trophy } from 'lucide-react';
import { api } from '../api/client';
import { getInitials } from '../utils/timeAgo';
import { useAuth } from '../context/AuthContext';

export default function LeaderboardView({ onFollow }) {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getLeaderboard(25)
      .then((res) => {
        if (active) setEntries(res.leaderboard || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.points, user?.followingCount]);

  if (loading) {
    return (
      <div className="section-page">
        <div className="skeleton-card" style={{ height: 74 }} />
        <div className="skeleton-card" style={{ height: 74 }} />
        <div className="skeleton-card" style={{ height: 74 }} />
      </div>
    );
  }

  return (
    <div className="section-page">
      <div className="hero-card" style={{ padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Trophy size={24} color="var(--accent-yellow)" />
          <div>
            <h2 style={{ fontSize: 18 }}>Top Contributors</h2>
            <p style={{ marginTop: 2, fontSize: 12.5 }}>
              Earn points by posting (+10), liking (+5), commenting (+5), and sharing (+2).
            </p>
          </div>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="empty-state">
          <h3>No creators yet</h3>
          <p>Sign up and publish the first post to claim #1 on the leaderboard.</p>
        </div>
      ) : (
        entries.map((entry) => (
          <div key={entry.username} className="leaderboard-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
              <span
                className={`leaderboard-rank ${
                  entry.rank <= 3 ? `leaderboard-rank--${entry.rank}` : ''
                }`}
              >
                {entry.rank}
              </span>

              <div className="post-avatar" style={{ width: 40, height: 40, fontSize: 14 }}>
                {entry.avatar ? (
                  <img src={entry.avatar} alt={entry.displayName} />
                ) : (
                  getInitials(entry.displayName)
                )}
              </div>

              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 14, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {entry.displayName}
                  </span>
                  <span className={`tier-badge tier-badge--${(entry.tier || 'Silver').toLowerCase()}`}>
                    <Award size={11} />
                    <span>{entry.tier}</span>
                  </span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  @{entry.username} • {entry.postsCount} posts
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              <span className="stat-pill stat-pill--points" style={{ fontSize: 12, padding: '4px 8px' }}>
                <span>{entry.points}</span>
                <Star size={12} fill="var(--accent-yellow)" color="var(--accent-yellow)" />
              </span>

              {!entry.isSelf && (
                <button
                  type="button"
                  className={`follow-btn ${entry.isFollowing ? 'follow-btn--following' : ''}`}
                  style={{ padding: '5px 10px', fontSize: 11.5 }}
                  onClick={() => onFollow(entry.username)}
                >
                  {entry.isFollowing ? 'Following' : 'Follow'}
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
