import { useState, useEffect } from "react";
import { Chess, type Square, type Color, type PieceSymbol } from "chess.js";
import { Button } from "@/components/ui/button";
import { Piece } from "./Piece";
const names: Record<PieceSymbol, string> = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};
export function Board({
  fen,
  onMove,
  orientation = "w",
  disabled = false,
  lastMove,
  mini = false,
}: {
  fen: string;
  onMove?: (from: Square, to: Square, promotion: PieceSymbol) => void;
  orientation?: Color;
  disabled?: boolean;
  lastMove?: { from: string; to: string };
  mini?: boolean;
}) {
  const [selected, setSelected] = useState<Square | null>(null);
  const [promotion, setPromotion] = useState<{ from: Square; to: Square } | null>(null);
  useEffect(() => {
    setSelected(null);
    setPromotion(null);
  }, [fen]);
  const chess = new Chess(fen);
  const squares = Array.from(
    { length: 64 },
    (_, i) =>
      `${"abcdefgh"[orientation === "w" ? i % 8 : 7 - (i % 8)]}${orientation === "w" ? 8 - Math.floor(i / 8) : 1 + Math.floor(i / 8)}` as Square,
  );
  const legal = selected ? chess.moves({ square: selected, verbose: true }) : [];
  const play = (from: Square, to: Square) => {
    const move = chess.moves({ square: from, verbose: true }).find((m) => m.to === to);
    if (!move) return false;
    if (move.isPromotion()) setPromotion({ from, to });
    else onMove?.(from, to, "q");
    setSelected(null);
    return true;
  };
  const choose = (square: Square) => {
    if (disabled || !onMove) return;
    if (selected && play(selected, square)) return;
    const piece = chess.get(square);
    setSelected(piece?.color === chess.turn() ? square : null);
  };
  return (
    <div className={mini ? "mini-board" : ""}>
      <div className="board" role="group" aria-label="Interactive chessboard">
        {squares.map((square, i) => {
          const piece = chess.get(square);
          const light = (Math.floor(i / 8) + (i % 8)) % 2 === 0;
          const isLast = lastMove?.from === square || lastMove?.to === square;
          return (
            <Button
              key={square}
              variant="board"
              className={`board-square ${light ? "light" : "dark"} ${isLast ? "last" : ""} ${selected === square ? "selected" : ""}`}
              aria-label={`${square}${piece ? ` ${piece.color === "w" ? "white" : "black"} ${names[piece.type]}` : " empty"}`}
              onClick={() => choose(square)}
              draggable={Boolean(piece && !disabled && onMove)}
              onDragStart={(e) => {
                e.dataTransfer.setData("text/plain", square);
                setSelected(square);
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const from = e.dataTransfer.getData("text/plain") as Square;
                if (!disabled && /^[a-h][1-8]$/.test(from)) play(from, square);
              }}
            >
              {i % 8 === 0 && <span className="coordinate top-1 left-1">{square[1]}</span>}
              {i >= 56 && <span className="coordinate bottom-1 right-1">{square[0]}</span>}
              {piece && <Piece type={piece.type} color={piece.color} />}{" "}
              {legal.some((m) => m.to === square) && <span className="legal-dot" />}
            </Button>
          );
        })}
      </div>
      {promotion && (
        <div
          className="flex items-center justify-center gap-2 bg-secondary p-3"
          role="dialog"
          aria-label="Choose promotion"
        >
          <span className="text-xs">Promote to</span>
          {(["q", "r", "b", "n"] as const).map((type) => (
            <Button
              key={type}
              variant="outline"
              size="icon"
              aria-label={`Promote to ${names[type]}`}
              onClick={() => {
                onMove?.(promotion.from, promotion.to, type);
                setPromotion(null);
              }}
            >
              <Piece type={type} color={chess.turn()} />
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
