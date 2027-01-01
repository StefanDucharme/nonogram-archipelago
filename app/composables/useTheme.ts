import { computed, type Ref } from 'vue';
import { themes, defaultThemeId, themeIds, type ThemeId, type ThemePalette } from '~/utils/themes';
import { useConfigRef } from './usePersistence';

const LEGACY_THEME_KEY = 'nonogram-archipelago-theme';
const DEFAULT_GUIDE_STRENGTH = 18;

function resolveInitialTheme(): ThemeId {
  if (import.meta.server) return defaultThemeId;
  try {
    const legacy = localStorage.getItem(LEGACY_THEME_KEY);
    if (legacy === 'max-contrast') return 'Contrast';
  } catch {
    // Ignore storage read errors and fall back to default.
  }
  return defaultThemeId;
}

let shared:
  | {
      storedId: Ref<string>;
      edits: Ref<Record<string, Partial<ThemePalette>>>;
      strength: Ref<number>;
    }
  | undefined;

function getSharedState() {
  if (!shared) {
    const storedId = useConfigRef<string>('theme_id', resolveInitialTheme(), 'nonogram_board_preset');
    // Migrate legacy 'Theme' sentinel or old upstream theme IDs into a concrete ThemeId.
    if (storedId.value === 'Theme' || storedId.value === 'default') {
      storedId.value = resolveInitialTheme();
    } else if (storedId.value === 'max-contrast') {
      storedId.value = 'Contrast';
    }
    const edits = useConfigRef<Record<string, Partial<ThemePalette>>>('board_colors', {}, 'nonogram_board_colors');
    const strength = useConfigRef<number>('board_guide_strength', DEFAULT_GUIDE_STRENGTH, 'nonogram_board_guide_strength');
    shared = { storedId, edits, strength };
  }
  return shared;
}

export function useTheme() {
  const { storedId, edits, strength } = getSharedState();

  const active = computed<ThemeId>(() =>
    storedId.value in themes ? (storedId.value as ThemeId) : defaultThemeId,
  );

  const colors = computed(() => {
    const base = themes[active.value];
    const palette = { ...base, ...edits.value[active.value] };
    return { ...palette, count: palette.count ?? palette.cursor };
  });

  function setTheme(id: ThemeId) {
    storedId.value = id;
  }

  function change(key: keyof ThemePalette, value: string) {
    edits.value[active.value] = { ...edits.value[active.value], [key]: value };
  }

  function reset() {
    delete edits.value[active.value];
    strength.value = DEFAULT_GUIDE_STRENGTH;
  }

  function cycle() {
    const nextIndex = (themeIds.indexOf(active.value) + 1) % themeIds.length;
    storedId.value = themeIds[nextIndex]!;
  }

  const boardStyle = computed(() => {
    const c = colors.value;
    const lightness = (hex: string) =>
      [1, 3, 5].reduce(
        (sum, i, j) => sum + parseInt(hex.slice(i, i + 2), 16) * [0.299, 0.587, 0.114][j]!,
        0,
      );
    const countLightness = lightness(c.count);
    const isLightBg = lightness(c.empty) > 145;
    return {
      '--board-empty': c.empty,
      '--board-cursor': c.cursor,
      '--board-mark': c.mark,
      '--board-navigation': c.navigation,
      '--board-count': c.count,
      '--board-count-text': countLightness > 145 ? '#000' : '#fff',
      '--board-clue-shadow': isLightBg ? 'none' : `0 1px 3px ${c.empty}`,
      '--board-guide': `color-mix(in srgb, ${c.guide} ${strength.value}%, transparent)`,
      '--color-grid-cell-filled': c.fill,
      '--color-grid-line-thin': c.grid,
      '--color-grid-line-thick': `color-mix(in srgb, ${c.grid}, ${c.clue})`,
      '--color-grid-x-mark': c.cross,
      '--color-grid-x-mark-auto': c.auto,
      '--color-grid-clue-text': c.clue,
      '--color-grid-clue-text-complete': c.complete,
      '--color-grid-mistake-bg': c.mistake,
      '--color-grid-x-mark-wrong': c.mistake,
    };
  });

  const uiVars = computed(() => {
    const c = colors.value;
    return {
      '--ui-bg': c.empty,
      '--ui-text': c.clue,
      '--ui-accent': c.cursor,
      '--ui-guide':
        active.value === 'Contrast' && c.navigation === themes.Contrast.navigation
          ? '#ffed48'
          : c.navigation,
    };
  });

  return {
    active,
    colors,
    strength,
    boardStyle,
    uiVars,
    setTheme,
    change,
    reset,
    cycle,
    themes,
  };
}
