<script setup lang="ts">
import { ref } from 'vue';
import type { Folder } from '@/types';
import {
  Folder as FolderIcon, ChevronRight, ChevronDown,
} from 'lucide-vue-next';

const props = withDefaults(defineProps<{
  folders: Folder[];
  level?: number;
  activeFolderId: string | null;
}>(), {
  level: 0,
});

const emit = defineEmits<{
  select: [id: string];
}>();

const expandedIds = ref<Set<string>>(new Set());

function toggle(id: string) {
  if (expandedIds.value.has(id)) {
    expandedIds.value.delete(id);
  } else {
    expandedIds.value.add(id);
  }
}
</script>

<template>
  <div>
    <div v-for="folder in folders" :key="folder.id">
      <button
        @click="emit('select', folder.id)"
        :class="[
          'flex w-full items-center gap-2 rounded-lg py-1.5 text-sm transition-colors',
          activeFolderId === folder.id
            ? 'bg-slate-800 text-slate-100'
            : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200',
        ]"
        :style="{ paddingLeft: (level * 12 + 10) + 'px', paddingRight: '10px' }"
      >
        <button
          v-if="folder.children?.length"
          @click.stop="toggle(folder.id)"
          class="p-0.5 hover:bg-slate-700 rounded transition-colors"
        >
          <component
            :is="expandedIds.has(folder.id) ? ChevronDown : ChevronRight"
            class="h-3 w-3"
          />
        </button>
        <span v-else class="w-4" />
        <span class="text-base leading-none">{{ folder.icon ?? '📁' }}</span>
        <span class="flex-1 text-left truncate">{{ folder.name }}</span>
        <span class="text-[10px] text-slate-600">{{ folder.noteCount ?? 0 }}</span>
      </button>
      <!-- Children -->
      <FolderTree
        v-if="folder.children?.length && expandedIds.has(folder.id)"
        :folders="folder.children"
        :level="level + 1"
        :active-folder-id="activeFolderId"
        @select="(id: string) => emit('select', id)"
      />
    </div>
  </div>
</template>
