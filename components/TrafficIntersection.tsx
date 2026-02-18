'use client'

import { useMemo } from 'react'
import { parseTrafficState, signalPhaseAt } from '@/lib/traffic/intersection'

interface TrafficIntersectionProps {
  state: number[]
  t?: number
  size?: number
}

type Phase = 'NS_GREEN' | 'NS_YELLOW' | 'EW_GREEN' | 'EW_YELLOW'

const PHASE_COLORS: Record<Phase, { ns: string; ew: string; nsText: string; ewText: string }> = {
  NS_GREEN:  { ns: '#34C759', ew: '#FF3B30', nsText: '●', ewText: '●' },
  NS_YELLOW: { ns: '#FFCC00', ew: '#FF3B30', nsText: '●', ewText: '●' },
  EW_GREEN:  { ns: '#FF3B30', ew: '#34C759', nsText: '●', ewText: '●' },
  EW_YELLOW: { ns: '#FF3B30', ew: '#FFCC00', nsText: '●', ewText: '●' },
}

const PHASE_LABELS: Record<Phase, string> = {
  NS_GREEN: 'N↕S Green',
  NS_YELLOW: 'N↕S Yellow',
  EW_GREEN: 'E↔W Green',
  EW_YELLOW: 'E↔W Yellow',
}

function SignalHead({ color, x, y, size = 14 }: { color: string; x: number; y: number; size?: number }) {
  const w = size
  const h = size * 2.5
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={w / 4} fill="#1C1C1E" />
      {/* Red */}
      <circle cx={x} cy={y - h / 2 + w * 0.6} r={w * 0.3} fill={color === '#FF3B30' ? '#FF3B30' : '#3A1A1A'} />
      {/* Yellow */}
      <circle cx={x} cy={y} r={w * 0.3} fill={color === '#FFCC00' ? '#FFCC00' : '#2A2A1A'} />
      {/* Green */}
      <circle cx={x} cy={y + h / 2 - w * 0.6} r={w * 0.3} fill={color === '#34C759' ? '#34C759' : '#1A2A1A'} />
    </g>
  )
}

export default function TrafficIntersection({ state, t = 0.5, size = 260 }: TrafficIntersectionProps) {
  const parsed = useMemo(() => parseTrafficState(state), [state])
  const phase = useMemo(() => signalPhaseAt(t, parsed), [t, parsed])

  const s = size
  const cx = s / 2
  const cy = s / 2
  const roadW = s * 0.22
  const roadH = s * 0.22

  const colors = PHASE_COLORS[phase]
  const nsColor = colors.ns
  const ewColor = colors.ew

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} className="w-full h-auto max-w-[260px]">
        {/* Background */}
        <rect width={s} height={s} fill="#F2F2F7" rx="12" />

        {/* Grass / median */}
        <rect x={0} y={0} width={s} height={s} fill="#D1F2D1" rx="12" />

        {/* N-S road */}
        <rect x={cx - roadW / 2} y={0} width={roadW} height={s} fill="#555" />
        {/* E-W road */}
        <rect x={0} y={cy - roadH / 2} width={s} height={roadH} fill="#555" />

        {/* Intersection box */}
        <rect x={cx - roadW / 2} y={cy - roadH / 2} width={roadW} height={roadH} fill="#666" />

        {/* Road markings — NS centerline */}
        {[0.15, 0.35, 0.65, 0.85].map((yFrac) => (
          <rect
            key={yFrac}
            x={cx - 1}
            y={yFrac * s - s * 0.04}
            width={2}
            height={s * 0.06}
            fill="#FFCC00"
            opacity={0.8}
          />
        ))}

        {/* Road markings — EW centerline */}
        {[0.15, 0.35, 0.65, 0.85].map((xFrac) => (
          <rect
            key={xFrac}
            x={xFrac * s - s * 0.04}
            y={cy - 1}
            width={s * 0.06}
            height={2}
            fill="#FFCC00"
            opacity={0.8}
          />
        ))}

        {/* Stop lines */}
        <rect x={cx - roadW / 2} y={cy - roadH / 2 - 4} width={roadW} height={3} fill="white" opacity={0.9} />
        <rect x={cx - roadW / 2} y={cy + roadH / 2 + 1} width={roadW} height={3} fill="white" opacity={0.9} />
        <rect x={cx - roadW / 2 - 4} y={cy - roadH / 2} width={3} height={roadH} fill="white" opacity={0.9} />
        <rect x={cx + roadW / 2 + 1} y={cy - roadH / 2} width={3} height={roadH} fill="white" opacity={0.9} />

        {/* Signal heads */}
        {/* North (for southbound) */}
        <SignalHead color={nsColor} x={cx + roadW * 0.22} y={cy - roadH * 0.62} size={s * 0.055} />
        {/* South (for northbound) */}
        <SignalHead color={nsColor} x={cx - roadW * 0.22} y={cy + roadH * 0.62} size={s * 0.055} />
        {/* East (for westbound) */}
        <SignalHead color={ewColor} x={cx + roadW * 0.62} y={cy + roadH * 0.22} size={s * 0.055} />
        {/* West (for eastbound) */}
        <SignalHead color={ewColor} x={cx - roadW * 0.62} y={cy - roadH * 0.22} size={s * 0.055} />

        {/* Direction arrows */}
        <text x={cx} y={s * 0.06} textAnchor="middle" fontSize={s * 0.065} fill="#555">N</text>
        <text x={cx} y={s * 0.97} textAnchor="middle" fontSize={s * 0.065} fill="#555">S</text>
        <text x={s * 0.96} y={cy + 4} textAnchor="end" fontSize={s * 0.065} fill="#555">E</text>
        <text x={s * 0.04} y={cy + 4} textAnchor="start" fontSize={s * 0.065} fill="#555">W</text>
      </svg>

      {/* Phase indicator */}
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
        phase.endsWith('GREEN')
          ? 'bg-green-100 text-ios-green dark:bg-green-900/30'
          : 'bg-yellow-100 text-ios-yellow dark:bg-yellow-900/30'
      }`}>
        <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: phase.endsWith('GREEN') ? '#34C759' : '#FFCC00' }} />
        {PHASE_LABELS[phase]}
      </div>

      {/* Timing summary */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-ios-gray1">
        <span>NS Green: <strong className="text-gray-900 dark:text-white">{parsed.nsGreen.toFixed(0)}s</strong></span>
        <span>EW Green: <strong className="text-gray-900 dark:text-white">{parsed.ewGreen.toFixed(0)}s</strong></span>
        <span>Yellow: <strong className="text-gray-900 dark:text-white">{parsed.yellow.toFixed(0)}s</strong></span>
        <span>Ped Walk: <strong className="text-gray-900 dark:text-white">{parsed.pedWalk.toFixed(0)}s</strong></span>
        <span className="col-span-2">Cycle: <strong className="text-gray-900 dark:text-white">{parsed.cycleLength.toFixed(0)}s</strong></span>
      </div>
    </div>
  )
}
