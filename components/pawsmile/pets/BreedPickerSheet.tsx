'use client'

import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/pawsmile/Button'
import { Sheet } from '@/components/pawsmile/Sheet'
import { WheelPicker } from '@/components/pawsmile/WheelPicker'
import { BREEDS_KO, CUSTOM_BREED, MIXED_BREED, searchBreeds } from '@/lib/pawsmile/breeds'
import { cn } from '@/lib/utils'

export function BreedPickerSheet({
  open,
  onClose,
  value,
  onSelect,
}: {
  open: boolean
  onClose: () => void
  value: string
  onSelect: (breed: string) => void
}) {
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState(BREEDS_KO[0])
  const [custom, setCustom] = useState('')

  const isPreset = BREEDS_KO.includes(value) || value === MIXED_BREED
  const options = useMemo(
    () => [
      ...BREEDS_KO.filter((breed) => breed !== MIXED_BREED).map((breed) => ({
        value: breed,
        label: breed,
      })),
      { value: MIXED_BREED, label: MIXED_BREED },
      { value: CUSTOM_BREED, label: CUSTOM_BREED },
    ],
    [],
  )

  useEffect(() => {
    if (!open) return
    setQuery('')
    setDraft(isPreset && value ? value : BREEDS_KO[0])
    setCustom(!isPreset && value ? value : '')
  }, [open, value, isPreset])

  const results = useMemo(() => searchBreeds(query), [query])
  const isCustom = draft === CUSTOM_BREED
  const trimmedCustom = custom.trim().slice(0, 40)
  const canSave = !isCustom || trimmedCustom.length > 0

  const save = () => {
    if (!canSave) return
    onSelect(isCustom ? trimmedCustom : draft)
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="견종 선택"
      description="검색하거나 목록을 돌려서 고를 수 있어요."
      footer={
        <Button className="w-full" onClick={save} disabled={!canSave}>
          이 견종으로 선택
        </Button>
      }
    >
      <label htmlFor="breed-search" className="sr-only">
        견종 검색
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id="breed-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="견종 검색 (예: 푸들)"
          className="h-12 w-full rounded-[16px] border border-line bg-card pl-11 pr-4 text-[15px] text-foreground placeholder:text-muted-foreground/90 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
        />
      </div>

      {query.trim() ? (
        <div className="-mx-1 mt-3 max-h-[46dvh] overflow-y-auto px-1">
          {results.length === 0 ? (
            <div className="rounded-[18px] border border-dashed border-line px-4 py-6 text-center">
              <p className="text-[14px] font-semibold text-foreground">검색 결과가 없어요</p>
              <p className="mt-1 text-[13px] text-muted-foreground">아래에서 직접 입력할 수 있어요.</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setCustom(query.trim().slice(0, 40))
                  setDraft(CUSTOM_BREED)
                  setQuery('')
                }}
              >
                &lsquo;{query.trim().slice(0, 16)}&rsquo; 직접 입력
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-line/70">
              {results.map((breed) => (
                <li key={breed}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(breed)
                      onClose()
                    }}
                    className={cn(
                      'pressable flex min-h-12 w-full items-center justify-between gap-2 px-2 text-left text-[15px]',
                      breed === value ? 'font-semibold text-primary' : 'text-foreground',
                    )}
                  >
                    {breed}
                    {breed === value ? <span className="text-[12px] text-primary/90">선택됨</span> : null}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="mt-3">
          <div className="relative overflow-hidden rounded-[18px] border border-line bg-background/70">
            <WheelPicker
              options={options}
              value={draft}
              onChange={setDraft}
              ariaLabel="견종 목록"
              visibleCount={5}
            />
          </div>

          {isCustom ? (
            <div className="mt-3">
              <label htmlFor="breed-custom" className="mb-1.5 block px-0.5 text-[13px] font-semibold text-foreground">
                직접 입력
              </label>
              <input
                id="breed-custom"
                value={custom}
                onChange={(event) => setCustom(event.target.value.slice(0, 40))}
                placeholder="예: 시츄 믹스"
                maxLength={40}
                className="h-12 w-full rounded-[16px] border border-line bg-card px-4 text-[15px] text-foreground placeholder:text-muted-foreground/90 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>
          ) : null}
        </div>
      )}
    </Sheet>
  )
}
