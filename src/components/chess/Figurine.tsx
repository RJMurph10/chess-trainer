const pieces: Record<string, string> = { K: "K", Q: "Q", R: "R", B: "B", N: "N" };

/**
 * SAN with a small piece image in place of the piece letter (e.g. ♞f6), like most chess apps.
 * Light pieces are used for both sides so they stay readable on the dark interface.
 */
export function Figurine({ san }: { san: string }) {
  const letter = san[0] ?? "";
  if (!pieces[letter]) return <>{san}</>;
  return (
    <span className="figurine">
      <img src={`/pieces/classic/w${letter}.svg`} alt={letter} className="figurine-piece" />
      {san.slice(1)}
    </span>
  );
}
