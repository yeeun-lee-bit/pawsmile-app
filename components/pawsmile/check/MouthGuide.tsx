import { SMILE_ANGLE_GUIDE } from '@/lib/pawsmile/labels'
import type { SmileAngle } from '@/lib/pawsmile/types'

const TOOTH_FILL = '#FFFFFF'
const TOOTH_STROKE = '#D8C4AE'

function TeethRow({
  x,
  y,
  count,
  width,
  height,
  gap,
}: {
  x: number
  y: number
  count: number
  width: number
  height: number
  gap: number
}) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <rect
          key={index}
          x={x + index * (width + gap)}
          y={y}
          width={width}
          height={height}
          rx={width / 2.4}
          fill={TOOTH_FILL}
          stroke={TOOTH_STROKE}
          strokeWidth="0.8"
        />
      ))}
    </>
  )
}

export function MouthDiagram({ angle }: { angle: SmileAngle }) {
  const noseX = angle === 'left' ? 48 : angle === 'right' ? 72 : 60

  return (
    <svg viewBox="0 0 120 92" className="h-auto w-full" aria-hidden="true">
      <rect width="120" height="92" fill="#F7F1E7" />
      <ellipse cx="60" cy="54" rx="42" ry="30" fill="#FCF8F1" stroke="#D8C8B3" strokeWidth="1.4" />
      <ellipse cx={noseX} cy="23" rx="10" ry="7" fill="#3B2F26" />
      <ellipse cx={noseX - 2} cy="21" rx="2.6" ry="1.4" fill="#FFFFFF" opacity="0.35" />

      {angle === 'front' ? (
        <>
          <rect x="34" y="42" width="52" height="27" rx="13.5" fill="#E5AD9C" />
          <TeethRow x={37} y={43} count={6} width={6.4} height={9.5} gap={2.5} />
          <TeethRow x={40} y={59} count={5} width={6} height={7} gap={2.5} />
          <ellipse cx="60" cy="66" rx="9" ry="4.8" fill="#F2BFB0" />
        </>
      ) : null}

      {angle === 'gum' ? (
        <>
          <rect x="32" y="40" width="56" height="17" rx="8.5" fill="#E19E8A" />
          <path
            d="M35 45.5c14-6 36-6 50 0"
            fill="none"
            stroke="#F4C3B4"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <TeethRow x={36} y={51} count={6} width={6.6} height={12} gap={2.8} />
          <rect x="42" y="63" width="36" height="7" rx="3.5" fill="#B67D6D" opacity="0.55" />
          <path
            d="M100 54c4-5 4-11-1-15"
            fill="none"
            stroke="#5B7B65"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M95.5 39l4.5-0.5-0.5 4.5" fill="none" stroke="#5B7B65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}

      {angle === 'left' ? (
        <>
          <rect x="24" y="45" width="48" height="24" rx="12" fill="#E5AD9C" />
          <TeethRow x={27} y={46.5} count={5} width={6.2} height={9} gap={2.4} />
          <TeethRow x={30} y={59} count={4} width={5.6} height={6.5} gap={2.6} />
          <path d="M15 50c3-6 8-9 14-9" fill="none" stroke="#5B7B65" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 4" />
        </>
      ) : null}

      {angle === 'right' ? (
        <>
          <rect x="48" y="45" width="48" height="24" rx="12" fill="#E5AD9C" />
          <TeethRow x={54} y={46.5} count={5} width={6.2} height={9} gap={2.4} />
          <TeethRow x={58} y={59} count={4} width={5.6} height={6.5} gap={2.6} />
          <path d="M105 50c-3-6-8-9-14-9" fill="none" stroke="#5B7B65" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 4" />
        </>
      ) : null}
    </svg>
  )
}

const GUIDE_ORDER: SmileAngle[] = ['front', 'left', 'right', 'gum']

export function ShootingGuide() {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {GUIDE_ORDER.map((angle) => {
        const guide = SMILE_ANGLE_GUIDE[angle]
        return (
          <div key={angle} className="rounded-[20px] border border-line bg-card p-3">
            <div className="overflow-hidden rounded-[14px]">
              <MouthDiagram angle={angle} />
            </div>
            <p className="mt-2.5 text-[13px] font-bold tracking-[-0.01em] text-foreground">
              {guide.title} 찍기
            </p>
            <p className="mt-1 text-pretty text-[12px] leading-[1.65] text-muted-foreground">
              {guide.howTo}
            </p>
          </div>
        )
      })}
    </div>
  )
}
