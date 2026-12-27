const FILTERS = [
  { id: 'all', label: 'All Post' },
  { id: 'for-you', label: 'For You' },
  { id: 'most-liked', label: 'Most Liked' },
  { id: 'most-commented', label: 'Most Commented' },
  { id: 'most-shared', label: 'Most Shared' },
];

export default function FilterTabs({ activeFilter, onChange }) {
  return (
    <div className="filter-tabs-bar" role="tablist" aria-label="Feed filters">
      {FILTERS.map((filter) => {
        const isActive = activeFilter === filter.id;
        return (
          <button
            key={filter.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`filter-pill ${isActive ? 'filter-pill--active' : ''}`}
            onClick={() => onChange(filter.id)}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}
