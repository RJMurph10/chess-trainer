export const strengths = [
  { name: "Beginner", elo: 800, skill: 0, time: 180 },
  { name: "Intermediate", elo: 1200, skill: 3, time: 300 },
  { name: "Advanced", elo: 1600, skill: 8, time: 500 },
  { name: "Expert", elo: 2000, skill: 14, time: 800 },
  { name: "Master", elo: 2500, skill: 20, time: 1400 },
];
// Elo labels are approximate training tiers, not calibrated ratings. Skill Level
// controls the engine independently of the curated opening book.
export class ChessEngine {
  private worker: Worker;
  private ready: Promise<void>;
  private pending: {
    resolve: (m: string) => void;
    reject: (e: Error) => void;
    timer: ReturnType<typeof setTimeout>;
  } | null = null;
  private readyTimer: ReturnType<typeof setTimeout> | null = null;
  private readyReject: ((e: Error) => void) | null = null;
  constructor() {
    this.worker = new Worker("/engine/stockfish-19-lite-single.js");
    this.ready = new Promise((resolve, reject) => {
      this.readyReject = reject;
      this.readyTimer = setTimeout(
        () => reject(new Error("Stockfish took too long to load. Please retry.")),
        20000,
      );
      this.worker.onmessage = (event: MessageEvent<string>) => {
        const message = String(event.data);
        if (message.includes("uciok")) this.worker.postMessage("isready");
        if (message.includes("readyok")) {
          if (this.readyTimer) clearTimeout(this.readyTimer);
          this.readyReject = null;
          resolve();
        }
        if (message.startsWith("bestmove ") && this.pending) {
          const move = message.split(" ")[1];
          const pending = this.pending;
          this.pending = null;
          clearTimeout(pending.timer);
          if (move && move !== "(none)") pending.resolve(move);
          else pending.reject(new Error("No engine move available."));
        }
      };
      this.worker.onerror = () => {
        const error = new Error("Stockfish could not load. Restart to retry.");
        if (this.readyTimer) clearTimeout(this.readyTimer);
        reject(error);
        if (this.pending) {
          clearTimeout(this.pending.timer);
          this.pending.reject(error);
          this.pending = null;
        }
      };
      this.worker.postMessage("uci");
    });
  }
  async initialize() {
    await this.ready;
  }
  async move(fen: string, strengthIndex: number): Promise<string> {
    await this.ready;
    const setting = strengths[strengthIndex] ?? strengths[1];
    if (!setting) throw new Error("Unknown strength");
    this.worker.postMessage(`setoption name Skill Level value ${setting.skill}`);
    this.worker.postMessage(`position fen ${fen}`);
    return new Promise((resolve, reject) => {
      this.pending = {
        resolve,
        reject,
        timer: setTimeout(() => {
          this.pending = null;
          this.worker.postMessage("stop");
          reject(new Error("The engine did not respond. Restart to retry."));
        }, 15000),
      };
      this.worker.postMessage(`go movetime ${setting.time}`);
    });
  }
  destroy() {
    if (this.readyTimer) clearTimeout(this.readyTimer);
    this.readyReject?.(new Error("Engine stopped"));
    this.readyReject = null;
    if (this.pending) {
      clearTimeout(this.pending.timer);
      this.pending.reject(new Error("Engine stopped"));
      this.pending = null;
    }
    this.worker.terminate();
  }
}
