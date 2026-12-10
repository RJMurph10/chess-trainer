/** Compact FNV-1a hash of a position (placement, side to move, castling, en passant). */
export function positionHash(fen: string) {
  const key = fen.split(" ").slice(0, 4).join(" ");
  let hash = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}
