import { useState } from 'react'
import { SYSTEM_COLORS } from '../../data/mockData'

function newSystem() {
  return { id: crypto.randomUUID(), name: '', notebooklm_url: '' }
}

export default function SystemsTab({ draft, update, onDelete }) {
  const { systems, features, featureValues } = draft
  const [selectedId, setSelectedId] = useState(systems[0]?.id ?? null)
  const selected = systems.find(s => s.id === selectedId)

  function addSystem() {
    const sys = newSystem()
    update(d => { d.systems = [...d.systems, sys] })
    setSelectedId(sys.id)
  }

  function deleteSystem(id) {
    if (!window.confirm('Remove this POS system from the matrix?')) return
    onDelete(id)
    update(d => {
      d.systems = d.systems.filter(s => s.id !== id)
      // Remove its values too
      Object.keys(d.featureValues).forEach(fid => {
        delete d.featureValues[fid][id]
      })
    })
    setSelectedId(systems.find(s => s.id !== id)?.id ?? null)
  }

  function updateSystem(field, value) {
    update(d => {
      const s = d.systems.find(s => s.id === selectedId)
      if (s) s[field] = value
    })
  }

  function updateValue(featureId, field, value) {
    update(d => {
      if (!d.featureValues[featureId]) d.featureValues[featureId] = {}
      if (!d.featureValues[featureId][selectedId]) d.featureValues[featureId][selectedId] = {}
      d.featureValues[featureId][selectedId][field] = value
    })
  }

  return (
    <div>
      {/* System list */}
      <div className="form-section">
        <div className="form-section-title">POS Systems</div>
        <div className="item-list">
          {systems.map((s, i) => {
            const color = SYSTEM_COLORS[i % SYSTEM_COLORS.length]
            return (
              <div
                key={s.id}
                className={`item-row${s.id === selectedId ? ' active-item' : ''}`}
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedId(s.id)}
              >
                <div className="item-dot" style={{ background: color.base }} />
                <span className="item-name">{s.name || <em style={{ color: '#9ca3af' }}>Unnamed system</em>}</span>
                <button
                  className="btn-icon danger"
                  onClick={e => { e.stopPropagation(); deleteSystem(s.id) }}
                  title="Remove system"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14H6L5 6" />
                    <path d="M10 11v6M14 11v6" />
                    <path d="M9 6V4h6v2" />
                  </svg>
                </button>
              </div>
            )
          })}
        </div>
        <button className="btn-add" onClick={addSystem}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add POS System
        </button>
      </div>

      {/* Edit panel for selected system */}
      {selected && (
        <div className="edit-panel">
          <div className="edit-panel-title">
            Editing: <strong>{selected.name || 'New system'}</strong>
          </div>

          <div className="field-group">
            {/* Name */}
            <div>
              <label className="field-label">System Name</label>
              <input
                className="field-input"
                value={selected.name}
                placeholder="e.g. Square POS"
                onChange={e => updateSystem('name', e.target.value)}
              />
            </div>

            {/* NotebookLM URL */}
            <div>
              <label className="field-label">NotebookLM URL</label>
              <input
                className="field-input"
                value={selected.notebooklm_url || ''}
                placeholder="https://notebooklm.google.com/..."
                onChange={e => updateSystem('notebooklm_url', e.target.value)}
              />
            </div>
          </div>

          {/* Feature values */}
          {features.length > 0 && (
            <>
              <div className="divider" />
              <div className="form-section-title" style={{ marginBottom: 10 }}>Feature Values</div>
              <div className="values-grid">
                {features.map(f => {
                  const val = featureValues[f.id]?.[selectedId] ?? {}
                  return (
                    <div key={f.id} className="value-row">
                      <div className="value-feature-name">{f.name}</div>
                      <div className="value-type-badge">{f.value_type === 'score' ? '/5' : 'yes/no'}</div>
                      <div className="value-inputs">
                        {/* Score or boolean */}
                        {f.value_type === 'score' ? (
                          <div className="score-input-wrap">
                            <input
                              type="number"
                              min="0" max="5" step="0.1"
                              className="field-input score-input"
                              value={val.score ?? ''}
                              placeholder="0–5"
                              onChange={e => updateValue(f.id, 'score', e.target.value === '' ? null : parseFloat(e.target.value))}
                            />
                            <span className="score-hint">out of 5</span>
                          </div>
                        ) : (
                          <div className="bool-toggle">
                            <button
                              className={`bool-btn yes${val.boolean_value === true ? ' active' : ''}`}
                              onClick={() => updateValue(f.id, 'boolean_value', true)}
                            >✓ Yes</button>
                            <button
                              className={`bool-btn no${val.boolean_value === false ? ' active' : ''}`}
                              onClick={() => updateValue(f.id, 'boolean_value', false)}
                            >✗ No</button>
                          </div>
                        )}
                        {/* Details text */}
                        <textarea
                          className="field-input field-textarea"
                          style={{ minHeight: 52, fontSize: 12 }}
                          value={val.details ?? ''}
                          placeholder="Optional: add detail text shown when this row is expanded…"
                          onChange={e => updateValue(f.id, 'details', e.target.value)}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
