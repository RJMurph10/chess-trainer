import { labelInfo, type MoveLabel } from "@/lib/chess/review";

const text: Partial<Record<MoveLabel, { glyph: string; size: number }>> = {
  brilliant: { glyph: "!!", size: 11.5 },
  great: { glyph: "!", size: 13 },
  inaccuracy: { glyph: "?!", size: 11.5 },
  mistake: { glyph: "?", size: 13 },
  blunder: { glyph: "??", size: 11.5 },
};

/** Flat round rating icon (white glyph on the label colour), drawn as one SVG so it scales cleanly. */
export function MoveBadge({ label, className = "" }: { label: MoveLabel; className?: string }) {
  const t = text[label];
  return (
    <svg
      viewBox="0 0 20 20"
      className={`move-badge label-${label} ${className}`}
      role="img"
      aria-label={labelInfo[label].name}
    >
      <title>{labelInfo[label].name}</title>
      <circle cx="10" cy="10" r="10" className="badge-disc" />
      <path d="M0.4 12.6A10 10 0 0 0 19.6 12.6A10 9 0 0 1 0.4 12.6Z" className="badge-shade" />
      {t ? (
        <text x="10" y="10.6" fontSize={t.size} className="badge-glyph">
          {t.glyph}
        </text>
      ) : label === "best" ? (
        <path
          className="badge-fill"
          d="M10 3.6l1.86 3.94 4.3.56-3.15 2.98.8 4.27L10 13.27l-3.81 2.08.8-4.27-3.15-2.98 4.3-.56z"
        />
      ) : label === "excellent" ? (
        <g className="badge-fill">
          <rect x="4.6" y="9" width="2.6" height="6.2" rx="0.6" />
          <path d="M8.2 15.2h4.9c.75 0 1.4-.5 1.6-1.25l.95-3.4c.25-.85-.4-1.7-1.3-1.7h-2.6l.4-2.3c.12-.75-.3-1.45-1-1.6l-.35-.08L8.2 9.1z" />
        </g>
      ) : label === "good" ? (
        <path className="badge-stroke" d="M5.8 10.4l2.8 2.8 5.6-5.8" />
      ) : label === "book" ? (
        <g>
          <path
            className="badge-fill"
            d="M10 6.7C8.6 5.7 6.8 5.2 4.6 5.3v8.4c2.2-.1 4 .4 5.4 1.4 1.4-1 3.2-1.5 5.4-1.4V5.3c-2.2-.1-4 .4-5.4 1.4z"
          />
          <path className="badge-spine" d="M10 6.9v7.9" />
        </g>
      ) : (
        <path className="badge-stroke" d="M6.8 6.8l6.4 6.4M13.2 6.8l-6.4 6.4" />
      )}
    </svg>
  );
}
