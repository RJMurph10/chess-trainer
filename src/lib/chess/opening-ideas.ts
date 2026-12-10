/**
 * Short strategic summaries for the opening families in the ECO library.
 * Keyed by family name as it appears in eco-lines.ts (before the colon).
 */
export const familyIdeas: Record<string, { description: string; idea: string }> = {
  "Sicilian Defense": {
    description: "The fighting answer to 1. e4.",
    idea: "Black trades a wing pawn for White’s d-pawn with ...c5 and ...cxd4, creating an unbalanced position. White usually gets space and attacking chances on the kingside; Black gets the half-open c-file and long-term central pawns.",
  },
  "Ruy Lopez": {
    description: "Lasting pressure on e5.",
    idea: "Bb5 attacks the knight that defends e5. White builds a big center with c3 and d4, while Black chooses between solid defenses (Closed, Berlin) and sharp counterplay (Marshall, Open).",
  },
  "French Defense": {
    description: "Solid, with a counterpunch.",
    idea: "Black answers e4 with ...e6 and ...d5, accepting a locked light-squared bishop in return for a sturdy pawn chain. Typical plans are ...c5 and ...f6 to break White’s center.",
  },
  "Queen's Gambit Declined": {
    description: "The classical rock for Black.",
    idea: "Black keeps a pawn on d5 with ...e6 and develops calmly. The main questions are how Black frees the c8-bishop and when to break with ...c5 or ...e5.",
  },
  "Queen's Gambit Accepted": {
    description: "Take the pawn, return it, hit the center.",
    idea: "Black captures on c4 to free the position, then usually gives the pawn back while challenging the center with ...c5 and ...e6. White aims for quick development and central space.",
  },
  "Queen's Gambit": {
    description: "A classic challenge to Black’s center.",
    idea: "White offers the c-pawn to deflect Black’s d-pawn. If Black accepts, White regains it and keeps a strong center; if not, White builds pressure on d5.",
  },
  "Italian Game": {
    description: "Fast development toward f7.",
    idea: "Bc4 aims at Black’s weakest point, f7. Slow lines (Giuoco Pianissimo) build up with c3 and d3; sharp ones (Evans Gambit, Fried Liver) sacrifice material for an attack.",
  },
  "English Opening": {
    description: "A flexible flank start.",
    idea: "1. c4 controls d5 from the side and often leads to a reversed Sicilian. White fianchettoes, keeps options open, and picks a central structure later.",
  },
  "King's Gambit": {
    description: "Romantic attack on move two.",
    idea: "White sacrifices the f-pawn to open the f-file and seize the center with d4. Black can grab the pawn and hold it with ...g5, or return it for quick development.",
  },
  "King's Indian Defense": {
    description: "Let White build, then strike.",
    idea: "Black fianchettoes and castles first, allowing a big White center, then hits back with ...e5 or ...c5. Many lines lead to opposite-wing pawn storms.",
  },
  "Caro-Kann Defense": {
    description: "Sound structure, healthy bishop.",
    idea: "...c6 and ...d5 challenge e4 while keeping the light-squared bishop free to develop. Black aims for a solid endgame-friendly structure and counterplay with ...c5 or ...e5.",
  },
  "Nimzo-Indian Defense": {
    description: "Pin, double, and blockade.",
    idea: "...Bb4 pins the c3-knight and fights for e4. Black is often happy to give the bishop for the knight to leave White with doubled c-pawns.",
  },
  "Queen's Pawn Game": {
    description: "1. d4 without an early c4.",
    idea: "A broad family of d4 systems where White develops before committing the c-pawn. Plans vary from quiet setups to quick kingside attacks.",
  },
  "Semi-Slav Defense": {
    description: "Solid shell, sharp core.",
    idea: "Black combines ...c6 and ...e6 to hold d5 rock-solid. Lines like the Meran and Botvinnik become extremely sharp once Black takes on c4.",
  },
  "Slav Defense": {
    description: "Hold d5 and free the bishop.",
    idea: "...c6 protects d5 without blocking the c8-bishop, which often comes to f5 or g4. Black can also take on c4 and try to hold the pawn with ...b5.",
  },
  "Dutch Defense": {
    description: "Fight for e4 with the f-pawn.",
    idea: "...f5 grabs control of e4 and prepares kingside play. Black chooses between the Stonewall, Leningrad (fianchetto) and Classical setups.",
  },
  "Benoni Defense": {
    description: "Dynamic imbalance against d4.",
    idea: "Black plays ...c5 to provoke d5, then works on the queenside majority and the long diagonal. White has central space and an e4–e5 break.",
  },
  "Grünfeld Defense": {
    description: "Invite the center, then attack it.",
    idea: "Black allows White a big pawn center after ...d5 and cxd5, then targets it with the g7-bishop, ...c5 and piece pressure on d4.",
  },
  "Neo-Grünfeld Defense": {
    description: "Grünfeld ideas with g3 setups.",
    idea: "Grünfeld-style play against White’s fianchetto systems. Black fights for d4 with the g7-bishop and timely ...c5.",
  },
  "Queen's Indian Defense": {
    description: "Control e4 from afar.",
    idea: "Black fianchettoes the queen’s bishop to fight for e4 and the long diagonal, keeping a flexible, solid position.",
  },
  "Alekhine Defense": {
    description: "Provoke the pawns forward.",
    idea: "1...Nf6 invites White’s pawns to chase the knight. Black then attacks the overextended center with ...d6, ...c5 and pieces.",
  },
  "Scotch Game": {
    description: "Open the center at once.",
    idea: "White plays d4 early to trade the e-pawn for Black’s and open lines. Play centers on the d4-knight and fast development.",
  },
  "Indian Defense": {
    description: "1...Nf6 systems against d4.",
    idea: "A catch-all for 1. d4 Nf6 lines before they settle into a named defense, including the Budapest and Old Benoni ideas.",
  },
  "Petrov's Defense": {
    description: "Mirror and equalize.",
    idea: "Black counterattacks e4 instead of defending e5. The symmetrical structures are very solid and popular at top level.",
  },
  "Four Knights Game": {
    description: "Natural, symmetrical development.",
    idea: "Both sides bring out their knights first. White can steer into the Spanish Four Knights or Scotch Four Knights for small pressure.",
  },
  "Zukertort Opening": {
    description: "1. Nf3, keep options open.",
    idea: "White develops the knight first to avoid committing pawns, often transposing to d4 or c4 openings later.",
  },
  "Réti Opening": {
    description: "Hypermodern pressure from the wings.",
    idea: "Nf3, g3 and c4 attack the center from a distance. White invites Black to occupy the center and then undermines it.",
  },
  "Scandinavian Defense": {
    description: "Hit e4 immediately.",
    idea: "1...d5 removes White’s e-pawn at once. Black accepts some tempo loss with the queen for a clear, simple structure.",
  },
  "Philidor Defense": {
    description: "Compact and resilient.",
    idea: "...d6 supports e5 solidly. Black keeps a compact position and plans ...Nbd7, ...Be7 and sometimes ...exd4.",
  },
  "Nimzowitsch Defense": {
    description: "1...Nc6 against e4.",
    idea: "Black develops the knight first and pressures d4, often transposing into open games or offbeat setups.",
  },
  "Vienna Game": {
    description: "Nc3 first, f4 later.",
    idea: "White supports e4 with the knight and keeps the f-pawn free for an f4 strike, King’s-Gambit style but with better preparation.",
  },
  "Bishop's Opening": {
    description: "Bishop out before the knight.",
    idea: "2. Bc4 eyes f7 and keeps options to transpose into the Italian or Vienna, or play an early f4.",
  },
  "Modern Defense": {
    description: "Fianchetto first, center later.",
    idea: "...g6 and ...Bg7 let White take the center, then Black counters with ...c5, ...e5 or ...d5.",
  },
  "King's Pawn Game": {
    description: "1. e4 e5 sidelines.",
    idea: "Less common second moves after 1. e4 e5. Focus on fast development and control of the center.",
  },
  "Pirc Defense": {
    description: "Hypermodern against e4.",
    idea: "...d6, ...Nf6 and ...g6 give White the center. Black aims for ...e5 or ...c5 breaks once fully developed.",
  },
  "Bird Opening": {
    description: "1. f4 controls e5.",
    idea: "A reversed Dutch: White fights for e5 and often builds a Stonewall or a kingside attack.",
  },
  "Tarrasch Defense": {
    description: "Active pieces, isolated pawn.",
    idea: "Black plays ...c5 early and often accepts an isolated d-pawn for free piece play.",
  },
  "Catalan Opening": {
    description: "Queen’s Gambit with a fianchetto.",
    idea: "White combines d4 and c4 with g3 and Bg2, aiming the bishop at Black’s queenside. In the Open Catalan Black takes on c4 and White regains the pawn with long-term pressure; in the Closed Catalan Black holds d5 and plays for ...c5 or ...e5.",
  },
  "Bogo-Indian Defense": {
    description: "Check and simplify.",
    idea: "...Bb4+ after Nf3 develops with tempo and often leads to quiet, solid positions.",
  },
  "Old Indian Defense": {
    description: "...d6 and ...e5 against d4.",
    idea: "A solid King’s-Indian cousin where Black develops the bishop to e7 instead of g7.",
  },
  "King's Indian Attack": {
    description: "A system for White.",
    idea: "Nf3, g3, Bg2, d3, O-O and e4. White gets a reliable setup and often attacks with e5 and h4.",
  },
  "Trompowsky Attack": {
    description: "Bg5 before Black is ready.",
    idea: "2. Bg5 threatens to double Black’s pawns and avoids main-line theory.",
  },
  "London System": {
    description: "Solid, repeatable setup.",
    idea: "d4, Bf4, e3, Nf3, c3 and Bd3. White builds a stable pyramid and often plays for a kingside attack.",
  },
  "Colle System": {
    description: "Prepare e4 behind the lines.",
    idea: "White builds with d4, e3, Bd3, Nbd2 and pushes e4 at the right moment.",
  },
  "Torre Attack": {
    description: "Bg5 pin against ...e6 setups.",
    idea: "d4, Nf3 and Bg5 pin the f6-knight and support an e4 push.",
  },
  "Benko Gambit": {
    description: "A pawn for queenside pressure.",
    idea: "Black gives the b-pawn to open the a- and b-files and aim the g7-bishop at the queenside.",
  },
  "Englund Gambit": {
    description: "A tricky 1...e5 against d4.",
    idea: "A risky gambit that relies on traps. Learn it mostly to punish it.",
  },
  "Latvian Gambit": {
    description: "An all-in counter-gambit.",
    idea: "2...f5 against Nf3 is sharp and objectively dubious. White should develop and attack the exposed king.",
  },
  "Danish Gambit": {
    description: "Two pawns for an attack.",
    idea: "White sacrifices pawns for two raking bishops and quick development.",
  },
  "Center Game": {
    description: "Early queen in the center.",
    idea: "White recaptures on d4 with the queen. Black gains tempo by attacking it with ...Nc6.",
  },
  "Ponziani Opening": {
    description: "c3 to prepare d4.",
    idea: "3. c3 prepares a big d4 center but gives Black chances to counter with ...d5 or ...Nf6.",
  },
  "Three Knights Opening": {
    description: "Natural development.",
    idea: "Often transposes to Four Knights lines; Black can deviate with ...g6 or ...Bb4.",
  },
  "Blackmar-Diemer Gambit": {
    description: "A pawn for the f-file.",
    idea: "White gives the e-pawn after 1. d4 d5 2. e4 to open lines for a quick kingside attack.",
  },
  "Richter-Veresov Attack": {
    description: "Nc3 and Bg5 against d5.",
    idea: "White develops quickly and aims for e4, avoiding main-line Queen’s Gambit theory.",
  },
  "Owen Defense": {
    description: "...b6 against e4.",
    idea: "Black fianchettoes the queen’s bishop at once and attacks e4 from the side.",
  },
  "Hungarian Opening": {
    description: "1. g3 fianchetto.",
    idea: "A flexible fianchetto start that often transposes to Réti, English or King’s Indian Attack setups.",
  },
  "Nimzo-Larsen Attack": {
    description: "1. b3 hits the long diagonal.",
    idea: "White fianchettoes to b2 to pressure e5 and the long diagonal.",
  },
  "Polish Opening": {
    description: "1. b4 grabs queenside space.",
    idea: "An offbeat flank opening aiming the bishop at e5 from b2.",
  },
  "Elephant Gambit": {
    description: "2...d5 counter-gambit.",
    idea: "A sharp but dubious try to seize the initiative on move two.",
  },
  "Pterodactyl Defense": {
    description: "Modern setup with ...c5 and ...Qa5.",
    idea: "A dynamic offshoot of the Modern Defense with early queenside pressure.",
  },
  "Van Geet Opening": {
    description: "1. Nc3 flexibility.",
    idea: "White develops the knight first and can head for e4 or d4 setups later.",
  },
  "Rat Defense": {
    description: "...d6 setups.",
    idea: "Flexible ...d6 systems that keep pawns back and transpose to Pirc or Modern ideas.",
  },
  "Grob Opening": {
    description: "1. g4, all-out aggression.",
    idea: "An offbeat opening that aims the g2-bishop at b7 but weakens White’s kingside.",
  },
};

export const familyIdeaFallback = (name: string, eco: string) => ({
  description: `${name}, ECO ${eco}.`,
  idea: `${name} is a named opening from the standard ECO classification (${eco}). Step through the variations to learn the move orders, then try your own moves to see how the engine rates them.`,
});
