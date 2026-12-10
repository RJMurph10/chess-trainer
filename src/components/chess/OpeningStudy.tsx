import { useState } from "react";
import { Chess, type Square, type PieceSymbol } from "chess.js";
import { Link } from "@tanstack/react-router";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RotateCw,
  Lightbulb,
  ArrowUpRight,
  Check,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Board } from "./Board";
import { MoveList } from "./MoveList";
import { CoachFeedback } from "./CoachFeedback";
import { useMoveReview, usePositionAnalysis } from "@/hooks/use-move-review";
import { EvalBox } from "./EvalBox";
import { MoveStrip } from "./MoveStrip";
import { allOpenings, getOpening, detectOpening, lineCount } from "@/lib/chess/library";
import { OpeningSelect } from "./OpeningSelect";
import { useProfile } from "@/lib/chess/storage";
export function OpeningStudy() {
  const [id, setId] = useState("queens-gambit");
  const [variation, setVariation] = useState(0);
  const [cursor, setCursor] = useState(4);
  const [orientation, setOrientation] = useState<"w" | "b">("w");
  const [custom, setCustom] = useState<string[] | null>(null);
  const [search, setSearch] = useState("");
  const [color, setColor] = useState("all");
  const [family, setFamily] = useState("all");
  const { profile, toggle, error } = useProfile();
  const opening = getOpening(id);
  const selected = opening.variations[variation] ?? opening.variations[0];
  const moves = custom ?? selected?.moves ?? [];
  const chess = new Chess();
  for (const move of moves.slice(0, cursor)) chess.move(move);
  const last = chess.history({ verbose: true }).at(-1);
  const reviews = useMoveReview(moves);
  const analysis = usePositionAnalysis(chess.fen());
  const current = cursor > 0 ? reviews[cursor - 1] : undefined;
  if (!selected) return null;
  const saved = profile.saved.some((s) => s.openingId === id && s.variation === variation);
  const choose = (next: string, line = 0) => {
    setId(next);
    setVariation(line);
    setCursor(0);
    setCustom(null);
  };
  // Any legal move is allowed: leaving the curated line starts your own continuation.
  const play = (from: Square, to: Square, promotion: PieceSymbol) => {
    let san: string;
    try {
      san = chess.move({ from, to, promotion }).san;
    } catch {
      return;
    }
    if (moves[cursor] !== san) setCustom([...moves.slice(0, cursor), san]);
    setCursor(cursor + 1);
  };
  const term = search.trim().toLowerCase();
  const filtered = allOpenings.flatMap((o) => {
    if (color !== "all" && o.color !== color) return [];
    if (family !== "all" && o.family !== family) return [];
    if (!term || `${o.name} ${o.eco}`.toLowerCase().includes(term)) return [{ o, line: -1 }];
    const line = o.variations.findIndex(
      (v) => v.name.toLowerCase().includes(term) || v.note.toLowerCase().startsWith(term),
    );
    return line >= 0 ? [{ o, line }] : [];
  });
  const reached = detectOpening(moves.slice(0, cursor));
  return (
    <>
      <div className="page-intro mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="eyebrow mb-2">Discover the position. Understand the plan.</div>
          <h1 className="text-3xl font-bold">Opening Explorer</h1>
        </div>
        <Button variant={saved ? "secondary" : "outline"} onClick={() => toggle(id, variation)}>
          {saved ? <Check /> : <Bookmark />}
          {saved ? "Saved to repertoire" : "Save variation"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="mb-3 text-warning">
          {error}
        </p>
      )}
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <label>
          <span className="mb-2 block text-xs text-muted-foreground">Opening</span>
          <OpeningSelect value={id} onChange={choose} showEco />
        </label>
        <label>
          <span className="mb-2 block text-xs text-muted-foreground">Variation</span>
          <select
            className="field"
            value={variation}
            onChange={(e) => {
              setVariation(Number(e.target.value));
              setCursor(0);
              setCustom(null);
            }}
          >
            {opening.variations.map((v, i) => (
              <option value={i} key={v.name}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="opening-layout">
        <section>
          <MoveStrip moves={moves} cursor={cursor} onSelect={setCursor} reviews={reviews} />
          <div className="mb-3 flex items-center gap-2 text-xs">
            <span className="flex size-7 items-center justify-center rounded-full bg-secondary">
              {orientation === "w" ? "B" : "W"}
            </span>
            <span className="font-medium">{orientation === "w" ? "Black" : "White"}</span>
            <span className="ml-auto truncate text-muted-foreground">{reached || opening.eco}</span>
          </div>
          <Board
            fen={chess.fen()}
            onMove={play}
            orientation={orientation}
            evaluation={analysis?.cp ?? 0}
            badge={last && current?.label ? { square: last.to, label: current.label } : undefined}
            {...(last ? { lastMove: last } : {})}
          />
          <div className="mt-3 flex items-center justify-between">
            <Button
              variant="ghost"
              size="icon"
              title="Flip board"
              aria-label="Flip board"
              onClick={() => setOrientation(orientation === "w" ? "b" : "w")}
            >
              <RotateCw />
            </Button>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                aria-label="First position"
                onClick={() => setCursor(0)}
                disabled={cursor === 0}
              >
                <ChevronsLeft />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Previous move"
                onClick={() => setCursor(cursor - 1)}
                disabled={cursor === 0}
              >
                <ChevronLeft />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                aria-label="Next move"
                onClick={() => setCursor(cursor + 1)}
                disabled={cursor >= moves.length}
              >
                <ChevronRight />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Last position"
                onClick={() => setCursor(moves.length)}
                disabled={cursor >= moves.length}
              >
                <ChevronsRight />
              </Button>
            </div>
            <span className="w-12 text-right text-xs text-muted-foreground">
              {cursor} / {moves.length}
            </span>
          </div>
        </section>
        <section className="panel flex flex-col">
          <div className="panel-header">
            <div>
              <p className="eyebrow mb-2">{opening.family}</p>
              <h2 className="text-xl font-bold">{opening.name}</h2>
            </div>
            <span className="rounded-md bg-accent px-2 py-1 text-[10px] text-primary">
              {opening.color === "white" ? "For White" : "For Black"}
            </span>
          </div>
          <div className="border-b border-border p-5">
            <h3 className="mb-2 text-xs font-semibold text-primary">THE IDEA</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{opening.idea}</p>
          </div>
          <div className="flex-1 p-5">
            <div className="mb-3 flex justify-between">
              <h3 className="text-sm font-medium">{custom ? "Your continuation" : "Main line"}</h3>
              {custom && (
                <Button
                  size="sm"
                  variant="link"
                  onClick={() => {
                    setCustom(null);
                    setCursor(0);
                  }}
                >
                  Return to theory
                </Button>
              )}
            </div>
            <div className="mb-3">
              <EvalBox fen={chess.fen()} analysis={analysis} />
            </div>
            <div className="mb-4">
              <CoachFeedback
                review={current}
                empty="Play any move on the board. Each one gets a coach rating."
              />
            </div>
            <div className="max-h-64 overflow-auto">
              <MoveList moves={moves} cursor={cursor} onSelect={setCursor} reviews={reviews} />
            </div>
          </div>
          <div className="border-t border-border bg-secondary/40 p-5">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
              <Lightbulb size={16} className="text-primary" />
              Position notes
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {custom
                ? "This is your own continuation. It is legal, but is not part of the selected curated variation."
                : selected.note}
            </p>
          </div>
          <div className="flex gap-2 border-t border-border p-4">
            <Button asChild className="flex-1">
              <Link to="/training" search={{ opening: id, variation }}>
                Practice this line <ArrowUpRight />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/play" search={{ opening: id }}>
                Play
              </Link>
            </Button>
          </div>
        </section>
      </div>
      <section className="mt-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow mb-2">A world of possibilities</p>
            <h2 className="text-xl font-bold">
              The opening library{" "}
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                {allOpenings.length} openings · {lineCount.toLocaleString()} named lines
              </span>
            </h2>
          </div>
        </div>
        <div className="mb-5 flex flex-wrap gap-3">
          <label className="relative min-w-48 flex-1">
            <Search size={16} className="absolute left-3 top-3 text-muted-foreground" />
            <input
              className="field pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search any opening, variation or ECO code (e.g. Catalan, Najdorf, E04)…"
              aria-label="Search openings"
            />
          </label>
          <select
            className="field w-auto"
            aria-label="Filter opening color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          >
            <option value="all">Both colors</option>
            <option value="white">White</option>
            <option value="black">Black</option>
          </select>
          <select
            className="field w-auto"
            aria-label="Filter classification"
            value={family}
            onChange={(e) => setFamily(e.target.value)}
          >
            <option value="all">All classifications</option>
            {[...new Set(allOpenings.map((o) => o.family))].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(({ o, line }) => (
            <Button
              key={o.id}
              variant="outline"
              className={`h-auto justify-between whitespace-normal p-4 text-left ${id === o.id ? "border-primary bg-accent" : ""}`}
              onClick={() => {
                choose(o.id, Math.max(0, line));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              <span>
                <span className="mb-1 block text-sm font-semibold">{o.name}</span>
                <span className="block text-xs font-normal text-muted-foreground">
                  {o.eco} · {o.color === "white" ? "White" : "Black"} · {o.variations.length}{" "}
                  {o.variations.length === 1 ? "line" : "lines"}
                  {o.level !== "Library" ? " · Coach notes" : ""}
                </span>
                {line >= 0 && (
                  <span className="mt-1 block text-xs font-normal text-primary">
                    {o.variations[line]?.name}
                  </span>
                )}
              </span>
              <ChevronRight />
            </Button>
          ))}
        </div>
        {filtered.length === 0 && (
          <p className="py-8 text-sm text-muted-foreground">No openings match your filters.</p>
        )}
      </section>
    </>
  );
}
