// Thin HTTP client for the shared REST API (see /backend). Responses use the envelope
// { success, message, data, pagination? }; this returns `data` and throws ApiError otherwise.

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8888/api/v1').replace(/\/$/, '');
const TOKEN_KEY = 'infinity_technohub_token';
const REQUEST_TIMEOUT_MS = 20000;

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: { field: string; message: string }[];

  constructor(message: string, status: number, code?: string, details?: { field: string; message: string }[]) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  /** Message suitable for showing to the user, including per-field validation problems. */
  get friendlyMessage(): string {
    if (this.details && this.details.length > 0) {
      return this.details.map((d) => `${d.field}: ${d.message}`).join('; ');
    }
    return this.message;
  }
}

export const tokenStore = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const AUTH_EXPIRED_EVENT = 'auth:expired';

export async function api<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const token = tokenStore.get();

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    const aborted = (err as Error).name === 'AbortError';
    throw new ApiError(aborted ? 'The server took too long to respond' : 'Unable to reach the server', 0, 'NETWORK_ERROR');
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 204) return undefined as T;

  let json: any = null;
  try {
    json = await res.json();
  } catch {
    /* non-JSON response */
  }

  if (!res.ok || (json && json.success === false)) {
    // An expired/invalid session on a protected call: drop the token and let the app redirect to login.
    if (res.status === 401 && token && !path.startsWith('/auth/login')) {
      tokenStore.clear();
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    throw new ApiError(json?.message || `Request failed (${res.status})`, res.status, json?.errorCode, json?.errors);
  }
  return (json ? json.data : undefined) as T;
}
