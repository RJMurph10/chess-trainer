import { Loader2 } from "lucide-react";
import { MoveBadge } from "./MoveBadge";
import { coachText, labelInfo } from "@/lib/chess/review";
import type { MoveReview } from "@/hooks/use-move-review";

/** One-line coach comment on the move shown on the board. */
export function CoachFeedback({
  review,
  empty,
}: {
  review?: MoveReview | undefined;
  empty?: string;
}) {
  if (!review)
    return (
      <div className="coach-feedback">
        <p className="text-sm text-muted-foreground">{empty ?? "Make a move to get feedback."}</p>
      </div>
    );
  if (!review.label)
    return (
      <div className="coach-feedback" role="status">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Checking {review.san}…</p>
      </div>
    );
  return (
    <div className={`coach-feedback label-${review.label}`} role="status">
      <MoveBadge label={review.label} className="coach-badge" />
      <div>
        <p className="coach-title">{labelInfo[review.label].name}</p>
        <p className="text-sm text-muted-foreground">
          {coachText(review.label, review.san, review.bestSan)}
        </p>
      </div>
    </div>
  );
}
