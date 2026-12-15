# FORGEWRIGHT

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/didinska21/forgewright-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/didinska21/forgewright-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

**One panel is a forgery. Every find is evidence, every wrong click raises
the forger's suspicion — accuse early for the decaying bonus, or finish the
proof.** A spot-the-difference game across 12 ateliers with 144 differences
and 6 modes.

The original hangs in a gilt frame; the forgery on raw canvas. Nine kinds of
slip hide in the copy — vanished objects, swapped colours, moved, resized,
flipped and re-patterned pieces — plus the forger's three recurring tells:
a signature he could not resist, a shadow falling the wrong way, and an
anachronism from his own century.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` statically).
Mouse or keyboard: arrows move the brass lens, Enter marks a slip, `H` hint,
`B` blink the original over the copy, `L` loupe, `A` accuse, `P` pause,
`M` mute.

Modes: Investigation (the twelve ateliers in order), Interrogation (blitz),
Cold Case (daily seed), Restoration (zen), Blink Lab, and Master Forger
(subtler slips, double score). The first wrong click of each case is free,
proof eases suspicion, and the accuse bonus decays as evidence mounts —
calling it at 5 of 12 slips pays +570, at 11 of 12 only +210.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `dossier.json` with the vendored make.fun library:

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

MIT licensed. All art is drawn in code; all sound is synthesized.

Source layout: `game/src/scenes.js` (the twelve ateliers),
`painters.js` (every brushstroke), `differences.js` (the forger's nine
kinds of slip and the accuse economy), `hud.js` (frames, evidence tags,
suspicion meter), `input.js` (mouse and keyboard lens), `audio.js`
(synthesized paper and brass), `main.js` (the case state machine).
