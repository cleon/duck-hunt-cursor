export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function pointInRect(px: number, py: number, rect: Rect): boolean {
  return (
    px >= rect.x &&
    px <= rect.x + rect.w &&
    py >= rect.y &&
    py <= rect.y + rect.h
  );
}

export function duckHitbox(x: number, y: number, scale = 1): Rect {
  const w = 18 * scale;
  const h = 14 * scale;
  return { x: x - w / 2, y: y - h / 2, w, h };
}

export function clayHitbox(x: number, y: number): Rect {
  return { x: x - 8, y: y - 8, w: 16, h: 16 };
}
