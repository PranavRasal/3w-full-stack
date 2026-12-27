import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Star } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function TasksView({ onGoSocial, onOpenAuth }) {
  const { isAuthenticated, user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getTasks()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.points, user?.followingCount, isAuthenticated]);

  if (loading) {
    return (
      <div className="section-page">
        <div className="skeleton-card" style={{ height: 92 }} />
        <div className="skeleton-card" style={{ height: 92 }} />
        <div className="skeleton-card" style={{ height: 92 }} />
      </div>
    );
  }

  const tasks = data?.tasks || [];
  const stats = data?.stats || {};

  return (
    <div className="section-page">
      {!isAuthenticated && (
        <div className="hero-card">
          <h2>Sign in to track your tasks</h2>
          <p>Task progress is calculated live from your likes, comments, posts, and follows.</p>
          <button
            type="button"
            className="follow-btn"
            style={{ marginTop: 12, padding: '9px 18px' }}
            onClick={onOpenAuth}
          >
            Sign In / Sign Up
          </button>
        </div>
      )}

      <div className="stats-grid">
        <div className="mini-stat-card">
          <div className="mini-stat-value">{stats.totalPosts || 0}</div>
          <div className="mini-stat-label">Total Posts</div>
        </div>
        <div className="mini-stat-card">
          <div className="mini-stat-value">{stats.totalUsers || 0}</div>
          <div className="mini-stat-label">Creators</div>
        </div>
        <div className="mini-stat-card">
          <div className="mini-stat-value">{stats.userLikesCount || 0}</div>
          <div className="mini-stat-label">Your Likes</div>
        </div>
      </div>

      {tasks.map((task) => {
        const pct = Math.min(100, Math.round((task.progress / task.target) * 100));
        return (
          <div key={task.id} className="task-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                {task.completed ? (
                  <CheckCircle2 size={20} color="var(--accent-green)" style={{ flexShrink: 0, marginTop: 2 }} />
                ) : (
                  <Circle size={20} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: 2 }} />
                )}
                <div>
                  <div style={{ fontSize: 14.5, fontWeight: 700 }}>{task.title}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                    {task.description}
                  </div>
                </div>
              </div>

              <span className="pts-chip pts-chip--comment" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                <Star size={11} />+{task.reward} Pts
              </span>
            </div>

            <div className="task-progress-bar">
              <div className="task-progress-fill" style={{ width: `${pct}%` }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
              <span>
                {task.progress}/{task.target} completed
              </span>
              {!task.completed && (
                <button
                  type="button"
                  style={{ color: 'var(--accent-blue-bright)', fontWeight: 700 }}
                  onClick={onGoSocial}
                >
                  Go to Social →
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
