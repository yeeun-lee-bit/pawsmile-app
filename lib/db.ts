// 연결을 한 번만 열어 재사용합니다. 저장할 때마다 새로 열면 저장 직후 화면을 닫거나
// 새로고침할 때 마지막 기록이 빠질 수 있습니다.
let connection: Promise<IDBDatabase> | null = null

function open() {
  connection ??= new Promise<IDBDatabase>((ok, no) => {
    const r = indexedDB.open('pawsmile', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('kv')
    r.onsuccess = () => {
      const db = r.result
      // iOS Safari 등에서 연결이 끊기면 다음 저장 때 다시 엽니다.
      db.onclose = () => { connection = null }
      db.onversionchange = () => { db.close(); connection = null }
      ok(db)
    }
    r.onerror = () => { connection = null; no(r.error) }
  })
  return connection
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest, retry = true): Promise<T> {
  const db = await open()
  let tx: IDBTransaction
  try {
    tx = db.transaction('kv', mode)
  } catch (error) {
    connection = null
    if (retry) return run<T>(mode, fn, false)
    throw error
  }
  return new Promise((ok, no) => {
    const r = fn(tx.objectStore('kv'))
    // 응답을 기다리지 않고 바로 확정해, 화면이 닫히기 직전의 저장도 반영되게 합니다.
    tx.commit?.()
    tx.oncomplete = () => ok(r.result as T)
    tx.onabort = () => no(tx.error)
  })
}
export const loadState = <T>() => run<T | undefined>('readonly', (s) => s.get('state'))
export const saveState = (v: unknown) => run<void>('readwrite', (s) => s.put(v, 'state'))
