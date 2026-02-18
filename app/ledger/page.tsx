import LedgerTimeline from '@/components/LedgerTimeline'

export default function LedgerPage() {
  return (
    <div className="max-w-lg mx-auto flex flex-col h-[calc(100dvh-83px)]">
      {/* Nav bar */}
      <div className="nav-bar px-4 py-3 flex-shrink-0">
        <p className="text-xs text-ios-blue font-medium uppercase tracking-wider">Reproducibility</p>
        <h1 className="large-title">Ledger</h1>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col pt-4">
        {/* Info card */}
        <div className="px-4 mb-4 flex-shrink-0">
          <div className="bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-ios p-3 border border-purple-100 dark:border-purple-800">
            <div className="flex items-start gap-2">
              <span className="text-lg">📋</span>
              <div>
                <p className="text-xs font-semibold text-ios-purple">Append-only event log</p>
                <p className="text-[11px] text-ios-gray1 mt-0.5 leading-relaxed">
                  Every agent run emits JSONL events: proposals, verdicts,
                  witnesses, repairs. Export for replay or audit.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline — fills remaining space */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <LedgerTimeline />
        </div>
      </div>
    </div>
  )
}
