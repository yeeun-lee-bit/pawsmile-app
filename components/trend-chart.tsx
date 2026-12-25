import { monthDayLabel } from '@/lib/dates'

export interface Point {
  date: string
  value: number
}

/** 작은 선·막대 그래프. 화면 읽기 프로그램에는 값 목록을 그대로 읽어 줍니다. */
export function TrendChart({ title, unit, points, kind = 'line' }: { title: string; unit: string; points: Point[]; kind?: 'line' | 'bar' }) {
  if (points.length === 0) return null
  const values = points.map((p) => p.value)
  const max = Math.max(...values)
  const min = kind === 'bar' ? 0 : Math.min(...values)
  const span = max - min || 1
  const W = 300
  const H = 100
  const step = W / points.length
  const x = (i: number) => step * i + step / 2
  const y = (v: number) => (max === min && kind === 'line' ? H / 2 : H - 12 - ((v - min) / span) * (H - 30))
  const summary = points.map((p) => `${monthDayLabel(p.date)} ${p.value} ${unit}`).join(', ')

  return (
    <figure className="rounded-[1.7rem] border border-border/80 bg-card p-4">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-bold">{title}</span>
        <span className="text-[12px] tabular-nums text-muted-foreground">
          {values[values.length - 1]} {unit}
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: ${summary}`} className="mt-2 h-28 w-full text-primary">
        {kind === 'line' ? (
          <>
            <polyline fill="none" stroke="currentColor" strokeWidth="2" points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')} />
            {points.map((p, i) => (
              <circle key={i} cx={x(i)} cy={y(p.value)} r="3.5" fill="currentColor" />
            ))}
          </>
        ) : (
          points.map((p, i) => (
            <rect key={i} x={x(i) - Math.min(step * 0.3, 12)} width={Math.min(step * 0.6, 24)} y={y(p.value)} height={H - 12 - y(p.value)} rx="3" fill="currentColor" opacity="0.8" />
          ))
        )}
      </svg>
      <div className="flex justify-between text-[10.5px] tabular-nums text-muted-foreground" aria-hidden="true">
        <span>{monthDayLabel(points[0].date)}</span>
        {points.length > 1 && <span>{monthDayLabel(points[points.length - 1].date)}</span>}
      </div>
    </figure>
  )
}
