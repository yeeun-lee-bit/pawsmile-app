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
const nameFilters:Record<string,RegExp>={ dental:/치과|덴탈/i,eye:/안과/i,senior:/노령|노견/i,emergency:/24\s*(?:시|시간|h)|응급/i }
export function filterHospitals(rows:HospitalRow[],region:string,coords:{lat:number;lng:number}|null,category:string):Hospital[] {
  if (!region.trim() && !coords) return []
  if (!['vet','dental','eye','senior','emergency'].includes(category)) return []
  const terms=region.trim().split(/\s+/).filter(Boolean)
  const match=nameFilters[category]
  return rows.flatMap(([name,address,phone,lat,lng])=>{
    if(match&&!match.test(name))return []
    let distance:number|null=null
    if(coords && lat!==null && lng!==null){
      distance=distanceKm(coords.lat,coords.lng,lat,lng)
      if(distance>15)return []
    }else if(!terms.length || !terms.every(term=>address.includes(term)))return []
    return [{name,address,phone,distance}]
  }).sort((a,b)=>(a.distance??Infinity)-(b.distance??Infinity)||a.name.localeCompare(b.name,'ko'))
}
