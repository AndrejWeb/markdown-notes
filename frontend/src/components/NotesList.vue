<script setup lang="ts">
import { computed, ref } from 'vue';
import { useNotesStore } from '@/stores/notes';
import ContextMenu from '@/components/ui/ContextMenu.vue';
import type { ContextMenuItem } from '@/components/ui/ContextMenu.vue';
import {
  Plus, Pin, Star, Clock, ArrowUpDown, Trash2, RotateCcw, AlertTriangle,
} from 'lucide-vue-next';
import type { Note } from '@/types';

const notesStore = useNotesStore();

const props = defineProps<{
  activeView: string;
  activeFolderId?: string | null;
  activeTagId?: string | null;
  selectedNoteId?: string | null;
}>();

const emit = defineEmits<{
  selectNote: [id: string];
  newNote: [];
}>();

const sortBy = ref<'updatedAt' | 'createdAt' | 'title'>('updatedAt');
const contextMenu = ref<{ show: boolean; position: { x: number; y: number }; noteId: string | null }>({
  show: false,
  position: { x: 0, y: 0 },
  noteId: null,
});

const viewTitle = computed(() => {
  switch (props.activeView) {
    case 'all': return 'All Notes';
    case 'favorites': return 'Favorites';
    case 'trash': return 'Trash';
    case 'folder': {
      const folder = notesStore.folders.find((f) => f.id === props.activeFolderId);
      return folder?.name ?? 'Folder';
    }
    case 'tag': {
      const tag = notesStore.tags.find((t) => t.id === props.activeTagId);
      return tag?.name ?? 'Tag';
    }
    default: return 'Notes';
  }
});

const isTrashView = computed(() => props.activeView === 'trash');

