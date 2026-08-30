const rawBase = import.meta.env.VITE_API_BASE_URL ?? '';

// Render's fromService "host" property (see root render.yaml) may or may
// not include a scheme depending on how the Blueprint resolves it —
// normalize either way rather than betting on one, since a wrong guess
// here would silently break every request in production.
export const API_BASE_URL = rawBase && !/^https?:\/\//.test(rawBase) ? `https://${rawBase}` : rawBase;

let authToken: string | null = null;

/**
 * Called whenever Telegram's initData changes (see hooks/useSyncAuthToken)
 * so apiFetch can attach it to authenticated requests. A module-level
 * variable, not a parameter on every ObservationService method, so the
 * interface itself stays identical between the mock and real
 * implementations — see services/types.ts.
 */
export function setAuthToken(raw: string | null) {
  authToken = raw;
}

/**
 * Shared fetch wrapper: resolves against API_BASE_URL, attaches the
 * `Authorization: tma <raw>` header backend/src/middleware/telegramAuth.ts
 * expects when there's a token, and normalizes non-2xx responses into a
 * thrown Error instead of every call site checking `res.ok` itself.
 */
export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (authToken) headers.set('Authorization', `tma ${authToken}`);

  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}
