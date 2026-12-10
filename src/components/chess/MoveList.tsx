import { Button } from "@/components/ui/button";
import { MoveBadge } from "./MoveBadge";
import { Figurine } from "./Figurine";
import type { MoveReview } from "@/hooks/use-move-review";
export function MoveList({
  moves,
  cursor,
  onSelect,
  reviews,
}: {
  moves: string[];
  cursor: number;
  onSelect: (n: number) => void;
  reviews?: MoveReview[];
}) {
  return (
    <div className="move-grid">
      {Array.from({ length: Math.ceil(moves.length / 2) }, (_, i) => (
        <div className="contents" key={i}>
          <span className="text-xs text-muted-foreground">{i + 1}.</span>
          {[0, 1].map((side) => {
            const index = i * 2 + side;
            const label = reviews?.[index]?.label;
            return moves[index] ? (
              <Button
                key={side}
                variant={cursor === index + 1 ? "secondary" : "ghost"}
                className={`justify-start gap-1.5 px-2 text-sm ${cursor === index + 1 ? "font-bold text-foreground" : ""}`}
                onClick={() => onSelect(index + 1)}
              >
                {label && <MoveBadge label={label} className="list-badge" />}
                <Figurine san={moves[index] as string} />
              </Button>
            ) : (
              <span key={side} />
            );
          })}
        </div>
      ))}
    </div>
  );
}
