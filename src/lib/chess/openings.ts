export type OpeningColor = "white" | "black";
export interface Variation {
  name: string;
  moves: string[];
  note: string;
}
export interface Opening {
  id: string;
  name: string;
  eco: string;
  color: OpeningColor;
  family: string;
  level: string;
  description: string;
  idea: string;
  variations: Variation[];
}
const line = (name: string, moves: string, note: string): Variation => ({
  name,
  moves: moves.split(" "),
  note,
});
export const openings: Opening[] = [
  {
    id: "queens-gambit",
    name: "Queen’s Gambit",
    eco: "D06–D69",
    color: "white",
    family: "Queen’s pawn",
    level: "Intermediate",
    description: "A classic challenge to Black’s center.",
    idea: "Offer the c-pawn to draw Black’s d-pawn away from the center. Develop naturally and prepare to recover the pawn if Black accepts.",
    variations: [
      line(
        "Declined · Classical",
        "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7",
        "Black supports d5 with e6. White develops with pressure on the knight and usually prepares Bd3 and castling.",
      ),
      line(
        "Accepted · Classical",
        "d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6",
        "White recovers the pawn with the bishop. Black challenges the center with c5 rather than trying to keep the extra pawn.",
      ),
    ],
  },
  {
    id: "ruy-lopez",
    name: "Ruy Lopez",
    eco: "C60–C99",
    color: "white",
    family: "King’s pawn",
    level: "Intermediate",
    description: "Lasting pressure, one move at a time.",
    idea: "The bishop on b5 pressures the knight defending e5. White builds a strong center and retains flexible attacking chances.",
    variations: [
      line(
        "Closed · Main line",
        "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6",
        "White protects e4 with Re1 and keeps the bishop on the a2–g8 diagonal. Black develops and maintains the e5 pawn.",
      ),
      line(
        "Berlin Defense",
        "e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5",
        "The Berlin can lead to an early queen exchange. Black accepts doubled pawns in exchange for the bishop pair.",
      ),
    ],
  },
  {
    id: "italian-game",
    name: "Italian Game",
    eco: "C50–C59",
    color: "white",
    family: "King’s pawn",
    level: "Beginner",
    description: "Natural development. Direct intentions.",
    idea: "Develop the bishop to c4, pointing toward f7. Prepare castling and choose between a quiet buildup and an early central break.",
    variations: [
      line(
        "Giuoco Pianissimo",
        "e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 O-O d6 c3 O-O",
        "The quiet d3 system keeps the center stable. White prepares d4 later, once pieces are better placed.",
      ),
      line(
        "Two Knights Defense",
        "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O d6",
        "Black develops both knights before the bishop. White’s d3 chooses a quieter game instead of the sharp Ng5 lines.",
      ),
    ],
  },
  {
    id: "london-system",
    name: "London System",
    eco: "D02",
    color: "white",
    family: "Queen’s pawn",
    level: "Beginner",
    description: "A dependable structure to make your own.",
    idea: "Develop the dark-squared bishop before playing e3. Support d4 with c3 and use the familiar Bf4, Nf3, and Nbd2 setup.",
    variations: [
      line(
        "Classical setup",
        "d4 d5 Nf3 Nf6 Bf4 e6 e3 c5 c3 Nc6 Nbd2 Bd6",
        "White builds a solid central triangle. Black’s c5 challenges d4, while Bd6 offers to exchange White’s active bishop.",
      ),
      line(
        "Early Bf4",
        "d4 Nf6 Bf4 d5 e3 e6 Nf3 c5 c3 Nc6",
        "White brings the bishop out immediately and then builds the same central structure. Watch Black’s pressure on d4.",
      ),
    ],
  },
  {
    id: "english-opening",
    name: "English Opening",
    eco: "A10–A39",
    color: "white",
    family: "Flank opening",
    level: "Intermediate",
    description: "Control the center from the wings.",
    idea: "The c4 pawn controls d5 without committing the central pawns. A kingside fianchetto gives the bishop long-term influence.",
    variations: [
      line(
        "Reversed Sicilian",
        "c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6",
        "White plays a Sicilian-like structure with an extra tempo. The bishop on g2 adds pressure along the long diagonal.",
      ),
      line(
        "Symmetrical English",
        "c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 Nf3 Nf6",
        "Both players control the center from the flanks. Central pawn breaks determine when the symmetry ends.",
      ),
    ],
  },
  {
    id: "vienna-game",
    name: "Vienna Game",
    eco: "C25–C29",
    color: "white",
    family: "King’s pawn",
    level: "Beginner",
    description: "A flexible alternative after 1. e4.",
    idea: "Nc3 supports e4 while leaving the f-pawn free. White can choose a quiet development scheme or sharper play with f4.",
    variations: [
      line(
        "Classical variation",
        "e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Bc5 Nf3 d6",
        "White develops actively without forcing an early confrontation. Both sides can castle and prepare central play.",
      ),
      line(
        "Vienna Gambit",
        "e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7",
        "Black’s central d5 strike is a principled response to f4. White develops rather than trying to hold every pawn.",
      ),
    ],
  },
  {
    id: "caro-kann",
    name: "Caro-Kann Defense",
    eco: "B10–B19",
    color: "black",
    family: "Semi-open game",
    level: "Beginner",
    description: "A solid foundation with active possibilities.",
    idea: "Use c6 to support d5. Unlike the French, Black can usually develop the light-squared bishop before playing e6.",
    variations: [
      line(
        "Classical variation",
        "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6",
        "Black develops the bishop outside the pawn chain. White gains space and forces the bishop to decide where it belongs.",
      ),
      line(
        "Advance variation",
        "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5",
        "White gains space with e5. Black develops the bishop before closing the chain and challenges d4 with c5.",
      ),
    ],
  },
  {
    id: "sicilian",
    name: "Sicilian Defense",
    eco: "B20–B99",
    color: "black",
    family: "Semi-open game",
    level: "Advanced",
    description: "Asymmetry. Counterplay. Ambition.",
    idea: "Challenge d4 with the c-pawn. In the Open Sicilian, Black exchanges a flank pawn for a central pawn and seeks queenside counterplay.",
    variations: [
      line(
        "Najdorf variation",
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6",
        "The flexible a6 move controls b5 and prepares queenside expansion. White has many viable sixth-move plans.",
      ),
      line(
        "Dragon variation",
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7",
        "Black fianchettoes the bishop on g7 for long-diagonal pressure. White can choose sharp opposite-side castling plans.",
      ),
    ],
  },
  {
    id: "french",
    name: "French Defense",
    eco: "C00–C19",
    color: "black",
    family: "Semi-open game",
    level: "Intermediate",
    description: "A resilient center with a fighting spirit.",
    idea: "Support d5 with e6, then attack White’s center with c5. Black must find an active role for the light-squared bishop.",
    variations: [
      line(
        "Advance variation",
        "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6",
        "Black attacks the base of White’s pawn chain at d4. Qb6 adds pressure to d4 and b2.",
      ),
      line(
        "Classical variation",
        "e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7",
        "White gains space and Black prepares to undermine the center with c5. The knight retreats to support that break.",
      ),
    ],
  },
  {
    id: "kings-indian",
    name: "King’s Indian Defense",
    eco: "E60–E99",
    color: "black",
    family: "Indian defense",
    level: "Advanced",
    description: "Give up space. Create counterplay.",
    idea: "Fianchetto the bishop and allow White a broad center. Strike back with e5 or c5 rather than leaving that center unchallenged.",
    variations: [
      line(
        "Classical variation",
        "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6",
        "Black challenges the center with e5. If White closes it with d5, both sides can pursue play on opposite wings.",
      ),
      line(
        "Fianchetto variation",
        "d4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7",
        "White matches Black’s fianchetto. Black develops flexibly and prepares the thematic central break.",
      ),
    ],
  },
  {
    id: "scandinavian",
    name: "Scandinavian Defense",
    eco: "B01",
    color: "black",
    family: "Semi-open game",
    level: "Beginner",
    description: "Challenge the center from move one.",
    idea: "Immediately challenge e4 with d5. In queen-recapture lines, develop quickly after the queen is attacked by Nc3.",
    variations: [
      line(
        "Main line · Qa5",
        "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5",
        "Qa5 keeps the queen active. Black builds a solid c6–e6 structure while getting the light-squared bishop out.",
      ),
      line(
        "Modern variation",
        "e4 d5 exd5 Nf6 d4 Nxd5 Nf3 g6",
        "Black develops a knight before recapturing the pawn. A kingside fianchetto provides long-diagonal pressure.",
      ),
    ],
  },
  {
    id: "queens-gambit-declined",
    name: "Queen’s Gambit Declined",
    eco: "D30–D69",
    color: "black",
    family: "Queen’s pawn",
    level: "Intermediate",
    description: "Meet the gambit with a steady center.",
    idea: "Keep a pawn on d5 and support it with e6. Develop, castle, and look for c5 or e5 to free the position.",
    variations: [
      line(
        "Orthodox Defense",
        "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7",
        "Black completes kingside development and keeps a sound center. The light-squared bishop still needs an active route.",
      ),
      line(
        "Exchange variation",
        "d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O",
        "The exchange creates the Carlsbad pawn structure. White may seek a queenside minority attack or a central e4 break.",
      ),
    ],
  },
];
export const getOpening = (id: string) =>
  openings.find((o) => o.id === id) ?? (openings[0] as Opening);
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} · OpeningLab` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} · OpeningLab` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
