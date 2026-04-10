<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useDebounceFn } from '@vueuse/core';
import { useNotesStore } from '@/stores/notes';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import FolderTree from '@/components/folders/FolderTree.vue';
import FolderForm from '@/components/folders/FolderForm.vue';
import TagManager from '@/components/tags/TagManager.vue';
import {
  FileText, Star, Trash2, Plus, Search, FolderPlus,
  Tag, LogOut, ChevronDown, ChevronRight, Hash,
  PanelLeftClose, PanelLeft,
} from 'lucide-vue-next';

const notesStore = useNotesStore();
const authStore = useAuthStore();
const router = useRouter();

const emit = defineEmits<{
  navigate: [view: string, id?: string];
  newNote: [];
}>();

const props = defineProps<{
  activeView: string;
  activeFolderId?: string | null;
  activeTagId?: string | null;
}>();

const searchQuery = ref('');
const showFolders = ref(true);
const showTags = ref(true);
const showFolderForm = ref(false);
const showTagManager = ref(false);
const collapsed = ref(false);

const debouncedSearch = useDebounceFn((query: string) => {
  notesStore.setFilters({ search: query || undefined });
  notesStore.fetchNotes();
}, 300);

watch(searchQuery, (val) => debouncedSearch(val));

const totalCount = computed(() => notesStore.stats?.totalNotes ?? 0);
const favoriteCount = computed(() => notesStore.stats?.favoriteCount ?? 0);
const trashCount = computed(() => notesStore.stats?.trashCount ?? 0);

function navigateTo(view: string, id?: string) {
  emit('navigate', view, id);
}

function handleNewNote() {
  emit('newNote');
}

async function handleLogout() {
  await authStore.logout();
  router.push('/login');
}

function handleFolderCreated() {
  showFolderForm.value = false;
}
</script>

<template>
  <!-- Collapsed sidebar -->
  <div v-if="collapsed" class="flex flex-col items-center w-12 bg-slate-900 border-r border-slate-800 py-4 gap-3">
    <button @click="collapsed = false" class="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors">
      <PanelLeft class="h-5 w-5" />
    </button>
    <button @click="handleNewNote" class="p-2 text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors">
      <Plus class="h-5 w-5" />
    </button>
  </div>

  <!-- Full sidebar -->
  <aside
    v-else
    class="flex flex-col w-64 bg-slate-900 border-r border-slate-800 h-full overflow-hidden"
  >
    <!-- Header -->
    <div class="flex items-center justify-between px-4 pt-4 pb-2">
      <h1 class="text-lg font-bold text-slate-100 flex items-center gap-2">
        <span>📝</span>
        <span>MarkdownNotes</span>
      </h1>
      <button @click="collapsed = true" class="p-1 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded transition-colors">
        <PanelLeftClose class="h-4 w-4" />
      </button>
    </div>

    <!-- New Note Button -->
    <div class="px-3 py-2">
      <button
        @click="handleNewNote"
        class="flex w-full items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors"
      >
        <Plus class="h-4 w-4" />
        New Note
      </button>
    </div>

    <!-- Search -->
    <div class="px-3 pb-2">
      <div class="relative">
        <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search notes..."
          class="w-full rounded-lg bg-slate-800 border border-slate-700 py-2 pl-9 pr-3 text-sm text-slate-300 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
        />
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 overflow-y-auto px-2 space-y-1">
      <!-- Quick Access -->
      <div class="py-2">
        <p class="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Quick Access</p>
        <button
          @click="navigateTo('all')"
          :class="[
            'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors',
            activeView === 'all'
              ? 'bg-slate-800 text-slate-100'
              : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200',
          ]"
        >
          <FileText class="h-4 w-4" />
          <span class="flex-1 text-left">All Notes</span>
          <span class="text-xs text-slate-500">{{ totalCount }}</span>
        </button>
        <button
          @click="navigateTo('favorites')"
          :class="[
            'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors',
            activeView === 'favorites'
              ? 'bg-slate-800 text-slate-100'
              : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200',
          ]"
        >
          <Star class="h-4 w-4" />
          <span class="flex-1 text-left">Favorites</span>
          <span class="text-xs text-slate-500">{{ favoriteCount }}</span>
        </button>
        <button
          @click="navigateTo('trash')"
          :class="[
            'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors',
            activeView === 'trash'
              ? 'bg-slate-800 text-slate-100'
              : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200',
          ]"
        >
          <Trash2 class="h-4 w-4" />
          <span class="flex-1 text-left">Trash</span>
          <span class="text-xs text-slate-500">{{ trashCount }}</span>
        </button>
      </div>

      <!-- Folders -->
      <div class="py-2">
        <button
          @click="showFolders = !showFolders"
          class="flex w-full items-center gap-1 px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-400"
        >
          <component :is="showFolders ? ChevronDown : ChevronRight" class="h-3 w-3" />
          Folders
        </button>
        <Transition name="fade">
          <div v-if="showFolders">
            <FolderTree
              :folders="notesStore.folderTree"
              :active-folder-id="activeFolderId ?? null"
              @select="(id: string) => navigateTo('folder', id)"
            />
            <button
              @click="showFolderForm = true"
              class="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-300 hover:bg-slate-800/50 transition-colors"
            >
              <FolderPlus class="h-3.5 w-3.5" />
              New Folder
            </button>
          </div>
        </Transition>
      </div>

      <!-- Tags -->
      <div class="py-2">
        <button
          @click="showTags = !showTags"
          class="flex w-full items-center gap-1 px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-400"
        >
          <component :is="showTags ? ChevronDown : ChevronRight" class="h-3 w-3" />
          Tags
        </button>
        <Transition name="fade">
          <div v-if="showTags">
            <button
              v-for="tag in notesStore.tags"
              :key="tag.id"
              @click="navigateTo('tag', tag.id)"
              :class="[
                'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors',
                activeView === 'tag' && activeTagId === tag.id
                  ? 'bg-slate-800 text-slate-100'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200',
              ]"
            >
              <Hash class="h-3.5 w-3.5" :style="{ color: tag.color }" />
              <span class="flex-1 text-left truncate">{{ tag.name }}</span>
              <span class="text-xs text-slate-500">{{ tag.noteCount ?? 0 }}</span>
            </button>
            <button
              @click="showTagManager = true"
              class="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-300 hover:bg-slate-800/50 transition-colors"
            >
              <Tag class="h-3.5 w-3.5" />
              Manage Tags
            </button>
          </div>
        </Transition>
      </div>
    </nav>

    <!-- User section -->
    <div class="border-t border-slate-800 px-3 py-3">
      <div class="flex items-center gap-3">
        <div class="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-medium text-white">
          {{ authStore.user?.name?.charAt(0)?.toUpperCase() ?? '?' }}
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium text-slate-200 truncate">{{ authStore.user?.name }}</p>
          <p class="text-xs text-slate-500 truncate">{{ authStore.user?.email }}</p>
        </div>
        <button
          @click="handleLogout"
          class="p-1.5 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded-lg transition-colors"
          title="Logout"
        >
          <LogOut class="h-4 w-4" />
        </button>
      </div>
    </div>

    <!-- Folder Form Modal -->
    <FolderForm
      :show="showFolderForm"
      @close="showFolderForm = false"
      @created="handleFolderCreated"
    />

    <!-- Tag Manager Modal -->
    <TagManager
      :show="showTagManager"
      @close="showTagManager = false"
    />
  </aside>
</template>
