import { GAME_HEIGHT, GAME_WIDTH } from '../data/constants';

export class Input {
  pointerX = GAME_WIDTH / 2;
  pointerY = GAME_HEIGHT / 2;
  clicked = false;
  clickX = 0;
  clickY = 0;

  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    canvas.addEventListener('mousemove', (e) => this.onMove(e));
    canvas.addEventListener('click', (e) => this.onClick(e));
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        this.clicked = true;
        this.clickX = this.pointerX;
        this.clickY = this.pointerY;
      }
    });
  }

  private toGameCoords(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * GAME_WIDTH;
    const y = ((clientY - rect.top) / rect.height) * GAME_HEIGHT;
    return {
      x: Math.max(0, Math.min(GAME_WIDTH, x)),
      y: Math.max(0, Math.min(GAME_HEIGHT, y)),
    };
  }

  private onMove(e: MouseEvent): void {
    const { x, y } = this.toGameCoords(e.clientX, e.clientY);
    this.pointerX = x;
    this.pointerY = y;
  }

  private onClick(e: MouseEvent): void {
    const { x, y } = this.toGameCoords(e.clientX, e.clientY);
    this.pointerX = x;
    this.pointerY = y;
    this.clicked = true;
    this.clickX = x;
    this.clickY = y;
  }

  consumeClick(): { x: number; y: number } | null {
    if (!this.clicked) return null;
    this.clicked = false;
    return { x: this.clickX, y: this.clickY };
  }
}
