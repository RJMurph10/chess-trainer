import { useState, useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import { Chess, type Square, type Color, type PieceSymbol } from "chess.js";
import { Button } from "@/components/ui/button";
import { Piece } from "./Piece";
import { MoveBadge } from "./MoveBadge";
import { MATE_CP, formatEval, winPercent, type MoveLabel } from "@/lib/chess/review";
import { playSound } from "@/lib/chess/sounds";
const names: Record<PieceSymbol, string> = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};
type Slide = Record<string, { dx: number; dy: number }>;
const placement = (fen: string) => fen.split(" ")[0];
export function Board({
  fen,
  onMove,
  orientation = "w",
  disabled = false,
  lastMove,
  mini = false,
  badge,
  evaluation,
}: {
  fen: string;
  onMove?: (from: Square, to: Square, promotion: PieceSymbol) => void;
  orientation?: Color;
  disabled?: boolean;
  lastMove?: { from: string; to: string };
  mini?: boolean;
  /** Move-quality icon drawn on the corner of a square (usually the last move's target). */
  badge?: { square: string; label: MoveLabel } | undefined;
  /** Evaluation in centipawns from White's side. Shows an evaluation bar when given. */
  evaluation?: number | undefined;
}) {
  const [selected, setSelected] = useState<Square | null>(null);
  const [promotion, setPromotion] = useState<{ from: Square; to: Square } | null>(null);
  const [slide, setSlide] = useState<{ id: number; squares: Slide }>({ id: 0, squares: {} });
  const previous = useRef(fen);
  const dropped = useRef(false);
  useEffect(() => {
    setSelected(null);
    setPromotion(null);
  }, [fen]);
  const column = (sq: string) => {
    const file = sq.charCodeAt(0) - 97;
    return orientation === "w" ? file : 7 - file;
  };
  const row = (sq: string) => {
    const rank = Number(sq[1]);
    return orientation === "w" ? 8 - rank : rank - 1;
  };
  // When the new position is exactly the previous one plus `lastMove`, play the move's
  // sound and slide the piece from its origin square. Dropped pieces do not slide.
  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = fen;
    if (before === fen) return;
    const wasDrop = dropped.current;
    dropped.current = false;
    const still = () => setSlide((s) => ({ id: s.id, squares: {} }));
    if (mini || !lastMove) return still();
    try {
      const replay = new Chess(before);
      const move = replay.move({ from: lastMove.from, to: lastMove.to, promotion: "q" });
      if (placement(replay.fen()) !== placement(fen) && !move.isPromotion()) return still();
      const after = new Chess(fen);
      playSound(
        after.isGameOver()
          ? "end"
          : after.inCheck()
            ? "check"
            : move.isPromotion()
              ? "promote"
              : move.isKingsideCastle() || move.isQueensideCastle()
                ? "castle"
                : move.captured
                  ? "capture"
                  : "move",
      );
      if (wasDrop) return still();
      const pairs: [string, string][] = [[move.from, move.to]];
      if (move.isKingsideCastle()) pairs.push([`h${move.to[1]}`, `f${move.to[1]}`]);
      if (move.isQueensideCastle()) pairs.push([`a${move.to[1]}`, `d${move.to[1]}`]);
      const squares: Slide = {};
      for (const [from, to] of pairs)
        squares[to] = { dx: column(from) - column(to), dy: row(from) - row(to) };
      setSlide((s) => ({ id: s.id + 1, squares }));
    } catch {
      still();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    setSelected(piece?.color === chess.turn() && square !== selected ? square : null);
  };
  const whiteShare =
    evaluation === undefined ? 50 : Math.min(98, Math.max(2, winPercent(evaluation)));
  const mateIn =
    evaluation !== undefined && Math.abs(evaluation) >= MATE_CP - 1000
      ? Math.sign(evaluation) * Math.max(1, Math.round((MATE_CP - Math.abs(evaluation)) / 10))
      : undefined;
  const evalScore =
    evaluation === undefined
      ? ""
      : formatEval(mateIn !== undefined ? { cp: evaluation, mate: mateIn } : { cp: evaluation });
  const evalText =
    evaluation === undefined
      ? ""
      : Math.abs(evaluation) >= MATE_CP - 1000
        ? `M${Math.max(1, Math.round((MATE_CP - Math.abs(evaluation)) / 10))}`
        : (Math.abs(evaluation) / 100).toFixed(1);
  return (
    <div className={mini ? "board-frame mini-board" : "board-frame"}>
      <div className="board-row">
        {evaluation !== undefined && (
          <div
            className={`eval-bar ${orientation === "b" ? "flipped" : ""}`}
            role="meter"
            aria-label="Engine evaluation"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(whiteShare)}
          >
            <div className="eval-white" style={{ "--white": `${whiteShare}%` } as CSSProperties} />
            <span className={`eval-text ${evaluation >= 0 ? "for-white" : "for-black"}`}>
              {evalText}
            </span>
            <span className={`eval-score ${evaluation >= 0 ? "for-white" : "for-black"}`}>
              {evalScore}
            </span>
          </div>
        )}
        <div className="board" role="group" aria-label="Interactive chessboard">
          {squares.map((square, i) => {
            const piece = chess.get(square);
            const light = (Math.floor(i / 8) + (i % 8)) % 2 === 0;
            const isLast = lastMove?.from === square || lastMove?.to === square;
            const isLegal = legal.some((m) => m.to === square);
            const moving = slide.squares[square];
            const hasBadge = badge?.square === square;
            return (
              <button
                type="button"
                key={square}
                className={`board-square ${light ? "light" : "dark"} ${isLast ? "last" : ""} ${selected === square ? "selected" : ""} ${isLegal ? "legal" : ""} ${moving ? "moving" : ""} ${hasBadge ? "has-badge" : ""}`}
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
                  if (!disabled && /^[a-h][1-8]$/.test(from)) {
                    dropped.current = true;
                    if (!play(from, square)) dropped.current = false;
                  }
                }}
              >
                {i % 8 === 0 && <span className="coordinate rank">{square[1]}</span>}
                {i >= 56 && <span className="coordinate file">{square[0]}</span>}
                {piece && (
                  <span
                    key={moving ? `slide-${slide.id}` : "still"}
                    className={`piece-holder ${moving ? "sliding" : ""}`}
                    style={
                      moving
                        ? ({ "--dx": moving.dx, "--dy": moving.dy } as CSSProperties)
                        : undefined
                    }
                  >
                    <Piece type={piece.type} color={piece.color} />
                  </span>
                )}
                {isLegal && <span className={piece ? "legal-capture" : "legal-dot"} />}
                {hasBadge && badge && (
                  <MoveBadge
                    key={`${badge.label}-${fen}`}
                    label={badge.label}
                    className={`square-badge ${column(square) === 7 ? "edge-right" : ""} ${row(square) === 0 ? "edge-top" : ""}`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
      {promotion && (
        <div className="promotion-bar" role="dialog" aria-label="Choose promotion">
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
