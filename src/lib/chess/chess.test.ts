import { describe, it, expect, beforeEach } from "vitest";
import { Chess } from "chess.js";
import { openings } from "./openings";
import { strengths } from "./engine";
import { readProfile, writeProfile } from "./storage";
describe("Opening library", () => {
  it("contains the six requested White and six requested Black openings", () => {
    expect(openings.filter((o) => o.color === "white")).toHaveLength(6);
    expect(openings.filter((o) => o.color === "black")).toHaveLength(6);
    expect(openings.map((o) => o.id)).toEqual([
      "queens-gambit",
      "ruy-lopez",
      "italian-game",
      "london-system",
      "english-opening",
      "vienna-game",
      "caro-kann",
      "sicilian",
      "french",
      "kings-indian",
      "scandinavian",
      "queens-gambit-declined",
    ]);
  });
  for (const opening of openings)
    for (const variation of opening.variations)
      it(`${opening.name}: ${variation.name} is a legal complete sequence`, () => {
        const game = new Chess();
        for (const move of variation.moves) expect(game.move(move).san).toBe(move);
        expect(game.history()).toEqual(variation.moves);
      });
  it("uses the correct Queen’s Gambit and Sicilian starting sequences", () => {
    expect(
      openings.find((o) => o.id === "queens-gambit")?.variations[0]?.moves.slice(0, 4),
    ).toEqual(["d4", "d5", "c4", "e6"]);
    expect(openings.find((o) => o.id === "sicilian")?.variations[0]?.moves.slice(0, 6)).toEqual([
      "e4",
      "c5",
      "Nf3",
      "d6",
      "d4",
      "cxd4",
    ]);
  });
});
describe("Chess rules foundation", () => {
  it("rejects an illegal pawn move", () => {
    expect(() => new Chess().move({ from: "e2", to: "e5" })).toThrow();
  });
  it("allows kingside castling in a legal position", () => {
    const game = new Chess();
    for (const m of ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6"]) game.move(m);
    expect(game.move("O-O").isKingsideCastle()).toBe(true);
    expect(game.get("g1")?.type).toBe("k");
    expect(game.get("f1")?.type).toBe("r");
  });
  it("supports en passant", () => {
    const game = new Chess();
    for (const m of ["e4", "a6", "e5", "d5"]) game.move(m);
    expect(game.move("exd6").isEnPassant()).toBe(true);
    expect(game.get("d5")).toBeUndefined();
  });
  it("supports underpromotion", () => {
    const game = new Chess("7k/P7/8/8/8/8/8/7K w - - 0 1");
    game.move({ from: "a7", to: "a8", promotion: "n" });
    expect(game.get("a8")?.type).toBe("n");
  });
  it("recognizes checkmate", () => {
    const game = new Chess();
    for (const m of ["f3", "e5", "g4", "Qh4#"]) game.move(m);
    expect(game.isCheckmate()).toBe(true);
  });
  it("recognizes draw conditions", () => {
    expect(new Chess("7k/8/8/8/8/8/8/7K w - - 0 1").isDraw()).toBe(true);
  });
  it("round trips PGN and FEN with move history", () => {
    const game = new Chess();
    game.move("d4");
    game.move("d5");
    const loaded = new Chess();
    loaded.loadPgn(game.pgn());
    expect(loaded.fen()).toBe(game.fen());
    expect(loaded.history()).toEqual(["d4", "d5"]);
  });
});
describe("Opponent strengths", () => {
  it("provides all five requested approximate Elo tiers", () => {
    expect(strengths.map((s) => [s.name, s.elo])).toEqual([
      ["Beginner", 800],
      ["Intermediate", 1200],
      ["Advanced", 1600],
      ["Expert", 2000],
      ["Master", 2500],
    ]);
  });
});
describe("Local repertoire", () => {
  beforeEach(() => localStorage.clear());
  it("persists variations, notes, and study progress", () => {
    writeProfile({
      saved: [
        { openingId: "queens-gambit", variation: 1, note: "Review central breaks", studied: true },
      ],
      practices: [],
    });
    expect(readProfile().saved).toEqual([
      { openingId: "queens-gambit", variation: 1, note: "Review central breaks", studied: true },
    ]);
  });
  it("recovers safely from invalid stored data", () => {
    localStorage.setItem("openinglab.profile.v1", "broken");
    expect(readProfile()).toEqual({ saved: [], practices: [] });
  });
});
