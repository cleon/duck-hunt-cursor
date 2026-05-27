import type { DuckTier } from '../data/constants';

const BASE_WEIGHTS: Record<Exclude<DuckTier, 'bonus'>, number> = {
  black: 1,
  red: 2,
  blue: 3,
};

/** Pick duck tier from round-weighted table (exported for tests). */
export function pickDuckTier(round: number, random = Math.random): DuckTier {
  const r = Math.max(1, round);
  const weights: Record<Exclude<DuckTier, 'bonus'>, number> = {
    black: BASE_WEIGHTS.black + Math.floor(r / 3),
    red: BASE_WEIGHTS.red + Math.floor(r / 2),
    blue: BASE_WEIGHTS.blue,
  };
  const total = weights.black + weights.red + weights.blue;
  let roll = random() * total;
  if (roll < weights.black) return 'black';
  roll -= weights.black;
  if (roll < weights.red) return 'red';
  return 'blue';
}

export function shouldSpawnBonusDuck(random = Math.random): boolean {
  return random() < 0.08;
}
