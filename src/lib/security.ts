/**
 * Pure input validation, URL allowlisting, CSV neutralization, and prompt-boundary
 * sanitization helpers shared between frontend, backend, and automated tests.
 */

const SAFE_DOC_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

export function isValidEntityId(id: unknown): id is string {
  return typeof id === 'string' && SAFE_DOC_ID_RE.test(id);
}

/**
 * Strip untrusted delimiter tags so user documents cannot escape XML prompt boundaries.
 */
export function sanitizePromptReference(raw: string): string {
  return String(raw ?? '')
    .replace(/<\/?\s*(reference_data|user_query|system|instructions|assistant|developer)[^>]*>/gi, '[REDACTED_TAG]')
    .replace(/\u0000/g, '')
    .trim();
}

/**
 * Validate external URLs for UI links and backend connectors (blocks javascript:, data:, file:, private IPs).
 */
export function isSafeExternalUrl(rawUrl: string, allowedHosts?: readonly string[]): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    // Block loopback, link-local metadata, and RFC1918 private addresses
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host === '169.254.169.254' ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    if (allowedHosts && allowedHosts.length > 0) {
      return allowedHosts.includes(host);
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Neutralize spreadsheet formula injection when exporting user-controlled CSV cells.
 */
export function neutralizeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const trimmed = str.replace(/\r?\n/g, ' ');
  const dangerous = /^[=+\-@\t\r]/.test(trimmed);
  const safe = dangerous ? `'${trimmed}` : trimmed;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * Ensure object keys contain no Mongo/NoSQL operator injections or prototype pollution keys.
 */
export function stripDangerousObjectKeys<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const blocked = new Set(['__proto__', 'constructor', 'prototype']);
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (blocked.has(k) || k.startsWith('$')) continue;
    out[k] = v;
  }
  return out;
}
