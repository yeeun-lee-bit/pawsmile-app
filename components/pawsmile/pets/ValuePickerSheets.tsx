'use client'

import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/pawsmile/Button'
import { Sheet } from '@/components/pawsmile/Sheet'
import { WheelPicker } from '@/components/pawsmile/WheelPicker'
import { daysInMonth, pad2 } from '@/lib/pawsmile/date'

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index)
}

const THIS_YEAR = new Date().getFullYear()
const YEARS = range(THIS_YEAR - 25, THIS_YEAR).reverse()

export function BirthPickerSheet({
  open,
  onClose,
  value,
  onSelect,
}: {
  open: boolean
  onClose: () => void
  value: string
  onSelect: (birthDate: string) => void
}) {
  const [year, setYear] = useState(String(THIS_YEAR))
  const [month, setMonth] = useState('1')
  const [day, setDay] = useState('1')

  useEffect(() => {
    if (!open) return
    const [y, m, d] = value.split('-')
    setYear(y && Number(y) ? y : String(THIS_YEAR))
    setMonth(m && Number(m) ? String(Number(m)) : '1')
    setDay(d && Number(d) ? String(Number(d)) : '1')
  }, [open, value])

  const maxDay = daysInMonth(Number(year), Number(month) - 1)
  const dayOptions = useMemo(
    () => range(1, maxDay).map((item) => ({ value: String(item), label: `${item}일` })),
    [maxDay],
  )

  useEffect(() => {
    if (Number(day) > maxDay) setDay(String(maxDay))
  }, [day, maxDay])

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="생일 선택"
      description="정확하지 않아도 괜찮아요. 대략적인 나이를 알려주세요."
      footer={
        <div className="flex gap-2.5">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => {
              onSelect('')
              onClose()
            }}
          >
            잘 모르겠어요
          </Button>
          <Button
            className="flex-1"
            onClick={() => {
              onSelect(`${year}-${pad2(Number(month))}-${pad2(Number(day))}`)
              onClose()
            }}
          >
            선택
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-3 gap-1 rounded-[18px] border border-line bg-background/70 px-1">
        <WheelPicker
          ariaLabel="출생 연도"
          options={YEARS.map((item) => ({ value: String(item), label: `${item}년` }))}
          value={year}
          onChange={setYear}
        />
        <WheelPicker
          ariaLabel="출생 월"
          options={range(1, 12).map((item) => ({ value: String(item), label: `${item}월` }))}
          value={month}
          onChange={setMonth}
        />
        <WheelPicker ariaLabel="출생 일" options={dayOptions} value={day} onChange={setDay} />
      </div>
      <p className="mt-3 text-center text-[12px] text-muted-foreground">
        생일을 비워두면 나이 표시를 하지 않아요.
      </p>
    </Sheet>
  )
}

const WHOLE_WEIGHTS = range(0, 80)
const DECIMALS = range(0, 9)

export function WeightPickerSheet({
  open,
  onClose,
  value,
  onSelect,
}: {
  open: boolean
  onClose: () => void
  value: number | null
  onSelect: (weight: number | null) => void
}) {
  const [whole, setWhole] = useState('5')
  const [decimal, setDecimal] = useState('0')

  useEffect(() => {
    if (!open) return
    const weight = value ?? 5
    setWhole(String(Math.floor(weight)))
    setDecimal(String(Math.round((weight - Math.floor(weight)) * 10)))
  }, [open, value])

  const total = Number(whole) + Number(decimal) / 10

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="몸무게 입력"
      description="지금 알고 있는 몸무게를 알려주세요. 나중에 기록으로 다시 남길 수 있어요."
      footer={
        <div className="flex gap-2.5">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => {
              onSelect(null)
              onClose()
            }}
          >
            모르겠어요
          </Button>
          <Button
            className="flex-1"
            disabled={total <= 0}
            onClick={() => {
              onSelect(Math.round(total * 10) / 10)
              onClose()
            }}
          >
            {total > 0 ? `${(Math.round(total * 10) / 10).toFixed(1)}kg 저장` : '선택'}
          </Button>
        </div>
      }
    >
      <div className="flex items-center justify-center gap-1 rounded-[18px] border border-line bg-background/70 px-4">
        <div className="w-[68px]">
          <WheelPicker
            ariaLabel="몸무게 정수"
            options={WHOLE_WEIGHTS.map((item) => ({ value: String(item), label: String(item) }))}
            value={whole}
            onChange={setWhole}
          />
        </div>
        <span className="text-[18px] font-semibold text-muted-foreground" aria-hidden="true">
          .
        </span>
        <div className="w-[52px]">
          <WheelPicker
            ariaLabel="몸무게 소수"
            options={DECIMALS.map((item) => ({ value: String(item), label: String(item) }))}
            value={decimal}
            onChange={setDecimal}
          />
        </div>
        <span className="text-[15px] font-semibold text-muted-foreground">kg</span>
      </div>
    </Sheet>
  )
}
