import type {
  AuthTokens,
  ProblemDetailsLike,
  SessionDetails,
  UserDetails,
} from "../types/api";

const configuredBase = import.meta.env.VITE_API_BASE_URL as string | undefined;
// Dev always calls the Vite origin. vite.config.ts proxies /API to the API,
// so Visual Studio's HTTPS redirect or IIS Express port cannot break the browser request.
export const API_BASE_URL = import.meta.env.DEV
  ? ""
  : (configuredBase ?? "http://localhost:5100").replace(/\/+$/, "");

const ACCESS_KEY = "madar.access-token";
const REFRESH_KEY = "madar.refresh-token";
const DEVICE_KEY = "madar.device-id";

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable in hardened browsers; the app remains usable for the session.
  }
}

function createDeviceId(): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  } catch {
    // fall through
  }
  return `device-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

let cachedDeviceId: string | null = null;

export const tokenStore = {
  getAccess: () => readStorage(ACCESS_KEY),
  getRefresh: () => readStorage(REFRESH_KEY),
  set(tokens: AuthTokens) {
    writeStorage(ACCESS_KEY, tokens.accessTokenHash);
    writeStorage(REFRESH_KEY, tokens.refreshTokenHash);
  },
  clear() {
    writeStorage(ACCESS_KEY, null);
    writeStorage(REFRESH_KEY, null);
  },
  deviceId(): string {
    if (cachedDeviceId) return cachedDeviceId;
    const existing = readStorage(DEVICE_KEY);
    if (existing) {
      cachedDeviceId = existing;
      return existing;
    }
    const generated = createDeviceId();
    writeStorage(DEVICE_KEY, generated);
    cachedDeviceId = generated;
    return generated;
  },
};

export class ApiError extends Error {
  readonly status: number;
  readonly details: string[];
  readonly traceId?: string;

  constructor(status: number, message: string, details: string[] = [], traceId?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
    this.traceId = traceId;
  }
}

const statusFallbacks: Record<number, string> = {
  400: "اطلاعات ارسال‌شده معتبر نیست.",
  401: "نشست شما معتبر نیست. دوباره وارد شوید.",
  403: "اجازه انجام این عملیات را ندارید.",
  404: "موردی با این شناسه پیدا نشد.",
  409: "این عملیات با وضعیت فعلی سازگار نیست.",
  500: "خطایی در سرور رخ داد. کمی بعد دوباره تلاش کنید.",
};

function parseError(status: number, payload: unknown): ApiError {
  const problem = (payload ?? {}) as ProblemDetailsLike;
  const details = problem.Errors ?? problem.errorMessages ?? [];
  const message = problem.detail?.trim() || details[0] || statusFallbacks[status] || "درخواست ناموفق بود.";
  return new ApiError(status, message, details.filter(Boolean), problem.traceId);
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return "خطای غیرمنتظره‌ای رخ داد.";
}

let sessionExpiredHandler: (() => void) | null = null;
export function setSessionExpiredHandler(handler: (() => void) | null) {
  sessionExpiredHandler = handler;
}

type QueryValue = string | number | boolean | null | undefined;

export type QueryParams = Record<string, QueryValue>;

interface RequestOptions {
  auth?: boolean;
  skipRefresh?: boolean;
  signal?: AbortSignal;
  query?: QueryParams;
}

let refreshInFlight: Promise<boolean> | null = null;

async function performRefresh(): Promise<boolean> {
  const refreshToken = tokenStore.getRefresh();
  if (!refreshToken) return false;

  try {
    const response = await fetch(`${API_BASE_URL}/API/Auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        deviceId: tokenStore.deviceId(),
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) return false;

    const tokens = (await response.json()) as AuthTokens;
    if (!tokens.accessTokenHash || !tokens.refreshTokenHash) return false;
    tokenStore.set(tokens);
    return true;
  } catch {
    return false;
  }
}

export function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = performRefresh().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

const NO_REFRESH_PATHS = new Set([
  "/API/Auth/login",
  "/API/Auth/signup",
  "/API/Auth/refresh",
  "/API/Auth/logout",
]);

function buildUrl(path: string, query?: QueryParams): string {
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

async function request<T>(
  method: string,
  path: string,
  body: unknown,
  options: RequestOptions,
  allowRetry: boolean,
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    deviceId: tokenStore.deviceId(),
  };

  const accessToken = tokenStore.getAccess();
  if (options.auth !== false && accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(0, "ارتباط با سرور برقرار نشد. اتصال شبکه یا اجرای API را بررسی کنید.");
  }

  if (response.status === 401 && allowRetry && !options.skipRefresh && options.auth !== false && !NO_REFRESH_PATHS.has(path)) {
    const refreshed = await refreshSession();
    if (refreshed) return request<T>(method, path, body, options, false);

    tokenStore.clear();
    sessionExpiredHandler?.();
    throw new ApiError(401, "نشست شما منقضی شده است. دوباره وارد شوید.");
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) throw parseError(response.status, payload);

  if (response.status === 204 || text === "") return undefined as T;

  return payload as T;
}

export const api = {
  get<T>(path: string, options: RequestOptions = {}) {
    return request<T>("GET", path, undefined, options, true);
  },
  post<T>(path: string, body?: unknown, options: RequestOptions = {}) {
    return request<T>("POST", path, body, options, true);
  },
  put<T>(path: string, body?: unknown, options: RequestOptions = {}) {
    return request<T>("PUT", path, body, options, true);
  },
  delete<T>(path: string, body?: unknown, options: RequestOptions = {}) {
    return request<T>("DELETE", path, body, options, true);
  },
};

export const authApi = {
  login(body: { mobileNumber: string; password: string }) {
    return api.post<AuthTokens>("/API/Auth/login", body, { auth: false });
  },
  signup(body: {
    mobileNumber: string;
    email: string;
    password: string;
    confirmPassword: string;
    firstName: string;
    lastName: string;
  }) {
    return api.post<AuthTokens>("/API/Auth/signup", body, { auth: false });
  },
  me() {
    return api.get<UserDetails>("/API/User/me");
  },
  updateMe(body: { email: string; firstName: string; lastName: string }) {
    return api.put<void>("/API/User/me", body);
  },
  changePassword(body: { oldPassword: string; newPassword: string; confirmPassword: string }) {
    return api.post<void>("/API/User/me/password", body);
  },
  deleteMe(body: { password: string }) {
    return api.delete<void>("/API/User/me", body);
  },
  sessions() {
    return api.get<SessionDetails[]>("/API/Auth/sessions");
  },
  revokeSession(deviceId: string) {
    return api.delete<void>(`/API/Auth/sessions/${encodeURIComponent(deviceId)}`);
  },
  revokeOtherSessions() {
    return api.post<void>("/API/Auth/sessions/revoke-others");
  },
  async logout() {
    try {
      await api.post<void>("/API/Auth/logout", undefined, { skipRefresh: true });
    } catch {
      // A revoked or expired token still ends the local session.
    }
  },
};
