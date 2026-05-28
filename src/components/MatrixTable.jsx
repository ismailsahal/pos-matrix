import React from 'react'
import { SYSTEM_COLORS } from '../data/mockData'

// ── Small helper sub-components ────────────────────────────────────────────

function ScoreCell({ score, color }) {
  if (score == null) return <span className="detail-empty">—</span>
  const filled = Math.round(score)
  return (
    <div className="score-display">
      <div className="score-value" style={{ color: color.text }}>
        {score.toFixed(1)}
        <span className="score-denom"> / 5</span>
      </div>
      <div className="score-dots">
        {[1, 2, 3, 4, 5].map(n => (
          <div
            key={n}
            className="score-dot"
            style={{
              background: n <= filled ? color.accent : 'rgba(0,0,0,0.1)',
            }}
          />
        ))}
      </div>
    </div>
  )
}

function BoolCell({ value }) {
  if (value == null) return <span className="detail-empty">—</span>
  return (
    <div className="bool-display">
      <div className={`bool-icon ${value ? 'yes' : 'no'}`}>
        {value ? '✓' : '✗'}
      </div>
    </div>
  )
}

function ExtLinkIcon() {
  return (
    <svg className="ext-icon" width="12" height="12" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  )
}

function ChevronIcon({ open }) {
  return (
    <svg
      className={`expand-chevron${open ? ' open' : ''}`}
      width="14" height="14" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2.5"
      strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  )
}

// ── Main component ─────────────────────────────────────────────────────────

export default function MatrixTable({
  systems,
  features,
  featureValues,
  expandedFeatures,
  onToggleFeature,
  prioritizedSystemIds,
  prioritizedFeatureIds,
  selectedVertical,
}) {
  const anyExpanded = expandedFeatures.size > 0
  const anyVertical = !!selectedVertical

  // Assign a stable color index to each system by its id
  // so colors don't shift when columns reorder
  const systemColorMap = React.useMemo(() => {
    const map = {}
    // Use original order for color assignment
    systems.forEach((s, i) => { map[s.id] = SYSTEM_COLORS[i % SYSTEM_COLORS.length] })
    return map
  }, [systems])

  if (!systems.length || !features.length) {
    return (
      <div className="matrix-wrapper">
        <div className="empty-state">
          No data yet. Click <strong>Edit Matrix</strong> to add POS systems and features.
        </div>
      </div>
    )
  }

  return (
    <div className="matrix-wrapper">
      <table className="matrix-table">
        {/* ── Column widths ── */}
        <colgroup>
          <col style={{ width: 220 }} />
          {systems.map(s => <col key={s.id} style={{ width: 152 }} />)}
        </colgroup>

        {/* ── Header row ── */}
        <thead>
          <tr>
            {/* Corner cell */}
            <th className="col-feature feature-header-cell">
              <span className="feature-header-label">Feature</span>
            </th>

            {/* System columns */}
            {systems.map(s => {
              const color   = systemColorMap[s.id]
              const isPrio  = anyVertical && prioritizedSystemIds.has(s.id)
              const isDimmed = anyVertical && !prioritizedSystemIds.has(s.id)
              return (
                <th key={s.id} className="col-system">
                  <div
                    className={`system-header-cell${isDimmed ? ' dimmed' : ''}`}
                    style={{ backgroundColor: color.base }}
                  >
                    {s.notebooklm_url ? (
                      <a
                        href={s.notebooklm_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="system-name-link"
                        onClick={e => e.stopPropagation()}
                      >
                        {s.name}
                        <ExtLinkIcon />
                      </a>
                    ) : (
                      <span className="system-name-link">{s.name}</span>
                    )}
                    {isPrio && (
                      <div>
                        <span className="priority-badge" style={{ background: 'rgba(0,0,0,0.12)' }}>
                          ★ Recommended
                        </span>
                      </div>
                    )}
                  </div>
                </th>
              )
            })}
          </tr>
        </thead>

        {/* ── Body ── */}
        <tbody>
          {features.map(feature => {
            const isExpanded = expandedFeatures.has(feature.id)
            const isDimmed   = anyExpanded && !isExpanded
            const isPrioRow  = anyVertical && prioritizedFeatureIds.has(feature.id)

            return (
              <React.Fragment key={feature.id}>
                {/* ── Data row ── */}
                <tr
                  className={`data-row${isExpanded ? ' expanded' : ''}${isDimmed ? ' dimmed' : ''}`}
                  onClick={() => onToggleFeature(feature.id)}
                >
                  {/* Feature name */}
                  <td
                    className="col-feature feature-name-cell"
                    style={isPrioRow ? { borderLeft: '3px solid #6366f1' } : {}}
                  >
                    <div className="feature-name-text">
                      <ChevronIcon open={isExpanded} />
                      <span>{feature.name}</span>
                      <span className="feature-type-tag">
                        {feature.value_type === 'score' ? '/5' : 'yes/no'}
                      </span>
                    </div>
                  </td>

                  {/* Value cells */}
                  {systems.map(s => {
                    const color = systemColorMap[s.id]
                    const val   = featureValues?.[feature.id]?.[s.id]
                    return (
                      <td
                        key={s.id}
                        className="col-system row-cell"
                        style={{ backgroundColor: color.light }}
                      >
                        {feature.value_type === 'score'
                          ? <ScoreCell score={val?.score} color={color} />
                          : <BoolCell  value={val?.boolean_value} />
                        }
                      </td>
                    )
                  })}
                </tr>

                {/* ── Expanded detail row ── */}
                {isExpanded && (
                  <tr className="detail-row">
                    <td className="col-feature detail-label-cell">
                      <div className="detail-label-text">Details</div>
                      {feature.description && (
                        <div style={{ fontSize: 11.5, color: '#9ca3af', marginTop: 3, lineHeight: 1.4 }}>
                          {feature.description}
                        </div>
                      )}
                    </td>
                    {systems.map(s => {
                      const val = featureValues?.[feature.id]?.[s.id]
                      return (
                        <td key={s.id} className="col-system detail-cell">
                          {val?.details
                            ? <p className="detail-text">{val.details}</p>
                            : <p className="detail-empty">No details added yet.</p>
                          }
                        </td>
                      )
                    })}
                  </tr>
                )}
              </React.Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
