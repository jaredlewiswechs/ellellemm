import type { AgentIteration } from '@/lib/agent/loop'

interface IterationLogProps {
  iterations: AgentIteration[]
  activeIndex?: number
  onSelect?: (i: number) => void
}

export default function IterationLog({ iterations, activeIndex, onSelect }: IterationLogProps) {
  if (iterations.length === 0) return null

  return (
    <div className="space-y-2">
      {iterations.map((iter) => {
        const isFin = iter.verdict.result === 'fin'
        const isActive = activeIndex === iter.iteration

        return (
          <button
            key={iter.iteration}
            onClick={() => onSelect?.(iter.iteration)}
            className={`w-full text-left rounded-ios p-3 transition-all border ${
              isActive
                ? isFin
                  ? 'border-ios-green bg-green-50 dark:bg-green-900/20'
                  : 'border-ios-red bg-red-50 dark:bg-red-900/20'
                : 'border-ios-gray5 dark:border-gray-800 bg-white dark:bg-gray-900 hover:bg-ios-gray6 dark:hover:bg-gray-800'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="text-base">{isFin ? '✅' : '❌'}</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  Iter {iter.iteration + 1}
                </span>
                <span
                  className={`text-xs font-mono font-bold ${
                    isFin ? 'text-ios-green' : 'text-ios-red'
                  }`}
                >
                  {iter.verdict.result}
                </span>
                {iter.proposal.source === 'mock' && (
                  <span className="text-[10px] bg-ios-gray5 dark:bg-gray-700 text-ios-gray1 px-1.5 py-0.5 rounded">
                    mock
                  </span>
                )}
              </div>
              <span className="text-[10px] text-ios-gray2 font-mono">
                {iter.verdict.hardViolations}H·{iter.verdict.softViolations}S
              </span>
            </div>

            <p className="text-xs text-ios-gray1 dark:text-gray-400 line-clamp-2">
              {iter.proposal.reasoning}
            </p>

            {!isFin && iter.verdict.witnesses.length > 0 && (
              <div className="mt-1 flex items-center gap-1">
                <span className="text-[10px] text-ios-red">🔍</span>
                <span className="text-[10px] text-ios-red">
                  {iter.verdict.witnesses.map((w) => w.constraintName).join(', ')}
                </span>
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}
