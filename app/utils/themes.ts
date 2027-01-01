/**
 * Unified palette definitions for both the board and the surrounding UI.
 * All built-in themes meet WCAG AA standards for text contrast (4.5:1 for normal text).
 * body[data-palette] in main.css derives UI surfaces and controls from these colors.
 */

export interface ThemePalette {
  empty: string;
  fill: string;
  grid: string;
  guide: string;
  cursor: string;
  cross: string;
  auto: string;
  clue: string;
  complete: string;
  navigation: string;
  mark: string;
  mistake: string;
  count?: string;
}

const midnight: ThemePalette = {
  empty: '#101722',
  fill: '#d8eaff',
  grid: '#52647d',
  guide: '#42caff',
  cursor: '#ffb533',
  cross: '#ffb79a',
  auto: '#a5b6cc',
  clue: '#f3f6ff',
  complete: '#808892',
  navigation: '#60d9ff',
  mark: '#f5b7ff',
  mistake: '#ff6579',
};

export const themes = {
  Midnight: midnight,
  Contrast: {
    empty: '#000000',
    fill: '#ffed48',
    grid: '#737373',
    guide: '#54baff',
    cursor: '#ff66e0',
    cross: '#60ffff',
    auto: '#ffffff',
    clue: '#fff252',
    complete: '#979797',
    navigation: '#70cdff',
    mark: '#ffbcfc',
    mistake: '#ff5959',
  },
  Ocean: {
    ...midnight,
    empty: '#071b2a',
    fill: '#50e3cd',
    grid: '#48718a',
    guide: '#b892ff',
    cursor: '#ffca72',
    cross: '#fff0bc',
    auto: '#a4bed1',
  },
  Paper: {
    empty: '#fffcf2',
    fill: '#192337',
    grid: '#9097a3',
    guide: '#4085ff',
    cursor: '#ff8000',
    cross: '#80411b',
    auto: '#576273',
    clue: '#142138',
    complete: '#707070',
    navigation: '#003fb0',
    mark: '#8a2366',
    mistake: '#d62b42',
  },
} satisfies Record<string, ThemePalette>;

export type ThemeId = keyof typeof themes;
export const defaultThemeId: ThemeId = 'Midnight';
export const themeIds = Object.keys(themes) as ThemeId[];
