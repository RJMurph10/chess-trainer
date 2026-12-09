import type { PieceSymbol, Color } from "chess.js";
export function Piece({ type, color }: { type: PieceSymbol; color: Color }) {
  return (
    <svg
      viewBox="0 0 45 45"
      className={`piece ${color === "w" ? "white" : "black"}`}
      aria-hidden="true"
      strokeWidth="1.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {type === "p" && (
        <>
          <path d="M22.5 8a4.5 4.5 0 0 1 3.5 7.3c3 1.6 4.6 4.3 4.1 7.2-.3 2-1.7 3.6-3.6 4.5 1 3.5 3.5 6 6 8v3h-20v-3c2.5-2 5-4.5 6-8-2-.9-3.3-2.5-3.6-4.5-.5-2.9 1.1-5.6 4.1-7.2A4.5 4.5 0 0 1 22.5 8Z" />
          <path d="M14 35h17" className="detail" />
        </>
      )}
      {type === "r" && (
        <>
          <path d="M10 8h6v4h4V8h5v4h4V8h6v10l-5 4v11l3 3v3H12v-3l3-3V22l-5-4Z" />
          <path d="M15 22h15M15 33h15M10 18h25M13 36h19" className="detail" />
        </>
      )}
      {type === "n" && (
        <>
          <path d="M11 38h25v-4c0-10-2-19-9-23l-1-6-5 5-4-2v7l-8 11 2 5 7-2 5-6c-1 7-9 8-12 11Z" />
          <path d="m14 25 4-3m5-8c6 3 9 9 9 18M13 35h21" className="detail" />
          <circle cx="20" cy="17" r="1.2" className="detail" />
        </>
      )}
      {type === "b" && (
        <>
          <path d="M22.5 7c-2.5 3-8 7-8 13 0 4 4 6 5 7l-2 6-5 2v3h20v-3l-5-2-2-6c1-1 5-3 5-7 0-6-5.5-10-8-13Z" />
          <circle cx="22.5" cy="6" r="2.5" />
          <path d="m22 13 4 5M18 27h9M17 33h11M13 35h18" className="detail" />
        </>
      )}
      {type === "q" && (
        <>
          <path d="m10 13 5 17h15l5-17-9 10-3.5-13L19 23Z" />
          <circle cx="9" cy="11" r="2.5" />
          <circle cx="22.5" cy="8" r="2.5" />
          <circle cx="36" cy="11" r="2.5" />
          <path d="m15 30 2 4-5 2v3h21v-3l-5-2 2-4Z" />
          <path d="M17 34h11M13 36h19" className="detail" />
        </>
      )}
      {type === "k" && (
        <>
          <path d="M20 4h5v4h4v4h-4v5h-5v-5h-4V8h4Z" />
          <path d="M22.5 19c-6-11-16-3-11 6l5 7h12l5-7c5-9-5-17-11-6Z" />
          <path d="M16 32h13l4 4v3H12v-3Z" />
          <path d="M22.5 19v11M15 36h15" className="detail" />
        </>
      )}
    </svg>
  );
}
