import type { ConstraintSet } from '../omega/types'
import { rangeBound, lowerBound, upperBound, circularAvoidance } from '../omega/constraints'
import { TRAFFIC_CONSTRAINTS } from '../traffic/intersection'

export interface Scenario {
  id: string
  name: string
  description: string
  icon: string
  constraintSet: ConstraintSet
  startState: number[]
  goalState: number[]
  /** Example control points for a valid path (used as fallback) */
  exampleControlPoints: number[][]
  /** Prompt hint for Ada */
  goalPrompt: string
}

// ─── Geometric: 2D path around an obstacle ───────────────────────────────────
const GEOMETRIC_CONSTRAINTS: ConstraintSet = {
  name: '2D Path Constraints',
  description: 'Navigate from (0,5) to (10,5) while avoiding a circular obstacle at (5,5) r=2',
  stateDimension: 2,
  stateLabels: ['X position', 'Y position'],
  constraints: [
    rangeBound('x-bounds', 'X Bounds', 0, 0, 10, 'hard'),
    rangeBound('y-bounds', 'Y Bounds', 1, 0, 10, 'hard'),
    circularAvoidance('avoid-center', 'Avoid Obstacle', 0, 1, 5, 5, 2, 'hard'),
    // Soft: prefer staying near y=5 (the centerline)
    {
      id: 'prefer-centerline',
      name: 'Prefer Centerline',
      description: 'Prefer paths near y=5 (soft)',
      severity: 'soft',
      check(x, t) {
        if (Math.abs(x[1] - 5) > 3) {
          return `y=${x[1].toFixed(2)} deviates >3 from centerline y=5 at t=${t.toFixed(3)}`
        }
        return null
      },
    },
  ],
}

// ─── Resource scheduling: 3D ──────────────────────────────────────────────────
const RESOURCE_CONSTRAINTS: ConstraintSet = {
  name: 'Resource Scheduling',
  description: 'Schedule CPU, Memory, I/O within budgets over time',
  stateDimension: 3,
  stateLabels: ['CPU (%)', 'Memory (%)', 'I/O (%)'],
  constraints: [
    rangeBound('cpu-range', 'CPU Usage', 0, 0, 100, 'hard'),
    rangeBound('mem-range', 'Memory Usage', 1, 0, 95, 'hard'),
    rangeBound('io-range', 'I/O Usage', 2, 0, 80, 'hard'),
    {
      id: 'total-load',
      name: 'Total Load',
      description: 'CPU + Memory ≤ 150%',
      severity: 'hard',
      check(x, t) {
        if (x[0] + x[1] > 150) {
          return `CPU+Mem=${(x[0] + x[1]).toFixed(1)}% > 150% at t=${t.toFixed(3)}`
        }
        return null
      },
    },
    {
      id: 'prefer-low-io',
      name: 'Low I/O Preferred',
      description: 'I/O < 50% preferred',
      severity: 'soft',
      check(x, t) {
        if (x[2] > 50) {
          return `I/O=${x[2].toFixed(1)}% > 50% at t=${t.toFixed(3)}`
        }
        return null
      },
    },
  ],
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'geometric',
    name: 'Path Planning',
    description: '2D path around circular obstacle',
    icon: '🗺',
    constraintSet: GEOMETRIC_CONSTRAINTS,
    startState: [0, 5],
    goalState: [10, 5],
    exampleControlPoints: [
      [0, 5],
      [2, 2],
      [5, 0.5],
      [8, 2],
      [10, 5],
    ],
    goalPrompt:
      'Plan a 2D path from position [0, 5] to [10, 5] while avoiding a circular obstacle centered at (5, 5) with radius 2. Stay within bounds x∈[0,10], y∈[0,10]. Propose 5 Bézier control points as 2D vectors.',
  },
  {
    id: 'traffic',
    name: 'Traffic Signal',
    description: 'Optimize intersection signal timing',
    icon: '🚦',
    constraintSet: TRAFFIC_CONSTRAINTS,
    startState: [20, 20, 4, 13],
    goalState: [25, 25, 4, 18],
    exampleControlPoints: [
      [20, 20, 4, 13],
      [22, 21, 4, 15],
      [23, 22, 4, 16],
      [24, 24, 4, 17],
      [25, 25, 4, 18],
    ],
    goalPrompt:
      'Plan a valid traffic signal timing path from [nsGreen=20, ewGreen=20, yellow=4, pedWalk=13] to [nsGreen=25, ewGreen=25, yellow=4, pedWalk=18]. Constraints: nsGreen≥15, ewGreen≥15, yellow∈[3,6], pedWalk≥7, pedWalk≤nsGreen-3, total cycle≤120s. Propose 5 Bézier control points as 4D vectors.',
  },
  {
    id: 'resources',
    name: 'Resource Schedule',
    description: 'Schedule compute resources within budgets',
    icon: '💻',
    constraintSet: RESOURCE_CONSTRAINTS,
    startState: [20, 30, 10],
    goalState: [80, 70, 40],
    exampleControlPoints: [
      [20, 30, 10],
      [40, 50, 20],
      [60, 60, 30],
      [80, 70, 40],
    ],
    goalPrompt:
      'Plan a resource usage schedule from [CPU=20%, Mem=30%, IO=10%] to [CPU=80%, Mem=70%, IO=40%]. Stay within: CPU∈[0,100], Mem∈[0,95], IO∈[0,80], CPU+Mem≤150. Propose 4 Bézier control points as 3D vectors.',
  },
]

export function getScenario(id: string): Scenario {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0]
}
