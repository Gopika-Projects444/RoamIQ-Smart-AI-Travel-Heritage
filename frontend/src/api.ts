import { AuthUser } from './types';

const API_BASE = '/api';

export function getAdminToken(): string | null {
  return localStorage.getItem('tourism_admin_token');
}

export function setAdminToken(token: string) {
  localStorage.setItem('tourism_admin_token', token);
}

export function clearAdminToken() {
  localStorage.removeItem('tourism_admin_token');
}

export function getUserToken(): string | null {
  return localStorage.getItem('tourism_user_token');
}

export function setUserSession(token: string, user: AuthUser) {
  localStorage.setItem('tourism_user_token', token);
  localStorage.setItem('tourism_user_info', JSON.stringify(user));
  window.dispatchEvent(new Event('tourism-auth-change'));
}

export function getStoredUser(): AuthUser | null {
  const raw = localStorage.getItem('tourism_user_info');
  if (!raw || !getUserToken()) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function clearUserSession() {
  localStorage.removeItem('tourism_user_token');
  localStorage.removeItem('tourism_user_info');
  window.dispatchEvent(new Event('tourism-auth-change'));
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  auth: boolean | 'admin' | 'user' = false
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (auth === true || auth === 'admin') {
    const token = getAdminToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  } else if (auth === 'user') {
    const token = getUserToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'API request failed');
  }
  return res.json();
}
