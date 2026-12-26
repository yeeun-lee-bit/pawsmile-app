// Adapted from global-source/lib/db.ts; separate database preserves both app schemas.
let connection: Promise<IDBDatabase> | null = null
function open() {
  if (!connection) connection = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('pawsmile-main', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('kv')
    request.onsuccess = () => {
      const db = request.result
      db.onclose = () => { connection = null }
      db.onversionchange = () => { db.close(); connection = null }
      resolve(db)
    }
    request.onerror = () => { connection = null; reject(request.error) }
  })
  return connection
}
async function run<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await open()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('kv', mode)
    const request = operation(tx.objectStore('kv'))
    tx.oncomplete = () => resolve(request.result as T)
    tx.onabort = () => reject(tx.error ?? new Error('Storage transaction aborted'))
    tx.onerror = () => reject(tx.error ?? new Error('Storage transaction failed'))
  })
}
export const loadState = () => run<unknown>('readonly', store => store.get('state'))
export const saveState = (data: unknown) => run<unknown>('readwrite', store => store.put(data, 'state'))

/** 이전 웹 버전이 쓰던 'pawsmile' 저장소를 읽기만 한다. 없으면 새로 만들지 않는다. */
export async function loadOldWebState(): Promise<unknown> {
  const known = await indexedDB.databases()
  if (!known.some((item) => item.name === 'pawsmile')) return undefined
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('pawsmile')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('kv')) { db.close(); resolve(undefined); return }
      const get = db.transaction('kv', 'readonly').objectStore('kv').get('state')
      get.onsuccess = () => { db.close(); resolve(get.result) }
      get.onerror = () => { db.close(); reject(get.error) }
    }
  })
}
