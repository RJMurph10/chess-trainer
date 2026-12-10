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
            graded.set(id, await grade(fen, san));
          } catch {
            return;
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

/** Engine evaluation of a position, in centipawns from White's point of view. */
export function usePositionEval(fen: string) {
  const [evaluation, setEvaluation] = useState<{ fen: string; cp: number } | null>(null);
  useEffect(() => {
    const game = new Chess(fen);
    if (game.isCheckmate()) {
      setEvaluation({ fen, cp: game.turn() === "w" ? -MATE_CP : MATE_CP });
      return;
    }
    if (game.isGameOver()) {
      setEvaluation({ fen, cp: 0 });
      return;
    }
    const analyzer = getAnalyzer();
    if (!analyzer) return;
    let alive = true;
    analyzer
      .analyse(fen, 1, 400)
      .then(([line]) => {
        if (!alive || !line) return;
        const cp = scoreToCp(line.score);
        setEvaluation({ fen, cp: game.turn() === "w" ? cp : -cp });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [fen]);
  return evaluation?.fen === fen ? evaluation.cp : (evaluation?.cp ?? 0);
}
