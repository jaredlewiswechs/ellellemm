'use client'

import { useState, useEffect, useCallback } from 'react'
import { getEvents, clearLedger, exportJsonl, EVENT_ICONS, EVENT_COLORS, type LedgerEvent, type EventType } from '@/lib/ledger/log'

const ALL_TYPES: EventType[] = [
  'AGENT_START', 'PROPOSED_PATH', 'VERIFIED_FIN', 'VERIFIED_FINFR',
  'WITNESS_EMITTED', 'REPAIR_APPLIED', 'ARTIFACT_EMITTED', 'AGENT_END', 'ERROR',
]

function timeAgo(ts: string): string {
  const diff = Date.now() - new Date(ts).getTime()
  if (diff < 60000) return `${Math.round(diff / 1000)}s ago`
  if (diff < 3600000) return `${Math.round(diff / 60000)}m ago`
  return `${Math.round(diff / 3600000)}h ago`
}

function formatData(data: Record<string, unknown>): string {
  const parts: string[] = []
  for (const [k, v] of Object.entries(data)) {
    if (k === 'controlPoints' || k === 'witnesses') continue
    if (typeof v === 'string' && v.length > 60) {
      parts.push(`${k}: "${v.slice(0, 60)}…"`)
    } else {
      parts.push(`${k}: ${JSON.stringify(v)}`)
    }
  }
  return parts.join(' · ')
}

export default function LedgerTimeline() {
  const [events, setEvents] = useState<LedgerEvent[]>([])
  const [filter, setFilter] = useState<EventType | 'ALL'>('ALL')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const reload = useCallback(() => {
    setEvents(getEvents().slice().reverse())
  }, [])

  useEffect(() => {
    reload()
    const id = setInterval(reload, 2000)
    return () => clearInterval(id)
  }, [reload])

  const filtered = filter === 'ALL' ? events : events.filter((e) => e.type === filter)

  const handleClear = () => {
    clearLedger()
    setEvents([])
  }

  const handleExport = () => {
    const jsonl = exportJsonl()
    const blob = new Blob([jsonl], { type: 'application/x-ndjson' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ellellemm-ledger-${Date.now()}.jsonl`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(exportJsonl())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Filter chips */}
      <div className="flex gap-2 overflow-x-auto pb-2 px-4 scrollbar-hide">
        <button
          onClick={() => setFilter('ALL')}
          className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
            filter === 'ALL'
              ? 'bg-ios-blue text-white'
              : 'bg-ios-gray5 dark:bg-gray-800 text-ios-gray1'
          }`}
        >
          All ({events.length})
        </button>
        {ALL_TYPES.map((type) => {
          const count = events.filter((e) => e.type === type).length
          if (count === 0) return null
          return (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`flex-shrink-0 flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                filter === type
                  ? 'bg-ios-blue text-white'
                  : 'bg-ios-gray5 dark:bg-gray-800 text-ios-gray1'
              }`}
            >
              <span>{EVENT_ICONS[type]}</span>
              <span>{type.replace(/_/g, ' ')}</span>
              <span className="opacity-70">({count})</span>
            </button>
          )
        })}
      </div>

      {/* Event list */}
      <div className="flex-1 overflow-y-auto px-4 space-y-2 pb-2">
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-ios-gray2 text-sm">No events yet</p>
            <p className="text-ios-gray3 text-xs mt-1">Run the agent to see ledger events</p>
          </div>
        ) : (
          filtered.map((event) => {
            const isExpanded = expanded === event.id
            return (
              <button
                key={event.id}
                onClick={() => setExpanded(isExpanded ? null : event.id)}
                className="w-full text-left bg-white dark:bg-gray-900 rounded-ios shadow-ios p-3 transition-all hover:shadow-ios-md"
              >
                <div className="flex items-start gap-2">
                  <span className="text-base flex-shrink-0 mt-0.5">{EVENT_ICONS[event.type]}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-semibold font-mono ${EVENT_COLORS[event.type]}`}>
                        {event.type}
                      </span>
                      <span className="text-[10px] text-ios-gray2 flex-shrink-0">{timeAgo(event.timestamp)}</span>
                    </div>
                    <p className="text-[11px] text-ios-gray1 mt-0.5 truncate">{formatData(event.data)}</p>
                    {isExpanded && (
                      <pre className="mt-2 text-[10px] bg-ios-gray6 dark:bg-gray-800 rounded p-2 overflow-x-auto text-gray-600 dark:text-gray-300 whitespace-pre-wrap break-all">
                        {JSON.stringify(event, null, 2)}
                      </pre>
                    )}
                  </div>
                </div>
              </button>
            )
          })
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 px-4 py-3 border-t border-ios-gray5 dark:border-gray-800">
        <button
          onClick={handleExport}
          disabled={events.length === 0}
          className="flex-1 py-2 bg-ios-gray6 dark:bg-gray-800 text-ios-blue rounded-ios text-sm font-medium disabled:opacity-40"
        >
          Export JSONL
        </button>
        <button
          onClick={handleCopy}
          disabled={events.length === 0}
          className="flex-1 py-2 bg-ios-gray6 dark:bg-gray-800 text-ios-blue rounded-ios text-sm font-medium disabled:opacity-40"
        >
          {copied ? 'Copied ✓' : 'Copy'}
        </button>
        <button
          onClick={handleClear}
          disabled={events.length === 0}
          className="flex-1 py-2 bg-red-50 dark:bg-red-900/20 text-ios-red rounded-ios text-sm font-medium disabled:opacity-40"
        >
          Clear
        </button>
      </div>
    </div>
  )
}
