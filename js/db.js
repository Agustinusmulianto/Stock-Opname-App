import { DB_CONFIG, DEFAULT_ASSETS } from './config.js';

let dbInstance = null;

export function initDatabase() {
    return new Promise((resolve, reject) => {
        if (dbInstance) {
            resolve(dbInstance);
            return;
        }

        const request = indexedDB.open(DB_CONFIG.NAME, DB_CONFIG.VERSION);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;

            if (!db.objectStoreNames.contains(DB_CONFIG.STORES.ASSETS)) {
                const assetStore = db.createObjectStore(DB_CONFIG.STORES.ASSETS, { keyPath: 'id' });
                assetStore.createIndex('code', 'code', { unique: true });
                assetStore.createIndex('status', 'status', { unique: false });
            }

            if (!db.objectStoreNames.contains(DB_CONFIG.STORES.LOGS)) {
                db.createObjectStore(DB_CONFIG.STORES.LOGS, { keyPath: 'id', autoIncrement: true });
            }
        };

        request.onsuccess = async (event) => {
            dbInstance = event.target.result;
            await seedInitialDataIfEmpty();
            resolve(dbInstance);
        };

        request.onerror = (event) => {
            reject(event.target.error);
        };
    });
}

async function seedInitialDataIfEmpty() {
    const existing = await getAllAssets();
    if (existing.length === 0) {
        for (const item of DEFAULT_ASSETS) {
            await saveAsset(item);
        }
    }
}

export function getAllAssets() {
    return new Promise((resolve, reject) => {
        const tx = dbInstance.transaction(DB_CONFIG.STORES.ASSETS, 'readonly');
        const store = tx.objectStore(DB_CONFIG.STORES.ASSETS);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
    });
}

export function saveAsset(asset) {
    return new Promise((resolve, reject) => {
        const tx = dbInstance.transaction(DB_CONFIG.STORES.ASSETS, 'readwrite');
        const store = tx.objectStore(DB_CONFIG.STORES.ASSETS);
        const req = store.put(asset);
        req.onsuccess = () => resolve(asset);
        req.onerror = () => reject(req.error);
    });
}

export function clearAllAssets() {
    return new Promise((resolve, reject) => {
        const tx = dbInstance.transaction(DB_CONFIG.STORES.ASSETS, 'readwrite');
        const store = tx.objectStore(DB_CONFIG.STORES.ASSETS);
        const req = store.clear();
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
    });
}

export function deleteAssetById(id) {
    return new Promise((resolve, reject) => {
        const tx = dbInstance.transaction(DB_CONFIG.STORES.ASSETS, 'readwrite');
        const store = tx.objectStore(DB_CONFIG.STORES.ASSETS);
        const req = store.delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
    });
}

export function addScanLog(logEntry) {
    return new Promise((resolve, reject) => {
        const tx = dbInstance.transaction(DB_CONFIG.STORES.LOGS, 'readwrite');
        const store = tx.objectStore(DB_CONFIG.STORES.LOGS);
        const req = store.add(logEntry);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
    });
}

export function getRecentLogs(limit = 25) {
    return new Promise((resolve, reject) => {
        const tx = dbInstance.transaction(DB_CONFIG.STORES.LOGS, 'readonly');
        const store = tx.objectStore(DB_CONFIG.STORES.LOGS);
        const req = store.getAll();
        req.onsuccess = () => {
            const list = req.result || [];
            resolve(list.reverse().slice(0, limit));
        };
        req.onerror = () => reject(req.error);
    });
}

export function clearScanLogs() {
    return new Promise((resolve, reject) => {
        const tx = dbInstance.transaction(DB_CONFIG.STORES.LOGS, 'readwrite');
        const store = tx.objectStore(DB_CONFIG.STORES.LOGS);
        const req = store.clear();
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
    });
}