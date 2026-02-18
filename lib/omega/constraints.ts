import type { Constraint } from './types'

/** Dimension d must be ≤ bound */
export function upperBound(
  id: string,
  name: string,
  dim: number,
  bound: number,
  severity: 'hard' | 'soft' = 'hard'
): Constraint {
  return {
    id,
    name,
    description: `dim[${dim}] ≤ ${bound}`,
    severity,
    check(x, t) {
      if (x[dim] > bound + 1e-9) {
        return `${name}: x[${dim}]=${x[dim].toFixed(3)} > ${bound} at t=${t.toFixed(3)}`
      }
      return null
    },
  }
}

/** Dimension d must be ≥ bound */
export function lowerBound(
  id: string,
  name: string,
  dim: number,
  bound: number,
  severity: 'hard' | 'soft' = 'hard'
): Constraint {
  return {
    id,
    name,
    description: `dim[${dim}] ≥ ${bound}`,
    severity,
    check(x, t) {
      if (x[dim] < bound - 1e-9) {
        return `${name}: x[${dim}]=${x[dim].toFixed(3)} < ${bound} at t=${t.toFixed(3)}`
      }
      return null
    },
  }
}

/** Dimension d must be in [lo, hi] */
export function rangeBound(
  id: string,
  name: string,
  dim: number,
  lo: number,
  hi: number,
  severity: 'hard' | 'soft' = 'hard'
): Constraint {
  return {
    id,
    name,
    description: `${lo} ≤ dim[${dim}] ≤ ${hi}`,
    severity,
    check(x, t) {
      if (x[dim] < lo - 1e-9 || x[dim] > hi + 1e-9) {
        return `${name}: x[${dim}]=${x[dim].toFixed(3)} ∉ [${lo}, ${hi}] at t=${t.toFixed(3)}`
      }
      return null
    },
  }
}

/** Sum of dimensions must be ≤ bound */
export function sumUpperBound(
  id: string,
  name: string,
  dims: number[],
  bound: number,
  severity: 'hard' | 'soft' = 'hard'
): Constraint {
  return {
    id,
    name,
    description: `Σ dim[${dims.join(',')}] ≤ ${bound}`,
    severity,
    check(x, t) {
      const sum = dims.reduce((acc, d) => acc + x[d], 0)
      if (sum > bound + 1e-9) {
        return `${name}: sum=${sum.toFixed(3)} > ${bound} at t=${t.toFixed(3)}`
      }
      return null
    },
  }
}

/** Circular avoidance: (x[d0]-cx)^2 + (x[d1]-cy)^2 >= r^2 */
export function circularAvoidance(
  id: string,
  name: string,
  d0: number,
  d1: number,
  cx: number,
  cy: number,
  radius: number,
  severity: 'hard' | 'soft' = 'hard'
): Constraint {
  const r2 = radius * radius
  return {
    id,
    name,
    description: `Avoid circle at (${cx}, ${cy}) r=${radius}`,
    severity,
    check(x, t) {
      const dx = x[d0] - cx
      const dy = x[d1] - cy
      if (dx * dx + dy * dy < r2 - 1e-9) {
        return `${name}: point (${x[d0].toFixed(2)}, ${x[d1].toFixed(2)}) inside forbidden zone at t=${t.toFixed(3)}`
      }
      return null
    },
  }
}

/** Custom predicate constraint */
export function custom(
  id: string,
  name: string,
  description: string,
  predicate: (x: number[], t: number) => boolean,
  explain: (x: number[], t: number) => string,
  severity: 'hard' | 'soft' = 'hard'
): Constraint {
  return {
    id,
    name,
    description,
    severity,
    check(x, t) {
      if (!predicate(x, t)) {
        return explain(x, t)
      }
      return null
    },
  }
}
