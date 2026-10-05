// A simple token-bucket limiter shared by every Helius call. Without this,
// the number of requests scales with however many tokens curveTracker
// happens to be watching — which grows unboundedly with market activity —
// and Helius starts returning 429s for everything, including calls that
// matter (final-stretch snapshots, migration lookups).
const MAX_PER_SECOND = Number(process.env.HELIUS_MAX_RPS ?? 5);
const COOLDOWN_ON_429_MS = 3000;

let tokens = MAX_PER_SECOND;
let lastRefill = Date.now();
let pausedUntil = 0;
const queue: (() => void)[] = [];
let timer: NodeJS.Timeout | null = null;

function refill() {
  const now = Date.now();
  if (now < pausedUntil) return;
  const elapsedSeconds = (now - lastRefill) / 1000;
  if (elapsedSeconds <= 0) return;
  tokens = Math.min(MAX_PER_SECOND, tokens + elapsedSeconds * MAX_PER_SECOND);
  lastRefill = now;
}

function drain() {
  refill();
  const now = Date.now();
  if (now >= pausedUntil) {
    while (tokens >= 1 && queue.length > 0) {
      tokens -= 1;
      queue.shift()!();
    }
  }
  if (queue.length > 0 && !timer) {
    timer = setInterval(() => {
      drain();
      if (queue.length === 0 && timer) {
        clearInterval(timer);
        timer = null;
      }
    }, 50);
  }
}

/**
 * Called when a request comes back 429 despite our own throttling — our
 * configured rate is still above what the account can actually sustain
 * right now. Empty the bucket and hold everything for a few seconds rather
 * than let the queue keep hammering a server that just said "stop".
 */
export function reportRateLimited() {
  tokens = 0;
  pausedUntil = Date.now() + COOLDOWN_ON_429_MS;
  lastRefill = pausedUntil;
}

/** Runs `fn` once a rate-limit slot is free, queueing if the bucket is empty. */
export function rateLimited<T>(fn: () => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    queue.push(() => {
      fn().then(resolve, reject);
    });
    drain();
  });
}
