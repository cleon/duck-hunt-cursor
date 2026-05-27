import { describe, expect, it } from 'vitest';
import { pickDuckTier, shouldSpawnBonusDuck } from './Spawner';

describe('pickDuckTier', () => {
  it('returns valid tiers', () => {
    const tiers = new Set<string>();
    for (let i = 0; i < 200; i++) {
      tiers.add(pickDuckTier(5, () => i / 200));
    }
    expect(tiers.has('black')).toBe(true);
    expect(tiers.has('red')).toBe(true);
    expect(tiers.has('blue')).toBe(true);
  });

  it('favors faster ducks on higher rounds', () => {
    let blackEarly = 0;
    let blackLate = 0;
    for (let i = 0; i < 100; i++) {
      const r = i / 100;
      if (pickDuckTier(1, () => r) === 'black') blackEarly++;
      if (pickDuckTier(10, () => r) === 'black') blackLate++;
    }
    expect(blackLate).toBeGreaterThan(blackEarly);
  });
});

describe('shouldSpawnBonusDuck', () => {
  it('respects probability threshold', () => {
    expect(shouldSpawnBonusDuck(() => 0)).toBe(true);
    expect(shouldSpawnBonusDuck(() => 0.99)).toBe(false);
  });
});
