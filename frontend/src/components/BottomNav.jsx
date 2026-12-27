import { ClipboardCheck, Globe, Home, MessageCircle } from 'lucide-react';

function PodiumIcon() {
  return (
    <span className="podium-icon" aria-hidden="true">
      <span className="podium-bar podium-bar--2">2</span>
      <span className="podium-bar podium-bar--1">1</span>
      <span className="podium-bar podium-bar--3">3</span>
    </span>
  );
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'tasks', label: 'Tasks', icon: ClipboardCheck },
  { id: 'social', label: 'Social', icon: Globe },
  { id: 'leaderboard', label: 'Leader Board', icon: PodiumIcon },
  { id: 'chat', label: 'Chat', icon: MessageCircle },
];

export default function BottomNav({ activeTab, onSelectTab }) {
  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${isActive ? 'nav-item--active' : ''}`}
            onClick={() => onSelectTab(item.id)}
          >
            {item.id === 'leaderboard' ? (
              <PodiumIcon />
            ) : (
              <Icon
                size={21}
                strokeWidth={isActive ? 2.3 : 1.9}
                fill={item.id === 'chat' && !isActive ? 'currentColor' : 'none'}
              />
            )}
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
