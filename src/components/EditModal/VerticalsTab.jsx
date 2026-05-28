import { useState } from 'react'

function newVertical() {
  return { id: crypto.randomUUID(), name: '' }
}

export default function VerticalsTab({ draft, update, onDelete }) {
  const { verticals, features, systems,
          verticalFeaturePriorities, verticalSystemPriorities } = draft
  const [selectedId, setSelectedId] = useState(verticals[0]?.id ?? null)
  const selected = verticals.find(v => v.id === selectedId)

  const fPriorities = verticalFeaturePriorities[selectedId] || []
  const sPriorities = verticalSystemPriorities[selectedId]  || []

  function addVertical() {
    const v = newVertical()
    update(d => { d.verticals = [...d.verticals, v] })
    setSelectedId(v.id)
  }

  function deleteVertical(id) {
    if (!window.confirm('Remove this vertical filter?')) return
    onDelete(id)
    update(d => {
      d.verticals = d.verticals.filter(v => v.id !== id)
      delete d.verticalFeaturePriorities[id]
      delete d.verticalSystemPriorities[id]
    })
    setSelectedId(verticals.find(v => v.id !== id)?.id ?? null)
  }

  function updateName(value) {
    update(d => {
      const v = d.verticals.find(v => v.id === selectedId)
      if (v) v.name = value
    })
  }

  // Feature priority helpers
  function isFeaturePriority(featureId) {
    return fPriorities.some(p => p.feature_id === featureId)
  }

  function getFeatureRank(featureId) {
    return fPriorities.find(p => p.feature_id === featureId)?.priority_rank ?? ''
  }

  function toggleFeaturePriority(featureId, checked) {
    update(d => {
      if (!d.verticalFeaturePriorities[selectedId]) d.verticalFeaturePriorities[selectedId] = []
      if (checked) {
        const maxRank = d.verticalFeaturePriorities[selectedId].reduce((m, p) => Math.max(m, p.priority_rank), 0)
        d.verticalFeaturePriorities[selectedId].push({ feature_id: featureId, priority_rank: maxRank + 1 })
      } else {
        d.verticalFeaturePriorities[selectedId] = d.verticalFeaturePriorities[selectedId]
          .filter(p => p.feature_id !== featureId)
      }
    })
  }

  function setFeatureRank(featureId, rank) {
    update(d => {
      const list = d.verticalFeaturePriorities[selectedId] || []
      const item = list.find(p => p.feature_id === featureId)
      if (item) item.priority_rank = parseInt(rank) || 1
    })
  }

  // System priority helpers
  function isSystemPriority(systemId) {
    return sPriorities.some(p => p.system_id === systemId)
  }

  function getSystemRank(systemId) {
    return sPriorities.find(p => p.system_id === systemId)?.priority_rank ?? ''
  }

  function toggleSystemPriority(systemId, checked) {
    update(d => {
      if (!d.verticalSystemPriorities[selectedId]) d.verticalSystemPriorities[selectedId] = []
      if (checked) {
        const maxRank = d.verticalSystemPriorities[selectedId].reduce((m, p) => Math.max(m, p.priority_rank), 0)
        d.verticalSystemPriorities[selectedId].push({ system_id: systemId, priority_rank: maxRank + 1 })
      } else {
        d.verticalSystemPriorities[selectedId] = d.verticalSystemPriorities[selectedId]
          .filter(p => p.system_id !== systemId)
      }
    })
  }

  function setSystemRank(systemId, rank) {
    update(d => {
      const list = d.verticalSystemPriorities[selectedId] || []
      const item = list.find(p => p.system_id === systemId)
      if (item) item.priority_rank = parseInt(rank) || 1
    })
  }

  return (
    <div>
      {/* Vertical list */}
      <div className="form-section">
        <div className="form-section-title">Business Verticals</div>
        <div className="item-list">
          {verticals.map(v => (
            <div
              key={v.id}
              className={`item-row${v.id === selectedId ? ' active-item' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedId(v.id)}
            >
              <span className="item-name">{v.name || <em style={{ color: '#9ca3af' }}>Unnamed vertical</em>}</span>
              <button
                className="btn-icon danger"
                onClick={e => { e.stopPropagation(); deleteVertical(v.id) }}
                title="Remove vertical"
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
          ))}
        </div>
        <button className="btn-add" onClick={addVertical}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Vertical
        </button>
      </div>

      {/* Edit panel */}
      {selected && (
        <div className="edit-panel">
          <div className="edit-panel-title">
            Editing: <strong>{selected.name || 'New vertical'}</strong>
          </div>

          <div className="field-group">
            <div>
              <label className="field-label">Vertical Name</label>
              <input
                className="field-input"
                value={selected.name}
                placeholder="e.g. Restaurant"
                onChange={e => updateName(e.target.value)}
              />
            </div>
          </div>

          <div className="divider" />

          {/* Priority features */}
          <div style={{ marginBottom: 20 }}>
            <div className="form-section-title" style={{ marginBottom: 6 }}>
              Priority Features
              <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0, fontSize: 11, color: '#9ca3af', marginLeft: 6 }}>
                — checked features float to the top when this vertical is active
              </span>
            </div>
            <div className="priority-list">
              {features.map(f => {
                const checked = isFeaturePriority(f.id)
                return (
                  <label key={f.id} className="priority-item">
                    <input
                      type="checkbox"
                      className="priority-checkbox"
                      checked={checked}
                      onChange={e => toggleFeaturePriority(f.id, e.target.checked)}
                    />
                    <span className="priority-item-name">{f.name}</span>
                    {checked && (
                      <>
                        <span style={{ fontSize: 11, color: '#9ca3af', marginLeft: 'auto' }}>rank</span>
                        <input
                          type="number"
                          min="1"
                          className="priority-rank-input"
                          value={getFeatureRank(f.id)}
                          onChange={e => setFeatureRank(f.id, e.target.value)}
                          onClick={e => e.stopPropagation()}
                        />
                      </>
                    )}
                  </label>
                )
              })}
            </div>
          </div>

          {/* Priority systems */}
          <div>
            <div className="form-section-title" style={{ marginBottom: 6 }}>
              Recommended Systems
              <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0, fontSize: 11, color: '#9ca3af', marginLeft: 6 }}>
                — checked systems move left and get a "Recommended" badge
              </span>
            </div>
            <div className="priority-list">
              {systems.map(s => {
                const checked = isSystemPriority(s.id)
                return (
                  <label key={s.id} className="priority-item">
                    <input
                      type="checkbox"
                      className="priority-checkbox"
                      checked={checked}
                      onChange={e => toggleSystemPriority(s.id, e.target.checked)}
                    />
                    <span className="priority-item-name">{s.name}</span>
                    {checked && (
                      <>
                        <span style={{ fontSize: 11, color: '#9ca3af', marginLeft: 'auto' }}>rank</span>
                        <input
                          type="number"
                          min="1"
                          className="priority-rank-input"
                          value={getSystemRank(s.id)}
                          onChange={e => setSystemRank(s.id, e.target.value)}
                          onClick={e => e.stopPropagation()}
                        />
                      </>
                    )}
                  </label>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
