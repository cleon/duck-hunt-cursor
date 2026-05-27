# Duck Hunt — Product Requirements Document

## 1. Overview and goals

Browser-based Duck Hunt clone for an SDLC workshop. Demonstrates plan → design → build → test → release with a playable retro shooter using TypeScript, Vite, and Canvas 2D.

**Goals**

- Faithful “full” scope: Game A/B, two-duck waves, dog reactions, clay bonus, bonus duck, scoring, audio
- Canonical spec lives in this file; implementation must align with milestone acceptance criteria below

## 2. Tech stack

| Layer | Choice |
|-------|--------|
| Language | TypeScript |
| Build | Vite (vanilla-ts template) |
| Render | Canvas 2D, 256×240 logical resolution, pixelated CSS scaling |
| Audio | Web Audio API (synthesized SFX, no ROM assets) |
| Persistence | `localStorage` high score |
| Tests | Vitest (collision + spawn helpers) |

## 3. Game modes and round rules

### Modes

- **Game A**: one duck per wave
- **Game B**: two ducks per wave (independent paths and hitboxes)
- **Clay shooting**: bonus after a **perfect** round (10 waves, at least one hit per wave, zero round misses)

### Round rules

- 10 waves (targets) per round
- **Round miss**: no duck hit in a wave → increment miss count; **3 round misses** → game over
- **Hit flash**: brief full-screen white flash on successful shot
- **Bonus duck**: rare; flies along top; extra points if shot during flash window

### Clay bonus

- Triggered only after a perfect round
- Clay pairs arc across screen; player continues to next round after bonus (classic behavior)

## 4. Entities

### Duck tiers

| Tier | Speed | Points |
|------|-------|--------|
| Black | Fast | 100 |
| Red | Medium | 300 |
| Blue | Slow | 500 |
| Bonus | Very fast, top path | 1500 |

Spawn weights scale with round number (harder tiers more common over time).

### Dog

Between waves: **sniff** → if any hit in wave **retrieve**, else **laugh**.

### Clay

Launched in pairs from bottom corners; parabolic arcs; break on hit.

## 5. UI, audio, visuals

### UI

- Title: Game A / Game B, high score
- HUD: score, round, miss indicators (3)
- Game over screen → title; high score persisted

### Input

- Primary: mouse click to shoot at cursor
- Optional: Space bar (documented in README)

### Audio

Gunshot, hit, miss/laugh, dog bark, round start, game over, clay break — synthesized chiptune-style.

### Visuals

Sky gradient, bush strip, grass foreground, procedural sprites for duck/clay/dog/crosshair.

## 6. Architecture

```
src/
  main.ts
  game/
    Game.ts
    data/constants.ts
    systems/Collision.ts
    systems/Input.ts
    systems/Audio.ts
    systems/Spawner.ts
    entities/Duck.ts
    entities/Clay.ts
    entities/Dog.ts
    render/Renderer.ts
```

**Game loop**: input → update entities → collision → render → audio events.

**Interfaces**

- `GameState`: `title` | `round` | `dog` | `clay` | `gameover`
- `Target`: position, hitbox, type, points, alive, animFrame

## 7. Milestones (acceptance criteria)

| ID | Criteria |
|----|----------|
| M1 | Canvas scene (sky/grass), pixel scaling, crosshair follows pointer |
| M2 | Duck flies across screen, animated, click hit adds score |
| M3 | 10 waves per round, 3 round misses = game over, HUD |
| M4 | Title screen; Game A vs B; two ducks in B |
| M5 | Dog sniff / laugh / retrieve between waves |
| M6 | Three duck tiers + difficulty curve; flashing bonus duck |
| M7 | Perfect round unlocks clay bonus stage |
| M8 | SFX, hit flash, high score, game over flow |
| M9 | Vitest tests, README, build + deploy config |

## 8. Testing plan

### Manual matrix

- Game A: hit and miss single duck
- Game B: hit one, both, or neither
- Third round miss → game over
- Perfect round → clay; continue after clay
- Bonus duck points only when shot during flash

### Automated

- `Collision.pointInRect`
- `Spawner.pickDuckTier` / weight helper

## 9. Risks and out of scope

| Topic | Decision |
|-------|----------|
| Input | Mouse primary; Space optional |
| Assets | Procedural / original-style art only — no Nintendo ROM rips |
| Zapper / multiplayer | Out of scope |
| Mobile | Desktop-first |

## 10. State diagram

```mermaid
stateDiagram-v2
  [*] --> Title
  Title --> GameA: select A
  Title --> GameB: select B
  GameA --> RoundPlay
  GameB --> RoundPlay
  RoundPlay --> RoundEnd: 10 targets done
  RoundEnd --> ClayBonus: perfect round
  RoundEnd --> RoundPlay: continue
  RoundEnd --> GameOver: 3 round misses
  ClayBonus --> RoundPlay
  GameOver --> Title
```
