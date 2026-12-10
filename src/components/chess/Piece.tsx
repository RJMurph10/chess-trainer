import type { PieceSymbol, Color } from "chess.js";

// "Classic shaded" set: Cburnett pieces (BSD) with soft gradient shading.
// See public/pieces/classic/LICENSE.txt.
export function Piece({ type, color }: { type: PieceSymbol; color: Color }) {
  return (
    <img
      src={`/pieces/classic/${color}${type.toUpperCase()}.svg`}
      className={`piece ${color === "w" ? "white" : "black"}`}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}
