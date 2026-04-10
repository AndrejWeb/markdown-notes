import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { useDebounceFn } from '@vueuse/core';
import { notes as notesApi, folders as foldersApi, tags as tagsApi } from '@/api/client';
import type { Note, Folder, Tag, NoteFilters, NoteStats } from '@/types';

export const useNotesStore = defineStore('notes', () => {
  const notes = ref<Note[]>([]);
  const currentNote = ref<Note | null>(null);
  const folders = ref<Folder[]>([]);
  const folderTree = ref<Folder[]>([]);
  const tags = ref<Tag[]>([]);
  const stats = ref<NoteStats | null>(null);
  const loading = ref(false);
  const saving = ref(false);
  const filters = ref<NoteFilters>({
    sort: 'updatedAt',
  });
  const totalNotes = ref(0);
  const totalPages = ref(0);

  const pinnedNotes = computed(() => notes.value.filter((n) => n.isPinned));
  const unpinnedNotes = computed(() => notes.value.filter((n) => !n.isPinned));

  function setFilters(newFilters: Partial<NoteFilters>) {
    filters.value = { ...filters.value, ...newFilters };
  }

  async function fetchNotes() {
    loading.value = true;
    try {
      const res = await notesApi.list(filters.value);
      notes.value = res.notes;
      totalNotes.value = res.pagination.total;
      totalPages.value = res.pagination.pages;
    } catch (e) {
      console.error('Failed to fetch notes:', e);
    } finally {
      loading.value = false;
    }
  }

  async function fetchNote(id: string) {
    loading.value = true;
    try {
      currentNote.value = await notesApi.get(id);
    } catch (e) {
      console.error('Failed to fetch note:', e);
    } finally {
      loading.value = false;
    }
  }

  async function createNote(data: { title?: string; content?: string; folderId?: string | null } = {}) {
    const note = await notesApi.create({
      title: data.title || 'Untitled',
      content: data.content || '',
      folderId: data.folderId ?? filters.value.folderId ?? undefined,
    });
    notes.value.unshift(note);
    currentNote.value = note;
    await fetchStats();
    return note;
  }

  const debouncedSave = useDebounceFn(async (id: string, data: Partial<{ title: string; content: string; folderId: string | null }>) => {
    saving.value = true;
    try {
      const updated = await notesApi.update(id, data);
      const idx = notes.value.findIndex((n) => n.id === id);
      if (idx !== -1) notes.value[idx] = updated;
      if (currentNote.value?.id === id) currentNote.value = updated;
    } catch (e) {
      console.error('Failed to save note:', e);
    } finally {
      saving.value = false;
    }
  }, 500);

  async function updateNote(id: string, data: Partial<{ title: string; content: string; folderId: string | null }>) {
    if (currentNote.value?.id === id) {
      currentNote.value = { ...currentNote.value, ...data };
    }
    const idx = notes.value.findIndex((n) => n.id === id);
    if (idx !== -1) {
      notes.value[idx] = { ...notes.value[idx], ...data };
    }
    saving.value = true;
    debouncedSave(id, data);
  }

  async function deleteNote(id: string) {
    const updated = await notesApi.delete(id);
    notes.value = notes.value.filter((n) => n.id !== id);
    if (currentNote.value?.id === id) currentNote.value = null;
    await fetchStats();
    return updated;
  }

  async function restoreNote(id: string) {
    const restored = await notesApi.restore(id);
    notes.value = notes.value.filter((n) => n.id !== id);
    if (currentNote.value?.id === id) currentNote.value = null;
    await fetchStats();
    return restored;
  }

  async function permanentDelete(id: string) {
    await notesApi.permanentDelete(id);
    notes.value = notes.value.filter((n) => n.id !== id);
    if (currentNote.value?.id === id) currentNote.value = null;
    await fetchStats();
  }

  async function duplicateNote(id: string) {
    const dup = await notesApi.duplicate(id);
    notes.value.unshift(dup);
    await fetchStats();
    return dup;
  }

  async function moveNote(id: string, folderId: string | null) {
    const moved = await notesApi.move(id, folderId);
    const idx = notes.value.findIndex((n) => n.id === id);
    if (idx !== -1) notes.value[idx] = moved;
    if (currentNote.value?.id === id) currentNote.value = moved;
    return moved;
  }

  async function togglePin(id: string) {
    const idx = notes.value.findIndex((n) => n.id === id);
    if (idx !== -1) notes.value[idx] = { ...notes.value[idx], isPinned: !notes.value[idx].isPinned };
    if (currentNote.value?.id === id) currentNote.value = { ...currentNote.value!, isPinned: !currentNote.value!.isPinned };
    try {
      const updated = await notesApi.togglePin(id);
      if (idx !== -1) notes.value[idx] = updated;
      if (currentNote.value?.id === id) currentNote.value = updated;
    } catch {
      await fetchNotes();
    }
  }

  async function toggleFavorite(id: string) {
    const idx = notes.value.findIndex((n) => n.id === id);
    if (idx !== -1) notes.value[idx] = { ...notes.value[idx], isFavorite: !notes.value[idx].isFavorite };
    if (currentNote.value?.id === id) currentNote.value = { ...currentNote.value!, isFavorite: !currentNote.value!.isFavorite };
    try {
      const updated = await notesApi.toggleFavorite(id);
      if (idx !== -1) notes.value[idx] = updated;
      if (currentNote.value?.id === id) currentNote.value = updated;
    } catch {
      await fetchNotes();
    }
  }

  async function emptyTrash() {
    await notesApi.emptyTrash();
    notes.value = [];
    currentNote.value = null;
    await fetchStats();
  }

  async function fetchFolders() {
    try {
      folders.value = await foldersApi.list();
    } catch (e) {
      console.error('Failed to fetch folders:', e);
    }
  }

  async function fetchFolderTree() {
    try {
      folderTree.value = await foldersApi.tree();
    } catch (e) {
      console.error('Failed to fetch folder tree:', e);
    }
  }

  async function createFolder(data: { name: string; icon?: string; color?: string; parentId?: string | null }) {
    const folder = await foldersApi.create(data);
    folders.value.push(folder);
    await fetchFolderTree();
    await fetchStats();
    return folder;
  }

  async function updateFolder(id: string, data: Partial<{ name: string; icon?: string; color?: string }>) {
    const updated = await foldersApi.update(id, data);
    const idx = folders.value.findIndex((f) => f.id === id);
    if (idx !== -1) folders.value[idx] = updated;
    await fetchFolderTree();
    return updated;
  }

  async function deleteFolder(id: string) {
    await foldersApi.delete(id);
    folders.value = folders.value.filter((f) => f.id !== id);
    await fetchFolderTree();
    await fetchStats();
  }

  async function fetchTags() {
    try {
      tags.value = await tagsApi.list();
    } catch (e) {
      console.error('Failed to fetch tags:', e);
    }
  }

  async function createTag(data: { name: string; color: string }) {
    const tag = await tagsApi.create(data);
    tags.value.push(tag);
    return tag;
  }

  async function updateTag(id: string, data: Partial<{ name: string; color: string }>) {
    const updated = await tagsApi.update(id, data);
    const idx = tags.value.findIndex((t) => t.id === id);
    if (idx !== -1) tags.value[idx] = updated;
    return updated;
  }

  async function deleteTag(id: string) {
    await tagsApi.delete(id);
    tags.value = tags.value.filter((t) => t.id !== id);
  }

  async function fetchStats() {
    try {
      stats.value = await notesApi.stats();
    } catch (e) {
      console.error('Failed to fetch stats:', e);
    }
  }

  return {
    notes, currentNote, folders, folderTree, tags, stats,
    loading, saving, filters, totalNotes, totalPages,
    pinnedNotes, unpinnedNotes,
    setFilters, fetchNotes, fetchNote, createNote, updateNote,
    deleteNote, restoreNote, permanentDelete, duplicateNote,
    moveNote, togglePin, toggleFavorite, emptyTrash,
    fetchFolders, fetchFolderTree, createFolder, updateFolder, deleteFolder,
    fetchTags, createTag, updateTag, deleteTag,
    fetchStats,
  };
});
