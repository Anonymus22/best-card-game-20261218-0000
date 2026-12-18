# MOONPETAL DUEL

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Anonymus22/best-card-game-20261218-0000/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Anonymus22/best-card-game-20261218-0000/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

A garden spirit card duel against Vesper, the Moon Keeper. Original cards,
art, rules and synthesized sound; a full duel takes about 2-4 minutes.

## How to play

- Both heroes start at 20 life. Petals are your energy: they refill every
  turn and the cap grows by one, so cheap tempo plays early become star
  whales and starfalls late.
- Play spirit cards into your four lanes. A new spirit waits one turn, then
  click it and its prey. Lanes block: a spirit must face the rival spirit
  in its own lane (which strikes back) before it can reach Vesper, so
  where you plant a spirit matters as much as which one.
- Chain one element: the second sun/moon/rain/leaf card in a row is
  empowered +1, the third +2 and draws a card. Holding a spell to complete
  a chain is often worth more than firing it now.
- Element wheel: Sun > Rain > Leaf > Moon > Sun. Striking your prey deals
  +1 damage. Elements are told apart by colour and shape (disc, crescent,
  droplet, leaf), never by text alone.
- Vesper telegraphs her intent every turn. Read it, then block with a
  veil, heal with rain, or race her life total down.
- Spells: Petal Bolt and Starfall damage, Moon Veil shields, Vine Surge
  buffs, Rain Shower heals and draws, Seed Drift draws two.
- Win with life to spare and quickly for a three-star legendary bloom.

Controls: click a card, then a lane or target. Keyboard: 1-7 select a
card, Enter plays it, A strikes Vesper with a ready spirit, Space ends
the turn, R restarts, Escape cancels a selection.

## How to run

```sh
node serve.ts        # then open http://localhost:8080
```

The game is static files under `game/` with no build step and no network
requests. Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/`
and `screenshots/` to the output folder and writes `dossier.json`.

Screenshots are staged through the game's own deterministic scenes:
`?shot=cover`, `?shot=title`, `?shot=win`, `?shot=loss`.
