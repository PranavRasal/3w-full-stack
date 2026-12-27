import { Moon, Star, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getInitials } from '../utils/timeAgo';

const TAB_TITLES = {
  home: 'Home',
  tasks: 'Tasks',
  social: 'Social',
  leaderboard: 'Leader Board',
  chat: 'Chat',
};

export default function Header({ activeTab, onOpenAuth, onOpenProfile }) {
  const { user, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const points = isAuthenticated ? user.points ?? 25 : 25;
  const wallet = isAuthenticated ? Number(user.walletBalance || 0).toFixed(2) : '0.00';
  const completion = isAuthenticated ? user.profileCompletion || 30 : 30;

  return (
    <header className="top-header">
      <h1 className="header-title">{TAB_TITLES[activeTab] || 'Social'}</h1>

      <div className="header-right">
        <div className="stat-pill stat-pill--points" title="Reward Points">
          <span>{points}</span>
          <span className="star-coin">
            <Star size={12} fill="#78350f" stroke="#78350f" />
          </span>
        </div>

        <div className="stat-pill stat-pill--wallet" title="Wallet Balance">
          ₹{wallet}
        </div>

        <button
          type="button"
          className="theme-toggle-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? (
            <Moon size={22} strokeWidth={2.2} fill="rgba(251, 191, 36, 0.14)" />
          ) : (
            <Sun size={22} strokeWidth={2.2} />
          )}
        </button>

        {isAuthenticated ? (
          <button
            type="button"
            className="header-avatar-btn"
            style={{ '--ring-pct': `${completion}%` }}
            onClick={onOpenProfile}
            title={`@${user.username} • ${completion}% profile complete`}
          >
            <span className="header-avatar-pct">{completion}%</span>
            <span className="header-avatar-inner">
              {user.avatar ? (
                <img src={user.avatar} alt={user.displayName} className="header-avatar-img" />
              ) : (
                <span className="header-avatar-fallback">{getInitials(user.displayName)}</span>
              )}
            </span>
          </button>
        ) : (
          <button type="button" className="header-signin-btn" onClick={onOpenAuth}>
            Sign In
          </button>
        )}
      </div>
    </header>
  );
}
