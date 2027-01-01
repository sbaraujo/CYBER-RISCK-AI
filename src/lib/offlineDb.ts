import { openDB, type IDBPDatabase } from 'idb';
import type { OfflineSyncItem } from '../types/domain';

const DB_NAME = 'sygma-cyberrisk-offline';
const DB_VERSION = 1;

interface OfflineSchema {
  syncQueue: {
    key: string;
    value: OfflineSyncItem;
  };
  cache: {
    key: string;
    value: { key: string; data: unknown; updatedAt: number };
  };
}

let dbPromise: Promise<IDBPDatabase<OfflineSchema>> | null = null;

function getOfflineDb() {
  if (!dbPromise) {
    dbPromise = openDB<OfflineSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('syncQueue')) {
          db.createObjectStore('syncQueue', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('cache')) {
          db.createObjectStore('cache', { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
}

export async function enqueueSyncItem(item: Omit<OfflineSyncItem, 'id' | 'createdAt' | 'retries' | 'status'>): Promise<OfflineSyncItem> {
  const db = await getOfflineDb();
  const full: OfflineSyncItem = {
    ...item,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    retries: 0,
    status: 'pending',
  };
  await db.put('syncQueue', full);
  return full;
}

export async function listSyncQueue(): Promise<OfflineSyncItem[]> {
  const db = await getOfflineDb();
  const items = await db.getAll('syncQueue');
  return items.sort((a, b) => a.createdAt - b.createdAt);
}

export async function removeSyncItem(id: string): Promise<void> {
  const db = await getOfflineDb();
  await db.delete('syncQueue', id);
}

export async function updateSyncItem(item: OfflineSyncItem): Promise<void> {
  const db = await getOfflineDb();
  await db.put('syncQueue', item);
}

export async function setCachedSnapshot(key: string, data: unknown): Promise<void> {
  const db = await getOfflineDb();
  await db.put('cache', { key, data, updatedAt: Date.now() });
}

export async function getCachedSnapshot<T>(key: string): Promise<T | null> {
  const db = await getOfflineDb();
  const entry = await db.get('cache', key);
  return entry ? (entry.data as T) : null;
}

export async function putSyncItem(item: OfflineSyncItem): Promise<OfflineSyncItem> {
  const db = await getOfflineDb();
  await db.put('syncQueue', item);
  return item;
}
