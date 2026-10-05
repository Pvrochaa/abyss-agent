import WebSocket from "ws";
import { EventEmitter } from "node:events";

const PUMPPORTAL_WS_URL = "wss://pumpportal.fun/api/data";
// The stream is normally very chatty (new tokens every few seconds). If
// nothing at all arrives for this long, the socket is probably a "zombie"
// (dead but never fired close/error) — force a reconnect rather than sit
// silently forever.
const SILENCE_TIMEOUT_MS = 45_000;

// Only free event types. subscribeTokenTrade is metered per-event by
// PumpPortal and would mean paying per trade across every token we watch —
// we track bonding-curve progress ourselves instead (see curveTracker.ts).
export type NewTokenEvent = {
  txType: "create";
  mint: string;
  traderPublicKey: string; // the deployer / dev wallet
  bondingCurveKey: string;
  name?: string;
  symbol?: string;
  uri?: string;
  // "Mayhem mode" tokens come back with a bondingCurveKey that doesn't
  // uniquely belong to that mint (PumpPortal has sent the same key for
  // unrelated mints) — curve-progress polling can't be trusted for these.
  is_mayhem_mode?: boolean;
};

export type MigrationEvent = {
  txType: "migrate";
  mint: string;
  pool?: string;
};

type Events = {
  newToken: [NewTokenEvent];
  migration: [MigrationEvent];
  connected: [];
  disconnected: [];
};

export class PumpPortalClient extends EventEmitter {
  private ws: WebSocket | null = null;
  private reconnectDelayMs = 2000;
  private closedByUser = false;
  private silenceTimer: NodeJS.Timeout | null = null;

  emit<K extends keyof Events>(event: K, ...args: Events[K]): boolean {
    return super.emit(event, ...args);
  }
  on<K extends keyof Events>(event: K, listener: (...args: Events[K]) => void): this {
    return super.on(event, listener as (...args: unknown[]) => void);
  }

  connect() {
    this.closedByUser = false;
    this.ws = new WebSocket(PUMPPORTAL_WS_URL);

    this.ws.on("open", () => {
      this.reconnectDelayMs = 2000;
      this.ws?.send(JSON.stringify({ method: "subscribeNewToken" }));
      this.ws?.send(JSON.stringify({ method: "subscribeMigration" }));
      this.resetSilenceWatchdog();
      this.emit("connected");
    });

    this.ws.on("message", (raw) => {
      this.resetSilenceWatchdog();

      let payload: Record<string, unknown>;
      try {
        payload = JSON.parse(raw.toString());
      } catch {
        return;
      }

      if (payload.txType === "create" && typeof payload.mint === "string") {
        this.emit("newToken", payload as unknown as NewTokenEvent);
      } else if (payload.txType === "migrate" && typeof payload.mint === "string") {
        this.emit("migration", payload as unknown as MigrationEvent);
      }
    });

    this.ws.on("close", () => {
      this.clearSilenceWatchdog();
      this.emit("disconnected");
      if (!this.closedByUser) this.scheduleReconnect();
    });

    this.ws.on("error", () => {
      this.ws?.close();
    });
  }

  /** Restarts the "has anything arrived recently" countdown. */
  private resetSilenceWatchdog() {
    this.clearSilenceWatchdog();
    this.silenceTimer = setTimeout(() => {
      console.error(`[pumpportal] no messages in ${SILENCE_TIMEOUT_MS}ms, forcing reconnect`);
      this.ws?.terminate(); // skip the close handshake — assume it's already dead
    }, SILENCE_TIMEOUT_MS);
  }

  private clearSilenceWatchdog() {
    if (this.silenceTimer) clearTimeout(this.silenceTimer);
    this.silenceTimer = null;
  }

  private scheduleReconnect() {
    setTimeout(() => this.connect(), this.reconnectDelayMs);
    this.reconnectDelayMs = Math.min(this.reconnectDelayMs * 2, 60_000);
  }

  close() {
    this.closedByUser = true;
    this.clearSilenceWatchdog();
    this.ws?.close();
  }
}
