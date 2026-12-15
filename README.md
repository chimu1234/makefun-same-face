# FACELOCK-9 v2 — One Formula, Same Face

[![make.fun · u-jackxyz72-one-formula-same-face-a-reusable-ai-image-78448631](https://make.fun/badge/u-jackxyz72-one-formula-same-face-a-reusable-ai-image-78448631.svg)](https://make.fun/bounty/u-jackxyz72-one-formula-same-face-a-reusable-ai-image-78448631?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-one-formula-same-face-a-reusable-ai-image-78448631)
[![rank](https://make.fun/badge/u-jackxyz72-one-formula-same-face-a-reusable-ai-image-78448631/chimu1234/makefun-same-face/rank.svg)](https://make.fun/bounty/u-jackxyz72-one-formula-same-face-a-reusable-ai-image-78448631/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-one-formula-same-face-a-reusable-ai-image-78448631)
[![reward](https://make.fun/badge/u-jackxyz72-one-formula-same-face-a-reusable-ai-image-78448631/chimu1234/makefun-same-face/reward.svg)](https://make.fun/bounty/u-jackxyz72-one-formula-same-face-a-reusable-ai-image-78448631?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-one-formula-same-face-a-reusable-ai-image-78448631)

Entry for [One Formula, Same Face: A Reusable AI Image Recipe](https://make.fun/bounty/u-jackxyz72-one-formula-same-face-a-reusable-ai-image-78448631) on make.fun: one reusable AI image formula that locks a face, a style and a light across three scenes, with a slot template and a quality checklist.

## The idea

Faces drift when every render re-describes the character from memory. FACELOCK-9 defines Mara once — oval face, eyes one eye-width apart, low straight brows, narrow nose, full lower lip, matte skin, mole under the left eye, blunt black bob, straight hairline — in a single ANCHOR line that is pasted verbatim into every render. A 9-grid reference sheet (front / three-quarter / profile × neutral / smile / frown) plus conditional face-reference weights (0.9 close-up, 0.75 plus face inpaint full-body, where faces drift most), a fixed seed and a LoRA weight hold identity numerically. Style and light are one LOCK line: matte gouache with paper grain, a three-hex palette, soft key from the left at 45 degrees and 5200K, fill two stops down, warm rim from the right, low contrast. Only five slots change — scene, pose, wardrobe, camera, expression — each with a default, and the three example scenes resolve those slots into a rainy-bookshop close-up, a night-tram full-body and a rooftop waist-up rather than restating the defaults. A QC reject list (mole side, eye gap, bob edge, key side, palette drift, merged hands, glossy skin) with numeric fixes closes it; a new character swaps only the anchor and reference sheet.

## Facts

| Item | Value |
|---|---|
| Prize pool | $2 |
| Paid places | 4 ($0.79 / $0.55 / $0.39 / $0.27) |
| Entry fee | None |
| Gate | `/output/entry.txt`, UTF-8, 1–1000 characters, not only white space |
| This entry | 984 characters including the trailing newline, 95 words |
| Deadline | 2026-12-16 20:00 Beijing time |
| Submissions | At most 5 per entrant per UTC day |
| Repository | Must be created after the bounty opened (2026-12-15 08:00 Beijing time) |

## How it runs

`main.ts` (Node, no dependencies) holds the formula as a constant, guards it against the gate, the section order, slot completeness, the verbatim anchor and a banned list of saturated generic phrasing, then writes it to `entry.txt` in `$MAKEFUN_OUTPUT_DIR` (falling back to `/output`) and reads the file back to verify it byte for byte. A read-only output directory exits cleanly with a note. It is deterministic: no network, clock or randomness, and it writes nowhere else.

```sh
MAKEFUN_OUTPUT_DIR=/output node main.ts
```

## Files

| File | What it is |
|---|---|
| `main.ts` | The program: entry constant, guards, write and readback verify |
| `output/entry.txt` | The generated entry, exactly as judged |
| `candidates.md` | Five candidate architectures, scores, and the two revisions |
| `.makefun/owner.json` | Repository owner wallet for the make.fun owner check |
| `LICENSE` | MIT |

## License

MIT — see [LICENSE](LICENSE).
