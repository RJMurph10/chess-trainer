import { describe, it, expect } from "vitest";
import { Chess } from "chess.js";
import {
  classifyMove,
  coachText,
  isBookMove,
  materialSwing,
  winPercent,
  type MoveFacts,
} from "./review";

const facts = (over: Partial<MoveFacts>): MoveFacts => ({
  bestWin: 55,
  playedWin: 55,
  isTop: false,
  legalMoves: 30,
  materialSwing: 0,
  ...over,
});

describe("move review", () => {
  it("treats curated opening moves as book moves", () => {
    expect(isBookMove(["d4"], 0)).toBe(true);
    expect(isBookMove(["d4", "d5", "c4"], 2)).toBe(true);
    expect(isBookMove(["d4", "d5", "Kd2"], 2)).toBe(false);
  });
  it("grades by lost expected score", () => {
    expect(classifyMove(facts({ isTop: true }))).toBe("best");
    expect(classifyMove(facts({ playedWin: 53.5 }))).toBe("excellent");
    expect(classifyMove(facts({ playedWin: 51 }))).toBe("good");
    expect(classifyMove(facts({ playedWin: 47 }))).toBe("inaccuracy");
    expect(classifyMove(facts({ playedWin: 40 }))).toBe("mistake");
    expect(classifyMove(facts({ playedWin: 20 }))).toBe("blunder");
  });
  it("marks a sound sacrifice as brilliant and an only move as great", () => {
    expect(
      classifyMove(facts({ isTop: true, playedWin: 70, bestWin: 70, materialSwing: -3 })),
    ).toBe("brilliant");
    expect(classifyMove(facts({ isTop: true, bestWin: 60, playedWin: 60, secondWin: 30 }))).toBe(
      "great",
    );
  });
  it("calls a failure to punish a blunder a miss", () => {
    expect(classifyMove(facts({ playedWin: 47 }), "blunder")).toBe("miss");
  });
  it("forced moves are best", () => {
    expect(classifyMove(facts({ legalMoves: 1, playedWin: 10 }))).toBe("best");
  });
  it("measures material across the move and the reply", () => {
    const fen = new Chess("rnbqkbnr/pppp1ppp/8/4p3/4P3/5Q2/PPPP1PPP/RNB1KBNR w KQkq - 0 1").fen();
    // Qxf7+ Kxf7 loses the queen for a pawn.
    expect(materialSwing(fen, "Qxf7+", "e8f7")).toBe(-8);
  });
  it("win percent is symmetric", () => {
    expect(winPercent(0)).toBeCloseTo(50);
    expect(winPercent(300) + winPercent(-300)).toBeCloseTo(100);
  });
  it("coach text names the best move after an error", () => {
    expect(coachText("blunder", "Qh5", "Nf3")).toBe("Qh5 is a blunder. The best move was Nf3.");
    expect(coachText("book", "d4")).toBe("d4 is a book move.");
  });
});

describe("evaluation text", () => {
  it("formats scores like an analysis board", async () => {
    const { formatEval, numberLine } = await import("./review");
    expect(formatEval({ cp: 35 })).toBe("+0.35");
    expect(formatEval({ cp: -120 })).toBe("-1.20");
    expect(formatEval({ cp: 0 })).toBe("0.00");
    expect(formatEval({ cp: 9970, mate: 3 })).toBe("M3");
    expect(formatEval({ cp: -9980, mate: -2 })).toBe("-M2");
    expect(formatEval({ cp: 0, result: "1-0" })).toBe("1-0");
    const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    expect(numberLine(start, ["e4", "e5", "Nf3"])).toBe("1. e4 e5 2. Nf3");
    const black = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
    expect(numberLine(black, ["e5", "Nf3"])).toBe("1... e5 2. Nf3");
  });
});
