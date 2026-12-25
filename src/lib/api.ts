const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9000/api/v1'
).replace(/\/$/, '');

export type ApiOptions = RequestInit & { auth?: boolean };

export async function api<T = any>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const isForm = typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (options.body && !isForm && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (options.auth !== false && typeof window !== 'undefined') {
    const token = localStorage.getItem('papaya_token');
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    cache: 'no-store',
  });
  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.message || payload?.error?.message || `Request failed (${response.status})`);
  }
  return payload as T;
}

export function saveSession(token: string, user: ApiUser) {
  localStorage.setItem('papaya_token', token);
  localStorage.setItem('papaya_user', JSON.stringify(user));
  window.dispatchEvent(new Event('papaya-session'));
}

export function clearSession() {
  localStorage.removeItem('papaya_token');
  localStorage.removeItem('papaya_user');
  window.dispatchEvent(new Event('papaya-session'));
}

export function getSessionUser(): ApiUser | null {
  try {
    const value = localStorage.getItem('papaya_user');
    return value ? JSON.parse(value) as ApiUser : null;
  } catch {
    return null;
  }
}

export interface ApiUser {
  _id: string;
  name: string;
  email: string;
  role?: string;
  photo?: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  image: string;
  category: string | { _id: string; name: string; slug: string };
  price: number;
  stock: number;
  slug: string;
  active?: boolean;
}

export const money = (value = 0) => `EGP ${Number(value).toLocaleString('en-EG', { maximumFractionDigits: 2 })}`;
export const formatDate = (value?: string) => value ? new Date(value).toLocaleDateString('en-EG', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
