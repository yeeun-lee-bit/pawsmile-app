'use client'

import { Crosshair, ExternalLink, MapPin, Phone, Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Capacitor, registerPlugin } from '@capacitor/core'
import { Button } from '@/components/pawsmile/Button'
import { PageHeader } from '@/components/pawsmile/PageHeader'
import { usePawsmile } from '@/lib/pawsmile/store'
import { josa } from '@/lib/pawsmile/korean'
import { cn } from '@/lib/utils'
import { filterHospitals, loadHospitals, HOSPITAL_DATA_DATE, hospitalPhone, DEFAULT_HOSPITAL_FILTERS, type HospitalFilters, type HospitalSort, type HospitalRow } from '@/lib/pawsmile/hospitals'

interface PlaceCategory {
  id: string
  label: string
  hint: string
  keyword: string
}

const CATEGORIES: PlaceCategory[] = [
  { id: 'vet', label: '동물병원', hint: '가까운 일반 동물병원', keyword: '동물병원' },
  { id: 'dental', label: '치과 진료', hint: '상호에 치과·덴탈 표기', keyword: '동물병원 치과' },
  { id: 'eye', label: '안과 진료', hint: '상호에 안과 표기', keyword: '동물병원 안과' },
  { id: 'emergency', label: '응급 동물병원', hint: '상호에 24시·응급 표기', keyword: '24시 동물병원' },
]

interface Coords {
  lat: number
  lng: number
}

