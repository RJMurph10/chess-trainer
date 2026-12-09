import { Button } from "@/components/ui/button";
export function MoveList({
  moves,
  cursor,
  onSelect,
}: {
  moves: string[];
  cursor: number;
  onSelect: (n: number) => void;
}) {
  return (
    <div className="move-grid">
      {Array.from({ length: Math.ceil(moves.length / 2) }, (_, i) => (
        <div className="contents" key={i}>
          <span className="text-xs text-muted-foreground">{i + 1}.</span>
          {[0, 1].map((side) => {
            const index = i * 2 + side;
            return moves[index] ? (
              <Button
                key={side}
                variant={cursor === index + 1 ? "secondary" : "ghost"}
                className={`justify-start px-3 text-sm ${cursor === index + 1 ? "text-primary" : ""}`}
                onClick={() => onSelect(index + 1)}
              >
                {moves[index]}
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
