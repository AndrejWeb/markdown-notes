<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useNotesStore } from '@/stores/notes';
import Sidebar from '@/components/Sidebar.vue';
import NotesList from '@/components/NotesList.vue';
import MarkdownEditor from '@/components/editor/MarkdownEditor.vue';

const notesStore = useNotesStore();

const activeView = ref<string>('all');
const activeFolderId = ref<string | null>(null);
const activeTagId = ref<string | null>(null);
const selectedNoteId = ref<string | null>(null);

// Mobile panel control
const mobilePanel = ref<'sidebar' | 'list' | 'editor'>('list');

onMounted(async () => {
  await Promise.all([
    notesStore.fetchFolders(),
    notesStore.fetchFolderTree(),
    notesStore.fetchTags(),
    notesStore.fetchStats(),
  ]);
  await notesStore.fetchNotes();
});

function handleNavigate(view: string, id?: string) {
  activeView.value = view;
  activeFolderId.value = null;
  activeTagId.value = null;
  selectedNoteId.value = null;
  notesStore.currentNote = null;

  const newFilters: Record<string, unknown> = {
    folderId: undefined,
    tag: undefined,
    favorite: undefined,
    trashed: undefined,
    search: undefined,
  };

  switch (view) {
    case 'all':
      break;
    case 'favorites':
      newFilters.favorite = 'true';
      break;
    case 'trash':
      newFilters.trashed = 'true';
      break;
    case 'folder':
      activeFolderId.value = id ?? null;
      newFilters.folderId = id;
      break;
    case 'tag':
      activeTagId.value = id ?? null;
      newFilters.tag = id;
      break;
  }

  notesStore.setFilters(newFilters);
  notesStore.fetchNotes();
  mobilePanel.value = 'list';
}

async function handleSelectNote(id: string) {
  selectedNoteId.value = id;
  await notesStore.fetchNote(id);
  mobilePanel.value = 'editor';
}

async function handleNewNote() {
  const note = await notesStore.createNote();
  selectedNoteId.value = note.id;
  mobilePanel.value = 'editor';
}

// Re-fetch notes when filters change externally (search)
watch(
  () => notesStore.filters.search,
  () => {
    notesStore.fetchNotes();
  },
);
</script>

<template>
  <div class="flex h-screen bg-slate-950 overflow-hidden">
    <!-- Sidebar -->
    <div :class="['shrink-0', { 'hidden md:flex': mobilePanel !== 'sidebar' }]">
      <Sidebar
        :active-view="activeView"
        :active-folder-id="activeFolderId"
        :active-tag-id="activeTagId"
        @navigate="handleNavigate"
        @new-note="handleNewNote"
      />
    </div>

    <!-- Notes list -->
    <div :class="['shrink-0', { 'hidden md:flex': mobilePanel !== 'list' }]">
      <NotesList
        :active-view="activeView"
        :active-folder-id="activeFolderId"
        :active-tag-id="activeTagId"
        :selected-note-id="selectedNoteId"
        @select-note="handleSelectNote"
        @new-note="handleNewNote"
      />
    </div>

    <!-- Editor -->
    <div :class="['flex-1 min-w-0', { 'hidden md:flex': mobilePanel !== 'editor' }]">
      <MarkdownEditor :note="notesStore.currentNote" />
    </div>

    <!-- Mobile bottom nav -->
    <div class="md:hidden fixed bottom-0 left-0 right-0 flex border-t border-slate-800 bg-slate-900 z-40">
      <button
        @click="mobilePanel = 'sidebar'"
        :class="['flex-1 py-3 text-xs font-medium transition-colors', mobilePanel === 'sidebar' ? 'text-indigo-400' : 'text-slate-500']"
      >
        Menu
      </button>
      <button
        @click="mobilePanel = 'list'"
        :class="['flex-1 py-3 text-xs font-medium transition-colors', mobilePanel === 'list' ? 'text-indigo-400' : 'text-slate-500']"
      >
        Notes
      </button>
      <button
        @click="mobilePanel = 'editor'"
        :class="['flex-1 py-3 text-xs font-medium transition-colors', mobilePanel === 'editor' ? 'text-indigo-400' : 'text-slate-500']"
      >
        Editor
      </button>
    </div>
  </div>
</template>
