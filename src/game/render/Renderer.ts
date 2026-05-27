import {
  COLORS,
  GAME_HEIGHT,
  GAME_WIDTH,
  MAX_ROUND_MISSES,
  WAVES_PER_ROUND,
  type GameMode,
} from '../data/constants';
import type { ClayInstance } from '../entities/Clay';
import type { DogPhase } from '../entities/Dog';
import type { DuckInstance } from '../entities/Duck';

import type { DuckTier } from '../data/constants';

const TIER_COLOR: Record<DuckTier, string> = {
  black: '#1a1a1a',
  red: '#c03030',
  blue: '#3060c0',
  bonus: '#ffd700',
};

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;

  constructor(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
    this.ctx = ctx;
    this.canvas = canvas;
  }

  resize(): void {
    const maxW = Math.min(window.innerWidth - 32, 1024);
    const scale = maxW / GAME_WIDTH;
    this.canvas.width = GAME_WIDTH;
    this.canvas.height = GAME_HEIGHT;
    this.canvas.style.width = `${GAME_WIDTH * scale}px`;
    this.canvas.style.height = `${GAME_HEIGHT * scale}px`;
    this.ctx.imageSmoothingEnabled = false;
  }

  clear(): void {
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  }

  drawBackground(): void {
    const g = this.ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    g.addColorStop(0, COLORS.skyTop);
    g.addColorStop(0.55, COLORS.skyBottom);
    g.addColorStop(0.55, COLORS.bush);
    g.addColorStop(0.62, COLORS.bushDark);
    g.addColorStop(0.62, COLORS.grass);
    g.addColorStop(1, COLORS.grassDark);
    this.ctx.fillStyle = g;
    this.ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.ctx.fillStyle = COLORS.bush;
    this.ctx.fillRect(0, 130, GAME_WIDTH, 24);
  }

  drawHitFlash(alpha: number): void {
    if (alpha <= 0) return;
    this.ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    this.ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  }

  drawDuck(duck: DuckInstance): void {
    if (!duck.alive) return;
    if (duck.flash && duck.tier === 'bonus') {
      this.ctx.globalAlpha = 0.5 + Math.sin(Date.now() * 0.02) * 0.5;
    }
    const color = TIER_COLOR[duck.tier];
    const wing = Math.sin(duck.wingPhase) > 0 ? -4 : 4;
    const dir = duck.vx > 0 ? 1 : -1;
    this.ctx.save();
    this.ctx.translate(duck.x, duck.y);
    this.ctx.scale(dir, 1);
    this.ctx.fillStyle = color;
    this.ctx.fillRect(-10, -4, 20, 10);
    this.ctx.fillStyle = '#ff8800';
    this.ctx.fillRect(8, -2, 6, 5);
    this.ctx.fillStyle = color;
    this.ctx.fillRect(-6, wing - 6, 8, 4);
    this.ctx.fillRect(2, -wing - 6, 8, 4);
    this.ctx.restore();
    this.ctx.globalAlpha = 1;
  }

  drawClay(clay: ClayInstance): void {
    if (!clay.alive) return;
    this.ctx.fillStyle = '#e85d04';
    this.ctx.beginPath();
    this.ctx.arc(clay.x, clay.y, 6, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#ffba08';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
  }

  drawDog(phase: DogPhase, animT: number): void {
    if (phase === 'hidden') return;
    const x = GAME_WIDTH / 2 - 16;
    const y = 148;
    this.ctx.fillStyle = '#8b4513';
    if (phase === 'sniff') {
      const bob = Math.sin(animT * 8) * 2;
      this.ctx.fillRect(x, y + bob, 32, 18);
      this.ctx.fillStyle = '#000';
      this.ctx.fillRect(x + 24, y + bob + 8, 8, 6);
    } else if (phase === 'laugh') {
      const jump = Math.abs(Math.sin(animT * 6)) * 12;
      this.ctx.fillRect(x, y - jump, 32, 22);
      this.ctx.fillStyle = '#fff';
      this.ctx.fillRect(x + 8, y - jump + 6, 16, 8);
    } else if (phase === 'retrieve') {
      this.ctx.fillRect(x, y - 20, 32, 22);
      this.ctx.fillStyle = '#4a7c23';
      this.ctx.fillRect(x + 4, y - 28, 24, 10);
    }
  }

  drawCrosshair(x: number, y: number): void {
    this.ctx.strokeStyle = '#fff';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(x, y, 10, 0, Math.PI * 2);
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.moveTo(x - 14, y);
    this.ctx.lineTo(x + 14, y);
    this.ctx.moveTo(x, y - 14);
    this.ctx.lineTo(x, y + 14);
    this.ctx.stroke();
  }

  drawHud(
    score: number,
    round: number,
    wave: number,
    roundMisses: number,
    mode: GameMode,
  ): void {
    this.text(`SCORE ${score}`, 8, 14);
    this.text(`R${round} W${wave}/${WAVES_PER_ROUND}`, 8, 26);
    this.text(`MODE ${mode}`, GAME_WIDTH - 70, 14);
    for (let i = 0; i < MAX_ROUND_MISSES; i++) {
      this.ctx.fillStyle = i < roundMisses ? '#ff0044' : '#444';
      this.ctx.fillRect(GAME_WIDTH - 56 + i * 14, 22, 10, 10);
    }
  }

  drawTitle(highScore: number, blink: boolean): void {
    this.drawBackground();
    this.text('DUCK HUNT', GAME_WIDTH / 2, 60, true);
    this.text(`HIGH ${highScore}`, GAME_WIDTH / 2, 88, true);
    if (blink) {
      this.text('CLICK GAME A', GAME_WIDTH / 2, 120, true);
      this.text('PRESS B FOR GAME B', GAME_WIDTH / 2, 138, true);
    }
    this.text('MOUSE AIM · CLICK/SPACE SHOOT', GAME_WIDTH / 2, 200, true);
  }

  drawGameOver(score: number, highScore: number): void {
    this.text('GAME OVER', GAME_WIDTH / 2, 90, true);
    this.text(`SCORE ${score}`, GAME_WIDTH / 2, 118, true);
    this.text(`HIGH ${highScore}`, GAME_WIDTH / 2, 136, true);
    this.text('CLICK TO RETRY', GAME_WIDTH / 2, 170, true);
  }

  drawClayBanner(): void {
    this.text('CLAY SHOOTING!', GAME_WIDTH / 2, 24, true);
  }

  drawWaveMessage(text: string): void {
    this.text(text, GAME_WIDTH / 2, 50, true);
  }

  drawPointsPopup(x: number, y: number, points: number, alpha: number): void {
    if (alpha <= 0) return;
    this.ctx.globalAlpha = alpha;
    this.text(`+${points}`, x, y, true);
    this.ctx.globalAlpha = 1;
  }

  private text(
    str: string,
    cx: number,
    y: number,
    center = false,
  ): void {
    this.ctx.font = '8px monospace';
    this.ctx.fillStyle = COLORS.hudShadow;
    const w = this.ctx.measureText(str).width;
    const x = center ? cx - w / 2 : cx;
    this.ctx.fillText(str, x + 1, y + 1);
    this.ctx.fillStyle = COLORS.hud;
    this.ctx.fillText(str, x, y);
  }

}
