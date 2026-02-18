'use client'

import { useState, useRef, useCallback } from 'react'
import { runAgentLoop, type AgentIteration, type AgentResult, DEFAULT_CONFIG } from '@/lib/agent/loop'
import type { Scenario } from '@/lib/scenarios'
import BezierViz from './BezierViz'
import NewtonPanel from './NewtonPanel'
import IterationLog from './IterationLog'

interface AgentRunnerProps {
  scenario: Scenario
}

type RunState = 'idle' | 'running' | 'done'

export default function AgentRunner({ scenario }: AgentRunnerProps) {
  const [runState, setRunState] = useState<RunState>('idle')
  const [iterations, setIterations] = useState<AgentIteration[]>([])
  const [result, setResult] = useState<AgentResult | null>(null)
  const [selectedIter, setSelectedIter] = useState<number>(0)
  const abortRef = useRef<AbortController | null>(null)

  const currentIter = iterations[selectedIter] ?? iterations.at(-1) ?? null

  const handleRun = useCallback(async () => {
    setRunState('running')
    setIterations([])
    setResult(null)
    setSelectedIter(0)

    const ctrl = new AbortController()
    abortRef.current = ctrl

    const constraints = scenario.constraintSet.constraints

    const res = await runAgentLoop(
      {
        goalPrompt: scenario.goalPrompt,
        stateLabels: scenario.constraintSet.stateLabels,
        constraintDescriptions: constraints.map((c) => c.description),
      },
      constraints,
      DEFAULT_CONFIG,
      (iter) => {
        setIterations((prev) => {
          const next = [...prev]
          next[iter.iteration] = iter
          return next
        })
        setSelectedIter(iter.iteration)
      },
      ctrl.signal
    )

    setResult(res)
    setRunState('done')
    abortRef.current = null
  }, [scenario])

  const handleStop = () => {
    abortRef.current?.abort()
    setRunState('done')
  }

  const dim = scenario.constraintSet.stateDimension
  const showViz = dim === 2
  const xBounds: [number, number] =
    scenario.id === 'geometric' ? [0, 10] : [0, 100]
  const yBounds: [number, number] =
    scenario.id === 'geometric' ? [0, 10] : [0, 100]

  return (
    <div className="space-y-4">
      {/* Scenario info */}
      <div className="bg-ios-gray6 dark:bg-gray-800 rounded-ios p-3">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xl">{scenario.icon}</span>
          <span className="font-semibold text-gray-900 dark:text-white">{scenario.name}</span>
        </div>
        <p className="text-xs text-ios-gray1">{scenario.description}</p>
        <div className="mt-2 flex flex-wrap gap-1">
          {scenario.constraintSet.constraints.map((c) => (
            <span
              key={c.id}
              className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                c.severity === 'hard'
                  ? 'bg-red-100 dark:bg-red-900/30 text-ios-red'
                  : 'bg-orange-100 dark:bg-orange-900/30 text-ios-orange'
              }`}
            >
              {c.name}
            </span>
          ))}
        </div>
      </div>

      {/* Run button */}
      <div className="flex gap-2">
        <button
          onClick={handleRun}
          disabled={runState === 'running'}
          className="flex-1 flex items-center justify-center gap-2 py-3 bg-ios-blue text-white rounded-ios-lg font-semibold text-[16px] disabled:opacity-60 transition-opacity"
        >
          {runState === 'running' ? (
            <>
              <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Ada proposing…
            </>
          ) : (
            <>
              <span>▶</span>
              Run Agent Loop
            </>
          )}
        </button>
        {runState === 'running' && (
          <button
            onClick={handleStop}
            className="px-4 py-3 bg-ios-gray5 dark:bg-gray-700 text-ios-red rounded-ios-lg font-semibold text-sm"
          >
            Stop
          </button>
        )}
      </div>

      {/* Result banner */}
      {result && (
        <div className={`p-3 rounded-ios text-sm font-medium flex items-center gap-2 animate-fade-in ${
          result.success
            ? 'bg-green-100 dark:bg-green-900/30 text-ios-green'
            : 'bg-red-100 dark:bg-red-900/30 text-ios-red'
        }`}>
          <span className="text-lg">{result.success ? '🏆' : '⚠️'}</span>
          {result.success
            ? `fin — verified in ${result.totalIterations} iteration${result.totalIterations !== 1 ? 's' : ''}`
            : `finfr — max iterations (${result.totalIterations}) reached`}
        </div>
      )}

      {/* 2D Bézier visualization */}
      {showViz && currentIter && (
        <div className="bg-white dark:bg-gray-900 rounded-ios shadow-ios p-3">
          <p className="text-xs font-semibold text-ios-gray1 uppercase tracking-wide mb-2">
            Bézier Path (Iter {currentIter.iteration + 1})
          </p>
          <BezierViz
            controlPoints={currentIter.proposal.controlPoints}
            constraints={scenario.constraintSet.constraints}
            xLabel={scenario.constraintSet.stateLabels[0]}
            yLabel={scenario.constraintSet.stateLabels[1]}
            xBounds={xBounds}
            yBounds={yBounds}
            obstacles={scenario.id === 'geometric' ? [[5, 5, 2]] : undefined}
          />
        </div>
      )}

      {/* High-dim state display */}
      {!showViz && currentIter && (
        <div className="bg-white dark:bg-gray-900 rounded-ios shadow-ios p-3">
          <p className="text-xs font-semibold text-ios-gray1 uppercase tracking-wide mb-2">
            Control Points (Iter {currentIter.iteration + 1})
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr>
                  <th className="text-left text-ios-gray1 pb-1">P</th>
                  {scenario.constraintSet.stateLabels.map((l, i) => (
                    <th key={i} className="text-right text-ios-gray1 pb-1 pl-2">{l}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {currentIter.proposal.controlPoints.map((cp, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-ios-gray6 dark:bg-gray-800' : ''}>
                    <td className="py-1 px-1 text-ios-blue font-semibold">P{i}</td>
                    {cp.map((v, d) => (
                      <td key={d} className="text-right py-1 pl-2 text-gray-800 dark:text-gray-200">
                        {v.toFixed(1)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Newton panel */}
      {currentIter && (
        <div>
          <p className="text-xs font-semibold text-ios-gray1 uppercase tracking-wide px-1 mb-2">
            Newton&apos;s Verdict
          </p>
          <NewtonPanel verdict={currentIter.verdict} />
        </div>
      )}

      {/* Ada reasoning */}
      {currentIter?.proposal.reasoning && (
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-ios p-3">
          <p className="text-xs font-semibold text-ios-blue uppercase tracking-wide mb-1">Ada&apos;s Reasoning</p>
          <p className="text-sm text-gray-700 dark:text-gray-300">{currentIter.proposal.reasoning}</p>
          {currentIter.proposal.source === 'mock' && (
            <p className="text-xs text-ios-orange mt-1">⚠ Mock mode — puter.js not loaded</p>
          )}
        </div>
      )}

      {/* Iteration log */}
      {iterations.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-ios-gray1 uppercase tracking-wide px-1 mb-2">
            Iterations
          </p>
          <IterationLog
            iterations={iterations}
            activeIndex={selectedIter}
            onSelect={setSelectedIter}
          />
        </div>
      )}
    </div>
  )
}
