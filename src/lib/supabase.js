import { createClient } from '@supabase/supabase-js'

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY

// Returns null when env vars aren't set (dev without Supabase)
export const supabase = (supabaseUrl && supabaseKey)
  ? createClient(supabaseUrl, supabaseKey)
  : null

// ── Loaders ────────────────────────────────────────────────────────────────

export async function loadAll() {
  if (!supabase) return null

  const [
    { data: systems,   error: e1 },
    { data: features,  error: e2 },
    { data: fvRows,    error: e3 },
    { data: verticals, error: e4 },
    { data: vfpRows,   error: e5 },
    { data: vspRows,   error: e6 },
  ] = await Promise.all([
    supabase.from('pos_systems').select('*').order('name'),
    supabase.from('features').select('*').order('display_order'),
    supabase.from('feature_values').select('*'),
    supabase.from('verticals').select('*').order('name'),
    supabase.from('vertical_feature_priorities').select('*'),
    supabase.from('vertical_system_priorities').select('*'),
  ])

  const anyError = e1 || e2 || e3 || e4 || e5 || e6
  if (anyError) throw anyError

  // Transform flat rows into nested maps
  const featureValues = {}
  fvRows?.forEach(row => {
    if (!featureValues[row.feature_id]) featureValues[row.feature_id] = {}
    featureValues[row.feature_id][row.system_id] = row
  })

  const verticalFeaturePriorities = {}
  vfpRows?.forEach(row => {
    if (!verticalFeaturePriorities[row.vertical_id]) verticalFeaturePriorities[row.vertical_id] = []
    verticalFeaturePriorities[row.vertical_id].push(row)
  })

  const verticalSystemPriorities = {}
  vspRows?.forEach(row => {
    if (!verticalSystemPriorities[row.vertical_id]) verticalSystemPriorities[row.vertical_id] = []
    verticalSystemPriorities[row.vertical_id].push(row)
  })

  return {
    systems:  systems  || [],
    features: features || [],
    featureValues,
    verticals: verticals || [],
    verticalFeaturePriorities,
    verticalSystemPriorities,
  }
}

// ── Writers ────────────────────────────────────────────────────────────────

export async function saveAll(data) {
  if (!supabase) throw new Error('Supabase not configured')

  const { systems, features, featureValues, verticals,
          verticalFeaturePriorities, verticalSystemPriorities,
          deletedSystemIds = [], deletedFeatureIds = [], deletedVerticalIds = [] } = data

  // Systems
  if (systems.length) await supabase.from('pos_systems').upsert(systems, { onConflict: 'id' })
  for (const id of deletedSystemIds) await supabase.from('pos_systems').delete().eq('id', id)

  // Features
  if (features.length) await supabase.from('features').upsert(features, { onConflict: 'id' })
  for (const id of deletedFeatureIds) await supabase.from('features').delete().eq('id', id)

  // Feature values — flatten map back to rows
  const fvRows = []
  Object.entries(featureValues).forEach(([featureId, systemMap]) => {
    Object.entries(systemMap).forEach(([systemId, val]) => {
      fvRows.push({ ...val, feature_id: featureId, system_id: systemId })
    })
  })
  if (fvRows.length) await supabase.from('feature_values').upsert(fvRows, { onConflict: 'feature_id,system_id' })

  // Verticals
  if (verticals.length) await supabase.from('verticals').upsert(verticals, { onConflict: 'id' })
  for (const id of deletedVerticalIds) await supabase.from('verticals').delete().eq('id', id)

  // Vertical priorities — replace all
  await supabase.from('vertical_feature_priorities').delete().neq('vertical_id', '00000000-0000-0000-0000-000000000000')
  await supabase.from('vertical_system_priorities').delete().neq('vertical_id', '00000000-0000-0000-0000-000000000000')

  const vfpRows = []
  Object.entries(verticalFeaturePriorities).forEach(([vid, list]) => {
    list.forEach(p => vfpRows.push({ vertical_id: vid, feature_id: p.feature_id, priority_rank: p.priority_rank }))
  })
  if (vfpRows.length) await supabase.from('vertical_feature_priorities').insert(vfpRows)

  const vspRows = []
  Object.entries(verticalSystemPriorities).forEach(([vid, list]) => {
    list.forEach(p => vspRows.push({ vertical_id: vid, system_id: p.system_id, priority_rank: p.priority_rank }))
  })
  if (vspRows.length) await supabase.from('vertical_system_priorities').insert(vspRows)
}
