import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Compass,
  Swords,
  Bookmark,
  Target,
  ChevronRight,
  ChevronDown,
  ArrowUpRight,
  Flame,
  CircleHelp,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { onSoundChange, primeSound, setSoundEnabled, soundEnabled } from "@/lib/chess/sounds";
import { Button } from "@/components/ui/button";
import { Piece } from "@/components/chess/Piece";
import { useProfile } from "@/lib/chess/storage";
const navigation = [
  { to: "/", label: "Dashboard", mobile: "Home", icon: LayoutDashboard },
  { to: "/explorer", label: "Opening Explorer", mobile: "Explore", icon: Compass },
  { to: "/play", label: "Play an Opening", mobile: "Play", icon: Swords },
  { to: "/repertoire", label: "My Repertoire", mobile: "Repertoire", icon: Bookmark },
  { to: "/training", label: "Training", mobile: "Train", icon: Target },
] as const;
function Brand() {
  return (
    <Link to="/" className="brand">
      <span className="brand-mark">
        <Piece type="n" color="w" />
      </span>
      <span>
        Opening<span className="text-primary">Lab</span>
        <span className="ml-1 text-primary">.</span>
      </span>
    </Link>
  );
}
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current = navigation.find((n) => n.to === pathname);
  const { profile } = useProfile();
  const [sound, setSound] = useState(true);
  useEffect(() => {
    setSound(soundEnabled());
    primeSound();
    return onSoundChange(setSound);
  }, []);
  const today = new Date().toISOString().slice(0, 10);
  const practiced = profile.practices.some((p) => p.date.startsWith(today));
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <div className="nav-caption eyebrow mt-12 mb-4 px-3">Workspace</div>
        <nav className="space-y-2">
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`nav-link ${pathname === item.to ? "active" : ""}`}
            >
              <item.icon />
              <span className="hidden sm:inline">{item.label}</span>
              <span className="sm:hidden">{item.mobile}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer mt-auto">
          <div className="border-t border-border pt-5">
            <div className="mb-4 flex items-center gap-3 px-3 text-sm">
              <span className="flex size-9 items-center justify-center rounded-md bg-secondary text-primary">
                <Target size={19} />
              </span>
              <div>
                <p className="font-medium">A little, every day.</p>
                <p className="mt-1 text-xs text-muted-foreground">Your next move matters.</p>
              </div>
            </div>
            <Button asChild variant="outline" className="w-full">
              <Link to="/training">
                Start a practice <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <div className="mt-6 flex items-center gap-3 px-2">
            <div className="flex size-9 items-center justify-center rounded-full bg-accent text-sm font-semibold text-primary">
              P
            </div>
            <div>
              <p className="text-xs font-medium">Local workspace</p>
              <p className="mt-1 text-[10px] text-muted-foreground">Saved on this device</p>
            </div>
            <ChevronDown className="ml-auto size-4 text-muted-foreground" />
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="desktop-breadcrumb flex items-center gap-3 text-xs text-muted-foreground">
            <span>Workspace</span>
            <ChevronRight size={14} />
            <span className="text-foreground">{current?.label}</span>
          </div>
          <div className="mobile-brand">
            <Brand />
          </div>
          <div className="flex items-center gap-5">
            <Link to="/training" className="flex items-center gap-2 text-xs text-muted-foreground">
              <Flame size={17} className={practiced ? "text-warning" : ""} />
              <span className="hidden sm:inline">
                {practiced ? "Practiced today" : "Daily practice"}
              </span>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              title={sound ? "Mute move sounds" : "Turn move sounds on"}
              aria-label={sound ? "Mute move sounds" : "Turn move sounds on"}
              aria-pressed={sound}
              onClick={() => setSoundEnabled(!sound)}
            >
              {sound ? <Volume2 /> : <VolumeX />}
            </Button>
            <Button asChild variant="ghost" size="icon" title="Explore opening ideas">
              <Link to="/explorer" aria-label="Explore opening ideas">
                <CircleHelp />
              </Link>
            </Button>
            <div className="hidden size-8 items-center justify-center rounded-full border border-border bg-secondary text-xs sm:flex">
              P
            </div>
          </div>
        </header>
        <main className="page-content">{children}</main>
        <footer className="footer-note mx-6 mb-5 flex justify-between border-t border-border pt-4 text-[10px] text-muted-foreground sm:mx-9">
          <span>
            OpeningLab <span className="mx-2">/</span> One move ahead.
          </span>
          <span className="flex items-center gap-2">
            <span className="status-dot" /> Local-first workspace
          </span>
        </footer>
      </div>
    </div>
  );
}
