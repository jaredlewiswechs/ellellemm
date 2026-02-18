'use client'

import { useState, useCallback } from 'react'
import TrafficIntersection from '@/components/TrafficIntersection'
import NewtonPanel from '@/components/NewtonPanel'
import { TRAFFIC_CONSTRAINTS, parseTrafficState } from '@/lib/traffic/intersection'
import { makeCurve } from '@/lib/core/bezier'
import { verify, type Verdict } from '@/lib/newton/verifier'
import { emit } from '@/lib/ledger/log'

const DEFAULT_STATE = [25, 20, 4, 18]

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v))
}

interface SliderRowProps {
  label: string
  value: number
  min: number
  max: number
  unit?: string
  onChange: (v: number) => void
}

function SliderRow({ label, value, min, max, unit = 's', onChange }: SliderRowProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-28 flex-shrink-0">
        <div className="text-xs text-gray-700 dark:text-gray-300 font-medium">{label}</div>
        <div className="text-[11px] text-ios-gray1">{value.toFixed(0)}{unit}</div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 h-1.5 rounded-full accent-ios-blue bg-ios-gray5 dark:bg-gray-700"
      />
      <div className="w-8 text-right text-xs text-ios-gray2 font-mono">{value}</div>
    </div>
  )
}

export default function TrafficPage() {
  const [state, setState] = useState<number[]>(DEFAULT_STATE)
  const [t, setT] = useState(0.5)
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [isVerifying, setIsVerifying] = useState(false)

  const parsed = parseTrafficState(state)

  const setDim = (dim: number, value: number) => {
    setState((prev) => {
      const next = [...prev]
      next[dim] = value
      return next
    })
    setVerdict(null)
  }

  const handleVerify = useCallback(() => {
    setIsVerifying(true)
    // Use the current state as a flat Bézier (single straight path through the state)
    // We'll make a simple linear path from DEFAULT_STATE to the current state
    const start = DEFAULT_STATE
    const end = state
    const mid = start.map((s, i) => (s + end[i]) / 2)
    const curve = makeCurve([start, mid, end])
    const v = verify(curve, TRAFFIC_CONSTRAINTS.constraints, 80, 2)
    setVerdict(v)
    emit(v.result === 'fin' ? 'VERIFIED_FIN' : 'VERIFIED_FINFR', {
      source: 'traffic-page',
      state,
      hardViolations: v.hardViolations,
      softViolations: v.softViolations,
    })
    setIsVerifying(false)
  }, [state])

  const handleReset = () => {
    setState(DEFAULT_STATE)
    setVerdict(null)
  }

  const handleRandomize = () => {
    const ns = clamp(Math.round(10 + Math.random() * 60), 10, 90)
    const ew = clamp(Math.round(10 + Math.random() * 60), 10, 90)
    const y = clamp(Math.round(2 + Math.random() * 5), 2, 7)
    const ped = clamp(Math.round(5 + Math.random() * 20), 5, Math.max(5, ns - 5))
    setState([ns, ew, y, ped])
    setVerdict(null)
  }

  return (
    <div className="max-w-lg mx-auto">
      {/* Nav bar */}
      <div className="nav-bar px-4 py-3">
        <p className="text-xs text-ios-blue font-medium uppercase tracking-wider">Domain</p>
        <h1 className="large-title">Traffic Signal</h1>
      </div>

      <div className="px-4 pt-4 space-y-6 pb-8">
        {/* Intersection visualization */}
        <div className="bg-white dark:bg-gray-900 rounded-ios-lg shadow-ios-md p-4 flex flex-col items-center">
          <TrafficIntersection state={state} t={t} size={240} />

          {/* Phase scrubber */}
          <div className="w-full mt-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-ios-gray1">Cycle position</span>
              <span className="text-xs font-mono text-ios-gray1">
                t = {t.toFixed(2)} · {(t * parsed.cycleLength).toFixed(0)}s
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={t}
              onChange={(e) => setT(Number(e.target.value))}
              className="w-full h-1.5 rounded-full accent-ios-blue bg-ios-gray5 dark:bg-gray-700"
            />
            <div className="flex justify-between text-[10px] text-ios-gray2 mt-1">
              <span>0s</span>
              <span>NS Green</span>
              <span>Yellow</span>
              <span>EW Green</span>
              <span>{parsed.cycleLength.toFixed(0)}s</span>
            </div>
          </div>
        </div>

        {/* Timing controls */}
        <div>
          <h2 className="text-xs font-semibold text-ios-gray1 uppercase tracking-wider mb-3">
            Timing Parameters
          </h2>
          <div className="bg-white dark:bg-gray-900 rounded-ios shadow-ios p-4 space-y-4">
            <SliderRow
              label="NS Green"
              value={state[0]}
              min={10}
              max={90}
              onChange={(v) => setDim(0, v)}
            />
            <SliderRow
              label="EW Green"
              value={state[1]}
              min={10}
              max={90}
              onChange={(v) => setDim(1, v)}
            />
            <SliderRow
              label="Yellow"
              value={state[2]}
              min={2}
              max={7}
              onChange={(v) => setDim(2, v)}
            />
            <SliderRow
              label="Ped Walk"
              value={state[3]}
              min={5}
              max={50}
              onChange={(v) => setDim(3, v)}
            />

            {/* Cycle summary */}
            <div className="pt-2 border-t border-ios-gray5 dark:border-gray-800">
              <div className="flex justify-between text-xs text-ios-gray1">
                <span>Total cycle</span>
                <span className={`font-mono font-semibold ${
                  parsed.cycleLength > 120 ? 'text-ios-red' : parsed.cycleLength > 80 ? 'text-ios-orange' : 'text-ios-green'
                }`}>
                  {parsed.cycleLength.toFixed(0)}s / 120s max
                </span>
              </div>
              <div className="mt-1 h-1.5 bg-ios-gray5 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    parsed.cycleLength > 120 ? 'bg-ios-red' : parsed.cycleLength > 80 ? 'bg-ios-orange' : 'bg-ios-green'
                  }`}
                  style={{ width: `${Math.min(100, (parsed.cycleLength / 120) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Constraints */}
        <div>
          <h2 className="text-xs font-semibold text-ios-gray1 uppercase tracking-wider mb-2">
            Ω Constraints
          </h2>
          <div className="bg-white dark:bg-gray-900 rounded-ios shadow-ios overflow-hidden">
            {TRAFFIC_CONSTRAINTS.constraints.map((c, i) => {
              const violation = c.check(state, 0)
              const isLast = i === TRAFFIC_CONSTRAINTS.constraints.length - 1
              return (
                <div
                  key={c.id}
                  className={`flex items-center justify-between px-4 py-2.5 ${
                    !isLast ? 'border-b border-ios-gray5 dark:border-gray-800' : ''
                  }`}
                >
                  <div>
                    <p className="text-sm text-gray-800 dark:text-gray-200">{c.name}</p>
                    <p className="text-[10px] text-ios-gray1">{c.description}</p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className={`text-[10px] font-medium ${
                      c.severity === 'hard' ? 'text-ios-red' : 'text-ios-orange'
                    }`}>{c.severity}</span>
                    <span className={`w-2 h-2 rounded-full ${violation ? 'bg-ios-red' : 'bg-ios-green'}`} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Newton panel */}
        {(verdict || isVerifying) && (
          <div>
            <h2 className="text-xs font-semibold text-ios-gray1 uppercase tracking-wider mb-2">
              Newton&apos;s Verdict
            </h2>
            <NewtonPanel verdict={verdict} isVerifying={isVerifying} />
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-2">
          <button
            onClick={handleVerify}
            className="flex-1 py-3 bg-ios-blue text-white rounded-ios-lg font-semibold text-[15px]"
          >
            Verify with Newton
          </button>
          <button
            onClick={handleRandomize}
            className="px-4 py-3 bg-ios-gray6 dark:bg-gray-800 text-ios-blue rounded-ios-lg font-semibold text-[15px]"
          >
            Random
          </button>
          <button
            onClick={handleReset}
            className="px-4 py-3 bg-ios-gray6 dark:bg-gray-800 text-ios-gray1 rounded-ios-lg font-semibold text-[15px]"
          >
            Reset
          </button>
        </div>

        {/* Info */}
        <div className="bg-ios-gray6 dark:bg-gray-800 rounded-ios p-3">
          <p className="text-xs text-ios-gray1 leading-relaxed">
            <strong className="text-gray-700 dark:text-gray-300">Domain: Traffic Signal</strong><br />
            State: [nsGreen, ewGreen, yellow, pedWalk] — a 4D point in timing space.
            Newton verifies that any Bézier path through this space satisfies
            MUTCD-inspired constraints. Adjust sliders to explore the admissible
            envelope Ω, or hit Randomize to generate a state that might violate.
          </p>
        </div>
      </div>
    </div>
  )
}
