<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, type Component } from 'vue';
import { ChevronDown } from 'lucide-vue-next';

export interface DropdownItem {
  label: string;
  icon?: Component;
  action: string;
  danger?: boolean;
  divider?: boolean;
}

defineProps<{
  items: DropdownItem[];
  label?: string;
}>();

const emit = defineEmits<{
  select: [action: string];
}>();

const open = ref(false);
const dropdownRef = ref<HTMLDivElement | null>(null);

function toggle() {
  open.value = !open.value;
}

function onClickOutside(e: MouseEvent) {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target as Node)) {
    open.value = false;
  }
}

onMounted(() => document.addEventListener('click', onClickOutside));
onBeforeUnmount(() => document.removeEventListener('click', onClickOutside));
</script>

<template>
  <div ref="dropdownRef" class="relative">
    <button
      class="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
      @click="toggle"
    >
      <slot name="trigger">
        <span v-if="label">{{ label }}</span>
        <ChevronDown class="h-4 w-4" />
      </slot>
    </button>
    <Transition name="fade">
      <div
        v-if="open"
        class="absolute right-0 z-40 mt-1 min-w-[160px] rounded-lg border border-slate-700 bg-slate-900 py-1 shadow-xl"
      >
        <template v-for="item in items" :key="item.action">
          <div v-if="item.divider" class="my-1 border-t border-slate-700" />
          <button
            v-else
            class="flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors"
            :class="item.danger
              ? 'text-red-400 hover:bg-red-500/10'
              : 'text-slate-300 hover:bg-slate-800'"
            @click="emit('select', item.action); open = false"
          >
            <component :is="item.icon" v-if="item.icon" class="h-4 w-4" />
            {{ item.label }}
          </button>
        </template>
      </div>
    </Transition>
  </div>
</template>
