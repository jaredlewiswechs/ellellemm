/**
 * Bézier curve evaluator
 *
 * x(t) = Σ B_{i,n}(t) · P_i   for i=0..n
 * B_{i,n}(t) = C(n,i) · (1-t)^(n-i) · t^i
 */

export type Point = number[]

export interface BezierCurve {
  controlPoints: Point[]
  degree: number
}

/** Binomial coefficient C(n, k) */
function binomial(n: number, k: number): number {
  if (k < 0 || k > n) return 0
  if (k === 0 || k === n) return 1
  let result = 1
  for (let i = 0; i < k; i++) {
    result = (result * (n - i)) / (i + 1)
  }
  return result
}

/** Bernstein basis polynomial B_{i,n}(t) */
export function bernstein(i: number, n: number, t: number): number {
  return binomial(n, i) * Math.pow(1 - t, n - i) * Math.pow(t, i)
}

/** Evaluate Bézier curve at parameter t ∈ [0, 1] */
export function evaluate(curve: BezierCurve, t: number): Point {
  const n = curve.degree
  const dim = curve.controlPoints[0].length
  const result = new Array(dim).fill(0)
  for (let i = 0; i <= n; i++) {
    const b = bernstein(i, n, t)
    for (let d = 0; d < dim; d++) {
      result[d] += b * curve.controlPoints[i][d]
    }
  }
  return result
}

/**
 * Derivative x'(t)
 * x'(t) = n · Σ B_{i,n-1}(t) · (P_{i+1} - P_i)
 */
export function derivative(curve: BezierCurve, t: number): Point {
  const n = curve.degree
  const dim = curve.controlPoints[0].length
  const result = new Array(dim).fill(0)
  if (n === 0) return result
  for (let i = 0; i < n; i++) {
    const b = bernstein(i, n - 1, t)
    for (let d = 0; d < dim; d++) {
      result[d] += n * b * (curve.controlPoints[i + 1][d] - curve.controlPoints[i][d])
    }
  }
  return result
}

/** Uniformly sample the curve at numSamples+1 points */
export function uniformSample(
  curve: BezierCurve,
  numSamples: number
): Array<{ t: number; x: Point }> {
  return Array.from({ length: numSamples + 1 }, (_, i) => {
    const t = i / numSamples
    return { t, x: evaluate(curve, t) }
  })
}

/**
 * Adaptive sampler — denser near midrange where constraint violations
 * are most likely to occur for typical path-planning problems.
 */
export function adaptiveSample(
  curve: BezierCurve,
  baseCount: number,
  refinementDepth: number = 3
): Array<{ t: number; x: Point }> {
  const base = uniformSample(curve, baseCount)
  const extra: Array<{ t: number; x: Point }> = []

  for (let depth = 0; depth < refinementDepth; depth++) {
    const step = 1 / (baseCount * Math.pow(2, depth + 1))
    for (let t = step; t < 1; t += step * 2) {
      if (t > 1e-9 && t < 1 - 1e-9) {
        extra.push({ t, x: evaluate(curve, t) })
      }
    }
  }

  const all = [...base, ...extra].sort((a, b) => a.t - b.t)
  const deduped: Array<{ t: number; x: Point }> = []
  let prev = -1
  for (const s of all) {
    if (Math.abs(s.t - prev) > 1e-9) {
      deduped.push(s)
      prev = s.t
    }
  }
  return deduped
}

/** Construct a BezierCurve from control points */
export function makeCurve(controlPoints: Point[]): BezierCurve {
  if (controlPoints.length < 2) {
    throw new Error('Need at least 2 control points')
  }
  return { controlPoints, degree: controlPoints.length - 1 }
}

/** Convex hull bounding box of control points */
export function boundingBox(curve: BezierCurve): { min: Point; max: Point } {
  const dim = curve.controlPoints[0].length
  const min = new Array(dim).fill(Infinity)
  const max = new Array(dim).fill(-Infinity)
  for (const p of curve.controlPoints) {
    for (let d = 0; d < dim; d++) {
      if (p[d] < min[d]) min[d] = p[d]
      if (p[d] > max[d]) max[d] = p[d]
    }
  }
  return { min, max }
}
