/**
 * Traffic domain cartridge
 *
 * State: [nsGreen, ewGreen, yellow, pedWalk]  (seconds)
 *   dim 0: nsGreen  — N-S green phase duration
 *   dim 1: ewGreen  — E-W green phase duration
 *   dim 2: yellow   — yellow phase duration (shared)
 *   dim 3: pedWalk  — pedestrian walk interval
 */

import type { ConstraintSet } from '../omega/types'
import { rangeBound, lowerBound, upperBound, custom } from '../omega/constraints'

export const TRAFFIC_STATE_LABELS = ['NS Green (s)', 'EW Green (s)', 'Yellow (s)', 'Ped Walk (s)']

export const TRAFFIC_CONSTRAINTS: ConstraintSet = {
  name: 'Traffic Signal Constraints',
  description: 'MUTCD-inspired timing constraints for a 4-way signalized intersection',
  stateDimension: 4,
  stateLabels: TRAFFIC_STATE_LABELS,
  constraints: [
    // Safety: minimum green times
    lowerBound('min-ns-green', 'Min NS Green', 0, 15, 'hard'),
    lowerBound('min-ew-green', 'Min EW Green', 1, 15, 'hard'),

    // Maximum green times
    upperBound('max-ns-green', 'Max NS Green', 0, 90, 'hard'),
    upperBound('max-ew-green', 'Max EW Green', 1, 90, 'hard'),

    // Yellow interval: 3–6 seconds
    rangeBound('yellow-range', 'Yellow Interval', 2, 3, 6, 'hard'),

    // Ped walk: positive and ≤ ns green minus clearance
    lowerBound('min-ped-walk', 'Min Ped Walk', 3, 7, 'hard'),

    custom(
      'ped-within-green',
      'Ped Walk ≤ NS Green',
      'Pedestrian walk interval must fit within NS green (with 3s buffer)',
      (x) => x[3] <= x[0] - 3,
      (x, t) =>
        `Ped walk ${x[3].toFixed(1)}s + 3s buffer > NS green ${x[0].toFixed(1)}s at t=${t.toFixed(3)}`,
      'hard'
    ),

    // Cycle length: nsGreen + ewGreen + 2*yellow ≤ 120
    custom(
      'max-cycle',
      'Max Cycle Length',
      'Total cycle ≤ 120 seconds',
      (x) => x[0] + x[1] + 2 * x[2] <= 120,
      (x, t) => {
        const cycle = x[0] + x[1] + 2 * x[2]
        return `Cycle ${cycle.toFixed(1)}s > 120s at t=${t.toFixed(3)}`
      },
      'hard'
    ),

    // Soft: prefer shorter cycles (efficiency)
    custom(
      'prefer-short-cycle',
      'Prefer Short Cycle',
      'Shorter cycles improve throughput (soft)',
      (x) => x[0] + x[1] + 2 * x[2] <= 80,
      (x, t) => {
        const cycle = x[0] + x[1] + 2 * x[2]
        return `Cycle ${cycle.toFixed(1)}s > 80s preferred at t=${t.toFixed(3)}`
      },
      'soft'
    ),
  ],
}

/** An example valid traffic state */
export const TRAFFIC_EXAMPLE_VALID: number[] = [25, 20, 4, 18]

/** An example invalid traffic state (violates min green) */
export const TRAFFIC_EXAMPLE_INVALID: number[] = [10, 20, 4, 7]

/** Parse a state vector into labeled object */
export function parseTrafficState(x: number[]) {
  return {
    nsGreen: x[0],
    ewGreen: x[1],
    yellow: x[2],
    pedWalk: x[3],
    cycleLength: x[0] + x[1] + 2 * x[2],
  }
}

/** Signal phase at time t within a cycle */
export function signalPhaseAt(
  t01: number,
  state: ReturnType<typeof parseTrafficState>
): 'NS_GREEN' | 'NS_YELLOW' | 'EW_GREEN' | 'EW_YELLOW' {
  const cycle = state.cycleLength
  const pos = t01 * cycle
  if (pos < state.nsGreen) return 'NS_GREEN'
  if (pos < state.nsGreen + state.yellow) return 'NS_YELLOW'
  if (pos < state.nsGreen + state.yellow + state.ewGreen) return 'EW_GREEN'
  return 'EW_YELLOW'
}
