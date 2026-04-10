<script setup lang="ts">
import {
  Bold, Italic, Strikethrough, Heading1, Heading2, Heading3,
  Quote, Code, FileCode2, Link, Image, List, ListOrdered,
  CheckSquare, Minus, Table,
} from 'lucide-vue-next';

const emit = defineEmits<{
  insert: [syntax: string, wrap?: boolean, prefix?: string];
}>();

const tools = [
  { icon: Bold, title: 'Bold', syntax: '**', wrap: true },
  { icon: Italic, title: 'Italic', syntax: '_', wrap: true },
  { icon: Strikethrough, title: 'Strikethrough', syntax: '~~', wrap: true },
  { divider: true },
  { icon: Heading1, title: 'Heading 1', syntax: '# ', wrap: false },
  { icon: Heading2, title: 'Heading 2', syntax: '## ', wrap: false },
  { icon: Heading3, title: 'Heading 3', syntax: '### ', wrap: false },
  { divider: true },
  { icon: Quote, title: 'Quote', syntax: '> ', wrap: false },
  { icon: Code, title: 'Inline Code', syntax: '`', wrap: true },
  { icon: FileCode2, title: 'Code Block', syntax: '```\n', wrap: true, prefix: '\n```' },
  { divider: true },
  { icon: Link, title: 'Link', syntax: '[text](url)', wrap: false },
  { icon: Image, title: 'Image', syntax: '![alt](url)', wrap: false },
  { divider: true },
  { icon: List, title: 'Bullet List', syntax: '- ', wrap: false },
  { icon: ListOrdered, title: 'Numbered List', syntax: '1. ', wrap: false },
  { icon: CheckSquare, title: 'Checklist', syntax: '- [ ] ', wrap: false },
  { divider: true },
  { icon: Minus, title: 'Horizontal Rule', syntax: '\n---\n', wrap: false },
  { icon: Table, title: 'Table', syntax: '| Header | Header |\n| --- | --- |\n| Cell | Cell |', wrap: false },
] as const;

interface ToolButton {
  icon: typeof Bold;
  title: string;
  syntax: string;
  wrap: boolean;
  prefix?: string;
}

interface ToolDivider {
  divider: true;
}

type ToolItem = ToolButton | ToolDivider;

const toolItems: ToolItem[] = tools as unknown as ToolItem[];

function isDivider(tool: ToolItem): tool is ToolDivider {
  return 'divider' in tool;
}

function handleClick(tool: ToolButton) {
  emit('insert', tool.syntax, tool.wrap, tool.prefix);
}
</script>

<template>
  <div class="flex items-center gap-0.5 flex-wrap">
    <template v-for="(tool, i) in toolItems" :key="i">
      <div v-if="isDivider(tool)" class="mx-1 h-5 w-px bg-slate-700" />
      <button
        v-else
        @click="handleClick(tool)"
        :title="tool.title"
        class="rounded p-1.5 text-slate-500 hover:text-slate-300 hover:bg-slate-700 transition-colors"
      >
        <component :is="tool.icon" class="h-4 w-4" />
      </button>
    </template>
  </div>
</template>
