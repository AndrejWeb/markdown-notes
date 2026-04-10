<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(defineProps<{
  label?: string;
  error?: string;
  placeholder?: string;
  type?: string;
}>(), {
  type: 'text',
});

const model = defineModel<string>({ default: '' });

const inputClasses = computed(() => {
  const base = 'w-full rounded-lg bg-slate-800 border px-3 py-2 text-sm text-slate-200 placeholder-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent';
  return props.error
    ? `${base} border-red-500`
    : `${base} border-slate-700 hover:border-slate-600`;
});
</script>

<template>
  <div class="space-y-1">
    <label v-if="label" class="block text-sm font-medium text-slate-300">{{ label }}</label>
    <input
      v-model="model"
      :type="type"
      :placeholder="placeholder"
      :class="inputClasses"
    />
    <p v-if="error" class="text-xs text-red-400">{{ error }}</p>
  </div>
</template>
