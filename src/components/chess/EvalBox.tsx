import { Loader2 } from "lucide-react";
import { formatEval, numberLine } from "@/lib/chess/review";
import type { PositionAnalysis } from "@/hooks/use-move-review";

/** Engine score pill (+0.35 / -1.20 / M3) with the best line, like an analysis board. */
export function EvalBox({
  fen,
  analysis,
}: {
  fen: string;
  analysis: PositionAnalysis | undefined;
}) {
  if (!analysis)
    return (
      <div className="eval-box">
        <span className="eval-pill pending">
          <Loader2 className="size-3.5 animate-spin" />
        </span>
        <span className="text-xs text-muted-foreground">Stockfish is evaluating…</span>
      </div>
    );
  const whiteBetter = analysis.mate !== undefined ? analysis.mate > 0 : analysis.cp >= 0;
  return (
    <div className="eval-box" aria-live="polite">
      <span
        className={`eval-pill ${whiteBetter ? "white" : "black"}`}
        title="Engine evaluation from White's point of view. + is better for White, - for Black."
      >
        {formatEval(analysis)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="eval-line">
          {analysis.line.length ? numberLine(fen, analysis.line) : "Game over"}
        </p>
        <p className="eval-meta">
          Stockfish 19{analysis.depth ? ` · depth ${analysis.depth}` : ""}
        </p>
      </div>
    </div>
  );
}