const sortedNotes = computed(() => {
  const all = [...notesStore.notes];
  const pinned = all.filter((n) => n.isPinned);
  const unpinned = all.filter((n) => !n.isPinned);

  const sortFn = (a: Note, b: Note) => {
    if (sortBy.value === 'title') return a.title.localeCompare(b.title);
    const dateA = new Date(a[sortBy.value] ?? a.updatedAt).getTime();
    const dateB = new Date(b[sortBy.value] ?? b.updatedAt).getTime();
    return dateB - dateA;
  };

  pinned.sort(sortFn);
  unpinned.sort(sortFn);
  return [...pinned, ...unpinned];
});

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getExcerpt(note: Note) {
  if (note.excerpt) return note.excerpt;
  const text = note.content.replace(/[#*_`~\[\]()>|-]/g, '').trim();
  return text.length > 100 ? text.slice(0, 100) + '...' : text;
}

function handleContextMenu(e: MouseEvent, noteId: string) {
  e.preventDefault();
  contextMenu.value = {
    show: true,
    position: { x: e.clientX, y: e.clientY },
    noteId,
  };
}

const contextItems = computed<ContextMenuItem[]>(() => {
  if (isTrashView.value) {
    return [
      { label: 'Restore', icon: RotateCcw, action: 'restore' },
      { label: 'Delete Permanently', icon: AlertTriangle, action: 'permanentDelete', danger: true },
    ];
  }
  return [
    { label: 'Pin / Unpin', icon: Pin, action: 'pin' },
    { label: 'Favorite / Unfavorite', icon: Star, action: 'favorite' },
    { label: 'Duplicate', icon: Plus, action: 'duplicate' },
    { label: 'Move to Trash', icon: Trash2, action: 'delete', danger: true },
  ];
});

async function handleContextAction(action: string) {
  const noteId = contextMenu.value.noteId;
  if (!noteId) return;

  switch (action) {
    case 'pin': await notesStore.togglePin(noteId); break;
    case 'favorite': await notesStore.toggleFavorite(noteId); break;
    case 'duplicate': await notesStore.duplicateNote(noteId); break;
    case 'delete': await notesStore.deleteNote(noteId); break;
    case 'restore': await notesStore.restoreNote(noteId); break;
    case 'permanentDelete': await notesStore.permanentDelete(noteId); break;
  }
}

async function handleSort(value: string) {
  sortBy.value = value as typeof sortBy.value;
  notesStore.setFilters({ sort: sortBy.value });
  await notesStore.fetchNotes();
}

async function handleEmptyTrash() {
  if (confirm('Permanently delete all trashed notes? This cannot be undone.')) {
    await notesStore.emptyTrash();
  }
}

function handleKeydown(e: KeyboardEvent) {
  const idx = sortedNotes.value.findIndex((n) => n.id === props.selectedNoteId);
  if (e.key === 'ArrowDown' && idx < sortedNotes.value.length - 1) {
    e.preventDefault();
    emit('selectNote', sortedNotes.value[idx + 1].id);
  } else if (e.key === 'ArrowUp' && idx > 0) {
    e.preventDefault();
    emit('selectNote', sortedNotes.value[idx - 1].id);
  }
}
</script>

<template>
  <div
    class="flex flex-col w-80 border-r border-slate-800 bg-slate-950 h-full"
    @keydown="handleKeydown"
    tabindex="0"
  >
    <!-- Header -->
    <div class="flex items-center justify-between border-b border-slate-800 px-4 py-3">
      <h2 class="text-sm font-semibold text-slate-200">{{ viewTitle }}</h2>
      <div class="flex items-center gap-1">
        <div class="relative group">
          <button class="p-1.5 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded-lg transition-colors">
            <ArrowUpDown class="h-4 w-4" />
          </button>
          <div class="hidden group-hover:block absolute right-0 mt-1 w-40 rounded-lg border border-slate-700 bg-slate-900 py-1 shadow-xl z-30">
            <button
              v-for="opt in [
                { value: 'updatedAt', label: 'Last Modified' },
                { value: 'createdAt', label: 'Date Created' },
                { value: 'title', label: 'Title' },
              ]"
              :key="opt.value"
              @click="handleSort(opt.value)"
              :class="[
                'flex w-full px-3 py-1.5 text-sm transition-colors',
                sortBy === opt.value ? 'text-indigo-400' : 'text-slate-300 hover:bg-slate-800',
              ]"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>
        <button
          v-if="!isTrashView"
          @click="emit('newNote')"
          class="p-1.5 text-slate-500 hover:text-indigo-400 hover:bg-slate-800 rounded-lg transition-colors"
          title="New Note"
        >
          <Plus class="h-4 w-4" />
        </button>
      </div>
    </div>

    <!-- Trash actions -->
    <div v-if="isTrashView && sortedNotes.length > 0" class="px-4 py-2 border-b border-slate-800">
      <button
        @click="handleEmptyTrash"
        class="flex items-center gap-2 text-xs text-red-400 hover:text-red-300 transition-colors"
      >
        <Trash2 class="h-3.5 w-3.5" />
        Empty Trash
      </button>
    </div>

    <!-- Notes list -->
    <div class="flex-1 overflow-y-auto">
      <!-- Loading -->
      <div v-if="notesStore.loading" class="flex items-center justify-center py-12">
        <div class="h-6 w-6 animate-spin rounded-full border-2 border-slate-700 border-t-indigo-500" />
      </div>

      <!-- Empty state -->
      <div
        v-else-if="sortedNotes.length === 0"
        class="flex flex-col items-center justify-center py-16 px-6 text-center"
      >
        <div class="mb-3 text-4xl">
          {{ isTrashView ? '🗑️' : '📝' }}
        </div>
        <p class="text-sm font-medium text-slate-400">
          {{ isTrashView ? 'Trash is empty' : 'No notes yet' }}
        </p>
        <p class="mt-1 text-xs text-slate-500">
          {{ isTrashView ? 'Deleted notes will appear here' : 'Create your first note to get started' }}
        </p>
        <button
          v-if="!isTrashView"
          @click="emit('newNote')"
          class="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-500 transition-colors"
        >
          <Plus class="h-4 w-4" />
          New Note
        </button>
      </div>

      <!-- Note cards -->
      <div v-else class="divide-y divide-slate-800/50">
        <button
          v-for="note in sortedNotes"
          :key="note.id"
          @click="emit('selectNote', note.id)"
          @contextmenu="handleContextMenu($event, note.id)"
          :class="[
            'note-card flex w-full flex-col gap-1 px-4 py-3 text-left border-l-2 transition-all',
            selectedNoteId === note.id
              ? 'bg-slate-800/80 border-l-indigo-500'
              : 'border-l-transparent hover:bg-slate-900',
          ]"
        >
          <div class="flex items-center gap-2">
            <Pin v-if="note.isPinned" class="h-3 w-3 text-indigo-400 shrink-0" />
            <Star v-if="note.isFavorite" class="h-3 w-3 text-amber-400 shrink-0" />
            <span class="text-sm font-medium text-slate-200 truncate flex-1">
              {{ note.title || 'Untitled' }}
            </span>
          </div>
          <p class="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {{ getExcerpt(note) }}
          </p>
          <div class="flex items-center gap-2 mt-0.5">
            <span class="flex items-center gap-1 text-[10px] text-slate-600">
              <Clock class="h-3 w-3" />
              {{ formatDate(note.updatedAt) }}
            </span>
            <div v-if="note.tags?.length" class="flex items-center gap-1">
              <span
                v-for="tag in note.tags.slice(0, 3)"
                :key="tag.id"
                class="h-1.5 w-1.5 rounded-full"
                :style="{ backgroundColor: tag.color }"
                :title="tag.name"
              />
            </div>
          </div>
        </button>
      </div>
    </div>

    <!-- Context Menu -->
    <ContextMenu
      v-if="contextMenu.show"
      :items="contextItems"
      :position="contextMenu.position"
      @select="handleContextAction"
      @close="contextMenu.show = false"
    />
  </div>
</template>
