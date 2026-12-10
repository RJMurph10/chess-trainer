import { ecoOpenings } from "@/lib/chess/library";
import { openings } from "@/lib/chess/openings";

/** Opening picker: the curated openings first, then every family in the ECO library. */
export function OpeningSelect({
  value,
  onChange,
  disabled,
  showEco = false,
}: {
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
  showEco?: boolean;
}) {
  return (
    <select
      className="field"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
    >
      <optgroup label="Featured, with coach notes">
        {openings.map((o) => (
          <option value={o.id} key={o.id}>
            {o.name}
            {showEco ? ` · ${o.eco}` : ""}
          </option>
        ))}
      </optgroup>
      <optgroup label={`All openings (${ecoOpenings.length} families)`}>
        {ecoOpenings.map((o) => (
          <option value={o.id} key={o.id}>
            {o.name} · {o.variations.length} {o.variations.length === 1 ? "line" : "lines"}
          </option>
        ))}
      </optgroup>
    </select>
  );
}
