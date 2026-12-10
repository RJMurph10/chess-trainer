import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Chess, type Square, type PieceSymbol } from "chess.js";
import {
  Swords,
  RotateCcw,
  Undo2,
  Download,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Cpu,
  Flag,
  Play,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Board } from "@/components/chess/Board";
import { MoveList } from "@/components/chess/MoveList";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/chess/openings";
import { getOpening, detectOpening } from "@/lib/chess/library";
import { OpeningSelect } from "@/components/chess/OpeningSelect";
import { DefensePicker } from "@/components/chess/DefensePicker";
import { useDefense } from "@/hooks/use-defense";
import { numberLine } from "@/lib/chess/review";
import { ChessEngine, strengths } from "@/lib/chess/engine";
import { CoachFeedback } from "@/components/chess/CoachFeedback";
import { useLastMoveRated, useMoveReview, usePositionAnalysis } from "@/hooks/use-move-review";
import { EvalBox } from "@/components/chess/EvalBox";
import { MoveStrip } from "@/components/chess/MoveStrip";
export const Route = createFileRoute("/play")({
  validateSearch: (search: Record<string, unknown>): { opening?: string } =>
    typeof search["opening"] === "string" ? { opening: search["opening"] } : {},
  head: () =>
    pageHead(
      "Play an Opening",
      "Play selected opening positions against real Stockfish with separate engine strength and opening-theory settings.",
    ),
  component: PlayOpening,
});
function PlayOpening() {
  const search = Route.useSearch();
  const [id, setId] = useState(search.opening ?? "queens-gambit");
  const [side, setSide] = useState<"w" | "b">(
    getOpening(search.opening ?? "queens-gambit").color === "black" ? "b" : "w",
  );
  const [strength, setStrength] = useState(1);
  const [theory, setTheory] = useState("perfect");
  const [moves, setMoves] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const [active, setActive] = useState(false);
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [engineStatus, setEngineStatus] = useState("Not started");
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [generation, setGeneration] = useState(0);
  const [resigned, setResigned] = useState(false);
  const engine = useRef<ChessEngine | null>(null);
  const run = useRef(0);
  const opening = getOpening(id);
  const choice = useDefense(opening);
  const line = choice.line;
  const setup = choice.start;
  const chess = new Chess();
  for (const m of moves.slice(0, cursor)) chess.move(m);
  const last = chess.history({ verbose: true }).at(-1);
  const final = new Chess();
  for (const m of moves) final.move(m);
  const book = line?.moves ?? [];
  const followsTheory = moves.every((m, i) => book[i] === m);
  const inBook = followsTheory && moves.length < book.length;
  const reviews = useMoveReview(moves);
  const rated = useLastMoveRated(moves, reviews);
  const analysis = usePositionAnalysis(chess.fen());
  const current = cursor > 0 ? reviews[cursor - 1] : undefined;
  const reached = detectOpening(moves.slice(0, cursor));
  useEffect(() => {
    if (!active || review || resigned) return;
    let alive = true;
    const version = ++run.current;
    const worker = new ChessEngine();
    engine.current = worker;
    setEngineStatus("Loading Stockfish…");
    worker
      .initialize()
      .then(() => {
        if (alive) setEngineStatus("Stockfish 19 ready");
      })
      .catch((e) => {
        if (alive) {
          setError(e.message);
          setEngineStatus("Unavailable");
        }
      });
    return () => {
      alive = false;
      run.current = version + 1;
      worker.destroy();
      engine.current = null;
    };
  }, [active, review, resigned, generation]);
  useEffect(() => {
    if (!active || review || resigned || final.isGameOver() || final.turn() === side) return;
    // Let your move's rating icon appear before Stockfish answers.
    if (!rated) return;
    let cancelled = false;
    const version = run.current;
    setBusy(true);
    const reply = async () => {
      try {
        const game = new Chess();
        for (const m of moves) game.move(m);
        const match = book.slice(0, moves.length).every((m, i) => moves[i] === m);
        const useBook =
          match &&
          moves.length < book.length &&
          theory !== "engine" &&
          (theory !== "near" || moves.length % 6 !== 5);
        if (useBook) {
          await new Promise((resolve) => setTimeout(resolve, 400));
          const san = book[moves.length];
          if (san) game.move(san);
        } else {
          const worker = engine.current;
          if (!worker) throw new Error("Stockfish is not ready. Restart to retry.");
          const uci = await worker.move(game.fen(), strength);
          game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] ?? "q" });
        }
        if (!cancelled && version === run.current) {
          const history = game.history();
          setMoves(history);
          setCursor(history.length);
          setFeedback(
            useBook
              ? "Opponent followed the selected opening line."
              : "Stockfish chose this move by engine search, not the opening book.",
          );
        }
      } catch (e) {
        if (!cancelled && version === run.current)
          setError(e instanceof Error ? e.message : "Engine move failed.");
      } finally {
        if (!cancelled && version === run.current) setBusy(false);
      }
    };
    void reply();
    return () => {
      cancelled = true;
    };
  }, [moves, rated, active, review, resigned, generation]);
  const start = () => {
    setActive(false);
    engine.current?.destroy();
    engine.current = null;
    const initial = book.slice(0, setup);
    setMoves(initial);
    setCursor(initial.length);
    setFeedback(
      initial.length
        ? `Starting in theory after ${numberLine(new Chess().fen(), initial)}.`
        : "Starting from the initial position.",
    );
    setError("");
    setBusy(false);
    setReview(false);
    setResigned(false);
    setGeneration(generation + 1);
    setActive(true);
  };
  const play = (from: Square, to: Square, promotion: PieceSymbol) => {
    if (!active || busy || review || resigned || chess.turn() !== side) return;
    try {
      const move = chess.move({ from, to, promotion });
      setFeedback(
        inBook
          ? move.san === book[moves.length]
            ? "On track. Your move follows the selected theory."
            : `You left the selected line. The curated continuation was ${book[moves.length]}. This is not necessarily a mistake.`
          : "Outside the curated line. Stockfish will continue from this position.",
      );
      setMoves(chess.history());
      setCursor(chess.history().length);
      setError("");
    } catch {
      setError("That move is not legal in this position.");
    }
  };
  const undo = () => {
    if (moves.length <= setup) return;
    const remaining = moves.slice(
      0,
      Math.max(setup, moves.length - (final.turn() === side ? 2 : 1)),
    );
    setMoves(remaining);
    setCursor(remaining.length);
    setFeedback("Last turn undone.");
    setGeneration(generation + 1);
    setError("");
    setBusy(false);
    setResigned(false);
  };
  const download = () => {
    const game = new Chess();
    for (const m of moves) game.move(m);
    game.header(
      "Event",
      "OpeningLab Practice",
      "White",
      side === "w" ? "You" : "Stockfish 19",
      "Black",
      side === "b" ? "You" : "Stockfish 19",
      "Opening",
      opening.name,
    );
    const url = URL.createObjectURL(new Blob([game.pgn()], { type: "application/x-chess-pgn" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `openinglab-${id}.pgn`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const result = resigned
    ? "You resigned."
    : final.isCheckmate()
      ? `${final.turn() === "w" ? "Black" : "White"} wins by checkmate.`
      : final.isStalemate()
        ? "Draw by stalemate."
        : final.isDraw()
          ? "Game drawn."
          : final.isCheck()
            ? "Check."
            : busy
              ? "Opponent is thinking…"
              : active
                ? `${chess.turn() === "w" ? "White" : "Black"} to move`
                : "Ready for your next game";
  return (
    <AppShell>
      <div className="page-intro mb-7">
        <p className="eyebrow mb-2">Theory meets the board</p>
        <h1 className="text-3xl font-bold">Play Against an Opening</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          A real opponent. A familiar starting point.
        </p>
      </div>
      <div className="opening-layout">
        <section>
          {active && (
            <MoveStrip
              moves={moves}
              cursor={cursor}
              reviews={reviews}
              onSelect={(n) => {
                if (!busy) {
                  setReview(true);
                  setCursor(n);
                }
              }}
            />
          )}
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="flex items-center gap-2">
              <Cpu size={16} className="text-primary" />
              Stockfish 19{" "}
              <span className="text-muted-foreground">· {strengths[strength]?.name}</span>
            </span>
            <span className="text-muted-foreground">{side === "w" ? "Black" : "White"}</span>
          </div>
          <Board
            fen={chess.fen()}
            orientation={side}
            onMove={play}
            disabled={
              !active || busy || review || resigned || chess.turn() !== side || final.isGameOver()
            }
            evaluation={active ? (analysis?.cp ?? 0) : undefined}
            badge={last && current?.label ? { square: last.to, label: current.label } : undefined}
            {...(last ? { lastMove: last } : {})}
          />
          {active && (
            <div className="mt-3 space-y-3">
              <EvalBox fen={chess.fen()} analysis={analysis} />
              <CoachFeedback review={current} />
              {reached && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Opening: <span className="text-foreground">{reached}</span>
                </p>
              )}
            </div>
          )}
          <div className="mt-3 flex justify-between text-xs">
            <span>You · {side === "w" ? "White" : "Black"}</span>
            <span role="status" className={busy ? "text-warning" : "text-primary"}>
              {result}
            </span>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="outline" onClick={start}>
              <RotateCcw />
              {active ? "Restart" : "Start game"}
            </Button>
            <Button
              variant="ghost"
              disabled={!active || busy || review || moves.length <= setup}
              onClick={undo}
            >
              <Undo2 />
              Undo
            </Button>
            <Button
              variant="ghost"
              disabled={!active || busy}
              onClick={() => {
                setReview(!review);
                setCursor(moves.length);
                setBusy(false);
              }}
            >
              {review ? <Play /> : <Swords />}
              {review ? "Resume" : "Review"}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title="Download PGN"
              aria-label="Download PGN"
              disabled={!active}
              onClick={download}
            >
              <Download />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title="Resign"
              aria-label="Resign"
              disabled={!active || busy || resigned || final.isGameOver()}
              onClick={() => {
                setResigned(true);
                setBusy(false);
              }}
            >
              <Flag />
            </Button>
          </div>
          {review && (
            <div className="mt-3 flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="icon"
                aria-label="Previous game move"
                disabled={cursor === 0}
                onClick={() => setCursor(cursor - 1)}
              >
                <ChevronLeft />
              </Button>
              <span className="text-xs text-muted-foreground">
                {cursor} / {moves.length}
              </span>
              <Button
                variant="outline"
                size="icon"
                aria-label="Next game move"
                disabled={cursor === moves.length}
                onClick={() => setCursor(cursor + 1)}
              >
                <ChevronRight />
              </Button>
            </div>
          )}
          {error && (
            <div
              role="alert"
              className="mt-4 rounded-md border border-warning p-4 text-sm text-warning"
            >
              {error}
            </div>
          )}
        </section>
        <section className="panel">
          <div className="panel-header">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Swords className="size-4 text-primary" />
              Game setup
            </h2>
            <span className="text-[10px] text-muted-foreground">{engineStatus}</span>
          </div>
          <div className="space-y-4 p-5">
            <label className="block">
              <span className="mb-2 block text-xs text-muted-foreground">Opening</span>
              <OpeningSelect
                value={id}
                disabled={active}
                onChange={(next) => {
                  setId(next);
                  setSide(getOpening(next).color === "black" ? "b" : "w");
                }}
              />
            </label>
            <DefensePicker choice={choice} disabled={active} />
            <div>
              <span className="mb-2 block text-xs text-muted-foreground">Your color</span>
              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  disabled={active}
                  variant={side === "w" ? "secondary" : "outline"}
                  onClick={() => setSide("w")}
                >
                  White
                </Button>
                <Button
                  className="flex-1"
                  disabled={active}
                  variant={side === "b" ? "secondary" : "outline"}
                  onClick={() => setSide("b")}
                >
                  Black
                </Button>
              </div>
            </div>
            <label className="block">
              <span className="mb-2 block text-xs text-muted-foreground">Playing strength</span>
              <select
                className="field"
                disabled={active}
                value={strength}
                onChange={(e) => setStrength(Number(e.target.value))}
              >
                {strengths.map((s, i) => (
                  <option value={i} key={s.name}>
                    {s.name} · ≈ {s.elo} Elo
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-xs text-muted-foreground">Opening knowledge</span>
              <select
                className="field"
                disabled={active}
                value={theory}
                onChange={(e) => setTheory(e.target.value)}
              >
                <option value="perfect">Perfect Theory · curated line</option>
                <option value="near">Near-Perfect Theory · occasional deviations</option>
                <option value="engine">Engine only · no opening book</option>
              </select>
            </label>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Elo tiers are approximate, not calibrated. Perfect Theory follows the selected curated
              line, then Stockfish takes over; it does not claim exhaustive or globally perfect
              theory.
            </p>
            <Button className="w-full" onClick={() => (active ? setActive(false) : start())}>
              {active ? "Change game settings" : "Start game"}
              <ChevronRight />
            </Button>
          </div>
          <div className="border-t border-border p-5">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-primary">
              <CheckCircle2 size={15} />
              {!active
                ? "Opening feedback"
                : inBook
                  ? "In the opening book"
                  : followsTheory
                    ? "Curated line completed"
                    : "Beyond the selected line"}
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {feedback || opening.idea}
            </p>
          </div>
          <div className="border-t border-border p-5">
            <h3 className="mb-3 text-xs font-semibold">Move history {review && "· Review"}</h3>
            {moves.length ? (
              <div className="max-h-52 overflow-auto">
                <MoveList
                  moves={moves}
                  reviews={reviews}
                  cursor={cursor}
                  onSelect={(n) => {
                    if (!busy) {
                      setReview(true);
                      setCursor(n);
                    }
                  }}
                />
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                {setup
                  ? `Your game will begin in theory after ${numberLine(new Chess().fen(), book.slice(0, setup))}.`
                  : "Your game will begin from the initial position."}
              </p>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
