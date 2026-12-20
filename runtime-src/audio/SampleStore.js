const DATABASE_NAME = 'pulvis-samples-v1';
const STORE_NAME = 'samples';

function requestResult(request) {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('IndexedDB request failed.'));
    });
}

function transactionDone(transaction) {
    return new Promise((resolve, reject) => {
        transaction.oncomplete = resolve;
        transaction.onabort = transaction.onerror = () => reject(transaction.error || new Error('IndexedDB transaction failed.'));
    });
}

export async function sha256Hex(bytes) {
    const subtle = globalThis.crypto?.subtle;
    if (!subtle) throw new Error('Secure SHA-256 is unavailable in this browser.');
    const digest = await subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

export class PulvisSampleStore {
    constructor(indexedDB = globalThis.indexedDB) {
        this.indexedDB = indexedDB;
        this.database = null;
    }

    async open() {
        if (!this.indexedDB) throw new Error('Persistent browser storage is unavailable.');
        if (this.database) return this.database;
        const request = this.indexedDB.open(DATABASE_NAME, 1);
        request.onupgradeneeded = () => {
            const database = request.result;
            if (!database.objectStoreNames.contains(STORE_NAME)) {
                database.createObjectStore(STORE_NAME, { keyPath: 'hash' });
            }
        };
        this.database = await requestResult(request);
        return this.database;
    }

    async save(hash, bytes) {
        const database = await this.open();
        const transaction = database.transaction(STORE_NAME, 'readwrite');
        transaction.objectStore(STORE_NAME).put({ hash, bytes: bytes.slice().buffer });
        await transactionDone(transaction);
    }

    async load(hash) {
        const database = await this.open();
        const transaction = database.transaction(STORE_NAME, 'readonly');
        const record = await requestResult(transaction.objectStore(STORE_NAME).get(hash));
        await transactionDone(transaction);
        return record?.bytes ? new Uint8Array(record.bytes) : null;
    }
}
