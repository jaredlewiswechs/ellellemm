export interface Constraint {
  id: string
  name: string
  description: string
  severity: 'hard' | 'soft'
  /**
   * Returns null if constraint is satisfied at (x, t),
   * or a human-readable explanation string if violated.
   */
  check(x: number[], t: number): string | null
}

export interface ConstraintSet {
  name: string
  description: string
  stateDimension: number
  stateLabels: string[]
  constraints: Constraint[]
}

export interface ConstraintViolation {
  constraintId: string
  constraintName: string
  severity: 'hard' | 'soft'
  explanation: string
}
