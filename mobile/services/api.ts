import { Platform } from 'react-native';
import Constants from 'expo-constants';

const FALLBACK_LAN_IP = '10.92.215.240';
const BACKEND_PORT = '5000';

function getExpoHost(): string | null {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
    (Constants as any).manifest?.debuggerHost ||
    null;

  if (!hostUri || typeof hostUri !== 'string') return null;

  // hostUri format usually looks like "10.92.215.240:8081" or "localhost:8081"
  const cleanHost = hostUri.replace(/^[a-zA-Z]+:\/\//, '').split('/')[0].split(':')[0];
  return cleanHost || null;
}

function resolveApiBase(): string {
  // 1. Explicit env variable set asel tar to vapra
  if (process.env.EXPO_PUBLIC_API_BASE) {
    return process.env.EXPO_PUBLIC_API_BASE.replace(/\/+$/, '');
  }

  // 2. Expo ne dilela live PC host/IP automatically ghya (IP badallyavar pan chalel)
  const expoHost = getExpoHost();
  if (expoHost) {
    const resolvedHost = expoHost === 'localhost' && Platform.OS === 'android' ? '10.0.2.2' : expoHost;
    return `http://${resolvedHost}:${BACKEND_PORT}/api`;
  }

  // 3. Fallback default
  if (Platform.OS === 'android') {
    return `http://${FALLBACK_LAN_IP}:${BACKEND_PORT}/api`;
  }

  return `http://localhost:${BACKEND_PORT}/api`;
}

export const API_BASE = resolveApiBase();

let authToken: string | null = null;

export function setToken(token: string | null) {
  authToken = token;
}

export function getToken(): string | null {
  return authToken;
}

export interface ApiRequestOptions extends RequestInit {
  timeoutMs?: number;
}

export async function apiFetch<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { timeoutMs = 15000, ...fetchOptions } = options;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const isFormData = typeof FormData !== 'undefined' && fetchOptions.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(fetchOptions.headers as Record<string, string> | undefined),
  };

  if (authToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE}${normalizedPath}`, {
      ...fetchOptions,
      headers,
      signal: fetchOptions.signal ?? controller.signal,
    });

    const rawText = await res.text();
    let data: any = null;

    if (rawText) {
      try {
        data = JSON.parse(rawText);
      } catch {
        data = { error: rawText };
      }
    }

    if (!res.ok) {
      throw new Error(data?.error || data?.message || `Request failed (${res.status})`);
    }

    return data as T;
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new Error(`Request timeout (${API_BASE})`);
    }
    if (err?.message === 'Network request failed') {
      throw new Error(`Cannot reach backend at ${API_BASE}. Check Wi-Fi/hotspot and firewall.`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  get: <T>(path: string, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiFetch<T>(path, {
      ...options,
      method: 'POST',
      body: body instanceof FormData || typeof body === 'string' ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiFetch<T>(path, {
      ...options,
      method: 'PUT',
      body: body instanceof FormData || typeof body === 'string' ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiFetch<T>(path, {
      ...options,
      method: 'PATCH',
      body: body instanceof FormData || typeof body === 'string' ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, method: 'DELETE' }),
};