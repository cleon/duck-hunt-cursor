import { clayHitbox } from '../systems/Collision';
import type { Rect } from '../systems/Collision';
import { GAME_HEIGHT, GAME_WIDTH } from '../data/constants';

export interface ClayInstance {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  alive: boolean;
}

let clayId = 0;

export function createClay(side: 'left' | 'right'): ClayInstance {
  const x = side === 'left' ? 40 : GAME_WIDTH - 40;
  const vx = side === 'left' ? 55 : -55;
  return {
    id: clayId++,
    x,
    y: GAME_HEIGHT - 50,
    vx,
    vy: -140,
    alive: true,
  };
}

export function updateClay(clay: ClayInstance, dt: number): void {
  if (!clay.alive) return;
  clay.vy += 320 * dt;
  clay.x += clay.vx * dt;
  clay.y += clay.vy * dt;
}

export function clayExpired(clay: ClayInstance): boolean {
  return clay.y > GAME_HEIGHT + 20 || clay.x < -30 || clay.x > GAME_WIDTH + 30;
}

export function getClayHitbox(clay: ClayInstance): Rect {
  return clayHitbox(clay.x, clay.y);
}
