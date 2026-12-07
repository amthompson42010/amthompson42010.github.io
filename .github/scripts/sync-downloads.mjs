// Reads algoviz/download-keys.json (written by the AlgoViz build), fetches each
// counter from the counter API, and writes algoviz/downloads.json.
// The file is only rewritten when a count actually changes, so the workflow
// doesn't commit every hour. Usage: node .github/scripts/sync-downloads.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const KEYS_FILE = 'algoviz/download-keys.json';
const OUT_FILE = 'algoviz/downloads.json';

const { base, namespace, keys } = JSON.parse(readFileSync(KEYS_FILE, 'utf8'));
const previous = existsSync(OUT_FILE) ? JSON.parse(readFileSync(OUT_FILE, 'utf8')) : { counts: {} };

async function get(key) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${base}/get/${namespace}/${key}`, { signal: AbortSignal.timeout(10_000) });
      if (res.status === 404) return 0; // never downloaded yet
      if (res.ok) {
        const { value } = await res.json();
        if (typeof value === 'number') return value;
      }
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 1000 * attempt));
  }
  return previous.counts?.[key] ?? 0; // keep the last known value on failure
}

// Fetch a few at a time to stay polite to the API.
const counts = {};
for (let i = 0; i < keys.length; i += 6) {
  const batch = keys.slice(i, i + 6);
  const values = await Promise.all(batch.map(get));
  batch.forEach((k, j) => (counts[k] = values[j]));
}

const changed = keys.some((k) => counts[k] !== previous.counts?.[k]);
if (!changed && existsSync(OUT_FILE)) {
  console.log('No changes.');
  process.exit(0);
}

const out = { updated: new Date().toISOString(), source: `${base}/get/${namespace}/<key>`, total: counts.total ?? 0, counts };
writeFileSync(OUT_FILE, JSON.stringify(out, null, 2) + '\n');
console.log(`Wrote ${OUT_FILE}: total ${out.total} downloads across ${keys.length} counters.`);
