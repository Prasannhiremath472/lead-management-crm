// HTTP client for the shared REST API (see /backend). The API speaks camelCase JSON; this app's types
// are snake_case, so keys are converted on the way in and out. Responses use the envelope
// { success, message, data, pagination? } - `data` is returned and ApiError is thrown otherwise.

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8888/api/v1').replace(/\/$/, '');
const TOKEN_KEY = 'infinity_technohub_token'; // shared with the customer app so one sign-in covers both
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

  /** Message suitable for the user, including per-field validation problems. */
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

const toSnake = (k: string) => k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const toCamel = (k: string) => k.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());

function convertKeys(value: unknown, fn: (k: string) => string): unknown {
  if (Array.isArray(value)) return value.map((v) => convertKeys(v, fn));
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(Object.entries(value as object).map(([k, v]) => [fn(k), convertKeys(v, fn)]));
  }
  return value;
}

/** Calls the API. Request bodies may use snake_case keys; the returned data uses snake_case keys. */
export async function api<T = any>(method: string, path: string, body?: unknown): Promise<T> {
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
      body: body !== undefined ? JSON.stringify(convertKeys(body, toCamel)) : undefined,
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
    if (res.status === 401 && token && !path.startsWith('/auth/login')) {
      tokenStore.clear();
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    throw new ApiError(json?.message || `Request failed (${res.status})`, res.status, json?.errorCode, json?.errors);
  }
  return (json ? convertKeys(json.data, toSnake) : undefined) as T;
}
