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
    }else if(!terms.length || !terms.every(term=>address.includes(term)))return []
    return [{name,address,phone,distance}]
  }).sort((a,b)=>{
    const first=sort==='distance'?(a.distance??Infinity)-(b.distance??Infinity):sort==='region'?a.address.localeCompare(b.address,'ko'):a.name.localeCompare(b.name,'ko')
    return first||a.name.localeCompare(b.name,'ko')||a.address.localeCompare(b.address,'ko')
  })
}
