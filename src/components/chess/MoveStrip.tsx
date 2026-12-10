import { useEffect, useRef } from "react";
import { MoveBadge } from "./MoveBadge";
import { Figurine } from "./Figurine";
import type { MoveReview } from "@/hooks/use-move-review";

/** Compact, horizontally scrolling move list for phones, like a mobile chess app. */
export function MoveStrip({
  moves,
  cursor,
  onSelect,
  reviews,
}: {
  moves: string[];
  cursor: number;
  onSelect?: (n: number) => void;
  reviews?: MoveReview[];
}) {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current?.querySelector<HTMLElement>(".strip-move.current");
    const box = strip.current;
    if (el && box) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2, behavior: "smooth" });
  }, [cursor, moves.length]);
  return (
    <div className="move-strip" ref={strip} aria-label="Moves">
      {moves.length === 0 && <span className="strip-empty">Make the first move</span>}
      {moves.map((san, i) => {
        const label = reviews?.[i]?.label;
        return (
          <span key={i} className="strip-item">
            {i % 2 === 0 && <span className="strip-number">{i / 2 + 1}.</span>}
            <button
              type="button"
              className={`strip-move ${cursor === i + 1 ? "current" : ""}`}
              onClick={() => onSelect?.(i + 1)}
              disabled={!onSelect}
            >
              {label && <MoveBadge label={label} className="strip-badge" />}
              <Figurine san={san} />
            </button>
          </span>
        );
      })}
    </div>
  );
}
