import { BezierCurve, adaptiveSample } from '../core/bezier'
import type { Constraint } from '../omega/types'

export interface Witness {
  t_star: number
  x_star: number[]
  constraintId: string
  constraintName: string
  severity: 'hard' | 'soft'
  explanation: string
}

export interface Verdict {
  result: 'fin' | 'finfr'
  witnesses: Witness[]
  samplesChecked: number
  hardViolations: number
  softViolations: number
  /** Distance-to-Ω heuristic: lower is better */
  distance: number
}

/**
 * Newton verifier — checks whether a Bézier path stays within Ω.
 *
 * ∀ t ∈ [0,T], x(t) ∈ Ω  →  fin
 * ∃ t ∈ [0,T] s.t. x(t) ∉ Ω  →  finfr + witness
 */
export function verify(
  curve: BezierCurve,
  constraints: Constraint[],
  numSamples: number = 100,
  refinementDepth: number = 3
): Verdict {
  const samples = adaptiveSample(curve, numSamples, refinementDepth)
  const witnesses: Witness[] = []
  let hardViolations = 0
  let softViolations = 0

  // Track first witness per constraint (minimized witness set)
  const seenConstraints = new Set<string>()

  for (const { t, x } of samples) {
    for (const constraint of constraints) {
      const violation = constraint.check(x, t)
      if (violation !== null) {
        if (constraint.severity === 'hard') {
          hardViolations++
        } else {
          softViolations++
        }

        if (!seenConstraints.has(constraint.id)) {
          seenConstraints.add(constraint.id)
          witnesses.push({
            t_star: t,
            x_star: [...x],
            constraintId: constraint.id,
            constraintName: constraint.name,
            severity: constraint.severity,
            explanation: violation,
          })
        }
      }
    }
  }

  const distance = hardViolations + softViolations * 0.1

  return {
    result: hardViolations === 0 ? 'fin' : 'finfr',
    witnesses,
    samplesChecked: samples.length,
    hardViolations,
    softViolations,
    distance,
  }
}

/** Select the best candidate from a list (first fin, or min distance finfr) */
export function selectBest(verdicts: Array<{ curve: BezierCurve; verdict: Verdict }>): {
  curve: BezierCurve
  verdict: Verdict
} {
  const fin = verdicts.find((v) => v.verdict.result === 'fin')
  if (fin) return fin
  return verdicts.reduce((best, v) =>
    v.verdict.distance < best.verdict.distance ? v : best
  )
}
