import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Chess } from "chess.js";
import { Bookmark, Plus, Trash2, Check, Pencil, ArrowUpRight, BookOpen } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Board } from "@/components/chess/Board";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/chess/openings";
import { getOpening } from "@/lib/chess/library";
import { useProfile } from "@/lib/chess/storage";
export const Route = createFileRoute("/repertoire")({
  head: () =>
    pageHead(
      "My Repertoire",
      "Organize saved chess opening variations for White and Black, annotate lines, and track your studies.",
    ),
  component: Repertoire,
});
function Repertoire() {
  const { profile, update, toggle, error } = useProfile();
  const [color, setColor] = useState("all");
  const [editing, setEditing] = useState("");
  const [note, setNote] = useState("");
  const filtered = profile.saved.filter(
    (s) => color === "all" || getOpening(s.openingId).color === color,
  );
  const studied = profile.saved.filter((s) => s.studied).length;
  return (
    <AppShell>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Your lines. Your style.</p>
          <h1 className="text-3xl font-bold">My Repertoire</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {profile.saved.length} saved variations · {studied} studied
          </p>
        </div>
        <Button asChild>
          <Link to="/explorer">
            <Plus />
            Add an opening
          </Link>
        </Button>
      </div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex gap-2">
          {["all", "white", "black"].map((c) => (
            <Button
              key={c}
              variant={color === c ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setColor(c)}
            >
              {c === "all" ? "All openings" : c === "white" ? "White" : "Black"}
            </Button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground">Saved on this device</span>
      </div>
      {error && (
        <p className="mb-5 text-warning" role="alert">
          {error}
        </p>
      )}
      {filtered.length === 0 ? (
        <section className="border-y border-border py-20 text-center">
          <Bookmark className="mx-auto mb-5 size-10 text-primary" />
          <h2 className="text-2xl font-bold">
            {profile.saved.length
              ? "No lines for this color yet."
              : "Your repertoire starts with one line."}
          </h2>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Save a variation from the explorer to keep your opening plans close.
          </p>
          <Button asChild className="mt-6">
            <Link to="/explorer">
              Explore the library <ArrowUpRight />
            </Link>
          </Button>
        </section>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filtered.map((s) => {
            const o = getOpening(s.openingId);
            const v = o.variations[s.variation] ?? o.variations[0];
            if (!v) return null;
            const key = `${s.openingId}-${s.variation}`;
            const game = new Chess();
            for (const m of v.moves.slice(0, 6)) game.move(m);
            const attempts = profile.practices.filter(
              (p) => p.openingId === s.openingId && p.variation === s.variation,
            );
            return (
              <article key={key} className="panel">
                <div className="flex gap-5 p-5">
                  <div className="w-28 shrink-0 self-start">
                    <Board
                      fen={game.fen()}
                      orientation={o.color === "white" ? "w" : "b"}
                      mini
                      disabled
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] text-muted-foreground">
                      {o.eco} · {o.color === "white" ? "White" : "Black"}
                    </span>
                    <h2 className="mt-1 text-lg font-bold">{o.name}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">{v.name}</p>
                    <p className="mt-3 text-xs text-primary">{attempts.length} practice sessions</p>
                  </div>
                </div>
                <div className="border-t border-border p-5">
                  {editing === key ? (
                    <div>
                      <label className="text-xs text-muted-foreground">
                        Your notes
                        <textarea
                          className="field mt-2 h-24 resize-y py-3"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          aria-label="Variation notes"
                        />
                      </label>
                      <div className="mt-2 flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            update((p) => ({
                              ...p,
                              saved: p.saved.map((x) =>
                                x.openingId === s.openingId && x.variation === s.variation
                                  ? { ...x, note }
                                  : x,
                              ),
                            }));
                            setEditing("");
                          }}
                        >
                          Save notes
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditing("")}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-between gap-3">
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {s.note || "No personal notes yet."}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${o.name} notes`}
                        onClick={() => {
                          setNote(s.note);
                          setEditing(key);
                        }}
                      >
                        <Pencil />
                      </Button>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 border-t border-border p-4">
                  <Button asChild size="sm" className="mr-auto">
                    <Link to="/training" search={{ opening: o.id, variation: s.variation }}>
                      Practice <ArrowUpRight />
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant={s.studied ? "secondary" : "ghost"}
                    onClick={() =>
                      update((p) => ({
                        ...p,
                        saved: p.saved.map((x) =>
                          x.openingId === s.openingId && x.variation === s.variation
                            ? { ...x, studied: !x.studied }
                            : x,
                        ),
                      }))
                    }
                  >
                    {s.studied ? <Check /> : <BookOpen />}
                    {s.studied ? "Studied" : "Mark studied"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${o.name} variation`}
                    onClick={() => toggle(s.openingId, s.variation)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
