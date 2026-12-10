import type { useDefense } from "@/hooks/use-defense";

/** "Opponent plays" + "Line" pickers for the defense chosen against an opening. */
export function DefensePicker({
  choice,
  disabled,
  onChange,
}: {
  choice: ReturnType<typeof useDefense>;
  disabled?: boolean;
  onChange?: () => void;
}) {
  return (
    <>
      <label className="block">
        <span className="mb-2 block text-xs text-muted-foreground">Opponent plays</span>
        <select
          className="field"
          value={choice.defenseIndex}
          disabled={disabled}
          onChange={(e) => {
            choice.chooseDefense(Number(e.target.value));
            onChange?.();
          }}
        >
          {choice.defenses.map((d, i) => (
            <option value={i} key={d.name}>
              {d.name}
              {d.lines.length > 1 ? ` · ${d.lines.length} lines` : ""}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-2 block text-xs text-muted-foreground">Line</span>
        <select
          className="field"
          value={choice.lineIndex}
          disabled={disabled}
          onChange={(e) => {
            choice.chooseLine(Number(e.target.value));
            onChange?.();
          }}
        >
          {choice.defense?.lines.map((l, i) => (
            <option value={i} key={`${l.name}-${i}`}>
              {l.name}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
