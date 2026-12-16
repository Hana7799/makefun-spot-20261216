# DOUBLETAKE — THE WITNESS LIES

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Hana7799/makefun-spot-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Hana7799/makefun-spot-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![make.fun bounty](https://img.shields.io/badge/make.fun-best--spot--the--difference--game--20261216--0400-e8b34b)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![repo](https://img.shields.io/badge/GitHub-Hana7799%2Fmakefun--spot--20261216-6b2d4a)](https://github.com/Hana7799/makefun-spot-20261216)

**48 SCENES · 478 DIFFERENCES · 14 WAYS TO LIE · 7 MODES · BLINK A/B · ACCUSE THE LIE**

Two pictures. One witness. Three claims about real differences — exactly one
of them is a lie. Spot every slip, then accuse the false claim. **Hold B to
blink**: the wrong picture snaps back to the original and every slip pops in
the flicker (or toggle BLINK A/B for hands-free auto-flip).

![cover](screenshots/1-cover.jpg)

## The twist

Every scene pair comes with a witness statement: three claims, two true and
**exactly one lie about a real difference**. Arm **ACCUSE THE LIE**, click the
false claim: **+300** if you are right, **-200** if you are not. One accusation
per scene — and in Interrogation mode it pays +600 / -300 with no hints allowed.

## Content

- **48 hand-authored scenes** in **8 chapters** (parlour, harbour, clockmaker's
  attic, garden, night train, forger's gallery, observatory, picture palace),
  **478 differences** total, 5 to 14 per scene, par times, **144 stars**.
- **14 mutation types**: vanished, appeared, recoloured-with-pattern
  (colourblind-safe stripes/dots), moved, resized, tilted, mirrored, dressed-up,
  relabelled, swapped pair, doubled (small twin), glowing, haloed (gold halo),
  shadowed (long shadow). Late chapters hide one **restless drifting difference**
  with a sparkle trail.
- **60 procedurally painted prop kinds** — no assets, no network. Each chapter
  is a coherent painted set (parlour fireplace and curtains, harbour pier and
  lighthouse beam, clockmaker's gears, garden fountain, night-train carriage,
  gilt gallery, observatory dome, picture-palace proscenium) dressed from its
  own prop pool. Both panels share one seeded composed scene, so every
  difference is fair and generous hit radii keep it friendly. Every paper
  label tag is measured to its words — labels always read whole.
- **8 witnesses** with dossiers, quirks, tells and reliability ratings.

## 7 modes

| Mode | Rules |
|---|---|
| Casebook | 48-scene campaign, stars, unlocks |
| Daily Double | one seeded scene a day, streak |
| Endless Twins | scene after scene |
| Blitz 90 | 90 seconds, finds buy time |
| Zen Parlour | no timer, no penalties |
| Interrogation | no hints, accuse +600 / -300 |
| Cold Case | 75s, 12 differences, wrong click -10s |

## Systems

Combo scoring to **x5**, tiered hints (quadrant → row → exact), a **blink
comparator** (hold B, or auto-flip A/B), a **twin loupe** showing the same
spot in both panels at 2x, a **journal of
oddities** (mutation ledger, witness dossiers, 48 scene postcards), **36
trophies**, tutorial, full keyboard play (arrows + Enter, H, M, A, P, Esc),
WebAudio synth, localStorage save, reduced-motion support, screen-reader status
line. Canvas 1280×720.

## Run

```sh
node serve.ts          # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

Entry for the make.fun bounty
`best-spot-the-difference-game-20261216-0400` ($100). MIT licensed.
