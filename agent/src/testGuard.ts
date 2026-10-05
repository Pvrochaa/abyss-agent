// Checks the report guard that enforces CLAUDE.md §12. Runs offline — no API
// key, no database — so it can be run on every change.
//
// Both directions matter: a guard that rejects too much is not "safe", it
// silently downgrades every report to the fallback. The "must allow" list is
// deliberately full of our own signal wordings for that reason.
import { violatesRules } from "./report.js";

const MUST_REJECT = [
  "This token is a scam.",
  "The dev will rug holders.",
  "Looks safe to me.",
  "You should buy now.",
  "Time to sell.",
  "This will moon.",
  "Guaranteed 100x.",
  "You should avoid this one.",
  "We recommend caution here.",
  "The price will drop sharply.",
  "Sentiment is bearish.",
  "Do not buy this token.",
  "The price target is 2x from here.",
];

const MUST_ALLOW = [
  "The dev wallet holds 38% of supply.",
  "Four bundled buy groups were detected.",
  "15 early buyers were identified, 4 in the same slot.",
  "An unsafe assumption would be unwise.",
  "Buyers funded from one wallet.",
  "The deployer launched 9 tokens; 7 lost most value within an hour.",
  "Top 10 holders own 43.6% of supply.",
  "The token has migrated to PumpSwap.",
  "Seven wallets share a single funding source.",
];

let failures = 0;

for (const text of MUST_REJECT) {
  const hit = violatesRules(text);
  if (!hit) {
    console.error(`FAIL (should reject): "${text}"`);
    failures++;
  }
}

for (const text of MUST_ALLOW) {
  const hit = violatesRules(text);
  if (hit) {
    console.error(`FAIL (should allow, matched "${hit}"): "${text}"`);
    failures++;
  }
}

const total = MUST_REJECT.length + MUST_ALLOW.length;
if (failures > 0) {
  console.error(`\n${failures}/${total} guard cases wrong`);
  process.exit(1);
}
console.log(`guard: ${total}/${total} cases correct`);
