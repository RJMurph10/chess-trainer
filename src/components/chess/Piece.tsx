import type { PieceSymbol, Color } from "chess.js";

// Open-licensed "celtic" piece set (Maurizio Monge, MIT), served from /public/pieces.
// See public/pieces/celtic/LICENSE.txt.
export function Piece({ type, color }: { type: PieceSymbol; color: Color }) {
  return (
    <img
      src={`/pieces/celtic/${color}${type.toUpperCase()}.svg`}
      className={`piece ${color === "w" ? "white" : "black"}`}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}
