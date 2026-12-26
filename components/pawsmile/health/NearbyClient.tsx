'use client'

import { Crosshair, ExternalLink, MapPin } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Capacitor, registerPlugin } from '@capacitor/core'
import { Button } from '@/components/pawsmile/Button'
import { PageHeader } from '@/components/pawsmile/PageHeader'
import { usePawsmile } from '@/lib/pawsmile/store'
import { josa } from '@/lib/pawsmile/korean'
import { cn } from '@/lib/utils'

interface PlaceCategory {
  id: string
  label: string
  hint: string
  keyword: string
}

const CATEGORIES: PlaceCategory[] = [
  { id: 'vet', label: '동물병원', hint: '가까운 일반 동물병원', keyword: '동물병원' },
  { id: 'dental', label: '치과 진료', hint: '치아와 구강 진료', keyword: '동물병원 치과' },
  { id: 'eye', label: '안과 진료', hint: '눈 질환 진료', keyword: '동물병원 안과' },
  { id: 'senior', label: '노령견 진료', hint: '노령견 건강 검진', keyword: '노령견 동물병원' },
  { id: 'emergency', label: '응급 동물병원', hint: '24시 응급 진료', keyword: '24시 동물병원' },
  { id: 'walk', label: '산책 장소', hint: '강아지와 걷기 좋은 곳', keyword: '반려견 산책 장소' },
  { id: 'meetup', label: '반려견 모임', hint: '동네 모임과 클래스', keyword: '반려견 모임' },
]

interface Coords {
  lat: number
  lng: number
}

const NearbyLocation = registerPlugin<{ getCurrentPosition(): Promise<{ latitude: number; longitude: number }> }>('NearbyLocation')

function getPosition(): Promise<{ latitude: number; longitude: number }> {
  if (Capacitor.getPlatform() === 'android' && Capacitor.isPluginAvailable('NearbyLocation')) {
    return NearbyLocation.getCurrentPosition()
  }
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return Promise.reject({ code: 'UNAVAILABLE' })
  }
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(({ coords }) => resolve(coords), reject,
      { enableHighAccuracy: false, timeout: 20000, maximumAge: 120000 })
  })
}

function locationError(error: unknown): string {
  const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : null
  if (code === 1 || code === 'PERMISSION_DENIED') return '위치 권한이 꺼져 있어요. 기기 또는 브라우저 설정에서 이 앱의 위치 권한을 허용하거나 지역을 직접 입력해 주세요.'
  if (code === 'LOCATION_DISABLED') return '기기의 위치 서비스가 꺼져 있어요. 위치를 켠 뒤 다시 시도하거나 지역을 입력해 주세요.'
  if (code === 3 || code === 'TIMEOUT') return '위치 확인 시간이 초과됐어요. 위치 수신이 잘 되는 곳에서 다시 시도하거나 지역을 입력해 주세요.'
  return '기기에서 위치 정보를 받을 수 없어요. 위치 서비스와 인터넷 연결을 확인하거나 지역을 직접 입력해 주세요.'
}

