'use client'

import { useState } from 'react'
import { SCENARIOS, type Scenario } from '@/lib/scenarios'
import ScenarioPicker from '@/components/ScenarioPicker'
import AgentRunner from '@/components/AgentRunner'

export default function StudioPage() {
  const [scenario, setScenario] = useState<Scenario>(SCENARIOS[0])

  return (
    <div className="max-w-lg mx-auto">
      {/* Navigation bar */}
      <div className="nav-bar px-4 py-3 flex items-end justify-between">
        <div>
          <p className="text-xs text-ios-blue font-medium uppercase tracking-wider">ellellemm</p>
          <h1 className="large-title">Ada Studio</h1>
        </div>
        <div className="text-right mb-1">
          <p className="text-[10px] text-ios-gray1 leading-tight">
            Ada proposes<br />Newton decides
          </p>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-6 pb-8">
        {/* Math tagline */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-ios-lg p-4 border border-blue-100 dark:border-blue-800">
          <div className="flex items-start gap-3">
            <div className="text-2xl">⚗️</div>
            <div>
              <p className="text-sm font-semibold text-ios-blue">Bézier · Ω · Newton</p>
              <p className="text-xs text-ios-gray1 mt-0.5 leading-relaxed">
                Ada (puter.js LLM) proposes Bézier paths through state space.
                Newton verifies every path against Ω. If{' '}
                <span className="font-mono text-ios-red">finfr</span>, the witness
                feeds back into Ada for repair.
              </p>
            </div>
          </div>
          <div className="mt-3 font-mono text-[10px] text-gray-500 dark:text-gray-400 space-y-1">
            <div>x(t) = Σ B<sub>i,n</sub>(t)·Pᵢ &nbsp; t∈[0,1]</div>
            <div>∀t, x(t)∈Ω → <span className="text-ios-green font-semibold">fin</span> &nbsp;·&nbsp; ∃t: x(t)∉Ω → <span className="text-ios-red font-semibold">finfr</span></div>
          </div>
        </div>

        {/* Scenario picker */}
        <div>
          <h2 className="text-xs font-semibold text-ios-gray1 uppercase tracking-wider mb-2">
            Scenario
          </h2>
          <ScenarioPicker selected={scenario} onSelect={setScenario} />
        </div>

        {/* Agent runner */}
        <div>
          <h2 className="text-xs font-semibold text-ios-gray1 uppercase tracking-wider mb-2">
            Agent Loop
          </h2>
          <AgentRunner key={scenario.id} scenario={scenario} />
        </div>

        {/* puter.js note */}
        <div className="bg-ios-gray6 dark:bg-gray-800 rounded-ios p-3">
          <p className="text-xs text-ios-gray1 leading-relaxed">
            <strong className="text-gray-700 dark:text-gray-300">Ada uses puter.js</strong> — free
            browser-based AI (no API key needed). If puter.js is unavailable or
            rate-limited, mock mode activates automatically and the mathematical
            verification stack runs identically.
          </p>
        </div>
      </div>
    </div>
  )
}
