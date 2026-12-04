import { useEffect } from 'react';
import { clearApiCache } from '../../services/api';

/**
 * Shared authenticated CMS mutation helper.
 * Throws descriptive errors on non-2xx responses and immediately invalidates client API caches.
 */
export async function saveCmsJson(authFetch, url, method, payload) {
  const res = await authFetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok || data?.success === false) {
    throw new Error(data?.message || data?.error || `Save failed (HTTP ${res.status})`);
  }

  clearApiCache();
  return data;
}

export function isValidUrlOrEmpty(rawUrl, allowRelative = false) {
  if (!rawUrl || !String(rawUrl).trim()) return true;
  const trimmed = String(rawUrl).trim();
  if (trimmed === '#' || trimmed.toLowerCase().startsWith('javascript:')) return false;
  if (allowRelative && (trimmed.startsWith('/') || trimmed.startsWith('data:image/'))) return true;
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function useUnsavedChangesWarning(isDirty) {
  useEffect(() => {
    if (!isDirty) return undefined;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);
}
