const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

let tokenGetter: () => string | null = () => localStorage.getItem('karyakram_token');

export function setTokenGetter(fn: () => string | null): void {
  tokenGetter = fn;
}

export function resolveAssetUrl(url?: string | null): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  if (API_BASE_URL.startsWith('http')) {
    const origin = API_BASE_URL.replace(/\/api\/?$/, '');
    return `${origin}${url.startsWith('/') ? '' : '/'}${url}`;
  }
  return url;
}

interface Envelope<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = tokenGetter();
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const payload = (await response.json().catch(() => ({}))) as Envelope<T>;

  if (!response.ok || !payload.success) {
    throw new ApiClientError(
      response.status,
      payload.error?.code || 'REQUEST_FAILED',
      payload.error?.message || `Request failed with status ${response.status}`,
      payload.error?.details,
    );
  }

  return payload.data as T;
}

export async function uploadImage(endpoint: '/uploads/banner' | '/uploads/avatar', file: File): Promise<string> {
  const token = tokenGetter();
  const formData = new FormData();
  formData.append('file', file);

  const headers = new Headers();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    headers,
    body: formData,
  });

  const payload = (await response.json().catch(() => ({}))) as Envelope<{ url: string }>;
  if (!response.ok || !payload.success || !payload.data) {
    throw new ApiClientError(
      response.status,
      payload.error?.code || 'UPLOAD_FAILED',
      payload.error?.message || 'Image upload failed',
    );
  }

  return payload.data.url;
}
