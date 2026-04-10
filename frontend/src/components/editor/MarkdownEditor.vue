<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue';
import { useNotesStore } from '@/stores/notes';
import MarkdownToolbar from './MarkdownToolbar.vue';
import MarkdownPreview from './MarkdownPreview.vue';
import type { Note } from '@/types';
import {
  Pin, Star, Eye, SplitSquareHorizontal, Edit3,
  MoreHorizontal, Copy, Trash2, FolderOpen, Hash, Check, Loader2, RotateCcw, AlertTriangle,
} from 'lucide-vue-next';

const notesStore = useNotesStore();

const props = defineProps<{
  note: Note | null;
}>();

const viewMode = ref<'edit' | 'preview' | 'split'>('split');
const title = ref('');
const content = ref('');
const textareaRef = ref<HTMLTextAreaElement | null>(null);
const showMoreMenu = ref(false);
const showTagDropdown = ref(false);
const showFolderDropdown = ref(false);

// Sync local state with incoming note
watch(
  () => props.note,
  (n) => {
    if (n) {
      title.value = n.title;
      content.value = n.content;
    } else {
      title.value = '';
      content.value = '';
    }
  },
  { immediate: true },
);

// Auto-save title
watch(title, (val) => {
  if (props.note && val !== props.note.title) {
    notesStore.updateNote(props.note.id, { title: val });
  }
});

// Auto-save content
watch(content, (val) => {
  if (props.note && val !== props.note.content) {
    notesStore.updateNote(props.note.id, { content: val });
  }
});

const wordCount = computed(() => {
  if (!content.value) return 0;
  return content.value.trim().split(/\s+/).filter(Boolean).length;
});

const lastEdited = computed(() => {
  if (!props.note) return '';
  const d = new Date(props.note.updatedAt);
  return d.toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  });
});

const saveStatus = computed(() => {
  if (notesStore.saving) return 'saving';
  return 'saved';
});

function insertSyntax(syntax: string, wrap?: boolean, prefix?: string) {
  const textarea = textareaRef.value;
  if (!textarea) return;

  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selected = content.value.slice(start, end);

  let newText: string;
  let cursorPos: number;

  if (wrap && selected) {
    const suffix = prefix ?? syntax;
    newText = `${syntax}${selected}${suffix}`;
    cursorPos = start + syntax.length + selected.length + (prefix?.length ?? syntax.length);
  } else if (wrap) {
    const suffix = prefix ?? syntax;
    newText = `${syntax}text${suffix}`;
    cursorPos = start + syntax.length + 4;
  } else {
    newText = syntax;
    cursorPos = start + syntax.length;
  }

  content.value = content.value.slice(0, start) + newText + content.value.slice(end);
  nextTick(() => {
    textarea.focus();
    textarea.selectionStart = cursorPos;
    textarea.selectionEnd = cursorPos;
  });
}

function handleKeydown(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey) {
    switch (e.key) {
      case 's':
        e.preventDefault();
        break;
      case 'b':
        e.preventDefault();
        insertSyntax('**', true);
        break;
      case 'i':
        e.preventDefault();
        insertSyntax('_', true);
        break;
      case 'k':
        e.preventDefault();
        insertSyntax('[', false);
        break;
    }
  }
  // Tab indentation
  if (e.key === 'Tab') {
    e.preventDefault();
    const textarea = textareaRef.value;
    if (!textarea) return;
    const start = textarea.selectionStart;
    content.value = content.value.slice(0, start) + '  ' + content.value.slice(textarea.selectionEnd);
    nextTick(() => {
      textarea.selectionStart = start + 2;
      textarea.selectionEnd = start + 2;
    });
  }
}

async function handleTogglePin() {
  if (props.note) await notesStore.togglePin(props.note.id);
}

async function handleToggleFavorite() {
  if (props.note) await notesStore.toggleFavorite(props.note.id);
}

async function handleDuplicate() {
  if (props.note) await notesStore.duplicateNote(props.note.id);
  showMoreMenu.value = false;
}

async function handleDelete() {
  if (!props.note) return;
  if (props.note.isTrashed) {
    await notesStore.permanentDelete(props.note.id);
  } else {
    await notesStore.deleteNote(props.note.id);
  }
  showMoreMenu.value = false;
}

async function handleRestore() {
  if (props.note) await notesStore.restoreNote(props.note.id);
  showMoreMenu.value = false;
}