const HospitalDialer = registerPlugin<{ openDialer(options: { number: string }): Promise<void> }>('HospitalDialer')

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
  const [hospitalRows,setHospitalRows] = useState<HospitalRow[]>([])
  const [hospitalState,setHospitalState] = useState<'loading'|'ready'|'error'>('loading')
  const [showCount,setShowCount] = useState(5)
  const [hospitalRetry,setHospitalRetry] = useState(0)

  const [filters,setFilters] = useState<HospitalFilters>(DEFAULT_HOSPITAL_FILTERS)
  const sort: HospitalSort = filters.sort==='distance'&&!coords?'name':filters.sort
  const sortLabels: Record<HospitalSort,string> = {distance:'가까운 순',name:'이름순',region:'주소순'}
  const dial = async (number: string) => {
    try { await HospitalDialer.openDialer({number}) }
    catch { notify('전화 앱을 열지 못했어요. 전화번호를 직접 입력해 주세요.') }
  }

  const trimmedRegion = region.trim()
  const hasLocation = Boolean(trimmedRegion || coords)
  const isHospitalCategory = true
  useEffect(() => {
    if (!hasLocation || !isHospitalCategory) return
    let cancelled=false
    setHospitalState('loading')
    void loadHospitals().then(rows=>{if(!cancelled){setHospitalRows(rows);setHospitalState('ready')}}).catch(()=>{if(!cancelled)setHospitalState('error')})
    return ()=>{cancelled=true}
  },[hasLocation,isHospitalCategory,hospitalRetry])
  useEffect(()=>setShowCount(5),[trimmedRegion,coords,selected.id,filters])
  const hospitals=useMemo(()=>filterHospitals(hospitalRows,trimmedRegion,coords,selected.id,filters),[hospitalRows,trimmedRegion,coords,selected.id,filters])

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
      // 행정구역과 거리는 기기에서만 계산한다. 지도에 전달할 좌표는 아래 naverHref에서 약 1km 단위로 줄인다.
      let district: string | null = null
      try {
        const { districtForCoords } = await import('@/lib/pawsmile/district')
        district = districtForCoords(position.latitude, position.longitude)
      } catch { /* 지역 파일을 읽지 못해도 좌표를 사용할 수 있다. */ }
      if (id !== requestId.current) return
      setCoords({ lat: position.latitude, lng: position.longitude })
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
  const naverHref = coords ? `${naverBase}?c=${Number(coords.lng.toFixed(2))},${Number(coords.lat.toFixed(2))},14` : naverBase
  const kakaoHref = `https://map.kakao.com/link/search/${encodeURIComponent(query)}`

  const quoted = `‘${query || selected.keyword}’`

  return (
    <div className="screen-enter px-5 pb-[max(env(safe-area-inset-bottom),2rem)]">
      <PageHeader title="동물병원 찾기" backHref="/health" />

      <div className="mt-5">
        <p className="text-[12px] font-semibold tracking-[0.02em] text-primary/90">지도에서 찾기</p>
        <h1 className="mt-1.5 text-balance font-sans font-semibold text-[27px] leading-[1.38] tracking-[-0.025em] text-foreground">
          가까운 동물병원을
          <br />
          찾아보세요
        </h1>
        <p className="mt-3 text-pretty text-[14px] leading-relaxed text-muted-foreground">
          공공데이터에 등록된 가까운 동물병원을 확인하고, 지도 앱으로 상세 정보를 확인할 수 있어요.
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
          어떤 진료를 찾으세요?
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

      {hasLocation && isHospitalCategory ? (
        <section className="mt-5" aria-labelledby="hospital-results">
          <div className="flex items-end justify-between gap-2">
            <h2 id="hospital-results" className="text-[17px] font-bold tracking-[-0.02em] text-foreground">주변 동물병원</h2>
            {hospitalState==='ready' ? <span className="text-[12px] text-muted-foreground">{hospitals.length}곳 · {sortLabels[sort]}</span> : null}
          </div>
          <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
            {coords?`현재 위치 반경 약 ${filters.radiusKm}km, 거리는 대략적인 직선 거리예요.`:'입력한 지역의 등록 병원을 표시해요.'}
            {selected.id!=='vet'?' 상호명에 해당 키워드가 있는 후보만 보여요. 해당 진료와 운영시간은 병원에 직접 확인해 주세요.':''}
          </p>
          <div className="mt-3 space-y-3 rounded-[20px] border border-line bg-card p-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true"/>
              <input aria-label="병원명·주소 검색" placeholder="병원명 또는 주소 검색" value={filters.search} onChange={e=>setFilters(f=>({...f,search:e.target.value.slice(0,60)}))} className="h-11 w-full rounded-[13px] border border-line bg-background pl-9 pr-3 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20"/>
            </div>
            <div className={cn('grid gap-2',coords?'grid-cols-2':'grid-cols-1')}>
              <label className="flex min-w-0 flex-col gap-1 text-[12px] font-semibold text-muted-foreground">
                정렬
                <select aria-label="정렬" value={sort} onChange={e=>setFilters(f=>({...f,sort:e.target.value as HospitalSort}))} className="h-11 min-w-0 rounded-[12px] border border-line bg-background px-2.5 text-[13px] text-foreground">
                  <option value="distance" disabled={!coords}>가까운 순</option><option value="name">이름순 (가나다)</option><option value="region">주소순</option>
                </select>
              </label>
              {coords?<label className="flex min-w-0 flex-col gap-1 text-[12px] font-semibold text-muted-foreground">
                검색 반경
                <select aria-label="검색 반경" value={filters.radiusKm} onChange={e=>setFilters(f=>({...f,radiusKm:Number(e.target.value)}))} className="h-11 min-w-0 rounded-[12px] border border-line bg-background px-2.5 text-[13px] text-foreground">
                  {[3,5,10,15,30].map(km=><option key={km} value={km}>{km}km 이내</option>)}
                </select>
              </label>:null}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex min-h-10 items-center gap-2 text-[13px] text-foreground">
                <input type="checkbox" checked={filters.phoneOnly} onChange={e=>setFilters(f=>({...f,phoneOnly:e.target.checked}))} className="h-4 w-4 accent-primary"/> 전화 연결 가능한 병원만
              </label>
              <button type="button" onClick={()=>setFilters({...DEFAULT_HOSPITAL_FILTERS})} className="min-h-10 text-[12px] font-semibold text-primary">필터 초기화</button>
            </div>
          </div>
          {hospitalState==='loading' ? <p role="status" className="mt-3 text-[13px] text-muted-foreground">병원 정보를 불러오고 있어요.</p> : hospitalState==='error' ? (
            <div className="mt-3 rounded-[18px] border border-line bg-card p-4 text-[13px] text-muted-foreground">
              병원 정보를 불러오지 못했어요. 아래 지도 검색을 이용할 수 있어요.
              <Button size="sm" variant="outline" className="mt-2" onClick={()=>setHospitalRetry(n=>n+1)}>다시 시도</Button>
            </div>
          ) : hospitals.length===0 ? (
            <p className="mt-3 rounded-[18px] border border-dashed border-line p-4 text-[13px] text-muted-foreground">
              조건에 맞는 병원이 없어요. 검색 반경이나 필터를 변경하거나 아래 지도에서 추가 검색해 주세요.
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {hospitals.slice(0,showCount).map(hospital=>{ const phone=hospitalPhone(hospital.phone); return (
                <li key={hospital.name+hospital.address} className="rounded-[20px] border border-line bg-card p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="min-w-0 text-[15px] font-bold text-foreground">{hospital.name}</h3>
                    {hospital.distance!==null?<span className="shrink-0 rounded-full bg-sage-soft px-2 py-1 text-[12px] font-semibold text-primary">{hospital.distance<1?'약 1km 이내':`약 ${hospital.distance.toFixed(1)}km`}</span>:null}
                  </div>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">{hospital.address}</p>
                  <p className="mt-2 flex flex-wrap items-center gap-x-2 text-[13px] tabular-nums text-muted-foreground">
                    <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true"/>
                    {phone.display?<span className="font-medium text-foreground">{phone.display}</span>:<span>전화번호 미등록</span>}
                    {phone.display&&!phone.dial?<span className="text-[11px]">번호 확인 필요</span>:null}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {phone.dial ? (
                      <a aria-label={hospital.name+' 전화하기'} className="pressable inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[13px] bg-primary px-2 text-[13px] font-semibold text-primary-foreground" href={'tel:'+phone.dial} onClick={e=>{if(Capacitor.getPlatform()==='android'&&Capacitor.isPluginAvailable('HospitalDialer')){e.preventDefault();void dial(phone.dial!)}}}><Phone className="h-4 w-4" aria-hidden="true"/> 전화하기</a>
                    ) : <span aria-disabled="true" className="inline-flex min-h-11 items-center justify-center rounded-[13px] border border-line bg-background px-2 text-[12px] text-muted-foreground">전화 연결 불가</span>}
                    <a className="pressable inline-flex min-h-11 items-center justify-center gap-1 rounded-[13px] border border-line px-2 text-[13px] font-semibold text-primary" href={`https://map.naver.com/p/search/${encodeURIComponent(hospital.name+' '+hospital.address)}`} target="_blank" rel="noreferrer noopener">지도 보기 <ExternalLink className="h-3.5 w-3.5" aria-hidden="true"/></a>
                  </div>
                </li>
              )})}
            </ul>
          )}
          {hospitals.length>showCount && hospitalState==='ready' ? <Button variant="outline" className="mt-3 w-full" onClick={()=>setShowCount(n=>n+10)}>병원 더 보기</Button>:null}
          <p className="mt-2.5 text-[11px] leading-relaxed text-muted-foreground">출처: 행정안전부 지방행정인허가데이터 · {HOSPITAL_DATA_DATE} 갱신본. 영업 등록 상태이며 현재 진료 가능 여부는 보장하지 않아요. 지역 경계: 국토교통부 V-World(2023) 가공.</p>
        </section>
      ) : null}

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
