'use client'

import { useMemo } from 'react'
import { makeCurve, uniformSample } from '@/lib/core/bezier'
import type { Constraint } from '@/lib/omega/types'
import { verify } from '@/lib/newton/verifier'

interface BezierVizProps {
  controlPoints: number[][]
  constraints?: Constraint[]
  width?: number
  height?: number
  xLabel?: string
  yLabel?: string
  xBounds?: [number, number]
  yBounds?: [number, number]
  /** Circle obstacles: [cx, cy, r] */
  obstacles?: [number, number, number][]
  className?: string
}

const NUM_PATH_SAMPLES = 80

export default function BezierViz({
  controlPoints,
  constraints,
  width = 320,
  height = 240,
  xLabel = 'X',
  yLabel = 'Y',
  xBounds = [0, 10],
  yBounds = [0, 10],
  obstacles,
  className = '',
}: BezierVizProps) {
  const pad = { top: 24, right: 16, bottom: 32, left: 36 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom

  const toSvg = (worldX: number, worldY: number) => ({
    x: pad.left + ((worldX - xBounds[0]) / (xBounds[1] - xBounds[0])) * innerW,
    y: pad.top + (1 - (worldY - yBounds[0]) / (yBounds[1] - yBounds[0])) * innerH,
  })

  const { pathPoints, verdict, isValid } = useMemo(() => {
    if (!controlPoints || controlPoints.length < 2) return { pathPoints: [], verdict: null, isValid: false }
    try {
      const curve = makeCurve(controlPoints)
      const samples = uniformSample(curve, NUM_PATH_SAMPLES)
      const pts = samples.map(({ x }) => toSvg(x[0], x[1] ?? 0))

      let v = null
      if (constraints && constraints.length > 0) {
        v = verify(curve, constraints, 60, 2)
      }

      return { pathPoints: pts, verdict: v, isValid: v ? v.result === 'fin' : true }
    } catch {
      return { pathPoints: [], verdict: null, isValid: false }
    }
  }, [controlPoints, constraints, xBounds, yBounds, innerW, innerH]) // eslint-disable-line react-hooks/exhaustive-deps

  const pathD = pathPoints.length > 1
    ? `M ${pathPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ')}`
    : ''

  const pathColor = isValid ? '#34C759' : '#FF3B30'

  // Grid ticks
  const xTicks = [xBounds[0], (xBounds[0] + xBounds[1]) / 2, xBounds[1]]
  const yTicks = [yBounds[0], (yBounds[0] + yBounds[1]) / 2, yBounds[1]]

  return (
    <div className={`relative ${className}`}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        style={{ maxWidth: width }}
      >
        {/* Background */}
        <rect x={pad.left} y={pad.top} width={innerW} height={innerH} fill="#F2F2F7" rx="4" />

        {/* Grid */}
        {xTicks.map((v, i) => {
          const sx = toSvg(v, 0).x
          return (
            <g key={i}>
              <line x1={sx} y1={pad.top} x2={sx} y2={pad.top + innerH} stroke="#C7C7CC" strokeWidth={0.5} />
              <text x={sx} y={height - 8} textAnchor="middle" fontSize={9} fill="#8E8E93">
                {v}
              </text>
            </g>
          )
        })}
        {yTicks.map((v, i) => {
          const sy = toSvg(0, v).y
          return (
            <g key={i}>
              <line x1={pad.left} y1={sy} x2={pad.left + innerW} y2={sy} stroke="#C7C7CC" strokeWidth={0.5} />
              <text x={pad.left - 4} y={sy + 3} textAnchor="end" fontSize={9} fill="#8E8E93">
                {v}
              </text>
            </g>
          )
        })}

        {/* Axis labels */}
        <text x={pad.left + innerW / 2} y={height - 1} textAnchor="middle" fontSize={10} fill="#3C3C43" fontWeight="500">
          {xLabel}
        </text>
        <text
          x={10}
          y={pad.top + innerH / 2}
          textAnchor="middle"
          fontSize={10}
          fill="#3C3C43"
          fontWeight="500"
          transform={`rotate(-90, 10, ${pad.top + innerH / 2})`}
        >
          {yLabel}
        </text>

        {/* Obstacles */}
        {obstacles?.map(([cx, cy, r], i) => {
          const sc = toSvg(cx, cy)
          const scr = toSvg(cx + r, cy)
          const svgR = Math.abs(scr.x - sc.x)
          return (
            <circle key={i} cx={sc.x} cy={sc.y} r={svgR} fill="#FF3B3020" stroke="#FF3B30" strokeWidth={1} strokeDasharray="3,3" />
          )
        })}

        {/* Bézier path */}
        {pathD && (
          <path
            d={pathD}
            fill="none"
            stroke={pathColor}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Control polygon */}
        {controlPoints.length >= 2 && (
          <polyline
            points={controlPoints
              .map((cp) => {
                const s = toSvg(cp[0], cp[1] ?? 0)
                return `${s.x},${s.y}`
              })
              .join(' ')}
            fill="none"
            stroke="#007AFF"
            strokeWidth={1}
            strokeDasharray="4,3"
            opacity={0.5}
          />
        )}

        {/* Control points */}
        {controlPoints.map((cp, i) => {
          const s = toSvg(cp[0], cp[1] ?? 0)
          const isEndpoint = i === 0 || i === controlPoints.length - 1
          return (
            <g key={i}>
              <circle
                cx={s.x}
                cy={s.y}
                r={isEndpoint ? 5 : 4}
                fill={isEndpoint ? '#007AFF' : 'white'}
                stroke="#007AFF"
                strokeWidth={isEndpoint ? 0 : 1.5}
              />
              {isEndpoint && (
                <text x={s.x + 6} y={s.y - 4} fontSize={9} fill="#007AFF" fontWeight="600">
                  {i === 0 ? 'P₀' : 'Pₙ'}
                </text>
              )}
            </g>
          )
        })}

        {/* Verdict dot */}
        {verdict && (
          <g>
            <circle cx={pad.left + innerW - 6} cy={pad.top + 6} r={5} fill={pathColor} />
            <title>{verdict.result === 'fin' ? 'fin — path is admissible' : `finfr — ${verdict.hardViolations} violations`}</title>
          </g>
        )}
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-3 mt-1 px-1">
        <div className="flex items-center gap-1">
          <div className="w-3 h-0.5 bg-ios-blue opacity-50" style={{ borderTop: '1px dashed #007AFF' }} />
          <span className="text-[10px] text-ios-gray1">control polygon</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-0.5 rounded" style={{ backgroundColor: pathColor }} />
          <span className="text-[10px] text-ios-gray1">
            Bézier {verdict ? (verdict.result === 'fin' ? '✓ fin' : '✗ finfr') : 'path'}
          </span>
        </div>
      </div>
    </div>
  )
}
