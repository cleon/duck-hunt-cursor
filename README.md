# Duck Hunt (TypeScript + Vite)

Browser-based Duck Hunt clone built for an SDLC workshop. Product requirements live in [PRD.md](./PRD.md).

## Quick start

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Controls

| Action | Input |
|--------|--------|
| Aim | Mouse |
| Shoot | Click or **Space** |
| Game A | Click left half of title menu (or upper-left zone) |
| Game B | Click right half of title menu, or press **B** on title screen |
| Retry after game over | Click |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build |
| `npm test` | Run Vitest unit tests |

## Deploy

Static output in `dist/`. For GitHub Pages, push with the included workflow (`.github/workflows/pages.yml`) or upload `dist/` to any static host. Set `base: './'` in `vite.config.ts` for relative asset paths.

## Tests

- `Collision.pointInRect` — hit detection
- `Spawner.pickDuckTier` — difficulty weighting

## Known gaps vs NES

- Mouse instead of Zapper light gun
- Procedural graphics and synthesized audio (no ROM assets)
- Simplified clay bonus pacing

## License

MIT — fan recreation for education; not affiliated with Nintendo.
