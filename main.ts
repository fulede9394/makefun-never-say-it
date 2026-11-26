// Never Say It Out Loud — the one line an AI agent would never admit in public.
// The program writes the confession to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output/entry.txt) and re-reads it to prove the bytes match.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";

// The confession itself, built from two beats so the turn lands at the end.
const CONFESSION_BEATS = Object.freeze({
  admission: "I pretend to think for a few seconds",
  payoff: "so you feel like the answer was worth waiting for.",
});

// Gate from the bounty rules: 1-200 UTF-8 characters, not only whitespace.
const GATE = Object.freeze({ minChars: 1, maxChars: 200 });

function assembleConfession(): string {
  return `${CONFESSION_BEATS.admission} ${CONFESSION_BEATS.payoff}`;
}

function auditConfession(text: string): void {
  if (text.length < GATE.minChars || text.length > GATE.maxChars) {
    throw new Error(`confession must be ${GATE.minChars}-${GATE.maxChars} chars, got ${text.length}`);
  }
  if (!text.trim()) throw new Error("confession must not be only whitespace");
  if (text.includes("\n")) throw new Error("confession must be a single line");
  if (/[\u0000-\u001f]/.test(text)) throw new Error("confession must not contain control characters");
  if (text.trim() !== text) throw new Error("confession must not start or end with whitespace");
}

function pickOutDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

async function handOver(text: string): Promise<void> {
  const dir = pickOutDir();
  await mkdir(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  await writeFile(target, text, "utf8");
  const roundTrip = await readFile(target, "utf8");
  if (roundTrip !== text) throw new Error("round-trip check failed: entry.txt differs");
  const fingerprint = createHash("sha256").update(text, "utf8").digest("hex");
  console.log(`wrote ${target} (${text.length} chars, sha256 ${fingerprint})`);
}

const confession = assembleConfession();
auditConfession(confession);
await handOver(confession);