async function handleMoveToFolder(folderId: string | null) {
  if (props.note) await notesStore.moveNote(props.note.id, folderId);
  showFolderDropdown.value = false;
}

async function handleAddTag(tagId: string) {
  if (!props.note) return;
  const { tags: tagsApi } = await import('@/api/client');
  await tagsApi.addToNote(props.note.id, tagId);
  await Promise.all([notesStore.fetchNote(props.note.id), notesStore.fetchTags()]);
  showTagDropdown.value = false;
}

async function handleRemoveTag(tagId: string) {
  if (!props.note) return;
  const { tags: tagsApi } = await import('@/api/client');
  await tagsApi.removeFromNote(props.note.id, tagId);
  await Promise.all([notesStore.fetchNote(props.note.id), notesStore.fetchTags()]);
}

const availableTags = computed(() => {
  const noteTagIds = new Set(props.note?.tags?.map((t) => t.id) ?? []);
  return notesStore.tags.filter((t) => !noteTagIds.has(t.id));
});
</script>

<template>
  <!-- Empty state -->
  <div v-if="!note" class="flex flex-1 items-center justify-center bg-slate-950">
    <div class="text-center">
      <div class="mb-4 text-5xl">📝</div>
      <h3 class="text-lg font-medium text-slate-400">Select a note or create a new one</h3>
      <p class="mt-1 text-sm text-slate-600">Your markdown editor awaits</p>
    </div>
  </div>

  <!-- Editor -->
  <div v-else class="flex flex-1 flex-col bg-slate-950 h-full overflow-hidden">
    <!-- Top toolbar -->
    <div class="border-b border-slate-800 px-4 py-2 space-y-2">
      <!-- Title row -->
      <div class="flex items-center gap-3">
        <input
          v-model="title"
          placeholder="Untitled"
          class="flex-1 bg-transparent text-xl font-bold text-slate-100 placeholder-slate-600 focus:outline-none"
        />
        <div class="flex items-center gap-1">
          <!-- Pin -->
          <button
            @click="handleTogglePin"
            :class="[
              'rounded-lg p-1.5 transition-colors',
              note.isPinned ? 'text-indigo-400 bg-indigo-500/10' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800',
            ]"
            title="Pin"
          >
            <Pin class="h-4 w-4" />
          </button>
          <!-- Favorite -->
          <button
            @click="handleToggleFavorite"
            :class="[
              'rounded-lg p-1.5 transition-colors',
              note.isFavorite ? 'text-amber-400 bg-amber-500/10' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800',
            ]"
            title="Favorite"
          >
            <Star class="h-4 w-4" />
          </button>
          <!-- View mode -->
          <div class="flex items-center border border-slate-700 rounded-lg overflow-hidden ml-2">
            <button
              @click="viewMode = 'edit'"
              :class="['px-2 py-1.5 transition-colors', viewMode === 'edit' ? 'bg-slate-700 text-slate-200' : 'text-slate-500 hover:text-slate-300']"
              title="Edit"
            >
              <Edit3 class="h-3.5 w-3.5" />
            </button>
            <button
              @click="viewMode = 'split'"
              :class="['px-2 py-1.5 transition-colors', viewMode === 'split' ? 'bg-slate-700 text-slate-200' : 'text-slate-500 hover:text-slate-300']"
              title="Split"
            >
              <SplitSquareHorizontal class="h-3.5 w-3.5" />
            </button>
            <button
              @click="viewMode = 'preview'"
              :class="['px-2 py-1.5 transition-colors', viewMode === 'preview' ? 'bg-slate-700 text-slate-200' : 'text-slate-500 hover:text-slate-300']"
              title="Preview"
            >
              <Eye class="h-3.5 w-3.5" />
            </button>
          </div>
          <!-- More menu -->
          <div class="relative">
            <button
              @click="showMoreMenu = !showMoreMenu"
              class="rounded-lg p-1.5 text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors ml-1"
            >
              <MoreHorizontal class="h-4 w-4" />
            </button>
            <div
              v-if="showMoreMenu"
              class="absolute right-0 z-30 mt-1 w-44 rounded-lg border border-slate-700 bg-slate-900 py-1 shadow-xl"
            >
              <template v-if="note.isTrashed">
                <button
                  @click="handleRestore"
                  class="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
                >
                  <RotateCcw class="h-4 w-4" /> Restore
                </button>
                <button
                  @click="handleDelete"
                  class="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
                >
                  <AlertTriangle class="h-4 w-4" /> Delete Permanently
                </button>
              </template>
              <template v-else>
                <button
                  @click="handleDuplicate"
                  class="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
                >
                  <Copy class="h-4 w-4" /> Duplicate
                </button>
                <button
                  @click="handleDelete"
                  class="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 class="h-4 w-4" /> Move to Trash
                </button>
              </template>
            </div>
          </div>
        </div>
      </div>

      <!-- Meta row -->
      <div class="flex items-center gap-3 text-xs">
        <!-- Folder -->
        <div class="relative">
          <button
            @click="showFolderDropdown = !showFolderDropdown"
            class="flex items-center gap-1 text-slate-500 hover:text-slate-300 transition-colors"
          >
            <FolderOpen class="h-3.5 w-3.5" />
            <span>{{ note.folder?.name || 'No folder' }}</span>
          </button>
          <div
            v-if="showFolderDropdown"
            class="absolute left-0 z-30 mt-1 w-48 rounded-lg border border-slate-700 bg-slate-900 py-1 shadow-xl"
          >
            <button
              @click="handleMoveToFolder(null)"
              class="flex w-full px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800"
            >
              No folder
            </button>
            <button
              v-for="folder in notesStore.folders"
              :key="folder.id"
              @click="handleMoveToFolder(folder.id)"
              class="flex w-full px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800"
            >
              {{ folder.icon ?? '📁' }} {{ folder.name }}
            </button>
          </div>
        </div>

        <span class="text-slate-700">·</span>

        <!-- Tags -->
        <div class="flex items-center gap-1.5 flex-wrap">
          <Hash class="h-3.5 w-3.5 text-slate-500" />
          <span
            v-for="tag in note.tags"
            :key="tag.id"
            class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px]"
            :style="{ backgroundColor: tag.color + '20', color: tag.color }"
          >
            {{ tag.name }}
            <button @click="handleRemoveTag(tag.id)" class="hover:opacity-70">×</button>
          </span>
          <div class="relative">
            <button
              @click="showTagDropdown = !showTagDropdown"
              class="text-slate-500 hover:text-slate-300 transition-colors text-[10px]"
            >
              + Add tag
            </button>
            <div
              v-if="showTagDropdown && availableTags.length"
              class="absolute left-0 z-30 mt-1 w-40 rounded-lg border border-slate-700 bg-slate-900 py-1 shadow-xl"
            >
              <button
                v-for="tag in availableTags"
                :key="tag.id"
                @click="handleAddTag(tag.id)"
                class="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800"
              >
                <span class="h-2 w-2 rounded-full" :style="{ backgroundColor: tag.color }" />
                {{ tag.name }}
              </button>
            </div>
          </div>
        </div>

        <span class="flex-1" />

        <!-- Save status & word count -->
        <span class="flex items-center gap-1 text-slate-600">
          <Loader2 v-if="saveStatus === 'saving'" class="h-3 w-3 animate-spin text-indigo-400" />
          <Check v-else class="h-3 w-3 text-green-500" />
          {{ saveStatus === 'saving' ? 'Saving...' : 'Saved' }}
        </span>
        <span class="text-slate-600">{{ wordCount }} words</span>
        <span class="text-slate-600">{{ lastEdited }}</span>
      </div>
    </div>

    <!-- Formatting toolbar -->
    <div v-if="viewMode !== 'preview'" class="border-b border-slate-800 px-4 py-1.5 bg-slate-900/50">
      <MarkdownToolbar @insert="insertSyntax" />
    </div>

    <!-- Editor area -->
    <div class="flex flex-1 min-h-0">
      <!-- Edit pane -->
      <div
        v-if="viewMode === 'edit' || viewMode === 'split'"
        :class="['flex flex-col', viewMode === 'split' ? 'w-1/2 border-r border-slate-800' : 'w-full']"
      >
        <textarea
          ref="textareaRef"
          v-model="content"
          placeholder="Start writing in Markdown..."
          @keydown="handleKeydown"
          class="editor-textarea flex-1 w-full resize-none bg-transparent px-6 py-4 text-slate-300 placeholder-slate-600 focus:outline-none"
        />
      </div>

      <!-- Preview pane -->
      <div
        v-if="viewMode === 'preview' || viewMode === 'split'"
        :class="['overflow-y-auto px-6 py-4', viewMode === 'split' ? 'w-1/2' : 'w-full']"
      >
        <MarkdownPreview :content="content" />
      </div>
    </div>
  </div>
</template>
