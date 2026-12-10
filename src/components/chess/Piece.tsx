import type { PieceSymbol, Color } from "chess.js";

// Open-licensed "cburnett" piece set (Colin M.L. Burnett, GPLv2+), served from /public/pieces.
// See public/pieces/cburnett/LICENSE.txt.
export function Piece({ type, color }: { type: PieceSymbol; color: Color }) {
  return (
    <img
      src={`/pieces/cburnett/${color}${type.toUpperCase()}.svg`}
      className={`piece ${color === "w" ? "white" : "black"}`}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}
