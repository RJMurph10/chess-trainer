/**
 * Builds src/lib/chess/eco-lines.ts from the lichess-org/chess-openings TSV files
 * (https://github.com/lichess-org/chess-openings, CC0 public domain).
 *
 * Usage: bun scripts/build-eco.ts a.tsv b.tsv c.tsv d.tsv e.tsv > src/lib/chess/eco-lines.ts
 *
 * Besides each line, it stores a hash of every position reached in the library so the
 * app can recognise book moves (including transpositions) without replaying 3,000+ lines.
 */
import { readFileSync } from "node:fs";
import { Chess } from "chess.js";
import { positionHash } from "../src/lib/chess/position-hash";

const rows: [string, string, string, string][] = [];
const book = new Set<string>();
for (const path of process.argv.slice(2)) {
  const [, ...lines] = readFileSync(path, "utf8").trim().split("\n");
  for (const line of lines) {
    const [eco = "", name = "", pgn = ""] = line.split("\t");
    const moves = pgn.split(" ").filter((t) => !/^\d+\./.test(t));
    const game = new Chess();
    for (const m of moves) {
      game.move(m);
      book.add(positionHash(game.fen()));
    }
    rows.push([eco, name, moves.join(" "), positionHash(game.fen())]);
  }
}
const out = [
  "// Built by scripts/build-eco.ts from lichess-org/chess-openings (CC0 public domain).",
  "// Rerun the script to refresh. Each entry is [ECO, name, moves in SAN, final position hash].",
  "export const ecoLines: [string, string, string, string][] = [",
  ...rows.map((r) => `  ${JSON.stringify(r)},`),
  "];",
  "/** Hashes of every position reached by a line above. */",
  `export const ecoPositions = ${JSON.stringify([...book].join(" "))};`,
  "",
];
process.stdout.write(out.join("\n"));
