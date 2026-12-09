import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Chess, type Square, type PieceSymbol } from "chess.js";
import { Target, Lightbulb, RotateCcw, CheckCircle2, ArrowRight, Eye, Trophy } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Board } from "@/components/chess/Board";
import { Button } from "@/components/ui/button";
import { getOpening, openings, pageHead } from "@/lib/chess/openings";
import { useProfile } from "@/lib/chess/storage";
export const Route = createFileRoute("/training")({
  validateSearch: (search: Record<string, unknown>): { opening?: string; variation?: number } => ({
    ...(typeof search["opening"] === "string" ? { opening: search["opening"] } : {}),
    ...(typeof search["variation"] === "number" ? { variation: search["variation"] } : {}),
  }),
  head: () =>
    pageHead(
      "Training",
      "Practice chess opening variations from memory with legal moves, strategic hints, and saved results.",
    ),
  component: Training,
});
function Training() {
  const search = Route.useSearch();
  const [id, setId] = useState(search.opening ?? "italian-game");
  const [variation, setVariation] = useState(search.variation ?? 0);
  const [side, setSide] = useState<"w" | "b">("w");
  const [cursor, setCursor] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [message, setMessage] = useState("");
  const [hint, setHint] = useState(false);
  const [complete, setComplete] = useState(false);
  const { profile, update, error } = useProfile();
  const opening = getOpening(id);
  const line = opening.variations[variation] ?? opening.variations[0];
  if (!line) return null;
  const chess = new Chess();
  for (const m of line.moves.slice(0, cursor)) chess.move(m);
  const last = chess.history({ verbose: true }).at(-1);
  const reset = (nextSide = side) => {
    setCursor(nextSide === "b" ? 1 : 0);
    setCorrect(0);
    setMistakes(0);
    setMessage("");
    setHint(false);
    setComplete(false);
  };
  const advance = (success: boolean) => {
    const next = Math.min(cursor + 2, line.moves.length);
    const newCorrect = correct + (success ? 1 : 0);
    const newMistakes = mistakes + (success ? 0 : 1);
    setCorrect(newCorrect);
    setMistakes(newMistakes);
    setCursor(next);
    setHint(false);
    setMessage(
      success
        ? "Correct. The position is yours."
        : "Move revealed. Try this line again to strengthen recall.",
    );
    if (next === line.moves.length) {
      setComplete(true);
      update((p) => ({
        ...p,
        practices: [
          ...p.practices,
          {
            openingId: id,
            variation,
            correct: newCorrect,
            total: newCorrect + newMistakes,
            date: new Date().toISOString(),
          },
        ],
        saved: p.saved.map((s) =>
          s.openingId === id && s.variation === variation ? { ...s, studied: true } : s,
        ),
      }));
    }
  };
  const play = (from: Square, to: Square, promotion: PieceSymbol) => {
    try {
      const m = chess.move({ from, to, promotion });
      if (m.san !== line.moves[cursor]) {
        setMistakes(mistakes + 1);
        setMessage("Not this variation. Take another look at the position.");
        return;
      }
      advance(true);
    } catch {
      setMessage("That move is not legal in this position.");
    }
  };
  const expected = new Chess(chess.fen());
  let expectedText = "";
  if (!complete && line.moves[cursor]) {
    const m = expected.move(line.moves[cursor] as string);
    expectedText = `${m.san} · ${m.from} → ${m.to}`;
  }
  return (
    <AppShell>
      <div className="mb-7">
        <p className="eyebrow mb-2">Recall. Repeat. Remember.</p>
        <h1 className="text-3xl font-bold">Opening Training</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your move, from memory.</p>
      </div>
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <label>
          <span className="mb-2 block text-xs text-muted-foreground">Opening</span>
          <select
            className="field"
            value={id}
            onChange={(e) => {
              setId(e.target.value);
              setVariation(0);
              reset();
            }}
          >
            {openings.map((o) => (
              <option value={o.id} key={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-2 block text-xs text-muted-foreground">Variation</span>
          <select
            className="field"
            value={variation}
            onChange={(e) => {
              setVariation(Number(e.target.value));
              reset();
            }}
          >
            {opening.variations.map((v, i) => (
              <option value={i} key={v.name}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
        <div>
          <span className="mb-2 block text-xs text-muted-foreground">Practice as</span>
          <div className="flex gap-2">
            <Button
              className="h-10 flex-1"
              variant={side === "w" ? "secondary" : "outline"}
              onClick={() => {
                setSide("w");
                reset("w");
              }}
            >
              White
            </Button>
            <Button
              className="h-10 flex-1"
              variant={side === "b" ? "secondary" : "outline"}
              onClick={() => {
                setSide("b");
                reset("b");
              }}
            >
              Black
            </Button>
          </div>
        </div>
      </div>
      <div className="opening-layout">
        <section>
          <div className="mb-3 flex justify-between text-xs text-muted-foreground">
            <span>{opening.name}</span>
            <span>{side === "w" ? "White" : "Black"} to practice</span>
          </div>
          <Board
            fen={chess.fen()}
            orientation={side}
            onMove={play}
            disabled={complete}
            {...(last ? { lastMove: last } : {})}
          />
          <div className="mt-4 flex justify-between">
            <Button variant="outline" onClick={() => reset()}>
              <RotateCcw />
              Repeat variation
            </Button>
            <span className="self-center text-xs text-muted-foreground">
              {cursor} / {line.moves.length} half-moves
            </span>
          </div>
        </section>
        <section className="panel">
          <div className="panel-header">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Target className="size-4 text-primary" />
              Memory practice
            </h2>
            <span className="text-xs text-muted-foreground">{line.name}</span>
          </div>
          <div className="p-6">
            <div className="mb-5 flex justify-between text-xs">
              <span className="text-muted-foreground">Variation progress</span>
              <span className="text-primary">
                {Math.round((cursor / line.moves.length) * 100)}%
              </span>
            </div>
            <progress
              className="h-1.5 w-full accent-primary"
              max={line.moves.length}
              value={cursor}
            />
            {complete ? (
              <div className="py-8 text-center">
                <Trophy className="mx-auto mb-4 size-12 text-primary" />
                <h3 className="text-2xl font-bold">Line completed.</h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  {correct} correct moves · {mistakes} missed attempts
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Your session has been saved on this device.
                </p>
                <Button className="mt-6" onClick={() => reset()}>
                  Practice again <ArrowRight />
                </Button>
              </div>
            ) : (
              <>
                <div className="my-8">
                  <p className="eyebrow mb-3">
                    {Math.floor(cursor / 2) + 1}. {side === "w" ? "White" : "Black"} to move
                  </p>
                  <h3 className="text-2xl font-bold">What comes next?</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {opening.description}
                  </p>
                </div>
                <div
                  role="status"
                  className={`mb-5 min-h-14 rounded-md border border-border bg-secondary p-4 text-sm ${message.startsWith("Not") ? "text-warning" : "text-primary"}`}
                >
                  {message || "Find the next move in the selected line."}
                </div>
                <Button className="mb-3 w-full" variant="outline" onClick={() => setHint(!hint)}>
                  <Lightbulb />
                  {hint ? "Hide hint" : "Show a hint"}
                </Button>
                {hint && (
                  <div className="mb-4 border-l-2 border-primary pl-3">
                    <p className="text-xs leading-relaxed text-muted-foreground">{line.note}</p>
                    <p className="mt-3 text-sm text-primary">{expectedText}</p>
                  </div>
                )}
                <Button
                  variant="ghost"
                  className="w-full text-muted-foreground"
                  onClick={() => advance(false)}
                >
                  <Eye />
                  Reveal and continue
                </Button>
              </>
            )}
            <div className="mt-5 flex justify-between border-t border-border pt-5 text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={14} />
                {correct} correct
              </span>
              <span>{mistakes} missed attempts</span>
            </div>
            {error && (
              <p role="alert" className="mt-4 text-warning">
                {error}
              </p>
            )}
          </div>
          <div className="border-t border-border p-6">
            <h3 className="mb-2 text-xs font-semibold">Your practice history</h3>
            <p className="text-xs text-muted-foreground">
              {
                profile.practices.filter((p) => p.openingId === id && p.variation === variation)
                  .length
              }{" "}
              completed sessions for this line
            </p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
