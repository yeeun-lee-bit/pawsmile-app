import { formatDotDate } from '@/lib/pawsmile/date'
import type { WeightPoint } from '@/lib/pawsmile/selectors'

export function WeightChart({ points }: { points: WeightPoint[] }) {
  if (points.length < 2) return null

  const width = 320
  const height = 158
  const padLeft = 36
  const padRight = 12
  const padTop = 14
  const padBottom = 28
  const plotWidth = width - padLeft - padRight
  const plotHeight = height - padTop - padBottom
  const values = points.map((point) => point.kg)
  const minValue = Math.min(...values)
  const maxValue = Math.max(...values)
  const span = Math.max(0.4, maxValue - minValue)
  const yMin = Math.max(0, minValue - span * 0.22)
  const yMax = maxValue + span * 0.22
  const ySpan = yMax - yMin || 1

  const xAt = (index: number) => padLeft + (plotWidth * index) / (points.length - 1)
  const yAt = (kg: number) => padTop + plotHeight * (1 - (kg - yMin) / ySpan)
  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${xAt(index).toFixed(1)} ${yAt(point.kg).toFixed(1)}`)
    .join(' ')
  const areaPath = `${linePath} L ${xAt(points.length - 1).toFixed(1)} ${(padTop + plotHeight).toFixed(1)} L ${xAt(0).toFixed(1)} ${(padTop + plotHeight).toFixed(1)} Z`

  const gridLines = [yMax, (yMax + yMin) / 2, yMin]
  const labelIndexes = Array.from(
    new Set([0, Math.floor((points.length - 1) / 2), points.length - 1]),
  )
  const description = points
    .map((point) => `${formatDotDate(point.date)} ${point.kg}킬로그램`)
    .join(', ')

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="mt-4 h-auto w-full overflow-visible"
      role="img"
      aria-label={`몸무게 변화 그래프. ${description}`}
    >
      {gridLines.map((value, index) => {
        const y = yAt(value)
        return (
          <g key={index}>
            <line
              x1={padLeft}
              x2={width - padRight}
              y1={y}
              y2={y}
              stroke="var(--line)"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            <text x={padLeft - 8} y={y + 3.5} textAnchor="end" fontSize="10" fill="#6b766e">
              {value.toFixed(1)}
            </text>
          </g>
        )
      })}

      <path d={areaPath} fill="#a8bfa5" opacity="0.22" />
      <path
        d={linePath}
        fill="none"
        stroke="#365c48"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {points.map((point, index) => {
        const isLatest = index === points.length - 1
        return (
          <circle
            key={point.id}
            cx={xAt(index)}
            cy={yAt(point.kg)}
            r={isLatest ? 5 : 3.6}
            fill={isLatest ? '#e9cba5' : '#ffffff'}
            stroke="#365c48"
            strokeWidth="2"
          />
        )
      })}

      {labelIndexes.map((index) => (
        <text
          key={index}
          x={xAt(index)}
          y={height - 8}
          textAnchor={index === 0 ? 'start' : index === points.length - 1 ? 'end' : 'middle'}
          fontSize="10"
          fill="#6b766e"
        >
          {formatDotDate(points[index].date)}
        </text>
      ))}
    </svg>
  )
}
