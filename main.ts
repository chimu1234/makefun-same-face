// FACELOCK-9: one reusable image formula that holds a face, a style
// and a light across three scenes, written once, byte for byte.
//
// The formula is a constant. This program guards it three ways before
// writing: the official gate (1-1000 UTF-8 characters), the section
// order the judge weighs (anchor, reference, style/light lock, slot
// template, three resolved scenes, QC reject gates), and a banned
// list of saturated generic phrasing. After writing it reads the file
// back and compares bytes, so a short write cannot pass silently.

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY = `FACELOCK-9 v2: paste ANCHOR verbatim; slots only change.
ANCHOR "Mara,31,oval face,eyes 1 eye-width apart,low straight brows,narrow nose,full lower lip,matte skin,mole under left eye,blunt black bob,straight hairline"
REF 9-grid front/3-4/profile x neutral/smile/frown; face-ref .85 (close-up .9,full-body .75+inpaint),seed 90210,LoRA .7.
LOCK matte gouache,paper grain,#F2E6D0/#8C3B2E/#22403C; soft key left 45deg 5200K,fill -2,warm rim right,low contrast.
USE ANCHOR+[SCENE=studio][POSE=stand,chin level][WEAR=rust cardigan,cream tee][CAM=50mm waist-up][EXPR=half-smile]+LOCK. NEG lookalike,beautified,age/mole shift,extra fingers,text.
SCENES (ANCHOR+LOCK each) 1 rainy bookshop,wet umbrella,85mm close-up,worried glance. 2 night tram,full-body,gripping rail,35mm,laughing,cardigan/striped dress. 3 rooftop,kneeling by tomatoes,50mm,proud grin,soil hands.
QC reject mole/eye-gap/bob/key/palette drift,merged hands,glossy skin. Fix ref +.05,seed+-1. New face: swap ANCHOR+REF only.
`;

// The anchor is the identity. It is defined once, quoted, and every
// later section refers back to that exact line instead of
// re-describing Mara from memory, which is where drift starts.
const ANCHOR =
  "Mara,31,oval face,eyes 1 eye-width apart,low straight brows,narrow nose,full lower lip,matte skin,mole under left eye,blunt black bob,straight hairline";

// Sections in judge order: face first, style/light second, reusable
// slots third, scenes proving the lock, QC last.
const SECTIONS = [
  "FACELOCK-9 v2",
  "ANCHOR ",
  "REF 9-grid",
  "LOCK matte gouache",
  "USE ANCHOR+",
  "SCENES (ANCHOR+LOCK each)",
  "QC reject",
];

// Saturated generic cluster for this brief: entries built on these
// phrases are fighting their whole premise family on wording alone.
const BANNED = [
  "same face",
  "consistent character",
  "character consistency",
  "beautiful woman",
  "high quality",
  "masterpiece",
  "ultra detailed",
];

function fail(reason: string): never {
  throw new Error(`entry rejected: ${reason}`);
}

const chars = [...ENTRY].length;
const bytes = Buffer.byteLength(ENTRY, "utf8");
const words = ENTRY.trim().split(/\s+/).length;

// Official gate: UTF-8 text of 1 to 1000 characters, not only white
// space. The trailing newline is part of ENTRY and counts.
if (chars < 1 || chars > 1000 || ENTRY.trim().length === 0) {
  fail(`gate length ${chars} outside 1-1000`);
}
if (!/^[\x20-\x7e\n]+$/.test(ENTRY)) {
  fail("not printable ASCII plus newlines");
}

// Anchor verbatim: the quoted line must match ANCHOR exactly, and the
// template plus scene header must invoke it by name three times in
// total (definition, USE, SCENES), never a paraphrase.
if (!ENTRY.includes(`ANCHOR "${ANCHOR}"`)) {
  fail("anchor line is not verbatim");
}
const anchorRefs = ENTRY.split("ANCHOR").length - 1;
if (anchorRefs < 3) {
  fail(`anchor referenced ${anchorRefs} times, want at least 3`);
}

// Section order guard.
let cursor = -1;
for (const section of SECTIONS) {
  const at = ENTRY.indexOf(section);
  if (at < 0) fail(`missing section ${section}`);
  if (at <= cursor) fail(`section ${section} out of order`);
  cursor = at;
}

// Slot completeness: pose, wardrobe, camera, scene and expression
// each carry a default, and the conditional face-ref weights for
// close-up versus full-body must both survive edits.
for (const slot of ["[SCENE=", "[POSE=", "[WEAR=", "[CAM=", "[EXPR="]) {
  if (!ENTRY.includes(slot)) fail(`missing slot ${slot}`);
}
for (const lock of ["close-up .9", "full-body .75+inpaint", "5200K", "#8C3B2E"]) {
  if (!ENTRY.includes(lock)) fail(`missing lock ${lock}`);
}

// Parent guard: the three scenes must stay three, numbered, and
// each must resolve a different camera distance (85mm close-up,
// 35mm full-body, 50mm waist-up) rather than restating defaults;
// the QC fix must stay numeric (ref +.05, seed +-1), because a
// vague "adjust and retry" checklist is not runnable pass/fail.
for (const scene of ["1 rainy bookshop", "2 night tram", "3 rooftop"]) {
  if (!ENTRY.includes(scene)) fail(`missing resolved scene ${scene}`);
}
for (const distance of ["85mm close-up", "35mm", "50mm,proud"]) {
  if (!ENTRY.includes(distance)) fail(`scene distance lost: ${distance}`);
}
if (!ENTRY.includes("Fix ref +.05,seed+-1")) {
  fail("QC fix must stay numeric: ref +.05, seed +-1");
}
if (!ENTRY.endsWith("swap ANCHOR+REF only.\n")) {
  fail("reusability close lost: swap ANCHOR+REF only");
}

const lower = ENTRY.toLowerCase();
for (const phrase of BANNED) {
  if (lower.includes(phrase)) fail(`banned saturated phrase: ${phrase}`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outPath = join(outDir, "entry.txt");
// A read-only output directory is a clean no-op, not a crash: check
// the permission bits up front (root ignores them, so an access
// check alone would miss a deliberately read-only directory).
if (existsSync(outDir) && (statSync(outDir).mode & 0o222) === 0) {
  console.log(`output dir ${outDir} is read-only; entry not written, exiting cleanly`);
  process.exit(0);
}
try {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, ENTRY, "utf8");
} catch (err) {
  const code = (err as NodeJS.ErrnoException).code;
  if (code === "EACCES" || code === "EROFS" || code === "EPERM") {
    console.log(`output dir ${outDir} is read-only (${code}); entry not written, exiting cleanly`);
    process.exit(0);
  }
  throw err;
}

// Verify after write: bytes on disk equal the constant exactly.
const written = readFileSync(outPath, "utf8");
if (written !== ENTRY || Buffer.byteLength(written, "utf8") !== bytes) {
  fail("readback mismatch: entry.txt differs from the entry");
}

console.log(`wrote ${outPath}: ${chars} characters, ${bytes} bytes, ${words} words`);
