// Simplified WGS84 시군구 boundaries; source attribution in district-source.md.
// Encoded integer coordinates (longitude/latitude × 10,000), no device location leaves the app.
import dataset from './districts.json'
type District = [string, string[][]]
const districts = dataset as unknown as District[]
function decode(encoded: string): number[][] {
  let i = 0, x = 0, y = 0
  const read = () => {
    let n = 0, shift = 0, code: number
    do { code = encoded.charCodeAt(i++) - 63; n |= (code & 31) << shift; shift += 5 } while (code >= 32 && i < encoded.length)
    return n & 1 ? ~(n >> 1) : n >> 1
  }
  const ring: number[][] = []
  while (i < encoded.length) { x += read(); y += read(); ring.push([x,y]) }
  return ring
}
function contains(ring: number[][], x: number, y: number): boolean {
  let inside = false
  for (let i=0,j=ring.length-1;i<ring.length;j=i++) {
    const [ax,ay]=ring[i], [bx,by]=ring[j]
    if ((ay>y)!==(by>y) && x<(bx-ax)*(y-ay)/(by-ay)+ax) inside=!inside
  }
  return inside
}
export function districtForCoords(lat: number, lng: number): string | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat<32 || lat>39 || lng<124 || lng>132) return null
  const x=lng*10000, y=lat*10000
  for (const [name, polygons] of districts) {
    for (const [outer,...holes] of polygons) {
      if (contains(decode(outer),x,y) && !holes.some(hole=>contains(decode(hole),x,y))) return [...new Set(name.split(' '))].join(' ') // '세종특별자치시 세종특별자치시' 방지
    }
  }
  return null
}
