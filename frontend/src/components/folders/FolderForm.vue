<script setup lang="ts">
import { ref } from 'vue';
import Modal from '@/components/ui/Modal.vue';
import UiInput from '@/components/ui/Input.vue';
import UiButton from '@/components/ui/Button.vue';
import { useNotesStore } from '@/stores/notes';

defineProps<{
  show: boolean;
  editFolder?: { id: string; name: string; icon?: string; color?: string } | null;
}>();

const emit = defineEmits<{
  close: [];
  created: [];
}>();

const notesStore = useNotesStore();
const name = ref('');
const icon = ref('📁');
const color = ref('#6366f1');
const loading = ref(false);
const error = ref('');

const icons = ['📁', '📂', '📚', '💼', '🏠', '💡', '🔬', '🎨', '🎯', '📋', '🗂️', '💻', '🌟', '📖', '✏️'];
const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#64748b'];

async function handleSubmit() {
  if (!name.value.trim()) {
    error.value = 'Name is required';
    return;
  }
  loading.value = true;
  error.value = '';
  try {
    await notesStore.createFolder({ name: name.value, icon: icon.value, color: color.value });
    name.value = '';
    icon.value = '📁';
    emit('created');
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Failed to create folder';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <Modal :show="show" title="New Folder" size="sm" @close="emit('close')">
    <form @submit.prevent="handleSubmit" class="space-y-4">
      <UiInput v-model="name" label="Folder Name" placeholder="My Folder" :error="error" />

      <div>
        <label class="block text-sm font-medium text-slate-300 mb-2">Icon</label>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="ic in icons"
            :key="ic"
            type="button"
            @click="icon = ic"
            :class="[
              'rounded-lg p-2 text-lg transition-colors',
              icon === ic ? 'bg-slate-700 ring-2 ring-indigo-500' : 'bg-slate-800 hover:bg-slate-700',
            ]"
          >
            {{ ic }}
          </button>
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-slate-300 mb-2">Color</label>
        <div class="flex gap-2">
          <button
            v-for="c in colors"
            :key="c"
            type="button"
            @click="color = c"
            :class="[
              'h-6 w-6 rounded-full transition-all',
              color === c ? 'ring-2 ring-offset-2 ring-offset-slate-900' : '',
            ]"
            :style="{ backgroundColor: c }"
          />
        </div>
      </div>

      <div class="flex justify-end gap-2 pt-2">
        <UiButton variant="ghost" @click="emit('close')">Cancel</UiButton>
        <UiButton type="submit" :loading="loading">Create</UiButton>
      </div>
    </form>
  </Modal>
</template>
