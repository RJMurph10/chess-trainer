import { BookOpen, Check, Star, ThumbsUp, X } from "lucide-react";
import { labelInfo, type MoveLabel } from "@/lib/chess/review";

const glyphs: Partial<Record<MoveLabel, string>> = {
  brilliant: "!!",
  great: "!",
  inaccuracy: "?!",
  mistake: "?",
  blunder: "??",
};

export function MoveBadge({ label, className = "" }: { label: MoveLabel; className?: string }) {
  const glyph = glyphs[label];
  return (
    <span
      className={`move-badge label-${label} ${className}`}
      title={labelInfo[label].name}
      role="img"
      aria-label={labelInfo[label].name}
    >
      {glyph ? (
        <span className="move-badge-glyph">{glyph}</span>
      ) : label === "best" ? (
        <Star fill="currentColor" strokeWidth={0} />
      ) : label === "excellent" ? (
        <ThumbsUp fill="currentColor" strokeWidth={0} />
      ) : label === "good" ? (
        <Check strokeWidth={4} />
      ) : label === "book" ? (
        <BookOpen strokeWidth={2.6} />
      ) : (
        <X strokeWidth={4} />
      )}
    </span>
  );
}
