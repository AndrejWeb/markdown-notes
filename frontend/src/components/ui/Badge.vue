<script setup lang="ts">
withDefaults(defineProps<{
  color?: string;
  size?: 'sm' | 'md';
}>(), {
  color: '#6366f1',
  size: 'sm',
});
</script>

<template>
  <span
    :class="[
      'inline-flex items-center rounded-full font-medium',
      size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs',
    ]"
    :style="{ backgroundColor: color + '20', color }"
  >
    <span
      class="mr-1 inline-block h-1.5 w-1.5 rounded-full"
      :style="{ backgroundColor: color }"
    />
    <slot />
  </span>
</template>
