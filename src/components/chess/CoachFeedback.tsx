import { Loader2, MessageCircle } from "lucide-react";
import { MoveBadge } from "./MoveBadge";
import { coachText, labelInfo } from "@/lib/chess/review";
import type { MoveReview } from "@/hooks/use-move-review";

/** The coach's comment on the move on the board, as a speech bubble beside its rating icon. */
export function CoachFeedback({
  review,
  empty,
}: {
  review?: MoveReview | undefined;
  empty?: string;
}) {
  if (!review || !review.label)
    return (
      <div className="coach-feedback">
        <span className="coach-avatar idle">
          {review ? <Loader2 className="animate-spin" /> : <MessageCircle />}
        </span>
        <div className="coach-bubble">
          <p className="coach-text">
            {review ? `Checking ${review.san}…` : (empty ?? "Make a move to get feedback.")}
          </p>
        </div>
      </div>
    );
  return (
    <div className={`coach-feedback label-${review.label}`} role="status">
      <MoveBadge label={review.label} className="coach-avatar" />
      <div className="coach-bubble" key={`${review.san}-${review.label}`}>
        <p className="coach-title">{labelInfo[review.label].name}</p>
        <p className="coach-text">{coachText(review.label, review.san, review.bestSan)}</p>
      </div>
    </div>
  );
}
