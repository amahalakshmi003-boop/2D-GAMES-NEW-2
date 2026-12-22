# 2D Game

Phase 1 base setup using HTML5 Canvas and vanilla JavaScript (ES modules).

## Structure
- `index.html` — Canvas shell, HUD (`Level`, `Score`, `Best`, `Time`, `FPS`, `Status`), level selection (`L1`–`L5`), instant restart button, and controls hint
- `style.css` — Layout and canvas styling
- `src/main.js` — Entry point that initializes and starts the game
- `src/game.js` — Game loop (`requestAnimationFrame` with clamped `dt`), pause/restart, rendering, and HUD updates
- `src/input.js` — Keyboard input manager
- `src/scene.js` — Snowy icefield background with aurora, mountains, icefield sheen, sparkles, and layered snowfall
- `src/level.js` — Alpine icefield ground segments, deep crevasses, snow-capped platforms with icicles, and ice crystals
- `src/pyrometer.js` — Optical pyrometer mechanism with colorful animated filaments, kiln indicator lamps, interactive color-matching (`1`–`5`, `Q`/`E`, `+`/`-`, click/drag/wheel), and heat regulation (`T` mode or click badge, `V` vent)
- `src/icecore.js` — Fragile ice-core with melting detection above `1080°C` and Cryo-Shield protection (`B` or click)
- `src/fog.js` — Drifting alpine fog banks that gradually obscure target indicators (`F` to disperse briefly)
- `src/cornices.js` — Cycling snow cornice hazards (`BUILDING` → `WARNING` → `FALLING`) with AABB collision detection against the player
- `src/level1.js` — Level 1 guided pyrometer alignment steps and collectible frost gems
- `src/level2.js` — Level 2 dual-target alignment with tighter `±35°C` tolerance and `12s` round timers (`L` to switch levels)
- `src/level3.js` — Level 3 multiple kiln/kilo zones with `±30°C` tolerance, `10s` timers, and challenging ice-core protection
- `src/level4.js` — Level 4 heavy fog, `1.65x` faster cornice hazards, and complex 3-condition alignment (`±25°C`, `9s` timers)
- `src/level5.js` — Level 5 dual-target precision alignment (`±20°C`, `8s` timers), `1.8x` extreme fog, and `2.0x` maximum cornice hazards
- `src/audio.js` — Web Audio procedural alpine background music and sound effects (`M` to mute/unmute)
- `src/player.js` — Controllable player entity bounded to the canvas with idle/move bob, tilt, and shadow

## Controls
- **Move:** `WASD` or Arrow Keys
- **Pause:** `P` or `Esc`
- **Restart:** `R`

## Run Locally
Serve the folder with any static HTTP server (required for ES modules), for example:
```powershell
python -m http.server 8000
```
Then open `http://localhost:8000`.
