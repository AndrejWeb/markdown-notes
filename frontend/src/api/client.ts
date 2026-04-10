import type { User, Folder, Note, Tag, NoteFilters, PaginatedResponse, NoteStats } from '@/types';

const BASE = '/api';

// Transform MongoDB _id to id recursively
function normalizeId<T>(obj: T): T {
  if (obj === null || obj === undefined || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(normalizeId) as T;
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    if (key === '_id') {
      result['id'] = value;
    } else if (key === '__v') {
      continue;
    } else {
      result[key] = normalizeId(value);
    }
  }
  return result as T;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  const res = await fetch(`${BASE}${url}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (res.status === 401) {
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(body.message || `Request failed: ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  const json = await res.json();
  // Unwrap {success, data} wrapper and normalize _id → id
  const raw = json && typeof json === 'object' && 'success' in json && 'data' in json
    ? json.data
    : json;
  return normalizeId(raw) as T;
}

function buildQuery(params: Record<string, unknown>): string {
  const qs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');
  return qs ? `?${qs}` : '';
}

// Auth
export const auth = {
  login(email: string, password: string) {
    return request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },
  register(name: string, email: string, password: string) {
    return request<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },
  me() {
    return request<User>('/auth/me');
  },
  logout() {
    return request<void>('/auth/logout', { method: 'POST' });
  },
  updateProfile(data: Partial<Pick<User, 'name' | 'email'>>) {
    return request<User>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};

// Folders
export const folders = {
  list() {
    return request<Folder[]>('/folders');
  },
  tree() {
    return request<Folder[]>('/folders/tree');
  },
  create(data: { name: string; icon?: string; color?: string; parentId?: string | null }) {
    return request<Folder>('/folders', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  update(id: string, data: Partial<{ name: string; icon?: string; color?: string; parentId?: string | null }>) {
    return request<Folder>(`/folders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  delete(id: string) {
    return request<void>(`/folders/${id}`, { method: 'DELETE' });
  },
};

// Notes
export const notes = {
  list(filters?: NoteFilters) {
    const query = filters ? buildQuery(filters as Record<string, unknown>) : '';
    return request<PaginatedResponse<Note>>(`/notes${query}`);
  },
  get(id: string) {
    return request<Note>(`/notes/${id}`);
  },
  create(data: { title?: string; content?: string; folderId?: string | null }) {
    return request<Note>('/notes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  update(id: string, data: Partial<{ title: string; content: string; folderId: string | null }>) {
    return request<Note>(`/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  delete(id: string) {
    return request<Note>(`/notes/${id}`, { method: 'DELETE' });
  },
  restore(id: string) {
    return request<Note>(`/notes/${id}/restore`, { method: 'POST' });
  },
  permanentDelete(id: string) {
    return request<void>(`/notes/${id}/permanent`, { method: 'DELETE' });
  },
  duplicate(id: string) {
    return request<Note>(`/notes/${id}/duplicate`, { method: 'POST' });
  },
  move(id: string, folderId: string | null) {
    return request<Note>(`/notes/${id}/move`, {
      method: 'POST',
      body: JSON.stringify({ folderId }),
    });
  },
  togglePin(id: string) {
    return request<Note>(`/notes/${id}/pin`, { method: 'POST' });
  },
  toggleFavorite(id: string) {
    return request<Note>(`/notes/${id}/favorite`, { method: 'POST' });
  },
  emptyTrash() {
    return request<void>('/notes/trash/empty', { method: 'DELETE' });
  },
  stats() {
    return request<NoteStats>('/notes/stats');
  },
};

// Tags
export const tags = {
  list() {
    return request<Tag[]>('/tags');
  },
  create(data: { name: string; color: string }) {
    return request<Tag>('/tags', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  update(id: string, data: Partial<{ name: string; color: string }>) {
    return request<Tag>(`/tags/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  delete(id: string) {
    return request<void>(`/tags/${id}`, { method: 'DELETE' });
  },
  addToNote(noteId: string, tagId: string) {
    return request<void>(`/notes/${noteId}/tags`, {
      method: 'POST',
      body: JSON.stringify({ tagId }),
    });
  },
  removeFromNote(noteId: string, tagId: string) {
    return request<void>(`/notes/${noteId}/tags/${tagId}`, { method: 'DELETE' });
  },
};
