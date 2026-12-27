import { ArrowRight, Plus, Sparkles, Star, Trophy, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function HomeView({ onGoSocial, onGoTasks, onGoLeaderboard, onOpenAuth, onOpenCreate }) {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="section-page">
      <div className="hero-card">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#93c5fd', marginBottom: 8 }}>
          <Sparkles size={14} />
          <span>TaskPlanet Social</span>
        </div>
        <h2>
          {isAuthenticated ? `Hey, ${user.displayName.split(' ')[0]}!` : 'Share Moments. Earn Points.'}
        </h2>
        <p>
          Post text, images, or both to the public feed. Like and comment on community posts to climb
          from Bronze to Platinum tier.
        </p>

        <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="follow-btn"
            style={{ padding: '10px 18px', fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}
            onClick={isAuthenticated ? onOpenCreate : onOpenAuth}
          >
            {isAuthenticated ? <Plus size={16} /> : null}
            <span>{isAuthenticated ? 'Create a Post' : 'Join Now (+25 Pts)'}</span>
          </button>

          <button
            type="button"
            className="secondary-btn"
            style={{ width: 'auto', padding: '10px 16px', background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={onGoSocial}
          >
            <span>Explore Feed</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="mini-stat-card">
          <Star size={18} color="var(--accent-yellow)" style={{ marginBottom: 4 }} />
          <div className="mini-stat-value">{isAuthenticated ? user.points : 25}</div>
          <div className="mini-stat-label">Points</div>
        </div>
        <div className="mini-stat-card">
          <Trophy size={18} color="#f59e0b" style={{ marginBottom: 4 }} />
          <div className="mini-stat-value" style={{ fontSize: 16 }}>
            {isAuthenticated ? user.tier : 'Silver'}
          </div>
          <div className="mini-stat-label">Tier</div>
        </div>
        <div className="mini-stat-card">
          <Users size={18} color="var(--accent-blue-bright)" style={{ marginBottom: 4 }} />
          <div className="mini-stat-value">{isAuthenticated ? user.followingCount || 0 : 0}</div>
          <div className="mini-stat-label">Following</div>
        </div>
      </div>

      <div className="task-card" style={{ cursor: 'pointer' }} onClick={onGoTasks}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Daily Social Tasks</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
              Track posts, likes, comments &amp; follows to earn bonus points
            </div>
          </div>
          <ArrowRight size={18} color="var(--accent-blue-bright)" />
        </div>
      </div>

      <div className="task-card" style={{ cursor: 'pointer' }} onClick={onGoLeaderboard}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Community Leader Board</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
              See top contributors ranked live from MongoDB
            </div>
          </div>
          <ArrowRight size={18} color="var(--accent-yellow)" />
        </div>
      </div>
    </div>
  );
}
