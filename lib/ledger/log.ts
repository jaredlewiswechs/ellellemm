export type EventType =
  | 'AGENT_START'
  | 'AGENT_END'
  | 'PROPOSED_PATH'
  | 'VERIFIED_FIN'
  | 'VERIFIED_FINFR'
  | 'WITNESS_EMITTED'
  | 'REPAIR_APPLIED'
  | 'ARTIFACT_EMITTED'
  | 'ERROR'

export interface LedgerEvent {
  id: string
  timestamp: string
  type: EventType
  data: Record<string, unknown>
  sessionId: string
}

// Session-scoped ID
const SESSION_ID =
  typeof globalThis.crypto?.randomUUID === 'function'
    ? globalThis.crypto.randomUUID()
    : `session-${Date.now()}-${Math.random().toString(36).slice(2)}`

const STORAGE_KEY = 'ellellemm_ledger'
const MAX_EVENTS = 1000

function generateId(): string {
  return `evt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function loadFromStorage(): LedgerEvent[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

function saveToStorage(events: LedgerEvent[]): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events.slice(-MAX_EVENTS)))
  } catch {
    // Storage full or unavailable
  }
}

export function emit(type: EventType, data: Record<string, unknown>): LedgerEvent {
  const event: LedgerEvent = {
    id: generateId(),
    timestamp: new Date().toISOString(),
    type,
    data,
    sessionId: SESSION_ID,
  }

  const events = loadFromStorage()
  events.push(event)
  saveToStorage(events)

  return event
}

export function getEvents(): LedgerEvent[] {
  return loadFromStorage()
}

export function clearLedger(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY)
  }
}

export function exportJsonl(): string {
  return getEvents()
    .map((e) => JSON.stringify(e))
    .join('\n')
}

export const EVENT_ICONS: Record<EventType, string> = {
  AGENT_START: '🚀',
  AGENT_END: '🏁',
  PROPOSED_PATH: '📐',
  VERIFIED_FIN: '✅',
  VERIFIED_FINFR: '❌',
  WITNESS_EMITTED: '🔍',
  REPAIR_APPLIED: '🔧',
  ARTIFACT_EMITTED: '📦',
  ERROR: '⚠️',
}

export const EVENT_COLORS: Record<EventType, string> = {
  AGENT_START: 'text-ios-blue',
  AGENT_END: 'text-ios-indigo',
  PROPOSED_PATH: 'text-ios-orange',
  VERIFIED_FIN: 'text-ios-green',
  VERIFIED_FINFR: 'text-ios-red',
  WITNESS_EMITTED: 'text-ios-purple',
  REPAIR_APPLIED: 'text-ios-teal',
  ARTIFACT_EMITTED: 'text-ios-yellow',
  ERROR: 'text-ios-red',
}
