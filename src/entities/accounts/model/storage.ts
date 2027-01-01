import { initialLedger, type Ledger, type LedgerChange } from './ledger'

const STORE = 'ledger'
const KEY = 'current'
let connection: Promise<IDBDatabase> | undefined

function openDatabase(): Promise<IDBDatabase> {
  connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('budget-planner', 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => {
        db.close()
        connection = undefined
      }
      db.onclose = () => { connection = undefined }
      resolve(db)
    }
    request.onerror = () => reject(request.error)
  }).catch((error: unknown) => {
    connection = undefined
    throw error
  })
  return connection
}

/** Apply changes to the latest state in one IndexedDB transaction, including both sides of a transfer. */
export async function accessLedger(change?: LedgerChange): Promise<Ledger> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, change ? 'readwrite' : 'readonly')
    const store = transaction.objectStore(STORE)
    const read = store.get(KEY)
    let next: Ledger
    let failure: unknown
    read.onsuccess = () => {
      try {
        const current = (read.result as Ledger | undefined) ?? initialLedger
        next = change ? change(current) : current
        if (change) store.put(next, KEY)
      } catch (error) {
        failure = error
        transaction.abort()
      }
    }
    transaction.oncomplete = () => resolve(next)
    transaction.onabort = () => reject(failure ?? transaction.error)
  })
}
