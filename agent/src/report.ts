import type { ScoreResult } from "./scoring.js";

// The single swappable boundary for report writing (CLAUDE.md §8): nothing
// outside this file knows which provider wrote the text. Swapping Gemini for
// another model should mean editing only callModel() below.
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
// Override with GEMINI_MODEL when Google retires this one — the API returns a
// 404 naming the replacement, which is how 2.0-flash was found to be dead.
const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.8-flash";
const API_BASE = "https://generativelanguage.googleapis.com/v1beta";

export type ReportInput = {
  symbol: string | null;
  stage: "final_stretch" | "migrated";
  score: ScoreResult;
};

/**
 * Hard product rules (CLAUDE.md §12), enforced after generation rather than
 * only asked for in the prompt. A model that ignores the instructions must
 * not be able to publish "this is a rug" or "safe" under our name, so any
 * text containing these loses and we fall back to the deterministic summary.
 */
// Words that are a violation wherever they appear — these make a claim no
// amount of surrounding context makes acceptable.
const BANNED_WORDS = [
  "scam", "rug", "rugpull", "rug pull", "fraud", "fraudulent",
  "safe", "guaranteed", "guarantee", "moon", "100x", "bullish", "bearish",
];

// "buy"/"sell" alone are NOT banned: our own signals legitimately say things
// like "4 bundled buy groups detected" and "early buyers". What's banned is
// recommending an action or predicting price, so match those shapes instead.
const BANNED_PATTERNS: [RegExp, string][] = [
  [/\b(should|must|need to|time to|don'?t|do not|never|better)\s+\w*\s*\b(buy|sell|hold|avoid|invest|exit|enter)\b/, "recommendation"],
  [/\b(buy|sell|invest|ape)\s+(now|here|this|it|in|into)\b/, "call to action"],
  [/\b(we|i|you)\s+(recommend|advise|suggest)\b/, "advice"],
  [/\bprice\s+(target|prediction|will|is going)\b/, "price call"],
  [/\bwill\s+(rise|drop|fall|pump|dump|crash|go\s+up|go\s+down|increase|decrease)\b/, "price prediction"],
];

/** Exported for testing — this guard enforces CLAUDE.md §12, so it needs to be verifiable. */
export function violatesRules(text: string): string | null {
  const lower = text.toLowerCase();
  for (const word of BANNED_WORDS) {
    if (new RegExp(`\\b${word.replace(/ /g, "\\s+")}\\b`).test(lower)) return word;
  }
  for (const [pattern, label] of BANNED_PATTERNS) {
    if (pattern.test(lower)) return label;
  }
  return null;
}

/** Plain restatement of the scored signals. Always correct, never creative. */
export function deterministicReport(input: ReportInput): string {
  const scored = input.score.reasons.filter((r) => r.points > 0);
  if (scored.length === 0) {
    return `No scored risk signals found at this stage. Ruleset ${input.score.rulesetVersion}.`;
  }
  const facts = scored.map((r) => r.detail).join(". ");
  return `${facts}. Ruleset ${input.score.rulesetVersion}.`;
}

function buildPrompt(input: ReportInput): string {
  const stage = input.stage === "final_stretch" ? "the final stretch of its bonding curve" : "migrated to PumpSwap";

  // Ordered most-significant first, but the point values themselves are not
  // shown: they're our internal scoring detail, and the level and ruleset are
  // already separate fields in the UI. A report that narrates its own
  // arithmetic reads like a debug log, not a finding.
  const facts = [...input.score.reasons]
    .sort((a, b) => b.points - a.points)
    .map((r) => `- ${r.detail}`)
    .join("\n");

  return `You write short risk reports for Abyss Agent, a tool that reports on-chain risk signals for pump.fun tokens.

A token${input.symbol ? ` ($${input.symbol})` : ""} has ${stage}.

These are the only facts you may use, most significant first:
${facts}

Write 2-3 sentences stating these facts in plain English, leading with the most significant one.

Rules you must follow:
- Use ONLY the facts listed above. Invent nothing. Add no numbers that are not listed.
- Do not mention scores, points, levels, rulesets, or how the token was evaluated. Just state what the data shows.
- Never say or imply the token is a scam, a rug, fraudulent, or safe.
- Never tell anyone to buy, sell, hold, or avoid anything. No price talk, no predictions.
- Tone: dry, technical, factual. No hype, no emoji, no adjectives of judgement.
- Output only the report text, no preamble or headings.`;
}

async function callModel(prompt: string): Promise<string> {
  const res = await fetch(`${API_BASE}/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        // This model reasons before answering and those thinking tokens come
        // out of the same budget — at 300 total it burned 285 thinking and
        // returned a half sentence. Restating three given facts needs no
        // reasoning, so switch it off and leave generous headroom anyway.
        thinkingConfig: { thinkingBudget: 0 },
        maxOutputTokens: 2000,
      },
    }),
  });

  // 429 = our quota, 503 = their capacity. Both mean "come back later", so
  // both get the long backoff rather than an immediate retry.
  if (res.status === 429) throw new RetryableError("Gemini rate limited");
  if (res.status === 503) throw new RetryableError("Gemini overloaded");
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);

  const json = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
  };
  const candidate = json.candidates?.[0];

  // A truncated report is worse than no report — it can cut off mid-fact and
  // still read as a finished sentence.
  if (candidate?.finishReason && candidate.finishReason !== "STOP") {
    throw new Error(`Gemini stopped early: ${candidate.finishReason}`);
  }

  // parts is an array and the model may split its answer across several of
  // them — taking only the first silently truncates the report.
  const text = candidate?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("")
    .trim();

  if (!text) throw new Error("Gemini returned no text");
  return text;
}

class RetryableError extends Error {}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export type ReportResult = {
  text: string;
  source: "model" | "fallback";
  note?: string;
  /**
   * True when the fallback happened because the provider said "come back
   * later" (quota/overload), not because the output was bad or missing a
   * key. Callers that persist this should avoid writing a transient
   * fallback as if it were final — a cache that never overwrites would lock
   * in dry text forever for a dive that just happened to score during an
   * outage. See backfillReports.ts, which re-runs exactly these cases.
   */
  transient?: boolean;
};

/**
 * Returns a report for a scored dive. Never throws: a dive without a model
 * -written paragraph is still a dive, so every failure path degrades to the
 * deterministic summary rather than losing the report entirely.
 */
export async function generateReport(input: ReportInput): Promise<ReportResult> {
  if (!GEMINI_API_KEY) {
    return { text: deterministicReport(input), source: "fallback", note: "GEMINI_API_KEY not set" };
  }

  const prompt = buildPrompt(input);
  let delay = 2000;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const text = await callModel(prompt);
      const violation = violatesRules(text);
      if (violation) {
        return {
          text: deterministicReport(input),
          source: "fallback",
          note: `model output rejected: used banned word "${violation}"`,
        };
      }
      return { text, source: "model" };
    } catch (err) {
      const retryable = err instanceof RetryableError;
      const lastAttempt = attempt === 2;
      if (lastAttempt) {
        return {
          text: deterministicReport(input),
          source: "fallback",
          note: (err as Error).message,
          transient: retryable,
        };
      }
      // Back off on 429s specifically (CLAUDE.md §8); retry other errors once quickly.
      await sleep(retryable ? delay : 500);
      delay *= 2;
    }
  }

  return { text: deterministicReport(input), source: "fallback", note: "exhausted retries", transient: true };
}
