# FLOODGATE LEDGER

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Abkhas/tactics-fb4-entry/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Abkhas/tactics-fb4-entry/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![license: MIT](https://img.shields.io/badge/license-MIT-2b6cb0)](LICENSE)
[![no build step](https://img.shields.io/badge/build-none%20%C2%B7%20vanilla%20ES%20modules-e8e3d3)](game/index.html)
[![plays offline](https://img.shields.io/badge/network-none%20%C2%B7%20plays%20offline-e8e3d3)](game/index.html)

A turn-based tactics game of a terraced valley that floods one terrace per round. You lead the
Ledger: a small band of pushers, wardens and skirmishers holding the lower terraces of a drowned
valley while the mire climbs out of the water. Every round the floodgate opens and the water rises.
Push the mire into deep water and the valley does the damage for you. Hold the gate and you buy a
round, but you spend the soldiers who could have been pushing.

![FLOODGATE LEDGER, a flood combo staged on the Gatehouse Steps](screenshots/01-flood-combo.png)

## How it plays

- **The grid.** An isometric 9×9 board of terraces at different heights. Height changes HIT and
  changes who can be pushed downhill into the channel.
- **Turn order.** Every unit acts in initiative order, one at a time, shown in the rail. Each turn
  gives movement and AP.
- **Orders.** STRIKE (1 AP), SHOVE (1 AP, 5 morale), HOLD GATE (2 AP, delays the flood, needs
  adjacency to the gate), then the unit's own skills.
- **The flood clock.** At the end of every round the gate opens one terrace. Tiles two levels under
  the water are deep: units standing there drown. When the gate has nothing left to open, the tide
  takes everyone still in the valley.
- **Chain pushes.** A push that carries a unit from terrace to deep water scores links: each link
  adds damage and morale. Push a warden off a cliff into a raider and both go in.
- **The boss.** Each act ends on a Gatekeeper that telegraphs a Flood Slam two rounds ahead, then
  jumps the water two terraces and hits everything near the gate.
- **The campaign.** 24 maps over 3 acts, a camp between maps (relics, runes, recruits), medals, and
  a ledger at the end of every victory that shows rounds, kills, best chain, flood combo, gate held
  and marks.

## The math, exactly

Every number in the HIT panel is the same formula the resolver uses (`game/src/core/compute.js`):

```
HIT  = 90
     + 10 per height level of advantage over the target
     -  5 per tile of distance beyond the weapon's range
     - 10 if the target is guarding
     +  8 if the target is flanked (an ally stands adjacent to it)
     + 10 if the attacker is rallied
     - 10 if the attacker stands in water
     - 20 if the attacker is blinded
       clamped to 5..95

DMG  = max(1, ATK - armour) + 0..2 variance
     + 2 if pushed into shallow water, + 4 into deep, + 2 on collision
```

The preview also shows the expected value of a blind shot, so a low-HIT push is never taken on
faith:

```
EV = (HIT / 100) * meanDamage - 3 (AP) - 4 (the counter-attack)
```

A negative EV is drawn in red: the game tells you when a shot is a bad trade.

## Running it

No build step, no dependencies, no network:

```sh
node serve.ts           # serves game/ on http://localhost:8080
```

Or open `game/index.html` through any static file server. It runs in desktop Chrome.

## Handing it in

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with
the kit's `buildDossier`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

```
game/index.html          the page: one canvas, one module entry
game/src/main.js         the state machine and the loop
game/src/config.js       every tunable number (board, flood, morale, AP, economy)
game/src/input.js        pointer and key input in logical canvas space
game/src/shots.js        the staged scenes behind the screenshots (?shot=)
game/src/core/           the rules: board, units, compute, linker, battle, campaign
game/src/data/           the content tables: classes, skills, foes, bosses, maps, relics, runes,
                         terrains, edicts, medals, difficulties, acts
game/src/render/         the drawing: iso board and units, HUD, screens, the battle view
main.ts                  the hand-in program
serve.ts                 a static server for local play
vendor/makefun-game.ts   the kit's dossier library, unchanged
```

The rules are pure functions over plain data in `game/src/core/`, so a battle can be played headless
in Node as well as in the browser; the renderer only reads state.

## License

MIT, see [LICENSE](LICENSE).
