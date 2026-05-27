import {
  DUCK_POINTS,
  DUCK_SPEED,
  GAME_HEIGHT,
  GAME_WIDTH,
  type DuckTier,
} from '../data/constants';
import { duckHitbox } from '../systems/Collision';
import type { Rect } from '../systems/Collision';

export interface DuckInstance {
  id: number;
  tier: DuckTier;
  x: number;
  y: number;
  baseY: number;
  vx: number;
  wingPhase: number;
  alive: boolean;
  flash: boolean;
  flashTimer: number;
}

let nextId = 0;

export function createDuck(
  tier: DuckTier,
  direction: 1 | -1,
  yBand: 'normal' | 'top' = 'normal',
): DuckInstance {
  const speed = DUCK_SPEED[tier];
  const baseY =
    yBand === 'top'
      ? 28 + Math.random() * 20
      : 70 + Math.random() * (GAME_HEIGHT * 0.35);
  const x = direction === 1 ? -24 : GAME_WIDTH + 24;
  return {
    id: nextId++,
    tier,
    x,
    y: baseY,
    baseY,
    vx: direction * speed,
    wingPhase: Math.random() * Math.PI * 2,
    alive: true,
    flash: tier === 'bonus',
    flashTimer: tier === 'bonus' ? 0.4 : 0,
  };
}

export function updateDuck(duck: DuckInstance, dt: number): void {
  if (!duck.alive) return;
  duck.x += duck.vx * dt;
  duck.wingPhase += dt * 12;
  duck.y = duck.baseY + Math.sin(duck.wingPhase * 0.5) * 8;
  if (duck.flashTimer > 0) {
    duck.flashTimer -= dt;
    duck.flash = Math.floor(duck.flashTimer * 20) % 2 === 0;
  }
}

export function duckOffScreen(duck: DuckInstance): boolean {
  return duck.x < -40 || duck.x > GAME_WIDTH + 40;
}

export function getDuckHitbox(duck: DuckInstance): Rect {
  return duckHitbox(duck.x, duck.y);
}

export function duckPoints(duck: DuckInstance): number {
  return DUCK_POINTS[duck.tier];
}
