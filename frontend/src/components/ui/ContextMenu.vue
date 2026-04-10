<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, type Component } from 'vue';

export interface ContextMenuItem {
  label: string;
  icon?: Component;
  action: string;
  danger?: boolean;
}

defineProps<{
  items: ContextMenuItem[];
  position: { x: number; y: number };
}>();

const emit = defineEmits<{
  select: [action: string];
  close: [];
}>();

const menuRef = ref<HTMLDivElement | null>(null);

function onClickOutside(e: MouseEvent) {
  if (menuRef.value && !menuRef.value.contains(e.target as Node)) {
    emit('close');
  }
}

onMounted(() => {
  setTimeout(() => document.addEventListener('click', onClickOutside), 0);
});
onBeforeUnmount(() => document.removeEventListener('click', onClickOutside));
</script>

<template>
  <Teleport to="body">
    <div
      ref="menuRef"
      class="fixed z-50 min-w-[160px] rounded-lg border border-slate-700 bg-slate-900 py-1 shadow-xl"
      :style="{ left: position.x + 'px', top: position.y + 'px' }"
    >
      <button
        v-for="item in items"
        :key="item.action"
        class="flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors"
        :class="item.danger
          ? 'text-red-400 hover:bg-red-500/10'
          : 'text-slate-300 hover:bg-slate-800'"
        @click="emit('select', item.action); emit('close')"
      >
        <component :is="item.icon" v-if="item.icon" class="h-4 w-4" />
        {{ item.label }}
      </button>
    </div>
  </Teleport>
</template>
