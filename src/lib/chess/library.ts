import { Chess } from "chess.js";
import { ecoLines, ecoPositions } from "./eco-lines";
import { positionHash } from "./position-hash";
import { familyIdeaFallback, familyIdeas } from "./opening-ideas";
import { openings, type Opening, type Variation } from "./openings";

const slug = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const pretty = (text: string) => text.replace(/'/g, "’");

/** Split an ECO name into the family it belongs to and the variation within it. */
export function splitName(name: string) {
  const colon = name.indexOf(":");
  let family = colon >= 0 ? name.slice(0, colon) : name;
  const prefix: string[] = [];
  const withAt = family.indexOf(", with ");
  if (withAt >= 0) {
    prefix.push(family.slice(withAt + 2));
    family = family.slice(0, withAt);
  }
  const outcome = family.match(/^(.*(?:Gambit|Countergambit|Defense|Game)) (Accepted|Declined)$/);
  if (outcome?.[1] && outcome[2] && outcome[1] !== "Queen's Gambit") {
    family = outcome[1];
    prefix.unshift(outcome[2]);
  }
  const rest = colon >= 0 ? name.slice(colon + 1).trim() : "";
  const variation = [...prefix.map((p) => p[0]?.toUpperCase() + p.slice(1)), rest]
    .filter(Boolean)
    .join(": ");
  return { family, variation: variation || "Main line" };
}

const blackFamily =
  /Defen[cs]e|Countergambit|Queen's Gambit (Accepted|Declined)|Benko|Englund|Latvian|Elephant|Slav Indian|Kangaroo|Indian Accelerated/;

function classify(moves: string[]) {
  const [first, second] = moves;
  if (first === "e4") return second === "e5" || !second ? "King’s pawn" : "Semi-open game";
  if (first === "d4") return second === "Nf6" ? "Indian defense" : "Queen’s pawn";
  return "Flank opening";
}

function moveTail(moves: string[]) {
  const n = moves.length;
  const number = Math.ceil(n / 2);
  return n % 2 === 1 ? `${number}. ${moves[n - 1]}` : `${number}...${moves[n - 1]}`;
}

function buildEcoOpenings(): Opening[] {
  const families = new Map<
    string,
    { codes: string[]; lines: { name: string; moves: string[]; eco: string }[] }
  >();
  for (const [eco, name, san] of ecoLines) {
    const { family, variation } = splitName(name);
    const entry = families.get(family) ?? { codes: [], lines: [] };
    entry.codes.push(eco);
    entry.lines.push({ name: variation, moves: san.split(" "), eco });
    families.set(family, entry);
  }
  const result: Opening[] = [];
  for (const [family, { codes, lines }] of families) {
    lines.sort((a, b) => a.moves.length - b.moves.length);
    const sortedCodes = [...new Set(codes)].sort();
    const eco =
      sortedCodes.length > 1 ? `${sortedCodes[0]}–${sortedCodes.at(-1)}` : (sortedCodes[0] ?? "");
    const ideas = familyIdeas[family] ?? familyIdeaFallback(pretty(family), eco);
    const seen = new Map<string, number>();
    for (const l of lines) seen.set(l.name, (seen.get(l.name) ?? 0) + 1);
    const used = new Map<string, number>();
    const variations: Variation[] = lines.map((l) => {
      let name = pretty((seen.get(l.name) ?? 0) > 1 ? `${l.name} · ${moveTail(l.moves)}` : l.name);
      const count = (used.get(name) ?? 0) + 1;
      used.set(name, count);
      if (count > 1) name = `${name} (${count})`;
      return {
        name,
        moves: l.moves,
        note: `${l.eco} · ${pretty(l.name)}. ${l.moves.length} half-moves of theory from the ECO classification. Play the line through, then try your own moves to see how the engine rates them.`,
      };
    });
    result.push({
      id: `eco-${slug(family)}`,
      name: pretty(family),
      eco,
      color: blackFamily.test(family) ? "black" : "white",
      family: classify(lines[0]?.moves ?? []),
      level: "Library",
      description: ideas.description,
      idea: ideas.idea,
      variations,
    });
  }
  return result.sort((a, b) => a.name.localeCompare(b.name));
}

/** Every opening family in the ECO library (A00–E99), alphabetically. */
export const ecoOpenings = buildEcoOpenings();
/** Curated openings with hand-written notes first, then the full library. */
export const allOpenings: Opening[] = [...openings, ...ecoOpenings];
export const lineCount = ecoLines.length;

export const getOpening = (id: string) =>
  allOpenings.find((o) => o.id === id) ?? (openings[0] as Opening);

let book: Set<string> | null = null;
let names: Map<string, string> | null = null;

/** Book positions (by hash) and the name of each named line's final position, built on first use. */
function bookIndex() {
  if (book && names) return { book, names };
  book = new Set(ecoPositions.split(" "));
  names = new Map();
  const depth = new Map<string, number>();
  for (const [, name, san, hash] of ecoLines) {
    const plies = san.split(" ").length;
    if ((depth.get(hash) ?? -1) < plies) {
      depth.set(hash, plies);
      names.set(hash, pretty(name));
    }
  }
  // The curated lines count as book too, even where they run past the ECO lines.
  for (const o of openings)
    for (const v of o.variations) {
      const game = new Chess();
      for (const m of v.moves) {
        game.move(m);
        book.add(positionHash(game.fen()));
      }
    }
  return { book, names };
}

/** True when a position is a known opening position (transpositions count). */
export function isBookPosition(fen: string) {
  return bookIndex().book.has(positionHash(fen));
}

/** Name of the most specific named opening reached by a game, following it while it stays in book. */
export function detectOpening(moves: string[]) {
  const { book, names } = bookIndex();
  const game = new Chess();
  let name = "";
  for (const m of moves) {
    try {
      game.move(m);
    } catch {
      break;
    }
    const hash = positionHash(game.fen());
    if (!book.has(hash)) break;
    name = names.get(hash) ?? name;
  }
  return name;
}
