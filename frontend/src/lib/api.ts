export type Role = 'ORGANIZER' | 'ADMIN';
export type EventStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface PublicEvent {
  id: number;
  title: string;
  description: string;
  startAt: string;
  endAt: string | null;
  location: string;
  category: string;
  organizerName: string;
  participate: string | null;
  dressCode: string | null;
  evLink: string | null;
  socialMedia: string | null;
  imageUrl: string | null;
}

export interface OwnedEvent extends PublicEvent {
  status: EventStatus;
  reviewNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminEvent extends OwnedEvent {
  submittedBy: { id: string; name: string; email: string };
}

export interface Page<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface FieldError {
  path: string;
  message: string;
}

export class ApiError extends Error {
  status: number;
  details: FieldError[];

  constructor(status: number, message: string, details: FieldError[] = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const TOKEN_KEY = 'univibe_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

type Query = Record<string, string | number | undefined>;

export async function api<T>(
  path: string,
  { query, headers, ...init }: RequestInit & { query?: Query } = {},
): Promise<T> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }
  const qs = params.toString();
  const token = tokenStore.get();

  const res = await fetch(`/api${path}${qs ? `?${qs}` : ''}`, {
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body.error ?? res.statusText, body.details);
  return body as T;
}