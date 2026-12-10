import { useEffect, useMemo, useState } from "react";
import { Chess } from "chess.js";
import { getAnalyzer } from "@/lib/chess/analyzer";
import { isBookPosition } from "@/lib/chess/library";
import {
  MATE_CP,
  classifyMove,
  materialSwing,
  moveToUci,
  scoreToCp,
  uciToMove,
  winPercent,
  type MoveFacts,
  type MoveLabel,
} from "@/lib/chess/review";

interface Graded {
  facts: MoveFacts;
  bestSan: string;
}

// Shared across pages so a move is only ever analysed once per session.
const graded = new Map<string, Graded>();

async function grade(fen: string, san: string): Promise<Graded> {
  const analyzer = getAnalyzer();
  if (!analyzer) throw new Error("No engine available");
  const game = new Chess(fen);
  const legalMoves = game.moves().length;
  const played = moveToUci(game.move(san));
  const [best, second] = await analyzer.analyse(fen, 2);
  if (!best) throw new Error("No analysis for this position");
  const bestCp = scoreToCp(best.score);
  const isTop = best.uci === played;
  let playedCp = bestCp;
  let reply = best.pv[1];
  if (!isTop) {
    if (game.isCheckmate()) {
      playedCp = MATE_CP;
      reply = undefined;
    } else if (game.isGameOver()) {
      playedCp = 0;
      reply = undefined;
    } else {
      const [after] = await analyzer.analyse(game.fen(), 1);
      playedCp = after ? -scoreToCp(after.score) : 0;
      reply = after?.uci;
    }
  }
  return {
    facts: {
      bestWin: winPercent(bestCp),
      playedWin: winPercent(playedCp),
      ...(second ? { secondWin: winPercent(scoreToCp(second.score)) } : {}),
      isTop,
      legalMoves,
      materialSwing: materialSwing(fen, san, reply),
    },
    bestSan: new Chess(fen).move(uciToMove(best.uci)).san,
  };
}

export interface MoveReview {
  san: string;
  /** Undefined while the engine is still grading the move. */
  label?: MoveLabel;
  bestSan?: string;
}

/** Grades every move of a game that started from the initial position. */
export function useMoveReview(moves: string[]): MoveReview[] {
  const [version, setVersion] = useState(0);
  const key = moves.join(" ");
  useEffect(() => {
    let alive = true;
    void (async () => {
      const game = new Chess();
      for (let i = 0; i < moves.length; i++) {
        const san = moves[i] as string;
        const fen = game.fen();
        const id = `${fen}|${san}`;
        const after = new Chess(fen);
        after.move(san);
        if (!isBookPosition(after.fen()) && !graded.has(id)) {
          try {
            graded.set(id, await grade(fen, san).catch(() => grade(fen, san)));
          } catch {
            // Skip this move for now; it is retried the next time the game changes.
          }
          if (!alive) return;
          setVersion((v) => v + 1);
        }
        game.move(san);
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return useMemo(() => {
    const game = new Chess();
    const reviews: MoveReview[] = [];
    let previous: MoveLabel | undefined;
    moves.forEach((san) => {
      const fen = game.fen();
      game.move(san);
      if (isBookPosition(game.fen())) {
        previous = "book";
        reviews.push({ san, label: "book" });
        return;
      }
      const result = graded.get(`${fen}|${san}`);
      const label = result ? classifyMove(result.facts, previous) : undefined;
      previous = label;
      reviews.push({
        san,
        ...(label ? { label } : {}),
        ...(result ? { bestSan: result.bestSan } : {}),
      });
    });
    return reviews;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version]);
}

export interface PositionAnalysis {
  /** Centipawns from White's side; mates folded in. */
  cp: number;
  /** Moves to mate from White's side (negative when Black mates), if any. */
  mate?: number;
  /** Final result when the game is over: "1-0", "0-1" or "½-½". */
  result?: string;
  /** Engine's best line in SAN, from the position. */
  line: string[];
  depth: number;
}

/** Engine evaluation and best line of a position, from White's point of view. */
export function usePositionAnalysis(fen: string): PositionAnalysis | undefined {
  const [state, setState] = useState<{ fen: string; analysis: PositionAnalysis } | null>(null);
  useEffect(() => {
    const game = new Chess(fen);
    if (game.isCheckmate()) {
      const whiteWon = game.turn() === "b";
      setState({
        fen,
        analysis: {
          cp: whiteWon ? MATE_CP : -MATE_CP,
          result: whiteWon ? "1-0" : "0-1",
          line: [],
          depth: 0,
        },
      });
      return;
    }
    if (game.isGameOver()) {
      setState({ fen, analysis: { cp: 0, result: "½-½", line: [], depth: 0 } });
      return;
    }
    const analyzer = getAnalyzer();
    if (!analyzer) return;
    let alive = true;
    analyzer
      .analyse(fen, 1, 400)
      .then(([best]) => {
        if (!alive || !best) return;
        const sign = game.turn() === "w" ? 1 : -1;
        const replay = new Chess(fen);
        const line: string[] = [];
        for (const uci of best.pv.slice(0, 8)) {
          try {
            line.push(replay.move(uciToMove(uci)).san);
          } catch {
            break;
          }
        }
        setState({
          fen,
          analysis: {
            cp: sign * scoreToCp(best.score),
            ...(best.score.mate !== undefined ? { mate: sign * best.score.mate } : {}),
            line,
            depth: best.depth,
          },
        });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [fen]);
  // Keep showing the previous evaluation while the new one is computed, like a live engine.
  return state?.analysis;
}

/** Engine evaluation of a position, in centipawns from White's point of view. */
export function usePositionEval(fen: string) {
  return usePositionAnalysis(fen)?.cp ?? 0;
}

/**
 * True once the last move of the game has its rating (or after `timeout` ms), so an
 * opponent can wait to reply until the player has seen the icon for their move.
 */
export function useLastMoveRated(moves: string[], reviews: MoveReview[], timeout = 4000) {
  const key = moves.join(" ");
  const [expired, setExpired] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setExpired(key), timeout);
    return () => clearTimeout(timer);
  }, [key, timeout]);
  if (moves.length === 0) return true;
  return Boolean(reviews[moves.length - 1]?.label) || expired === key;
}
