import { useState, useCallback } from 'react'
import { saveAll } from '../../lib/supabase'
import SystemsTab  from './SystemsTab'
import FeaturesTab from './FeaturesTab'
import VerticalsTab from './VerticalsTab'

const TABS = [
  { id: 'systems',   label: 'POS Systems' },
  { id: 'features',  label: 'Features'    },
  { id: 'verticals', label: 'Verticals'   },
]

export default function EditModal({ data, onClose, onSave, useMock }) {
  // Deep-clone data so edits are local until Save
  const [draft, setDraft] = useState(() => structuredClone(data))
  const [activeTab, setActiveTab] = useState('systems')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  // Track deleted ids for Supabase cleanup
  const [deletedSystemIds,   setDeletedSystemIds]   = useState([])
  const [deletedFeatureIds,  setDeletedFeatureIds]  = useState([])
  const [deletedVerticalIds, setDeletedVerticalIds] = useState([])

  const update = useCallback((updater) => {
    setDraft(prev => {
      const next = { ...prev }
      updater(next)
      return next
    })
  }, [])

  async function handleSave() {
    setSaving(true)
    setSaveError(null)
    try {
      if (!useMock) {
        await saveAll({
          ...draft,
          deletedSystemIds,
          deletedFeatureIds,
          deletedVerticalIds,
        })
      }
      onSave(draft)
    } catch (err) {
      setSaveError(err.message || 'Save failed. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  // Stop clicks inside the sheet from closing the modal
  function handleOverlayClick(e) {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-sheet">
        {/* Header */}
        <div className="modal-header">
          <span className="modal-title">Edit Matrix</span>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="modal-tabs">
          {TABS.map(t => (
            <button
              key={t.id}
              className={`modal-tab${activeTab === t.id ? ' active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="modal-body">
          {useMock && (
            <div style={{
              background: '#fffbeb', border: '1px solid #fcd34d',
              borderRadius: 8, padding: '10px 14px', marginBottom: 16,
              fontSize: 12.5, color: '#92400e', lineHeight: 1.5,
            }}>
              <strong>Demo mode</strong> — Supabase is not configured yet. Changes will update the
              view but won't be persisted. Add your <code>.env</code> credentials to enable saving.
            </div>
          )}

          {activeTab === 'systems' && (
            <SystemsTab
              draft={draft}
              update={update}
              onDelete={id => setDeletedSystemIds(p => [...p, id])}
            />
          )}
          {activeTab === 'features' && (
            <FeaturesTab
              draft={draft}
              update={update}
              onDelete={id => setDeletedFeatureIds(p => [...p, id])}
            />
          )}
          {activeTab === 'verticals' && (
            <VerticalsTab
              draft={draft}
              update={update}
              onDelete={id => setDeletedVerticalIds(p => [...p, id])}
            />
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          {saveError && (
            <span style={{ fontSize: 12.5, color: '#dc2626', flex: 1 }}>{saveError}</span>
          )}
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}
