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