export function NearbyClient() {
  const { notify } = usePawsmile()
  const [region, setRegion] = useState('')
  const [coords, setCoords] = useState<Coords | null>(null)
  const [locating, setLocating] = useState(false)
  const [selected, setSelected] = useState<PlaceCategory>(CATEGORIES[0])

  const trimmedRegion = region.trim()
  const hasLocation = Boolean(trimmedRegion || coords)

  const [locationMessage, setLocationMessage] = useState('')
  const requestId = useRef(0)
  useEffect(() => () => { requestId.current += 1 }, [])

  const useCurrentLocation = async () => {
    const id = ++requestId.current
    setLocating(true)
    setLocationMessage('')
    setCoords(null)
    try {
      const position = await getPosition()
      if (id !== requestId.current) return
      if (!Number.isFinite(position.latitude) || !Number.isFinite(position.longitude)) throw new Error('Invalid position')
      // 행정구역은 기기에서만 계산하고 지도에 전달할 좌표만 약 1km 단위로 줄인다.
      const rounded = { lat: Number(position.latitude.toFixed(2)), lng: Number(position.longitude.toFixed(2)) }
      let district: string | null = null
      try {
        const { districtForCoords } = await import('@/lib/pawsmile/district')
        district = districtForCoords(position.latitude, position.longitude)
      } catch { /* 지역 파일을 읽지 못해도 좌표를 사용할 수 있다. */ }
      if (id !== requestId.current) return
      setCoords(rounded)
      if (district) {
        setRegion(district)
        notify('현재 위치를 확인했어요. 지도에서 검색어로 이어집니다.')
      } else {
        setLocationMessage('위치는 확인했지만 국내 지역 이름을 찾지 못했어요. 지역 이름을 입력하면 두 지도에서 가까운 결과를 찾을 수 있어요.')
        notify('현재 위치를 확인했어요. 지역 이름을 입력해 주세요.')
      }
    } catch (error) {
      if (id !== requestId.current) return
      setLocationMessage(locationError(error))
      notify('위치를 확인하지 못했어요. 지역 이름을 직접 입력해 주세요.')
    } finally {
      if (id === requestId.current) setLocating(false)
    }
  }

  const changeRegion = (value: string) => {
    requestId.current += 1
    setLocating(false)
    setCoords(null)
    setLocationMessage('')
    setRegion(value.slice(0, 30))
  }

  const query = [trimmedRegion, selected.keyword].filter(Boolean).join(' ')
  const naverBase = `https://map.naver.com/p/search/${encodeURIComponent(query)}`
  const naverHref = coords ? `${naverBase}?c=${coords.lng},${coords.lat},14` : naverBase
  const kakaoHref = `https://map.kakao.com/link/search/${encodeURIComponent(query)}`

  const quoted = `‘${query || selected.keyword}’`

  return (
    <div className="screen-enter px-5 pb-[max(env(safe-area-inset-bottom),2rem)]">
      <PageHeader title="우리 동네" backHref="/health" />

      <div className="mt-5">
        <p className="text-[12px] font-semibold tracking-[0.02em] text-primary/90">지도에서 찾기</p>
        <h1 className="mt-1.5 text-balance font-serif text-[27px] leading-[1.38] tracking-[-0.04em] text-foreground">
          가까운 병원과
          <br />
          산책 장소를 찾아요
        </h1>
        <p className="mt-3 text-pretty text-[14px] leading-relaxed text-muted-foreground">
          PAWSMILE은 병원 정보를 직접 보관하지 않아요. 지역을 알려주면 지도 앱의 검색 결과로
          이어드려요.
        </p>
      </div>

      <section aria-labelledby="region-heading" className="mt-5 rounded-[22px] border border-line bg-card px-4 py-4">
        <h2 id="region-heading" className="text-[13px] font-semibold text-foreground">
          어느 동네인가요?
        </h2>
        <div className="mt-2.5 flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <MapPin
              className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <label htmlFor="region-input" className="sr-only">
              지역 이름
            </label>
            <input
              id="region-input"
              value={region}
              onChange={(event) => changeRegion(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.nativeEvent.isComposing && event.nativeEvent.keyCode !== 229) {
                  event.currentTarget.blur()
                }
              }}
              placeholder="예: 성수동, 분당구"
              className="h-12 w-full rounded-[16px] border border-line bg-background pl-10 pr-3 text-[15px] text-foreground placeholder:text-muted-foreground/90 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>
          <Button
            variant="outline"
            size="md"
            className="shrink-0 px-4"
            disabled={locating}
            onClick={useCurrentLocation}
          >
            {locating ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            ) : (
              <Crosshair className="h-4 w-4" aria-hidden="true" />
            )}
            {locating ? '확인 중' : '현 위치'}
          </Button>
        </div>
        {locating ? <p role="status" className="mt-2.5 text-[12px] leading-relaxed text-muted-foreground">위치를 확인하고 있어요. 최대 20초 정도 걸릴 수 있어요.</p> : null}
        {locationMessage ? <p role="alert" className="mt-2.5 text-[12px] leading-relaxed text-muted-foreground">{locationMessage}</p> : null}
        {coords ? (
          <div className="mt-2.5 flex items-center justify-between gap-2 text-[12px] text-muted-foreground">
            <span>현재 위치 주변으로 검색해요.</span>
            <button
              type="button"
              onClick={() => { setCoords(null); setLocationMessage('') }}
              className="min-h-9 shrink-0 font-semibold text-primary underline-offset-2 hover:underline"
            >
              지우기
            </button>
          </div>
        ) : (
          <p className="mt-2.5 text-[12px] leading-relaxed text-muted-foreground">
            위치 권한을 허용하지 않아도 지역 이름을 입력해 사용할 수 있어요.
          </p>
        )}
      </section>

      <section aria-labelledby="category-heading" className="mt-6">
        <h2 id="category-heading" className="text-[17px] font-bold tracking-[-0.02em] text-foreground">
          무엇을 찾으세요?
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const active = category.id === selected.id
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(category)}
                className={cn(
                  'pressable min-h-11 rounded-full border px-3.5 text-[13px] font-semibold transition-colors',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-line bg-card text-foreground',
                )}
              >
                {category.label}
              </button>
            )
          })}
        </div>
        <p className="mt-2.5 px-0.5 text-[13px] text-muted-foreground">
          {selected.label} · {selected.hint}
        </p>
      </section>

      <div className="mt-5 rounded-[22px] bg-sage-soft px-4 py-4">
        <p className="text-[13px] font-semibold text-primary">검색어</p>
        <p className="mt-1 break-keep text-[15px] font-bold text-foreground">
          {query || selected.keyword}
        </p>
        {!hasLocation ? (
          <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
            지역을 입력하면 더 가까운 결과를 볼 수 있어요.
          </p>
        ) : null}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <a
          href={naverHref}
          target="_blank"
          rel="noreferrer noopener"
          className="pressable flex min-h-[64px] flex-col justify-between rounded-[20px] border border-line bg-card px-4 py-3"
        >
          <span className="flex items-center justify-between gap-2">
            <span className="text-[15px] font-bold text-foreground">네이버지도</span>
            <ExternalLink className="h-4 w-4 text-muted-foreground/70" aria-hidden="true" />
          </span>
          <span className="text-[12px] text-muted-foreground">검색 결과 열기</span>
        </a>
        <a
          href={kakaoHref}
          target="_blank"
          rel="noreferrer noopener"
          className="pressable flex min-h-[64px] flex-col justify-between rounded-[20px] border border-line bg-card px-4 py-3"
        >
          <span className="flex items-center justify-between gap-2">
            <span className="text-[15px] font-bold text-foreground">카카오맵</span>
            <ExternalLink className="h-4 w-4 text-muted-foreground/70" aria-hidden="true" />
          </span>
          <span className="text-[12px] text-muted-foreground">검색 결과 열기</span>
        </a>
      </div>

      <p className="mt-4 px-1 text-[12px] leading-relaxed text-muted-foreground">
        지도 앱이 열리지 않으면 사용 중인 기기의 지도 앱에서 {quoted}{josa(quoted.slice(1, -1), '을', '를').slice(-1)} 검색해 보세요. 진료 가능 여부와 운영 시간은 병원에 직접 확인해 주세요.
      </p>
    </div>
  )
}
