export type HospitalRow = [string, string, string, number | null, number | null]
export type Hospital = { name: string; address: string; phone: string; distance: number | null }
export const HOSPITAL_DATA_DATE = '2026-12-25'
let pending: Promise<HospitalRow[]> | null = null
export function loadHospitals(): Promise<HospitalRow[]> {
  if (!pending) pending = Promise.all(Array.from({ length: 8 }, (_, i) =>
    fetch(`/data/hospitals-${i}.json`).then(response => {
      if (!response.ok) throw new Error('Hospital dataset unavailable')
      return response.json() as Promise<HospitalRow[]>
    })
  )).then(pages => pages.flat()).catch(error => { pending = null; throw error })
  return pending
}
function distanceKm(lat1:number,lng1:number,lat2:number,lng2:number) {
  const rad=(n:number)=>n*Math.PI/180
  const dlat=rad(lat2-lat1), dlng=rad(lng2-lng1)
  const a=Math.sin(dlat/2)**2+Math.cos(rad(lat1))*Math.cos(rad(lat2))*Math.sin(dlng/2)**2
  return 6371*2*Math.asin(Math.min(1,Math.sqrt(a)))
}
const nameFilters:Record<string,RegExp>={ dental:/치과|덴탈/i,eye:/안과/i,emergency:/24\s*(?:시|시간|h)|응급/i }
export type HospitalSort = 'distance' | 'name' | 'region'
export type HospitalFilters = { sort: HospitalSort; radiusKm: number; search: string; phoneOnly: boolean }
export const DEFAULT_HOSPITAL_FILTERS: HospitalFilters = {sort:'distance',radiusKm:15,search:'',phoneOnly:false}

// Never guess an unregistered area code. Only complete domestic numbers are dialable.
export function hospitalPhone(phone:string):{display:string;dial:string|null} {
  const digits=phone.replace(/\D/g,'')
  if (!digits) return {display:'',dial:null}
  const seoul=digits.match(/^(02)(\d{3,4})(\d{4})$/)
  const other=digits.match(/^(0(?:3[1-3]|4[1-4]|5[1-5]|6[1-4]|10|70))(\d{3,4})(\d{4})$/)
  const national=digits.match(/^((?:15|16|18)\d{2})(\d{4})$/)
  const full=seoul||other||national
  if(full) return {display:full.slice(1).join('-'),dial:digits}
  const local=digits.match(/^(\d{3,4})(\d{4})$/)
  return {display:local?local.slice(1).join('-'):phone,dial:null}
}
// 병원 자료는 2026년 현재 행정구역 이름을 쓰지만, 이용자와 위치 경계 자료(2023년)는 예전 이름이나 줄임말을 쓴다.
const MERGED='전남광주통합특별시'
const GWANGJU_GU=['동구','서구','남구','북구','광산구']
const PROVINCES:[RegExp,string][]=[
  [/^서울(특별)?시?$/,'서울특별시'],[/^부산(광역)?시?$/,'부산광역시'],[/^대구(광역)?시?$/,'대구광역시'],[/^인천(광역)?시?$/,'인천광역시'],
  [/^대전(광역)?시?$/,'대전광역시'],[/^울산(광역)?시?$/,'울산광역시'],[/^세종(특별자치)?시?$/,'세종특별자치시'],[/^경기도?$/,'경기도'],
  [/^강원(특별자치)?도?$/,'강원특별자치도'],[/^(충북|충청북도)$/,'충청북도'],[/^(충남|충청남도)$/,'충청남도'],[/^(전북|전라북도|전북특별자치도)$/,'전북특별자치도'],
  [/^(경북|경상북도)$/,'경상북도'],[/^(경남|경상남도)$/,'경상남도'],[/^제주(특별자치)?도?$/,'제주특별자치도'],
]
const INCHEON:Record<string,string[]>={ 서구:['서해구','검단구'],동구:['제물포구'],중구:['제물포구','영종구'] }
function inRegion(address:string,term:string):boolean {
  const parts=address.split(/[\s,()]+/)
  const gwangju=parts[0]===MERGED&&GWANGJU_GU.includes(parts[1])
  if(term==='광주광역시')return gwangju
  if(term==='광주'||term==='광주시')return gwangju||parts[1]==='광주시'
  if(term==='전남'||term==='전라남도')return parts[0]===MERGED&&!gwangju
  const province=PROVINCES.find(([pattern])=>pattern.test(term))
  if(province)return parts[0]===province[1]
  // '동구'가 '남동구'에 걸리지 않도록 시·군·구는 이름 전체가 같아야 한다.
  if(/[시군구]$/.test(term)&&term.length>1)return parts.includes(term)||(parts[0]==='인천광역시'&&(INCHEON[term]??[]).includes(parts[1]))
  return address.includes(term)
}
export function filterHospitals(rows:HospitalRow[],region:string,coords:{lat:number;lng:number}|null,category:string,filters:HospitalFilters=DEFAULT_HOSPITAL_FILTERS):Hospital[] {
  if (!region.trim() && !coords) return []
  if (!['vet','dental','eye','emergency'].includes(category)) return []
  const terms=region.trim().split(/\s+/).filter(Boolean)
  const words=filters.search.toLocaleLowerCase('ko').trim().split(/\s+/).filter(Boolean)
  const match=nameFilters[category]
  const sort=filters.sort==='distance'&&!coords?'name':filters.sort
  return rows.flatMap(([name,address,phone,lat,lng])=>{
    if(match&&!match.test(name))return []
    if(!words.every(word=>(name+' '+address).toLocaleLowerCase('ko').includes(word)))return []
    if(filters.phoneOnly&&!hospitalPhone(phone).dial)return []
    let distance:number|null=null
    if(coords){
      if(lat===null||lng===null)return []
      distance=distanceKm(coords.lat,coords.lng,lat,lng)
      if(distance>filters.radiusKm)return []
    }else if(!terms.length || !terms.every(term=>inRegion(address,term)))return []
    return [{name,address,phone,distance}]
  }).sort((a,b)=>{
    const first=sort==='distance'?(a.distance??Infinity)-(b.distance??Infinity):sort==='region'?a.address.localeCompare(b.address,'ko'):a.name.localeCompare(b.name,'ko')
    return first||a.name.localeCompare(b.name,'ko')||a.address.localeCompare(b.address,'ko')
  })
}
