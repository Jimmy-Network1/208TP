export interface ComponentGrade {
  score: number | null
  weight: number
  attendance: 'present' | 'absent_justified' | 'absent_unjustified'
}

export function calcWeightedAverage(notes: ComponentGrade[]): number | null {
  const presentNotes = notes.filter(n => n.attendance !== 'absent_justified')
  
  if (presentNotes.length === 0) return 0
  
  let totalWeight = presentNotes.reduce((sum, n) => sum + n.weight, 0)
  if (totalWeight === 0) return 0

  let weightedSum = presentNotes.reduce((sum, n) => {
    const score = n.attendance === 'absent_unjustified' ? 0 : (n.score || 0)
    // Normalize weight if some are absent_justified
    const normalizedWeight = (n.weight / totalWeight) * 100
    return sum + (score * normalizedWeight / 100)
  }, 0)

  return weightedSum
}

export function calcFinalGrade(
  ccTotal: number, 
  tpTotal: number, 
  sn: number, 
  sr: number | null = null,
  hasSR: boolean = false
): number {
  const finalSN = (hasSR && sr !== null) ? Math.max(sn, sr) : sn
  // Rules: CC capped at 30, TP capped at 40
  const cappedCC = Math.min(ccTotal, 30)
  const cappedTP = Math.min(tpTotal, 40)
  
  return Math.min(cappedCC + cappedTP + finalSN, 100)
}

export function applyRounding(value: number, rule: 'tenth' | 'hundredth' | 'integer'): number {
  if (rule === 'tenth') return Math.round(value * 10) / 10
  if (rule === 'hundredth') return Math.round(value * 100) / 100
  return Math.round(value)
}
