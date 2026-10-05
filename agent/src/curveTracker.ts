import { EventEmitter } from "node:events";
import { decodeBondingCurve } from "./bondingCurve.js";
import { getAccountData } from "./helius.js";

const POLL_INTERVAL_MS = 20_000;
// Stop polling a token if it hasn't moved meaningfully in this long —
// most pump.fun tokens die fast, and polling forever costs Helius credits
// for nothing.
const ABANDON_AFTER_MS = 2 * 60 * 60 * 1000;

const FINAL_STRETCH_THRESHOLD = Number(process.env.FINAL_STRETCH_THRESHOLD ?? 0.85);
// How many pollOne() calls are in flight at once. The actual Helius request
// rate is capped separately by rateLimiter.ts — this just bounds in-flight
// promises/memory, it's not what keeps us under Helius's rate limit.
const POLL_CONCURRENCY = 20;

// Tokens that aren't moving don't need checking every 20s. Without this, the
// tracked set only ever grows (dozens of new tokens a minute, most of which
// go nowhere) until a full pass can't finish inside one interval and every
// call starts coming back 429 — this happened in testing within ~5 minutes.
const STALE_POLLS_BEFORE_BACKOFF = 3;
const BACKOFF_STEP_MS = 60_000; // +1min of poll interval per stale step
const MAX_BACKOFF_MS = 10 * 60_000;
const PROGRESS_EPSILON = 0.005; // 0.5 percentage points counts as "moved"

// Tokens discovered around the same time would otherwise all land on
// identical nextPollAt values forever (every poll resets to "now +
// interval"), which piles them into the same tick instead of spreading
// load evenly — seen in testing as "due" oscillating between ~5 and 120+.
function jitter(spreadMs: number) {
  return Math.floor(Math.random() * spreadMs);
}

type Tracked = {
  mint: string;
  bondingCurveKey: string;
  creator: string;
  firstSeenAt: number;
  lastProgress: number;
  notifiedFinalStretch: boolean;
  nextPollAt: number;
  staleRounds: number;
};

export type FinalStretchEvent = {
  mint: string;
  creator: string;
  bondingCurveKey: string;
  progress: number;
};

type Events = {
  finalStretch: [FinalStretchEvent];
};

export class CurveTracker extends EventEmitter {
  private tracked = new Map<string, Tracked>();
  private bondingCurveToMint = new Map<string, string>();
  private timer: NodeJS.Timeout | null = null;
  private polling = false;

  emit<K extends keyof Events>(event: K, ...args: Events[K]): boolean {
    return super.emit(event, ...args);
  }
  on<K extends keyof Events>(event: K, listener: (...args: Events[K]) => void): this {
    return super.on(event, listener as (...args: unknown[]) => void);
  }

  start() {
    this.timer = setInterval(() => this.pollAll(), POLL_INTERVAL_MS);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
  }

  track(mint: string, bondingCurveKey: string | null | undefined, creator: string) {
    if (this.tracked.has(mint) || !bondingCurveKey) return;

    // A bonding curve PDA is derived from its mint and must be unique to it.
    // If we've already seen this key for a different mint (observed in the
    // wild for "mayhem mode" tokens — PumpPortal sends a bogus shared key),
    // there's nothing reliable to poll here.
    const existingMint = this.bondingCurveToMint.get(bondingCurveKey);
    if (existingMint && existingMint !== mint) return;

    this.bondingCurveToMint.set(bondingCurveKey, mint);
    this.tracked.set(mint, {
      mint,
      bondingCurveKey,
      creator,
      firstSeenAt: Date.now(),
      lastProgress: 0,
      notifiedFinalStretch: false,
      nextPollAt: Date.now() + jitter(POLL_INTERVAL_MS),
      staleRounds: 0,
    });
  }

  untrack(mint: string) {
    const entry = this.tracked.get(mint);
    if (entry) this.bondingCurveToMint.delete(entry.bondingCurveKey);
    this.tracked.delete(mint);
  }

  get size() {
    return this.tracked.size;
  }

  /** How many tracked tokens are actually due for a poll right now. */
  get dueCount() {
    const now = Date.now();
    let count = 0;
    for (const entry of this.tracked.values()) if (entry.nextPollAt <= now) count++;
    return count;
  }

  private async pollOne(entry: Tracked, now: number) {
    if (now - entry.firstSeenAt > ABANDON_AFTER_MS) {
      this.untrack(entry.mint);
      return;
    }

    try {
      const data = await getAccountData(entry.bondingCurveKey);
      if (!data) return;

      const curve = decodeBondingCurve(data);
      const moved = curve.progress - entry.lastProgress > PROGRESS_EPSILON;
      entry.lastProgress = curve.progress;

      if (moved) {
        entry.staleRounds = 0;
        entry.nextPollAt = now + POLL_INTERVAL_MS + jitter(POLL_INTERVAL_MS / 2);
      } else {
        entry.staleRounds += 1;
        const backoffSteps = Math.max(0, entry.staleRounds - STALE_POLLS_BEFORE_BACKOFF);
        const extra = Math.min(backoffSteps * BACKOFF_STEP_MS, MAX_BACKOFF_MS);
        entry.nextPollAt = now + POLL_INTERVAL_MS + extra + jitter(POLL_INTERVAL_MS / 2);
      }

      if (curve.complete) {
        // Migration event from PumpPortal will remove it; nothing to do here.
        return;
      }

      if (!entry.notifiedFinalStretch && curve.progress >= FINAL_STRETCH_THRESHOLD) {
        entry.notifiedFinalStretch = true;
        entry.nextPollAt = now + POLL_INTERVAL_MS; // keep polling fast — it's close
        this.emit("finalStretch", {
          mint: entry.mint,
          creator: entry.creator,
          bondingCurveKey: entry.bondingCurveKey,
          progress: curve.progress,
        });
      }
    } catch (err) {
      // One bad poll shouldn't kill the token's tracking — Helius hiccups
      // happen; just try again next tick instead of spiraling into backoff.
      entry.nextPollAt = now + POLL_INTERVAL_MS + jitter(POLL_INTERVAL_MS / 2);
      console.error(`[curveTracker] poll failed for ${entry.mint}:`, (err as Error).message);
    }
  }

  private async pollAll() {
    // If the tracked set has grown large enough that one pass takes longer
    // than POLL_INTERVAL_MS, skip this tick rather than overlap with the
    // run still in flight — overlapping runs would only compound the delay.
    if (this.polling) {
      console.error(`[curveTracker] previous poll still running, skipping this tick (${this.tracked.size} tracked)`);
      return;
    }
    this.polling = true;

    try {
      const now = Date.now();
      const due = [...this.tracked.values()].filter((e) => e.nextPollAt <= now);

      for (let i = 0; i < due.length; i += POLL_CONCURRENCY) {
        const batch = due.slice(i, i + POLL_CONCURRENCY);
        await Promise.all(batch.map((entry) => this.pollOne(entry, now)));
      }
    } finally {
      this.polling = false;
    }
  }
}
