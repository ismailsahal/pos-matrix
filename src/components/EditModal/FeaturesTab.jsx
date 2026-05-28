import { useState } from 'react'

function newFeature(order) {
  return {
    id: crypto.randomUUID(),
    name: '',
    value_type: 'score',
    description: '',
    display_order: order,
  }
}

export default function FeaturesTab({ draft, update, onDelete }) {
  const { features } = draft
  const [selectedId, setSelectedId] = useState(features[0]?.id ?? null)
  const selected = features.find(f => f.id === selectedId)

  function addFeature() {
    const f = newFeature(features.length + 1)
    update(d => { d.features = [...d.features, f] })
    setSelectedId(f.id)
  }

  function deleteFeature(id) {
    if (!window.confirm('Remove this feature row from the matrix?')) return
    onDelete(id)
    update(d => {
      d.features = d.features.filter(f => f.id !== id)
      delete d.featureValues[id]
    })
    setSelectedId(features.find(f => f.id !== id)?.id ?? null)
  }

  function updateField(field, value) {
    update(d => {
      const f = d.features.find(f => f.id === selectedId)
      if (f) f[field] = value
    })
  }

  const TYPE_LABELS = { score: 'Score /5', boolean: 'Yes / No' }

  return (
    <div>
      <div className="form-section">
        <div className="form-section-title">Comparison Features</div>
        <div className="item-list">
          {features.map(f => (
            <div
              key={f.id}
              className={`item-row${f.id === selectedId ? ' active-item' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedId(f.id)}
            >
              <span className="item-name">{f.name || <em style={{ color: '#9ca3af' }}>Unnamed feature</em>}</span>
              <span className="item-sub">{TYPE_LABELS[f.value_type]}</span>
              <button
                className="btn-icon danger"
                onClick={e => { e.stopPropagation(); deleteFeature(f.id) }}
                title="Remove feature"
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
        <button className="btn-add" onClick={addFeature}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Feature
        </button>
      </div>

      {selected && (
        <div className="edit-panel">
          <div className="edit-panel-title">
            Editing: <strong>{selected.name || 'New feature'}</strong>
          </div>
          <div className="field-group">
            <div>
              <label className="field-label">Feature Name</label>
              <input
                className="field-input"
                value={selected.name}
                placeholder="e.g. Offline Mode"
                onChange={e => updateField('name', e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">Value Type</label>
              <select
                className="field-input field-select"
                value={selected.value_type}
                onChange={e => updateField('value_type', e.target.value)}
              >
                <option value="score">Score out of 5</option>
                <option value="boolean">Yes / No (checkmark)</option>
              </select>
            </div>
            <div>
              <label className="field-label">Description</label>
              <textarea
                className="field-input field-textarea"
                value={selected.description || ''}
                placeholder="Short description shown in the expanded row details panel…"
                onChange={e => updateField('description', e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">Display Order</label>
              <input
                type="number"
                min="1"
                className="field-input"
                style={{ width: 80 }}
                value={selected.display_order}
                onChange={e => updateField('display_order', parseInt(e.target.value) || 1)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
