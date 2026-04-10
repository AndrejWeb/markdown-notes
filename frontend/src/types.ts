export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Folder {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  parentId: string | null;
  userId: string;
  children?: Folder[];
  noteCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  userId: string;
  noteCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  excerpt?: string;
  folderId: string | null;
  userId: string;
  isPinned: boolean;
  isFavorite: boolean;
  isTrashed: boolean;
  wordCount?: number;
  tags?: Tag[];
  folder?: Folder;
  lastEditedAt?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface NoteFilters {
  folderId?: string | null;
  tag?: string;
  search?: string;
  pinned?: string;
  favorite?: string;
  trashed?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  notes: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface NoteStats {
  totalNotes: number;
  totalFolders: number;
  totalTags: number;
  favoriteCount: number;
  trashCount: number;
  notesByFolder: Array<{ _id: string; count: number }>;
  recentlyEdited: Array<{ _id: string; title: string; folderId: string; lastEditedAt: string }>;
}
