<script setup lang="ts">
  import NonogramBoard from '~/components/NonogramBoard.vue';
  import { useTheme } from '~/composables/useTheme';
  import { themes, type ThemeId } from '~/utils/themes';
  import type { Mark } from '~/utils/nonogram';

  defineProps<{ clueSize: number }>();
  const guides = defineModel<boolean>({ required: true });
  const theme = useTheme();

  const colorKeys = [
    'empty', 'fill', 'grid', 'guide', 'cursor',
    'cross', 'auto', 'clue', 'complete',
    'mark', 'mistake',
  ] as const;
  const sample: Mark[][] = [
    ['x', 'fill', 'empty', 'fill', 'x'],
    ['empty', 'fill', 'empty', 'empty', 'maybe'],
    ['empty', 'empty', 'fill', 'fill', 'empty'],
  ];
</script>

<template>
  <section class="rounded-md bg-neutral-800/30 p-3 space-y-3 text-xs text-neutral-200">
    <div class="flex justify-between items-center">
      <h3 class="font-semibold text-sm">{{ $t('theme.title') }}</h3>
      <button type="button" class="underline text-neutral-300" @click="theme.reset()">{{ $t('theme.reset') }}</button>
    </div>
    <div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8em),1fr))] gap-1.5">
      <button
        v-for="(palette, name) in themes"
        :key="name"
        type="button"
        class="rounded border px-2 py-2 flex gap-1.5 items-center"
        :class="theme.active.value === name ? 'border-sky-300 bg-sky-400/10' : 'border-neutral-600'"
        :aria-pressed="theme.active.value === name"
        @click="theme.setTheme(name as ThemeId); ($event.currentTarget as HTMLElement).blur()"
      >
        <span class="flex shrink-0 rounded-sm overflow-hidden border border-neutral-600" aria-hidden="true">
          <span
            v-for="(color, idx) in [palette.empty, palette.fill, palette.cursor]"
            :key="idx"
            class="w-2 h-3"
            :style="{ background: color }"
          />
        </span>
        {{ name }}
      </button>
    </div>
    <div class="flex justify-center pointer-events-none" inert>
      <NonogramBoard
        preview
        :clue-size="clueSize"
        :style="theme.boardStyle.value"
        :rows="3"
        :cols="5"
        :row-clues="[[1, 1], [2], [2]]"
        :col-clues="[[1], [2], [2], [1, 1], [1]]"
        :player="sample"
        :cursor-row="1"
        :cursor-col="2"
        :highlight-lines="guides"
        :grey-completed-hints="true"
        :is-row-clue-complete="(r) => r === 0 || r === 2"
        :is-col-clue-complete="(c) => c === 1 || c === 3"
      />
    </div>
    <label class="flex items-center gap-2">
      <input v-model="guides" type="checkbox" class="checkbox-field" />
      {{ $t('theme.guides') }}
    </label>
    <label class="flex gap-2 items-center">
      {{ $t('theme.strength') }}
      <input
        class="min-w-0 flex-1 accent-sky-400"
        type="range"
        min="0"
        max="55"
        v-model.number="theme.strength.value"
        :disabled="!guides"
      />
      <span class="tabular-nums">{{ theme.strength.value }}%</span>
    </label>
    <details>
      <summary class="cursor-pointer font-medium">{{ $t('theme.customize', { preset: theme.active.value }) }}</summary>
      <div class="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,8em),1fr))] gap-2">
        <label v-for="key in colorKeys" :key="key" class="flex gap-1.5 items-center">
          <input
            type="color"
            class="w-7 h-6 shrink-0 bg-transparent cursor-pointer"
            :value="theme.colors.value[key]"
            @input="theme.change(key, ($event.target as HTMLInputElement).value)"
          />
          {{ $t(`theme.labels.${key}`) }}
        </label>
      </div>
    </details>
  </section>
</template>
