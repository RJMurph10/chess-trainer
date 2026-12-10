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

/* ------------------------------------------------------------------
 * Opponent defenses: the different ways the other side can meet an opening.
 * ------------------------------------------------------------------ */

/** ECO names that belong to each curated opening, beyond its own variations. */
const curatedFamilies: Record<string, (name: string) => boolean> = {
  "queens-gambit": (n) =>
    /^(Queen's Gambit( Declined| Accepted)?|Slav Defense|Semi-Slav Defense|Tarrasch Defense)(:|,|$)/.test(
      n,
    ),
  "ruy-lopez": (n) => /^Ruy Lopez(:|$)/.test(n),
  "italian-game": (n) => /^Italian Game(:|$)/.test(n),
  "london-system": (n) => n.includes("London System"),
  "english-opening": (n) => /^English Opening(:|$)/.test(n),
  "vienna-game": (n) => /^Vienna (Game|Gambit)/.test(n),
  "caro-kann": (n) => /^Caro-Kann Defense(:|$)/.test(n),
  sicilian: (n) => /^Sicilian Defense(:|$)/.test(n),
  french: (n) => /^French Defense(:|$)/.test(n),
  "kings-indian": (n) => /^King's Indian Defense(:|$)/.test(n),
  scandinavian: (n) => /^Scandinavian Defense(:|$)/.test(n),
  "queens-gambit-declined": (n) => /^Queen's Gambit Declined(:|$)/.test(n),
};

export interface DefenseLine extends Variation {
  /** Index in the opening's own `variations`, when the line is one of them. */
  source?: number;
}
export interface Defense {
  name: string;
  lines: DefenseLine[];
}

const baseName = (name: string) =>
  name
    .replace(/ \(\d+\)$/, "")
    .replace(/ · .*$/, "")
    .split(",")[0]
    ?.trim() ?? name;

function uniqueNames(lines: DefenseLine[]) {
  const used = new Map<string, number>();
  for (const l of lines) {
    const count = (used.get(l.name) ?? 0) + 1;
    used.set(l.name, count);
    if (count > 1) l.name = `${l.name} · ${moveTail(l.moves)}`;
  }
  return lines;
}

const defenseCache = new Map<string, Defense[]>();

/**
 * Groups the lines of an opening by the opponent's choice (e.g. against the Queen's Gambit:
 * Declined, Accepted, Slav, Semi-Slav…). Curated openings list their coach lines first and
 * also draw on matching lines from the ECO library.
 */
export function opponentDefenses(opening: Opening): Defense[] {
  const cached = defenseCache.get(opening.id);
  if (cached) return cached;
  const groups = new Map<string, DefenseLine[]>();
  const add = (group: string, line: DefenseLine) => {
    const list = groups.get(group) ?? [];
    if (!list.some((l) => l.moves.join(" ") === line.moves.join(" "))) list.push(line);
    groups.set(group, list);
  };
  const result: Defense[] = [];
  const match = curatedFamilies[opening.id];
  if (match) {
    result.push({
      name: "Coach’s main lines",
      lines: opening.variations.map((v, i) => ({ ...v, source: i })),
    });
    const primary = opening.name.replace(/’/g, "'");
    for (const [eco, name, san] of ecoLines) {
      if (!match(name)) continue;
      const { family, variation } = splitName(name);
      const group =
        family === primary || family === primary.replace(/ Defense$/, "")
          ? baseName(variation)
          : pretty(family);
      add(pretty(group), {
        name: pretty(
          family === primary ? variation : variation === "Main line" ? family : `${variation}`,
        ),
        moves: san.split(" "),
        note: `${eco} · ${pretty(name)}. Theory line from the ECO classification.`,
      });
    }
  } else {
    opening.variations.forEach((v, i) => add(baseName(v.name), { ...v, source: i }));
  }
  const rest = [...groups]
    .map(([name, all]) => {
      // Very short lines end before there is anything to practise.
      const sorted = all.sort((a, b) => a.moves.length - b.moves.length);
      const deep = sorted.filter((l) => l.moves.length >= 8);
      return { name, lines: uniqueNames(deep.length ? deep : sorted.slice(-1)) };
    })
    .filter((d) => d.lines.some((l) => l.moves.length >= 6))
    .sort((a, b) =>
      a.name === "Main line" ? -1 : b.name === "Main line" ? 1 : a.name.localeCompare(b.name),
    );
  result.push(...rest);
  defenseCache.set(opening.id, result);
  return result;
}

/**
 * A sensible default line in a defense: the most general named line (fewest sub-variations)
 * between 8 and 20 half-moves, preferring the deeper one on a tie.
 */
export function defaultLine(defense: Defense) {
  const score = (l: DefenseLine) => {
    const fits = l.moves.length >= 8 && l.moves.length <= 20 ? 0 : 100;
    return fits + l.name.split(",").length * 10 - l.moves.length / 100;
  };
  let best = 0;
  defense.lines.forEach((l, i) => {
    if (score(l) < score(defense.lines[best] as DefenseLine)) best = i;
  });
  return best;
}

/** Name of the ECO line ending exactly at a position, if any. */
export function positionName(fen: string) {
  return bookIndex().names.get(positionHash(fen)) ?? "";
}

/**
 * How many half-moves of a line to set up before practice starts: up to the point where
 * the defense (or else the opening) is first named, leaving at least three moves per side.
 */
export function theoryStart(line: string[], defenseName: string, openingName: string) {
  const want = [defenseName, openingName]
    .map((n) => n.replace(/’/g, "'").toLowerCase())
    .filter((n) => n && !n.startsWith("coach") && n !== "main line");
  const game = new Chess();
  let named = 0;
  for (let i = 0; i < line.length; i++) {
    game.move(line[i] as string);
    const name = positionName(game.fen()).replace(/’/g, "'").toLowerCase();
    if (name && want.some((w) => name.includes(w))) {
      named = i + 1;
      if (name.includes(want[0] ?? "\u0000")) break;
    }
  }
  return Math.max(0, Math.min(named, line.length - 6));
}
