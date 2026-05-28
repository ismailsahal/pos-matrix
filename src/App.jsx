import { useState, useEffect, useMemo, useCallback } from 'react'
import { loadAll } from './lib/supabase'
import { MOCK_DATA } from './data/mockData'
import VerticalFilter from './components/VerticalFilter'
import MatrixTable    from './components/MatrixTable'
import EditModal      from './components/EditModal/index'

export default function App() {
  const [data,            setData]           = useState(null)
  const [loading,         setLoading]        = useState(true)
  const [useMock,         setUseMock]        = useState(false)
  const [selectedVertical,setSelectedVertical] = useState(null)
  const [expandedFeatures,setExpandedFeatures] = useState(new Set())
  const [editOpen,        setEditOpen]       = useState(false)

  // ── Load data ──────────────────────────────────────────────────────────
  useEffect(() => {
    async function init() {
      try {
        const remote = await loadAll()
        if (remote) {
          setData(remote)
        } else {
          setData(MOCK_DATA)
          setUseMock(true)
        }
      } catch {
        setData(MOCK_DATA)
        setUseMock(true)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [])

  // ── Sorted views ───────────────────────────────────────────────────────
  const sortedSystems = useMemo(() => {
    if (!data?.systems) return []
    if (!selectedVertical) return data.systems
    const prios = data.verticalSystemPriorities?.[selectedVertical.id] || []
    return [...data.systems].sort((a, b) => {
      const aR = prios.find(p => p.system_id === a.id)?.priority_rank ?? 9999
      const bR = prios.find(p => p.system_id === b.id)?.priority_rank ?? 9999
      return aR - bR
    })
  }, [data, selectedVertical])

  const sortedFeatures = useMemo(() => {
    if (!data?.features) return []
    if (!selectedVertical) return [...data.features].sort((a, b) => a.display_order - b.display_order)
    const prios = data.verticalFeaturePriorities?.[selectedVertical.id] || []
    return [...data.features].sort((a, b) => {
      const aR = prios.find(p => p.feature_id === a.id)?.priority_rank ?? 9999
      const bR = prios.find(p => p.feature_id === b.id)?.priority_rank ?? 9999
      // If both are unranked, fall back to display_order
      if (aR === 9999 && bR === 9999) return a.display_order - b.display_order
      return aR - bR
    })
  }, [data, selectedVertical])

  const prioritizedSystemIds = useMemo(() => {
    if (!selectedVertical || !data) return new Set()
    return new Set(
      (data.verticalSystemPriorities?.[selectedVertical.id] || []).map(p => p.system_id)
    )
  }, [data, selectedVertical])

  const prioritizedFeatureIds = useMemo(() => {
    if (!selectedVertical || !data) return new Set()
    return new Set(
      (data.verticalFeaturePriorities?.[selectedVertical.id] || []).map(p => p.feature_id)
    )
  }, [data, selectedVertical])

  // ── Interactions ───────────────────────────────────────────────────────
  const toggleFeature = useCallback(id => {
    setExpandedFeatures(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }, [])

  const handleVerticalSelect = useCallback(v => {
    setSelectedVertical(prev => prev?.id === v.id ? null : v)
    setExpandedFeatures(new Set()) // collapse rows on vertical change
  }, [])

  // ── Loading / error ────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh' }}>
        <div style={{ color:'#9ca3af', fontSize:15 }}>Loading matrix…</div>
      </div>
    )
  }

  return (
    <div style={{ minHeight:'100vh', background:'#f7f7f8' }}>

      {/* ── Header ── */}
      <header style={{
        background: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '18px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div>
          <h1 style={{ margin:0, fontSize:22, fontWeight:700, color:'#111827', letterSpacing:'-0.02em' }}>
            POS System Comparison
          </h1>
          <p style={{ margin:'3px 0 0', fontSize:13, color:'#9ca3af' }}>
            Compare features across leading point-of-sale systems
          </p>
        </div>
        <button
          onClick={() => setEditOpen(true)}
          style={{
            display:'flex', alignItems:'center', gap:7,
            padding:'9px 18px',
            background:'#111827', color:'white',
            border:'none', borderRadius:9,
            fontSize:13.5, fontWeight:600,
            cursor:'pointer', fontFamily:'inherit',
            transition:'background 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#374151'}
          onMouseLeave={e => e.currentTarget.style.background = '#111827'}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
          Edit Matrix
        </button>
      </header>

      {/* ── Vertical filter bar ── */}
      <div style={{
        background:'white',
        borderBottom:'1px solid #f0f0f0',
        padding:'12px 32px',
      }}>
        <VerticalFilter
          verticals={data.verticals}
          selected={selectedVertical}
          onSelect={handleVerticalSelect}
        />
      </div>

      {/* ── Matrix ── */}
      <div style={{ padding:'28px 32px' }}>
        {selectedVertical && (
          <div style={{
            marginBottom:16, padding:'10px 16px',
            background:'white', borderRadius:9,
            border:'1px solid #e5e7eb',
            fontSize:13, color:'#374151',
            display:'flex', alignItems:'center', gap:8,
          }}>
            <span style={{ fontWeight:600 }}>{selectedVertical.name}</span>
            <span style={{ color:'#9ca3af' }}>—</span>
            <span>Priority features and recommended systems are highlighted.</span>
            <button
              onClick={() => handleVerticalSelect(selectedVertical)}
              style={{
                marginLeft:'auto', background:'none', border:'none',
                color:'#9ca3af', cursor:'pointer', fontSize:12,
                fontFamily:'inherit', padding:'2px 6px',
              }}
            >
              Clear ×
            </button>
          </div>
        )}
        <MatrixTable
          systems={sortedSystems}
          features={sortedFeatures}
          featureValues={data.featureValues}
          expandedFeatures={expandedFeatures}
          onToggleFeature={toggleFeature}
          prioritizedSystemIds={prioritizedSystemIds}
          prioritizedFeatureIds={prioritizedFeatureIds}
          selectedVertical={selectedVertical}
        />
        <p style={{ textAlign:'center', marginTop:16, fontSize:12, color:'#d1d5db' }}>
          Click any row to expand details · Multiple rows can be open simultaneously
        </p>
      </div>

      {/* ── Edit modal ── */}
      {editOpen && (
        <EditModal
          data={data}
          onClose={() => setEditOpen(false)}
          onSave={newData => { setData(newData); setEditOpen(false) }}
          useMock={useMock}
        />
      )}
    </div>
  )
}
