<script setup lang="ts">
import { ref } from 'vue';
import Modal from '@/components/ui/Modal.vue';
import UiInput from '@/components/ui/Input.vue';
import UiButton from '@/components/ui/Button.vue';
import { useNotesStore } from '@/stores/notes';
import { Pencil, Trash2 } from 'lucide-vue-next';

defineProps<{
  show: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const notesStore = useNotesStore();
const newTagName = ref('');
const newTagColor = ref('#6366f1');
const editingId = ref<string | null>(null);
const editName = ref('');
const editColor = ref('');
const error = ref('');

const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#64748b'];

async function createTag() {
  if (!newTagName.value.trim()) {
    error.value = 'Tag name is required';
    return;
  }
  error.value = '';
  try {
    await notesStore.createTag({ name: newTagName.value.trim(), color: newTagColor.value });
    newTagName.value = '';
    newTagColor.value = '#6366f1';
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Failed to create tag';
  }
}

function startEdit(tag: { id: string; name: string; color: string }) {
  editingId.value = tag.id;
  editName.value = tag.name;
  editColor.value = tag.color;
}

async function saveEdit() {
  if (editingId.value === null) return;
  await notesStore.updateTag(editingId.value, { name: editName.value, color: editColor.value });
  editingId.value = null;
}

async function handleDelete(id: string) {
  if (confirm('Delete this tag?')) {
    await notesStore.deleteTag(id);
  }
}
</script>

<template>
  <Modal :show="show" title="Manage Tags" size="md" @close="emit('close')">
    <!-- Create tag -->
    <div class="flex items-end gap-2 mb-4">
      <div class="flex-1">
        <UiInput v-model="newTagName" label="New Tag" placeholder="Tag name" :error="error" />
      </div>
      <div class="flex items-center gap-1 pb-0.5">
        <button
          v-for="c in colors.slice(0, 5)"
          :key="c"
          @click="newTagColor = c"
          :class="['h-5 w-5 rounded-full transition-all', newTagColor === c ? 'ring-2 ring-offset-1 ring-offset-slate-900' : '']"
          :style="{ backgroundColor: c }"
        />
      </div>
      <UiButton size="sm" @click="createTag">Add</UiButton>
    </div>

    <!-- Tag list -->
    <div class="space-y-1 max-h-60 overflow-y-auto">
      <div
        v-for="tag in notesStore.tags"
        :key="tag.id"
        class="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-800 transition-colors"
      >
        <template v-if="editingId === tag.id">
          <input
            v-model="editName"
            class="flex-1 rounded bg-slate-800 border border-slate-600 px-2 py-1 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            @keyup.enter="saveEdit"
          />
          <div class="flex gap-1">
            <button
              v-for="c in colors.slice(0, 5)"
              :key="c"
              @click="editColor = c"
              :class="['h-4 w-4 rounded-full', editColor === c ? 'ring-2 ring-offset-1 ring-offset-slate-900' : '']"
              :style="{ backgroundColor: c }"
            />
          </div>
          <UiButton size="sm" @click="saveEdit">Save</UiButton>
        </template>
        <template v-else>
          <span class="h-3 w-3 rounded-full shrink-0" :style="{ backgroundColor: tag.color }" />
          <span class="flex-1 text-sm text-slate-300">{{ tag.name }}</span>
          <span class="text-xs text-slate-600">{{ tag.noteCount ?? 0 }}</span>
          <button @click="startEdit(tag)" class="p-1 text-slate-500 hover:text-slate-300 transition-colors">
            <Pencil class="h-3.5 w-3.5" />
          </button>
          <button @click="handleDelete(tag.id)" class="p-1 text-slate-500 hover:text-red-400 transition-colors">
            <Trash2 class="h-3.5 w-3.5" />
          </button>
        </template>
      </div>
      <p v-if="!notesStore.tags.length" class="text-center py-4 text-sm text-slate-500">
        No tags yet. Create your first tag above.
      </p>
    </div>
  </Modal>
</template>
