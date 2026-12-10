import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Chess, type Square, type PieceSymbol } from "chess.js";
import {
  Target,
  Lightbulb,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
  Eye,
  Trophy,
  Undo2,
  BookOpen,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Board } from "@/components/chess/Board";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/chess/openings";
import { getOpening } from "@/lib/chess/library";
import { OpeningSelect } from "@/components/chess/OpeningSelect";
import { DefensePicker } from "@/components/chess/DefensePicker";
import { useDefense } from "@/hooks/use-defense";
import { useProfile } from "@/lib/chess/storage";
import { CoachFeedback } from "@/components/chess/CoachFeedback";
import { MoveList } from "@/components/chess/MoveList";
import { useLastMoveRated, useMoveReview, usePositionAnalysis } from "@/hooks/use-move-review";
import { EvalBox } from "@/components/chess/EvalBox";
import { MoveStrip } from "@/components/chess/MoveStrip";
import { getAnalyzer } from "@/lib/chess/analyzer";
import { uciToMove } from "@/lib/chess/review";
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
  const [side, setSide] = useState<"w" | "b">(
    getOpening(search.opening ?? "italian-game").color === "black" ? "b" : "w",
  );
  const [moves, setMoves] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [hint, setHint] = useState(false);
  const [complete, setComplete] = useState(false);
  const [thinking, setThinking] = useState(false);
  const { profile, update, error } = useProfile();
  const opening = getOpening(id);
  const choice = useDefense(opening, search.variation);
  const line = choice.line;
  const book = choice.moves;
  const start = choice.start;
  const variation = choice.variationIndex;
  const lineKey = `${id}|${choice.defenseIndex}|${choice.lineIndex}`;
  const chess = new Chess();
  for (const m of moves) chess.move(m);
  const last = chess.history({ verbose: true }).at(-1);
  const cursor = moves.length;
  const deviation = moves.findIndex((m, i) => book[i] !== m);
  const onBook = deviation === -1;
  const yourTurn = chess.turn() === side;
  const reviews = useMoveReview(moves);
  const rated = useLastMoveRated(moves, reviews);
  const analysis = usePositionAnalysis(chess.fen());
  const yourIndex = moves.reduce(
    (found, _, i) => ((i % 2 === 0) === (side === "w") ? i : found),
    -1,
  );
  const yourReview = yourIndex >= 0 ? reviews[yourIndex] : undefined;
  const lastReview = cursor > 0 ? reviews[cursor - 1] : undefined;
  const key = moves.join(" ");
  // Practice starts a few moves into theory: the shared opening moves are already played.
  const reset = () => {
    setMoves(book.slice(0, start));
    setCorrect(0);
    setMistakes(0);
    setHint(false);
    setComplete(false);
    setThinking(false);
  };
  // The coach answers every move: with the book reply while you stay on the line,
  // otherwise with Stockfish's best move so you can play any idea out.
  useEffect(() => {
    // Wait until your move has its rating icon, then let it show for a moment.
    if (complete || !line || !rated || chess.isGameOver() || chess.turn() === side) return;
    let cancelled = false;
    const fen = chess.fen();
    const timer = setTimeout(async () => {
      let next: string | undefined;
      if (onBook && moves.length < book.length) next = book[moves.length];
      else {
        setThinking(true);
        try {
          const [best] = (await getAnalyzer()?.analyse(fen, 1, 500)) ?? [];
          if (best) next = new Chess(fen).move(uciToMove(best.uci)).san;
        } catch {
          // Leave the position for the player if the engine is unavailable.
        }
      }
      if (cancelled) return;
      setThinking(false);
      if (next) setMoves([...moves, next]);
    }, 700);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      setThinking(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, rated, side, complete, lineKey]);
  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lineKey, side]);
  useEffect(() => {
    if (complete || !onBook || book.length === 0 || moves.length < book.length) return;
    setComplete(true);
    update((p) => ({
      ...p,
      practices: [
        ...p.practices,
        {
          openingId: id,
          variation,
          correct,
          total: correct + mistakes,
          date: new Date().toISOString(),
        },
      ],
      saved: p.saved.map((s) =>
        s.openingId === id && s.variation === variation ? { ...s, studied: true } : s,
      ),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  if (!line) return null;
  const play = (from: Square, to: Square, promotion: PieceSymbol) => {
    if (thinking || !yourTurn) return;
    let san: string;
    try {
      san = chess.move({ from, to, promotion }).san;
    } catch {
      return;
    }
    if (onBook && moves.length < book.length) {
      if (san === book[moves.length]) setCorrect(correct + 1);
      else setMistakes(mistakes + 1);
    }
    setHint(false);
    setMoves([...moves, san]);
  };
  const takeBack = () => {
    if (yourIndex < start) return;
    setMoves(moves.slice(0, yourIndex));
    setComplete(false);
  };
  const backToLine = () => {
    if (deviation >= 0) setMoves(moves.slice(0, deviation));
  };
  const reveal = () => {
    const next = book[cursor];
    if (!onBook || !yourTurn || !next) return;
    setMistakes(mistakes + 1);
    setHint(false);
    setMoves([...moves, next]);
  };
  const practiceLength = Math.max(1, book.length - start);
  const progress = Math.max(0, (onBook ? Math.min(cursor, book.length) : deviation) - start);
  const expected = onBook && yourTurn ? book[cursor] : undefined;
  let expectedText = "";
  if (expected) {
    const m = new Chess(chess.fen()).move(expected);
    expectedText = `${m.san} · ${m.from} → ${m.to}`;
  }
  const message = !onBook
    ? `You left the ${line.name} line at move ${Math.floor(deviation / 2) + 1}. The book move was ${book[deviation]}. Keep playing against the coach, or go back to the line.`
    : thinking
      ? "Coach is thinking…"
      : yourTurn
        ? "Find the next move in the selected line, or try any move you like."
        : "Coach is replying with the book move…";
  return (
    <AppShell>
      <div className="page-intro mb-7">
        <p className="eyebrow mb-2">Recall. Repeat. Remember.</p>
        <h1 className="text-3xl font-bold">Opening Training</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your move, from memory.</p>
      </div>
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label>
          <span className="mb-2 block text-xs text-muted-foreground">Opening</span>
          <OpeningSelect
            value={id}
            onChange={(next) => {
              setId(next);
              setSide(getOpening(next).color === "black" ? "b" : "w");
            }}
          />
        </label>
        <DefensePicker choice={choice} />
        <div>
          <span className="mb-2 block text-xs text-muted-foreground">Practice as</span>
          <div className="flex gap-2">
            <Button
              className="h-10 flex-1"
              variant={side === "w" ? "secondary" : "outline"}
              onClick={() => setSide("w")}
            >
              White
            </Button>
            <Button
              className="h-10 flex-1"
              variant={side === "b" ? "secondary" : "outline"}
              onClick={() => setSide("b")}
            >
              Black
            </Button>
          </div>
        </div>
      </div>
      <div className="opening-layout">
        <section>
          <MoveStrip moves={moves} cursor={cursor} reviews={reviews} />
          <div className="mb-3 flex justify-between text-xs text-muted-foreground">
            <span>{opening.name}</span>
            <span>{side === "w" ? "White" : "Black"} to practice</span>
          </div>
          <Board
            fen={chess.fen()}
            orientation={side}
            onMove={play}
            disabled={complete || thinking || !yourTurn}
            evaluation={analysis?.cp ?? 0}
            badge={
              last && lastReview?.label ? { square: last.to, label: lastReview.label } : undefined
            }
            {...(last ? { lastMove: last } : {})}
          />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => reset()}>
              <RotateCcw />
              Repeat line
            </Button>
            <Button variant="ghost" onClick={takeBack} disabled={yourIndex < start || thinking}>
              <Undo2 />
              Take back
            </Button>
            <span className="ml-auto text-xs text-muted-foreground">
              {Math.max(0, Math.min(cursor, book.length) - start)} / {practiceLength} moves to
              practise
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
              <span className="text-muted-foreground">Line progress</span>
              <span className="text-primary">{Math.round((progress / practiceLength) * 100)}%</span>
            </div>
            <progress
              className="h-1.5 w-full accent-primary"
              max={practiceLength}
              value={progress}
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
                <div className="mt-6">
                  <EvalBox fen={chess.fen()} analysis={analysis} />
                </div>
                <div className="mt-3">
                  <CoachFeedback
                    review={yourReview}
                    empty="Every move you make gets a coach rating, from Book to Blunder."
                  />
                </div>
                <div className="my-6">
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
                  className={`mb-5 min-h-14 rounded-md border border-border bg-secondary p-4 text-sm ${onBook ? "text-primary" : "text-warning"}`}
                >
                  {message}
                </div>
                {!onBook && (
                  <Button className="mb-3 w-full" onClick={backToLine} disabled={thinking}>
                    <BookOpen />
                    Back to the book line
                  </Button>
                )}
                <Button
                  className="mb-3 w-full"
                  variant="outline"
                  disabled={!expected}
                  onClick={() => setHint(!hint)}
                >
                  <Lightbulb />
                  {hint ? "Hide hint" : "Show a hint"}
                </Button>
                {hint && expected && (
                  <div className="mb-4 border-l-2 border-primary pl-3">
                    <p className="text-xs leading-relaxed text-muted-foreground">{line.note}</p>
                    <p className="mt-3 text-sm text-primary">{expectedText}</p>
                  </div>
                )}
                <Button
                  variant="ghost"
                  className="w-full text-muted-foreground"
                  disabled={!expected}
                  onClick={reveal}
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
            {moves.length > 0 && (
              <div className="mt-5 max-h-48 overflow-auto border-t border-border pt-4">
                <MoveList moves={moves} cursor={cursor} onSelect={() => {}} reviews={reviews} />
              </div>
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
