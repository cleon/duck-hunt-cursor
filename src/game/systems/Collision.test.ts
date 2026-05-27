import { describe, expect, it } from 'vitest';
import { pointInRect } from './Collision';

describe('pointInRect', () => {
  it('returns true inside rect', () => {
    expect(pointInRect(5, 5, { x: 0, y: 0, w: 10, h: 10 })).toBe(true);
  });

  it('returns true on edges', () => {
    expect(pointInRect(0, 0, { x: 0, y: 0, w: 10, h: 10 })).toBe(true);
    expect(pointInRect(10, 10, { x: 0, y: 0, w: 10, h: 10 })).toBe(true);
  });

  it('returns false outside', () => {
    expect(pointInRect(11, 5, { x: 0, y: 0, w: 10, h: 10 })).toBe(false);
    expect(pointInRect(5, -1, { x: 0, y: 0, w: 10, h: 10 })).toBe(false);
  });
});
