import type { Verdict } from '@/lib/newton/verifier'

interface NewtonPanelProps {
  verdict: Verdict | null
  isVerifying?: boolean
}

export default function NewtonPanel({ verdict, isVerifying }: NewtonPanelProps) {
  if (isVerifying) {
    return (
      <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-ios">
        <svg className="animate-spin w-5 h-5 text-ios-blue flex-shrink-0" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <span className="text-sm text-ios-blue font-medium">Newton verifying…</span>
      </div>
    )
  }

  if (!verdict) {
    return (
      <div className="p-3 bg-ios-gray6 dark:bg-gray-800 rounded-ios text-center">
        <span className="text-sm text-ios-gray1">Run agent to see Newton's verdict</span>
      </div>
    )
  }

  const isFin = verdict.result === 'fin'

  return (
    <div className={`rounded-ios overflow-hidden border ${
      isFin
        ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20'
        : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20'
    }`}>
      {/* Header */}
      <div className={`flex items-center gap-2 px-3 py-2.5 ${
        isFin ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'
      }`}>
        <span className="text-xl">{isFin ? '✅' : '❌'}</span>
        <div>
          <div className={`font-mono font-bold text-base ${isFin ? 'text-ios-green' : 'text-ios-red'}`}>
            {verdict.result}
          </div>
          <div className="text-xs text-ios-gray1">
            {verdict.samplesChecked} samples · {verdict.hardViolations} hard · {verdict.softViolations} soft
          </div>
        </div>
      </div>

      {/* Witnesses */}
      {verdict.witnesses.length > 0 && (
        <div className="p-3 space-y-2">
          <p className="text-xs font-semibold text-ios-gray1 uppercase tracking-wide">Witnesses</p>
          {verdict.witnesses.map((w, i) => (
            <div key={i} className={`p-2 rounded text-xs ${
              w.severity === 'hard'
                ? 'bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800'
                : 'bg-orange-100 dark:bg-orange-900/30 border border-orange-200 dark:border-orange-800'
            }`}>
              <div className="flex items-center justify-between mb-1">
                <span className={`font-semibold ${w.severity === 'hard' ? 'text-ios-red' : 'text-ios-orange'}`}>
                  {w.constraintName}
                </span>
                <span className="font-mono text-[10px] text-ios-gray1">
                  t*={w.t_star.toFixed(3)}
                </span>
              </div>
              <p className="text-gray-600 dark:text-gray-400">{w.explanation}</p>
              <p className="mt-1 font-mono text-[10px] text-ios-gray2">
                x*=[{w.x_star.map((v) => v.toFixed(2)).join(', ')}]
              </p>
            </div>
          ))}
        </div>
      )}

      {isFin && verdict.softViolations === 0 && (
        <div className="px-3 pb-3">
          <p className="text-xs text-ios-green font-medium">
            All constraints satisfied · Path admitted to Ω ✓
          </p>
        </div>
      )}
    </div>
  )
}
