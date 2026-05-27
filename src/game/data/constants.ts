export const GAME_WIDTH = 256;
export const GAME_HEIGHT = 240;

export const WAVES_PER_ROUND = 10;
export const MAX_ROUND_MISSES = 3;
export const CLAY_PER_BONUS = 8;

export type GameMode = 'A' | 'B';
export type DuckTier = 'black' | 'red' | 'blue' | 'bonus';

export const DUCK_POINTS: Record<DuckTier, number> = {
  black: 100,
  red: 300,
  blue: 500,
  bonus: 1500,
};

export const DUCK_SPEED: Record<DuckTier, number> = {
  black: 95,
  red: 70,
  blue: 48,
  bonus: 120,
};

export const HIGH_SCORE_KEY = 'duck-hunt-high-score';

export const COLORS = {
  skyTop: '#5c94fc',
  skyBottom: '#a8d8f0',
  grass: '#00a800',
  grassDark: '#007800',
  bush: '#208020',
  bushDark: '#104010',
  hud: '#ffffff',
  hudShadow: '#000000',
};
