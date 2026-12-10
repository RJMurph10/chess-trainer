import { useMemo, useState } from "react";
import { defaultLine, opponentDefenses, theoryStart } from "@/lib/chess/library";
import type { Opening } from "@/lib/chess/openings";

/** Which defense (and which line of it) the opponent plays against an opening. */
export function useDefense(opening: Opening, initialVariation?: number) {
  const defenses = useMemo(() => opponentDefenses(opening), [opening]);
  const initial = () => {
    if (initialVariation !== undefined)
      for (let d = 0; d < defenses.length; d++) {
        const l = defenses[d]?.lines.findIndex((x) => x.source === initialVariation) ?? -1;
        if (l >= 0) return { id: opening.id, defense: d, line: l };
      }
    return { id: opening.id, defense: 0, line: defenses[0] ? defaultLine(defenses[0]) : 0 };
  };
  const [choice, setChoice] = useState(initial);
  const current = choice.id === opening.id ? choice : initial();
  const defense = defenses[current.defense] ?? defenses[0];
  const line = defense?.lines[current.line] ?? defense?.lines[0];
  const moves = line?.moves ?? [];
  const start = line
    ? theoryStart(
        moves,
        defense?.name.startsWith("Coach") ? line.name : (defense?.name ?? ""),
        opening.name,
      )
    : 0;
  return {
    defenses,
    defenseIndex: current.defense,
    lineIndex: current.line,
    defense,
    line,
    moves,
    /** Half-moves set up automatically before practice begins. */
    start,
    /** Index in `opening.variations`, or -1 for lines from the wider library. */
    variationIndex: line?.source ?? -1,
    chooseDefense: (d: number) => {
      const next = defenses[d];
      setChoice({ id: opening.id, defense: d, line: next ? defaultLine(next) : 0 });
    },
    chooseLine: (l: number) => setChoice({ id: opening.id, defense: current.defense, line: l }),
  };
}
