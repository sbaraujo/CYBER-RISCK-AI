import type { Locale, ModuleId, Role } from '../types/domain';
import type { AuthState } from './rbac';

/**
 * Infrastructure-agnostic provider contracts.
 * Allows running SYGMA CYBERRISK AI on Firebase Cloud (default adapter)
 * or swapping in PostgreSQL / OIDC / S3 / Local Ollama adapters for
 * private cloud, hybrid, or on-premises deployments.
 */

export interface AuthSession {
  state: AuthState;
  uid: string | null;
  email: string | null;
  displayName: string | null;
  emailVerified: boolean;
  orgId: string | null;
  role: Role | null;
}

export interface AuthProvider {
  readonly id: 'firebase' | 'oidc' | 'local';
  getSession(): Promise<AuthSession>;
  signIn(): Promise<AuthSession>;
  signOut(): Promise<void>;
  getAccessToken(): Promise<string | null>;
}

export interface DatabaseProvider {
  readonly id: 'firestore' | 'postgresql' | 'memory';
  list<T extends { id: string }>(orgId: string, collection: string, limit?: number): Promise<T[]>;
  get<T extends { id: string }>(orgId: string, collection: string, docId: string): Promise<T | null>;
  upsert<T extends { id: string }>(orgId: string, collection: string, item: T, actorUid: string): Promise<T>;
  remove(orgId: string, collection: string, docId: string, actorUid: string): Promise<void>;
}

export interface StorageProvider {
  readonly id: 'firebase_storage' | 's3_minio' | 'local_fs';
  putObject(orgId: string, key: string, bytes: Uint8Array, contentType: string): Promise<{ key: string; url: string }>;
  deleteObject(orgId: string, key: string): Promise<void>;
}

export interface AIProviderRequest {
  agentId: string;
  message: string;
  locale: Locale;
  orgId?: string;
  contextChunks: { source: string; section: string; content: string }[];
  history: { role: 'user' | 'assistant'; text: string }[];
  orgSummary?: string;
}

export interface AIProviderResponse {
  reply: string;
  sourcesUsed: string[];
  disclaimer: string;
}

export interface AIProvider {
  readonly id: 'gemini' | 'ollama_local' | 'disabled';
  chat(req: AIProviderRequest): Promise<AIProviderResponse>;
}

export interface NotificationProvider {
  readonly id: 'in_app' | 'webhook' | 'email_smtp';
  send(orgId: string, title: string, body: string, severity: 'INFO' | 'WARNING' | 'CRITICAL'): Promise<void>;
}

export interface ThreatSourceStatus {
  id: 'cisa_kev' | 'nvd' | 'first_epss' | 'mitre_attack' | 'cert_br' | 'cert_pt';
  name: string;
  status: 'OK' | 'DEGRADED' | 'OFFLINE' | 'REFERENCE_ONLY';
  lastFetchedAt: string | null;
  itemCount: number;
  url: string;
  note?: string;
}

export interface ThreatIntelEntry {
  id: string;
  cveId: string;
  title: string;
  vendor: string;
  product: string;
  description: string;
  source: string;
  sourceUrl: string;
  publishedAt: string | null;
  fetchedAt: string;
  cvss: number | null;
  epss: number | null;
  kev: boolean;
  ransomwareCampaign: boolean;
}

export type CorrelationStatus =
  | 'CONFIRMADO'
  | 'PROVÁVEL'
  | 'NÃO CORRELACIONADO'
  | 'INFORMAÇÃO INSUFICIENTE';

export interface ThreatCorrelationResult {
  cveId: string;
  assetId: string;
  assetName: string;
  status: CorrelationStatus;
  confidencePercent: number;
  matchedTokens: string[];
  rationale: string;
}

export interface ThreatIntelligenceProvider {
  readonly id: 'sygma_live_feeds' | 'offline_bundle';
  fetchFeed(): Promise<{
    fetchedAt: string;
    sources: ThreatSourceStatus[];
    items: ThreatIntelEntry[];
    cached: boolean;
  }>;
}

export interface ModuleCapability {
  moduleId: ModuleId;
  requiresCloud: boolean;
  supportsOfflineRead: boolean;
  supportsOfflineWrite: boolean;
  simulationOnly?: boolean;
}
