import { openDB, type IDBPDatabase } from 'idb';
import type { OfflineSyncItem, SyncStatus } from '../types/domain';

const DB_NAME = 'sygma-cyberrisk-offline';
const DB_VERSION = 2;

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

export interface EnqueueOperationInput {
  orgId: string;
  collection: string;
  docId: string;
  operation: 'create' | 'update' | 'delete';
  payload: Record<string, unknown>;
  baseUpdatedAt?: string;
  localLabel?: string;
  userId?: string;
}

/**
 * Normalize legacy v1 queue records so upgrades never lose pending offline work.
 */
function normalizeItem(raw: Partial<OfflineSyncItem> & { id: string; orgId: string; docId: string; collection: string }): OfflineSyncItem {
  const op = raw.operation || 'update';
  const opType = raw.operationType || (op.toUpperCase() as 'CREATE' | 'UPDATE' | 'DELETE');
  const status: SyncStatus = raw.synchronizationStatus || raw.status || 'pending';
  const ts = typeof raw.createdAt === 'number' ? raw.createdAt : Date.now();
  return {
    id: raw.id,
    operationId: raw.operationId || raw.id,
    orgId: raw.orgId,
    tenantId: raw.tenantId || raw.orgId,
    collection: raw.collection,
    docId: raw.docId,
    entityId: raw.entityId || raw.docId,
    operation: op,
    operationType: opType,
    payload: raw.payload || {},
    createdAt: ts,
    timestamp: raw.timestamp || new Date(ts).toISOString(),
    userId: raw.userId,
    baseVersion: raw.baseVersion || raw.baseUpdatedAt,
    retries: raw.retries ?? raw.retryCount ?? 0,
    retryCount: raw.retryCount ?? raw.retries ?? 0,
    status,
    synchronizationStatus: status,
    error: raw.error,
    baseUpdatedAt: raw.baseUpdatedAt,
    serverUpdatedAt: raw.serverUpdatedAt,
    serverPayload: raw.serverPayload,
    conflictReason: raw.conflictReason,
    localLabel: raw.localLabel,
  };
}

export async function enqueueSyncItem(item: EnqueueOperationInput): Promise<OfflineSyncItem> {
  const db = await getOfflineDb();
  const id = crypto.randomUUID();
  const now = Date.now();
  const full = normalizeItem({
    ...item,
    id,
    operationId: id,
    tenantId: item.orgId,
    entityId: item.docId,
    operationType: item.operation.toUpperCase() as 'CREATE' | 'UPDATE' | 'DELETE',
    createdAt: now,
    timestamp: new Date(now).toISOString(),
    baseVersion: item.baseUpdatedAt,
    retries: 0,
    retryCount: 0,
    status: 'pending',
    synchronizationStatus: 'pending',
  });
  await db.put('syncQueue', full);
  return full;
}

export async function listSyncQueue(): Promise<OfflineSyncItem[]> {
  const db = await getOfflineDb();
  const items = await db.getAll('syncQueue');
  return items.map((i) => normalizeItem(i)).sort((a, b) => a.createdAt - b.createdAt);
}

export async function removeSyncItem(id: string): Promise<void> {
  const db = await getOfflineDb();
  await db.delete('syncQueue', id);
}

export async function updateSyncItem(item: OfflineSyncItem): Promise<void> {
  const db = await getOfflineDb();
  const synced = normalizeItem({
    ...item,
    retryCount: item.retryCount ?? item.retries,
    retries: item.retries ?? item.retryCount,
    synchronizationStatus: item.status,
  });
  await db.put('syncQueue', synced);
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
  const normalized = normalizeItem(item);
  await db.put('syncQueue', normalized);
  return normalized;
}
