import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Chess } from "chess.js";
import {
  ArrowUpRight,
  ArrowRight,
  Bookmark,
  Target,
  BookOpen,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Swords,
  Check,
  Clock3,
  Lightbulb,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Board } from "@/components/chess/Board";
import { Button } from "@/components/ui/button";
import { Piece } from "@/components/chess/Piece";
import { CoachFeedback } from "@/components/chess/CoachFeedback";
import { useMoveReview } from "@/hooks/use-move-review";
import { openings, pageHead } from "@/lib/chess/openings";
import { getOpening } from "@/lib/chess/library";
import { useProfile } from "@/lib/chess/storage";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Dashboard",
      "Your OpeningLab workspace: study chess openings, grow your repertoire, and practice with purpose.",
    ),
  component: Dashboard,
});
function Dashboard() {
  const { profile, toggle } = useProfile();
  const [cursor, setCursor] = useState(4);
  const [custom, setCustom] = useState<string[] | null>(null);
  const opening = getOpening(profile.saved[0]?.openingId ?? "queens-gambit");
  const variation = opening.variations[profile.saved[0]?.variation ?? 0] ?? opening.variations[0];
  const moves = custom ?? variation?.moves ?? [];
  const chess = new Chess();
  for (const m of moves.slice(0, cursor)) chess.move(m);
  const last = chess.history({ verbose: true }).at(-1);
  const reviews = useMoveReview(moves);
  const current = cursor > 0 ? reviews[cursor - 1] : undefined;
  if (!variation) return null;
  const correct = profile.practices.reduce((s, p) => s + p.correct, 0);
  const total = profile.practices.reduce((s, p) => s + p.total, 0);
  const accuracy = total ? Math.round((correct / total) * 100) : 0;
  const studied = profile.saved.filter((s) => s.studied).length;
  return (
    <AppShell>
      <div className="page-intro mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs text-muted-foreground">YOUR OPENING WORKSPACE</p>
          <h1 className="text-[28px] font-bold sm:text-3xl">
            A good game starts here<span className="text-primary">.</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            A fresh position. A clearer plan. One move at a time.
          </p>
        </div>
        <Button asChild className="h-10">
          <Link to="/training">
            <Target /> Start training <ArrowUpRight />
          </Link>
        </Button>
      </div>
      <div className="mb-8 grid grid-cols-2 gap-y-5 border-y border-border py-5 lg:grid-cols-4">
        {[
          {
            icon: Bookmark,
            value: profile.saved.length,
            label: "Saved variations",
            foot: "Your personal repertoire",
          },
          {
            icon: BookOpen,
            value: studied,
            label: "Openings studied",
            foot: "Building your foundation",
          },
          {
            icon: Target,
            value: profile.practices.length,
            label: "Practice sessions",
            foot: "Every repetition counts",
          },
          {
            icon: Sparkles,
            value: total ? `${accuracy}%` : "—",
            label: "Training accuracy",
            foot: total ? "Across your practice sessions" : "Your first session awaits",
          },
        ].map((stat, i) => (
          <div
            key={stat.label}
            className={`flex items-start gap-3 ${i > 0 ? "lg:border-l lg:border-border lg:pl-6" : ""}`}
          >
            <span className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
              <stat.icon size={18} />
            </span>
            <div>
              <p className="stat-value leading-none">{stat.value}</p>
              <p className="mt-2 text-xs font-medium">{stat.label}</p>
              <p className="mt-1 hidden text-[10px] text-muted-foreground sm:block">{stat.foot}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="dashboard-layout">
        <section className="panel">
          <div className="panel-header">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <BookOpen size={16} className="text-primary" />
              {profile.saved.length ? "Back to your repertoire" : "Your first deep dive"}
            </h2>
            <span className="text-[10px] text-muted-foreground">OPENING STUDY</span>
          </div>
          <div className="feature-layout">
            <div className="p-5">
              <div className="mb-3 flex justify-between text-[11px]">
                <span className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-foreground" />
                  White to explore
                </span>
                <span className="text-muted-foreground">{opening.eco}</span>
              </div>
              <Board
                fen={chess.fen()}
                onMove={(from, to, promotion) => {
                  let san: string;
                  try {
                    san = chess.move({ from, to, promotion }).san;
                  } catch {
                    return;
                  }
                  if (moves[cursor] !== san) setCustom([...moves.slice(0, cursor), san]);
                  setCursor(cursor + 1);
                }}
                badge={
                  last && current?.label ? { square: last.to, label: current.label } : undefined
                }
                {...(last ? { lastMove: last } : {})}
              />
              <div className="mt-3">
                <CoachFeedback review={current} />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">
                  {Math.ceil(cursor / 2)} / {Math.ceil(moves.length / 2)} moves
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Previous study move"
                    disabled={cursor === 0}
                    onClick={() => setCursor(cursor - 1)}
                  >
                    <ChevronLeft />
                  </Button>
                  <Button
                    size="icon"
                    variant="secondary"
                    aria-label="Next study move"
                    disabled={cursor >= moves.length}
                    onClick={() => setCursor(cursor + 1)}
                  >
                    <ChevronRight />
                  </Button>
                </div>
              </div>
            </div>
            <div className="feature-info flex flex-col p-5 lg:border-l lg:border-border">
              <span className="mb-4 w-fit rounded-md bg-accent px-2 py-1 text-[10px] text-primary">
                {opening.level}
              </span>
              <h3 className="text-2xl font-bold leading-tight">{opening.name}</h3>
              <p className="mt-2 text-xs text-muted-foreground">{variation.name}</p>
              <div className="my-5 border-t border-border" />
              <p className="text-xs leading-relaxed text-muted-foreground">{opening.idea}</p>
              <div className="my-5 flex flex-wrap gap-1.5">
                {variation.moves.slice(0, 6).map((m, i) => (
                  <span
                    key={i}
                    className={`rounded bg-secondary px-2 py-1 text-[11px] ${cursor === i + 1 ? "text-primary" : "text-muted-foreground"}`}
                  >
                    {i % 2 === 0 ? `${i / 2 + 1}. ` : ""}
                    {m}
                  </span>
                ))}
              </div>
              <div className="mt-auto">
                <Button asChild className="w-full">
                  <Link to="/explorer">
                    Explore opening <ArrowRight />
                  </Link>
                </Button>
                <Button asChild variant="ghost" className="mt-2 w-full text-xs">
                  <Link to="/training" search={{ opening: opening.id, variation: 0 }}>
                    Practice this variation
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
        <aside className="dashboard-aside space-y-5 max-[850px]:space-y-0 max-[640px]:space-y-5">
          <section className="panel p-5">
            <div className="mb-5 flex items-center justify-between">
              <span className="eyebrow">Daily practice</span>
              <Target size={17} className="text-primary" />
            </div>
            <h2 className="text-xl font-bold">Make it second nature.</h2>
            <p className="mb-5 mt-2 text-xs leading-relaxed text-muted-foreground">
              {profile.practices.length
                ? "Keep your opening knowledge sharp."
                : "The Italian Game is a great place to begin."}
            </p>
            <div className="mb-5 flex items-center gap-3 border-y border-border py-4">
              <div className="flex size-10 items-center justify-center rounded-md bg-accent text-primary">
                <Piece type="b" color="w" />
              </div>
              <div>
                <p className="text-sm font-semibold">Italian Game</p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Clock3 size={11} />
                  12 half-moves · Beginner
                </p>
              </div>
            </div>
            <Button variant="outline" className="w-full" asChild>
              <Link to="/training" search={{ opening: "italian-game", variation: 0 }}>
                Take the challenge <ArrowUpRight />
              </Link>
            </Button>
          </section>
          <section className="panel p-5">
            <div className="mb-4 flex justify-between">
              <h2 className="text-sm font-semibold">Your repertoire</h2>
              <Link to="/repertoire" className="text-primary">
                <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="mb-4 flex items-center gap-5">
              <div>
                <p className="text-2xl font-bold">
                  {profile.saved.filter((s) => getOpening(s.openingId).color === "white").length}
                  <span className="ml-2 text-xs font-normal text-muted-foreground">White</span>
                </p>
              </div>
              <div className="h-8 border-l border-border" />
              <div>
                <p className="text-2xl font-bold">
                  {profile.saved.filter((s) => getOpening(s.openingId).color === "black").length}
                  <span className="ml-2 text-xs font-normal text-muted-foreground">Black</span>
                </p>
              </div>
            </div>
            <p className="mb-4 text-xs leading-relaxed text-muted-foreground">
              {profile.saved.length
                ? `${studied} of ${profile.saved.length} saved lines studied.`
                : "Your favorite lines, all in one place."}
            </p>
            <Button
              asChild
              variant="ghost"
              className="w-full justify-between border-t border-border pt-4 text-xs"
            >
              <Link to="/repertoire">
                Open repertoire <ArrowRight />
              </Link>
            </Button>
          </section>
        </aside>
      </div>
      <section className="mt-8">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="eyebrow mb-2">Find your next favorite</p>
            <h2 className="text-xl font-bold">Openings worth exploring</h2>
          </div>
          <Button asChild variant="link" className="text-xs">
            <Link to="/explorer">
              View all <ArrowUpRight />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {["italian-game", "sicilian", "caro-kann"].map((id) => {
            const o = getOpening(id);
            const game = new Chess();
            for (const m of o.variations[0]?.moves.slice(0, 6) ?? []) game.move(m);
            const saved = profile.saved.some((s) => s.openingId === id && s.variation === 0);
            return (
              <article className="panel opening-tile" key={id}>
                <div className="flex items-center gap-4 p-4">
                  <div className="w-24 shrink-0">
                    <Board fen={game.fen()} mini disabled />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-muted-foreground">
                      {o.eco} · {o.color === "white" ? "White" : "Black"}
                    </span>
                    <h3 className="mt-1 text-sm font-bold">{o.name}</h3>
                    <span className="mt-2 inline-block rounded bg-secondary px-2 py-1 text-[9px] text-muted-foreground">
                      {o.level}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-border px-4 py-2">
                  <Link
                    to="/training"
                    search={{ opening: id, variation: 0 }}
                    className="flex items-center gap-2 text-xs text-muted-foreground"
                  >
                    Study line <ArrowRight size={13} />
                  </Link>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`${saved ? "Remove" : "Save"} ${o.name}`}
                    onClick={() => toggle(id)}
                  >
                    {saved ? <Check className="text-primary" /> : <Bookmark />}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border py-5">
        <div className="flex items-center gap-3">
          <Lightbulb className="size-5 text-primary" />
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Beyond memorization.</span> Understand the
            position, not just the moves.
          </p>
        </div>
        <Link to="/play" className="flex items-center gap-2 text-xs text-primary">
          <Swords size={15} />
          Put it into play <ArrowUpRight size={14} />
        </Link>
      </div>
    </AppShell>
  );
}
