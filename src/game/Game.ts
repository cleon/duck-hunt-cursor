import {
  CLAY_PER_BONUS,
  HIGH_SCORE_KEY,
  MAX_ROUND_MISSES,
  WAVES_PER_ROUND,
  type GameMode,
} from './data/constants';
import { createClay, clayExpired, getClayHitbox, updateClay, type ClayInstance } from './entities/Clay';
import {
  advanceDogFromSniff,
  startDogInterlude,
  updateDog,
  type DogState,
} from './entities/Dog';
import {
  createDuck,
  duckOffScreen,
  duckPoints,
  getDuckHitbox,
  updateDuck,
  type DuckInstance,
} from './entities/Duck';
import { Renderer } from './render/Renderer';
import { Audio } from './systems/Audio';
import { pointInRect } from './systems/Collision';
import { Input } from './systems/Input';
import { pickDuckTier, shouldSpawnBonusDuck } from './systems/Spawner';

export type GameState = 'title' | 'round' | 'dog' | 'clay' | 'gameover';

type WavePhase = 'spawn' | 'flying' | 'done';

export class Game {
  state: GameState = 'title';
  mode: GameMode = 'A';
  score = 0;
  round = 1;
  wave = 0;
  roundMisses = 0;
  roundMissesThisRound = 0;
  waveHitsThisRound = 0;
  highScore = 0;

  ducks: DuckInstance[] = [];
  clays: ClayInstance[] = [];
  dog: DogState = { phase: 'hidden', timer: 0 };
  wavePhase: WavePhase = 'spawn';
  waveHadHit = false;
  hitFlash = 0;
  message = '';
  messageTimer = 0;
  titleBlink = true;
  blinkTimer = 0;
  clayRemaining = 0;
  claySpawnCooldown = 0;
  dogAnimT = 0;
  pointsPopups: { x: number; y: number; pts: number; t: number }[] = [];

  private lastTime = 0;
  private spawnTimer = 0;
  private titleKeyB = false;

  private renderer: Renderer;
  private input: Input;
  private audio: Audio;

