import {
  Activity,
  HeartPulse,
  NotebookPen,
  Scale,
  Smile,
  Sparkles,
  Stethoscope,
  Syringe,
  Utensils,
  type LucideIcon,
} from 'lucide-react'
import type { RecordType } from '@/lib/pawsmile/types'

const ICONS: Record<RecordType, LucideIcon> = {
  oral: Smile,
  tartar: Sparkles,
  gum: HeartPulse,
  breath: Activity,
  appetite: Utensils,
  weight: Scale,
  vet: Stethoscope,
  medication: Syringe,
  note: NotebookPen,
}

export function RecordTypeIcon({ type, className }: { type: RecordType; className?: string }) {
  const Icon = ICONS[type]
  return <Icon className={className} aria-hidden="true" />
}
