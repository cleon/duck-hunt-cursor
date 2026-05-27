import './style.css';
import { Game } from './game/Game';
import { Renderer } from './game/render/Renderer';
import { Audio } from './game/systems/Audio';
import { Input } from './game/systems/Input';
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = '';

const canvas = document.createElement('canvas');
canvas.id = 'game';
app.appendChild(canvas);

const ctx = canvas.getContext('2d')!;
ctx.imageSmoothingEnabled = false;

const renderer = new Renderer(ctx, canvas);
const input = new Input(canvas);
const audio = new Audio();

renderer.resize();
window.addEventListener('resize', () => renderer.resize());

const unlock = () => audio.unlock();
canvas.addEventListener('pointerdown', unlock, { once: true });

const game = new Game(canvas, renderer, input, audio);
game.start();
