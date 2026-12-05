import type { InventoryItem, LoginCredentials, User } from '@/types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '');

function readToken(): string | null {
  try {
    const stored = localStorage.getItem('pharma_auth');
    return stored ? JSON.parse(stored).token ?? null : null;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = readToken();
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error('Cannot reach the PharmaOps API. Check that the backend is running.');
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const detail = payload?.detail;
    throw new Error(typeof detail === 'string' ? detail : `API request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export async function loginWithApi(credentials: LoginCredentials): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export async function fetchInventory(params: { search?: string; low_stock?: boolean } = {}): Promise<InventoryItem[]> {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.low_stock) query.set('low_stock', 'true');
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return apiRequest<InventoryItem[]>(`/api/v1/inventory/${suffix}`);
}
