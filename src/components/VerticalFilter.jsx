// Vertical filter pill buttons shown above the matrix
const VERTICAL_COLORS = [
  { active: '#6366f1' }, // indigo
  { active: '#0ea5e9' }, // sky
  { active: '#10b981' }, // emerald
  { active: '#f59e0b' }, // amber
  { active: '#ec4899' }, // pink
  { active: '#8b5cf6' }, // violet
]

export default function VerticalFilter({ verticals, selected, onSelect }) {
  if (!verticals?.length) return null

  return (
    <div className="vertical-filter">
      <span className="filter-label">Best for</span>
      {verticals.map((v, i) => {
        const color = VERTICAL_COLORS[i % VERTICAL_COLORS.length]
        const isActive = selected?.id === v.id
        return (
          <button
            key={v.id}
            className={`vertical-pill${isActive ? ' active' : ''}`}
            style={isActive ? { backgroundColor: color.active, borderColor: color.active } : {}}
            onClick={() => onSelect(v)}
          >
            {v.name}
          </button>
        )
      })}
    </div>
  )
}
