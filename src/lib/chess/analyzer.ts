export interface EngineLine {
  /** First move of the line, in UCI. */
  uci: string;
  /** Score in centipawns for the side to move; mates folded in via scoreToCp. */
  score: { cp?: number; mate?: number };
  pv: string[];
  depth: number;
}

/**
 * A second Stockfish worker used only for move review, so grading moves never
 * interferes with the opponent engine on the Play page. Requests run one at a time.
 */
class Analyzer {
  private worker: Worker;
  private ready: Promise<void>;
  private queue: Promise<unknown> = Promise.resolve();
  private listener: ((line: string) => void) | null = null;
  private cache = new Map<string, EngineLine[]>();
  constructor() {
    this.worker = new Worker("/engine/stockfish-19-lite-single.js");
    this.ready = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Analysis engine timed out")), 20000);
      this.worker.onmessage = (event: MessageEvent<string>) => {
        const message = String(event.data);
        if (message.includes("uciok")) this.worker.postMessage("isready");
        if (message.includes("readyok")) {
          clearTimeout(timer);
          resolve();
        }
        this.listener?.(message);
      };
      this.worker.onerror = () => {
        clearTimeout(timer);
        reject(new Error("Analysis engine could not load"));
      };
      this.worker.postMessage("uci");
    });
  }
  analyse(fen: string, multipv = 1, movetime = 600): Promise<EngineLine[]> {
    const key = `${fen}|${multipv}`;
    const hit = this.cache.get(key);
    if (hit) return Promise.resolve(hit);
    const job = this.queue.then(() => this.run(fen, multipv, movetime));
    this.queue = job.catch(() => undefined);
    return job.then((lines) => {
      this.cache.set(key, lines);
      return lines;
    });
  }
  private async run(fen: string, multipv: number, movetime: number) {
    await this.ready;
    return new Promise<EngineLine[]>((resolve, reject) => {
      const lines = new Map<number, EngineLine>();
      const timer = setTimeout(() => {
        // Wait for the stopped search to report, so its late "bestmove" cannot
        // finish the next request early.
        const give = setTimeout(() => {
          this.listener = null;
          reject(new Error("Analysis timed out"));
        }, 2000);
        this.listener = (message) => {
          if (!message.startsWith("bestmove")) return;
          clearTimeout(give);
          this.listener = null;
          reject(new Error("Analysis timed out"));
        };
        this.worker.postMessage("stop");
      }, movetime + 10000);
      this.listener = (message) => {
        if (message.startsWith("info ") && message.includes(" pv ")) {
          const parts = message.split(" ");
          const at = (name: string) => parts.indexOf(name);
          const index = at("multipv") >= 0 ? Number(parts[at("multipv") + 1]) : 1;
          const scoreAt = at("score");
          if (scoreAt < 0) return;
          const kind = parts[scoreAt + 1];
          const value = Number(parts[scoreAt + 2]);
          const pv = parts.slice(at("pv") + 1);
          if (!pv[0]) return;
          lines.set(index, {
            uci: pv[0],
            score: kind === "mate" ? { mate: value } : { cp: value },
            pv,
            depth: at("depth") >= 0 ? Number(parts[at("depth") + 1]) : 0,
          });
        }
        if (message.startsWith("bestmove")) {
          clearTimeout(timer);
          this.listener = null;
          resolve([...lines.entries()].sort((a, b) => a[0] - b[0]).map(([, line]) => line));
        }
      };
      this.worker.postMessage(`setoption name MultiPV value ${multipv}`);
      this.worker.postMessage(`position fen ${fen}`);
      this.worker.postMessage(`go movetime ${movetime}`);
    });
  }
}

let shared: Analyzer | null = null;
export function getAnalyzer() {
  if (typeof Worker === "undefined") return null;
  shared ??= new Analyzer();
  return shared;
}
