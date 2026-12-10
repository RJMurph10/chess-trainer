import { describe, it, expect } from "vitest";
import { Chess } from "chess.js";
import { ecoLines } from "./eco-lines";
import {
  allOpenings,
  detectOpening,
  ecoOpenings,
  getOpening,
  isBookPosition,
  splitName,
} from "./library";
import { positionHash } from "./position-hash";
import { isBookMove } from "./review";

describe("ECO opening library", () => {
  it("covers the full A00–E99 range, including the Catalan", () => {
    expect(ecoLines.length).toBeGreaterThan(3000);
    const catalan = ecoOpenings.find((o) => o.name === "Catalan Opening");
    expect(catalan?.variations.length).toBeGreaterThan(20);
    expect(catalan?.color).toBe("white");
    expect(getOpening("eco-catalan-opening").name).toBe("Catalan Opening");
  });
  it("every line is legal and its stored hash matches its final position", () => {
    for (const [, name, san, hash] of ecoLines) {
      const game = new Chess();
      for (const m of san.split(" ")) expect(game.move(m), name).toBeTruthy();
      expect(positionHash(game.fen())).toBe(hash);
    }
  });
  it("opening ids are unique", () => {
    const ids = allOpenings.map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("groups gambit outcomes under one family", () => {
    expect(splitName("King's Gambit Accepted: Cunningham Defense")).toEqual({
      family: "King's Gambit",
      variation: "Accepted: Cunningham Defense",
    });
    expect(splitName("Queen's Gambit Declined").family).toBe("Queen's Gambit Declined");
  });
  it("names the opening a game reaches and recognises transpositions as book", () => {
    expect(detectOpening(["d4", "Nf6", "c4", "e6", "g3", "d5", "Bg2", "dxc4"])).toBe(
      "Catalan Opening: Open Defense",
    );
    // 1. Nf3 d5 2. d4 reaches a 1. d4 d5 2. Nf3 position.
    expect(isBookMove(["Nf3", "d5", "d4"], 2)).toBe(true);
    expect(isBookPosition(new Chess().fen())).toBe(false);
  });
});

describe("variation names", () => {
  it("are unique within each opening", () => {
    for (const o of allOpenings) {
      const names = o.variations.map((v) => v.name);
      expect(new Set(names).size, o.name).toBe(names.length);
    }
  });
});