  constructor(
    _canvas: HTMLCanvasElement,
    renderer: Renderer,
    input: Input,
    audio: Audio,
  ) {
    this.renderer = renderer;
    this.input = input;
    this.audio = audio;
    this.highScore = Number(localStorage.getItem(HIGH_SCORE_KEY) || 0);
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyB' && this.state === 'title') this.titleKeyB = true;
    });
  }

  start(): void {
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  private loop(now: number): void {
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.update(dt);
    this.render();
    requestAnimationFrame((t) => this.loop(t));
  }

  private update(dt: number): void {
    this.blinkTimer += dt;
    if (this.blinkTimer > 0.5) {
      this.blinkTimer = 0;
      this.titleBlink = !this.titleBlink;
    }
    if (this.hitFlash > 0) this.hitFlash -= dt * 4;
    if (this.messageTimer > 0) {
      this.messageTimer -= dt;
      if (this.messageTimer <= 0) this.message = '';
    }
    this.dogAnimT += dt;
    this.pointsPopups = this.pointsPopups
      .map((p) => ({ ...p, t: p.t - dt }))
      .filter((p) => p.t > 0);

    switch (this.state) {
      case 'title':
        this.updateTitle();
        break;
      case 'round':
        this.updateRound(dt);
        break;
      case 'dog':
        this.updateDogState(dt);
        break;
      case 'clay':
        this.updateClay(dt);
        break;
      case 'gameover':
        this.updateGameOver();
        break;
    }
  }

  private updateTitle(): void {
    if (this.titleKeyB) {
      this.titleKeyB = false;
      this.startGame('B');
      return;
    }
    const click = this.input.consumeClick();
    if (!click || click.y < 95 || click.y > 165) return;
    if (click.x < 128) this.startGame('A');
    else this.startGame('B');
  }

  private startGame(mode: GameMode): void {
    this.mode = mode;
    this.score = 0;
    this.round = 1;
    this.wave = 0;
    this.roundMisses = 0;
    this.roundMissesThisRound = 0;
    this.waveHitsThisRound = 0;
    this.state = 'round';
    this.audio.roundStart();
    this.beginWave();
  }

  private beginWave(): void {
    this.wave++;
    if (this.wave > WAVES_PER_ROUND) {
      this.endRound();
      return;
    }
    this.wavePhase = 'spawn';
    this.waveHadHit = false;
    this.spawnTimer = 0.3;
    this.ducks = [];
    this.message = `WAVE ${this.wave}`;
    this.messageTimer = 1.2;
  }

  private spawnWaveDucks(): void {
    const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
    const tier = pickDuckTier(this.round);
    this.ducks.push(createDuck(tier, dir));
    if (this.mode === 'B') {
      const dir2: 1 | -1 = dir === 1 ? -1 : 1;
      this.ducks.push(createDuck(pickDuckTier(this.round), dir2));
    }
    if (shouldSpawnBonusDuck()) {
      this.ducks.push(createDuck('bonus', Math.random() < 0.5 ? 1 : -1, 'top'));
    }
    this.wavePhase = 'flying';
  }

  private updateRound(dt: number): void {
    if (this.wavePhase === 'spawn') {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) this.spawnWaveDucks();
      return;
    }

    for (const d of this.ducks) {
      updateDuck(d, dt);
      if (d.alive && duckOffScreen(d)) d.alive = false;
    }

    const click = this.input.consumeClick();
    if (click) {
      this.audio.gunshot();
      let hitSomething = false;
      for (const d of this.ducks) {
        if (!d.alive) continue;
        if (pointInRect(click.x, click.y, getDuckHitbox(d))) {
          d.alive = false;
          const pts = duckPoints(d);
          this.score += pts;
          this.waveHadHit = true;
          this.hitFlash = 1;
          this.audio.hit();
          if (d.tier === 'bonus') this.audio.bonus();
          this.pointsPopups.push({ x: d.x, y: d.y, pts, t: 1 });
          hitSomething = true;
        }
      }
      if (!hitSomething) this.audio.miss();
    }

    const stillFlying = this.ducks.some(
      (d) => d.alive && !duckOffScreen(d),
    );

    if (
      !stillFlying &&
      this.ducks.length > 0 &&
      this.wavePhase === 'flying'
    ) {
      if (!this.waveHadHit) {
        this.roundMisses++;
        this.roundMissesThisRound++;
        this.message = 'FLY AWAY!';
        this.messageTimer = 1;
        if (this.roundMisses >= MAX_ROUND_MISSES) {
          this.goGameOver();
          return;
        }
      } else {
        this.waveHitsThisRound++;
      }
      this.wavePhase = 'done';
      this.dog = startDogInterlude(this.waveHadHit);
      this.state = 'dog';
    }
  }

  private updateDogState(dt: number): void {
    if (this.dog.phase === 'sniff') {
      this.dog.timer -= dt;
      if (this.dog.timer <= 0) {
        this.dog = advanceDogFromSniff(this.waveHadHit);
        if (this.waveHadHit) this.audio.bark();
        else this.audio.laugh();
      }
      return;
    }
    this.dog = updateDog(this.dog, dt);
    if (this.dog.phase === 'hidden' && this.dog.timer <= 0) {
      this.state = 'round';
      this.beginWave();
    }
  }

  private endRound(): void {
    const perfect =
      this.waveHitsThisRound >= WAVES_PER_ROUND &&
      this.roundMissesThisRound === 0;
    this.wave = 0;
    this.roundMissesThisRound = 0;
    this.waveHitsThisRound = 0;
    if (perfect) {
      this.message = 'PERFECT! CLAY BONUS';
      this.messageTimer = 2;
      this.startClay();
      return;
    }
    this.round++;
    this.audio.roundStart();
    this.beginWave();
  }

  private startClay(): void {
    this.state = 'clay';
    this.clayRemaining = CLAY_PER_BONUS;
    this.clays = [];
    this.claySpawnCooldown = 0;
  }

  private spawnClayPair(): void {
    this.clays.push(createClay('left'), createClay('right'));
  }

  private updateClay(dt: number): void {
    for (const c of this.clays) updateClay(c, dt);
    this.clays = this.clays.filter((c) => c.alive && !clayExpired(c));

    const click = this.input.consumeClick();
    if (click) {
      this.audio.gunshot();
      for (const c of this.clays) {
        if (!c.alive) continue;
        if (pointInRect(click.x, click.y, getClayHitbox(c))) {
          c.alive = false;
          this.score += 100;
          this.hitFlash = 0.8;
          this.audio.clayBreak();
          this.clayRemaining--;
        }
      }
    }

    if (this.clays.length === 0 && this.clayRemaining > 0) {
      this.claySpawnCooldown -= dt;
      if (this.claySpawnCooldown <= 0) {
        this.spawnClayPair();
        this.claySpawnCooldown = 1.1;
      }
    }

    if (this.clayRemaining <= 0 && this.clays.length === 0) {
      this.round++;
      this.state = 'round';
      this.audio.roundStart();
      this.beginWave();
    }
  }

  private goGameOver(): void {
    this.state = 'gameover';
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem(HIGH_SCORE_KEY, String(this.highScore));
    }
    this.audio.gameOver();
  }

  private updateGameOver(): void {
    if (this.input.consumeClick()) {
      this.state = 'title';
    }
  }

  private render(): void {
    this.renderer.clear();
    if (this.state === 'title') {
      this.renderer.drawTitle(this.highScore, this.titleBlink);
      this.renderer.drawCrosshair(this.input.pointerX, this.input.pointerY);
      return;
    }
    if (this.state === 'gameover') {
      this.renderer.drawBackground();
      this.renderer.drawGameOver(this.score, this.highScore);
      return;
    }

    this.renderer.drawBackground();
    if (this.state === 'clay') this.renderer.drawClayBanner();
    for (const d of this.ducks) this.renderer.drawDuck(d);
    for (const c of this.clays) this.renderer.drawClay(c);
    this.renderer.drawDog(this.dog.phase, this.dogAnimT);
    this.renderer.drawHitFlash(this.hitFlash);
    this.renderer.drawHud(
      this.score,
      this.round,
      Math.min(this.wave, WAVES_PER_ROUND),
      this.roundMisses,
      this.mode,
    );
    if (this.message) this.renderer.drawWaveMessage(this.message);
    for (const p of this.pointsPopups) {
      this.renderer.drawPointsPopup(p.x, p.y - (1 - p.t) * 20, p.pts, p.t);
    }
    this.renderer.drawCrosshair(this.input.pointerX, this.input.pointerY);
  }
}
