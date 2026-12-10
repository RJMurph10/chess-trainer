import { Chess, type Move } from "chess.js";
import { isBookPosition } from "./library";

/** Move-quality labels shown after every move, in the style of popular game-review tools. */
export type MoveLabel =
  | "brilliant"
  | "great"
  | "best"
  | "excellent"
  | "good"
  | "book"
  | "inaccuracy"
  | "mistake"
  | "miss"
  | "blunder";

export const labelInfo: Record<MoveLabel, { name: string; article: string }> = {
  brilliant: { name: "Brilliant", article: "brilliant" },
  great: { name: "Great", article: "a great move" },
  best: { name: "Best", article: "the best move" },
  excellent: { name: "Excellent", article: "excellent" },
  good: { name: "Good", article: "good" },
  book: { name: "Book", article: "a book move" },
  inaccuracy: { name: "Inaccuracy", article: "an inaccuracy" },
  mistake: { name: "Mistake", article: "a mistake" },
  miss: { name: "Miss", article: "a miss" },
  blunder: { name: "Blunder", article: "a blunder" },
};

/** Expected score (0–100) for the side with `cp` centipawns of advantage. */
export function winPercent(cp: number) {
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
}

/** Mate scores are folded into very large centipawn values. */
export const MATE_CP = 10000;
export function scoreToCp(score: { cp?: number; mate?: number }) {
  if (score.mate !== undefined) {
    if (score.mate === 0) return -MATE_CP;
    return Math.sign(score.mate) * (MATE_CP - Math.abs(score.mate) * 10);
  }
  return score.cp ?? 0;
}

/** True when move `index` reaches a position from the opening library (transpositions count). */
export function isBookMove(moves: string[], index: number) {
  const game = new Chess();
  try {
    for (const m of moves.slice(0, index + 1)) game.move(m);
  } catch {
    return false;
  }
  return isBookPosition(game.fen());
}

const values: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
export function material(chess: Chess, color: "w" | "b") {
  let total = 0;
  for (const row of chess.board())
    for (const sq of row) if (sq) total += (sq.color === color ? 1 : -1) * (values[sq.type] ?? 0);
  return total;
}

/** Engine facts about one move, all from the mover's point of view. */
export interface MoveFacts {
  /** Expected score with the engine's best move. */
  bestWin: number;
  /** Expected score after the move that was played. */
  playedWin: number;
  /** Expected score with the engine's second-best move, if there was one. */
  secondWin?: number;
  /** Whether the played move is the engine's top choice. */
  isTop: boolean;
  /** Number of legal moves in the position before the move. */
  legalMoves: number;
  /** Material change for the mover across the move and the opponent's best reply. */
  materialSwing: number;
}

/** Classify a non-book move from engine facts. `previous` is the label of the opponent's last move. */
export function classifyMove(facts: MoveFacts, previous?: MoveLabel): MoveLabel {
  if (facts.legalMoves <= 1) return "best";
  const loss = Math.max(0, facts.bestWin - facts.playedWin);
  const nearBest = facts.isTop || loss <= 2;
  if (nearBest && facts.materialSwing <= -2 && facts.playedWin >= 50 && facts.bestWin < 97)
    return "brilliant";
  if (
    facts.isTop &&
    facts.secondWin !== undefined &&
    facts.bestWin - facts.secondWin >= 15 &&
    facts.playedWin >= 40
  )
    return "great";
  if (facts.isTop || loss <= 0.5) return "best";
  if (loss <= 2) return "excellent";
  if (loss <= 5) return "good";
  const punished = previous === "mistake" || previous === "blunder";
  if (loss <= 10) return punished ? "miss" : "inaccuracy";
  if (loss <= 20) return punished ? "miss" : "mistake";
  return "blunder";
}

/** Material change for the side making `move` once the reply (UCI) is also played. */
export function materialSwing(fenBefore: string, move: string, replyUci?: string) {
  const game = new Chess(fenBefore);
  const color = game.turn();
  const before = material(game, color);
  game.move(move);
  if (replyUci) {
    try {
      game.move(uciToMove(replyUci));
    } catch {
      // The reply may be unavailable when the game is over.
    }
  }
  return material(game, color) - before;
}

export function uciToMove(uci: string) {
  return {
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    ...(uci[4] ? { promotion: uci[4] } : {}),
  };
}

export function moveToUci(move: Pick<Move, "from" | "to" | "promotion">) {
  return `${move.from}${move.to}${move.promotion ?? ""}`;
}

export function coachText(label: MoveLabel, san: string, bestSan?: string) {
  const base = `${san} is ${labelInfo[label].article}`;
  const suffix =
    bestSan &&
    bestSan !== san &&
    ["inaccuracy", "mistake", "miss", "blunder", "good"].includes(label)
      ? ` The best move was ${bestSan}.`
      : "";
  return `${base}${label === "brilliant" || label === "great" ? "!" : "."}${suffix}`;
}

/** Evaluation text in the usual "+0.35", "-1.20", "M3", "-M2" style (White's point of view). */
export function formatEval(analysis: { cp: number; mate?: number; result?: string }) {
  if (analysis.result) return analysis.result;
  if (analysis.mate !== undefined)
    return `${analysis.mate < 0 ? "-" : ""}M${Math.abs(analysis.mate)}`;
  const pawns = analysis.cp / 100;
  return `${pawns > 0 ? "+" : pawns < 0 ? "-" : ""}${Math.abs(pawns).toFixed(2)}`;
}

/** SAN moves with move numbers, e.g. "12. Nf3 d5 13. g3" or "12... d5 13. g3". */
export function numberLine(fen: string, line: string[]) {
  const [, turn, , , , full] = fen.split(" ");
  let number = Number(full) || 1;
  let white = turn === "w";
  const parts: string[] = [];
  line.forEach((san, i) => {
    if (white) parts.push(`${number}. ${san}`);
    else parts.push(i === 0 ? `${number}... ${san}` : san);
    if (!white) number++;
    white = !white;
  });
  return parts.join(" ");
}
