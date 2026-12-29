#!/usr/bin/env node
// See what the help desk would be given to read for a list of questions. No model is
// called: this checks the search, which decides whether the model can answer at all.
//
//   npm run build && node scripts/help-kb/eval_retrieval.mjs questions.json
//
// questions.json: [{ "q": "…", "line": "eclipse" (optional), "expect": ["spec-eclipse-d16", "aventos"] }]
// `expect` lists entry ids, or words that must appear in a chosen entry. A question
// passes when every expectation is met by something in the chosen set.
// Reads dist/dealer-hub/help-kb.json and every pack in help-kb-private/.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { cleanEntries, entriesFromPacks, mergeEntries, selectEntries, rankEntries, DEFAULT_SOURCE_BUDGET } from '../../netlify/lib/dealer-hub-help.mjs';

const root = new URL('../../', import.meta.url);
const hubFile = new URL('dist/dealer-hub/help-kb.json', root);
if (!existsSync(hubFile)) { console.error('Run npm run build first.'); process.exit(1); }
const hub = cleanEntries(JSON.parse(readFileSync(hubFile, 'utf8')));
const dir = new URL('help-kb-private/', root);
const packs = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'))) : [];
const entries = mergeEntries(hub, entriesFromPacks(packs));
const questions = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const verbose = process.argv.includes('--verbose');

console.log(`${hub.length} hub entries + ${entries.length - hub.length} private entries from ${packs.length} packs\n`);
let passed = 0;
for (const item of questions) {
  const chosen = selectEntries(entries, item.q, { budget: DEFAULT_SOURCE_BUDGET, line: item.line || '' }).entries;
  const text = chosen.map((e) => `${e.id}\n${e.t}\n${e.x}`.toLowerCase());
  const missing = (item.expect || []).filter((want) => !chosen.some((e) => e.id === want) && !text.some((t) => t.includes(String(want).toLowerCase())));
  const ok = missing.length === 0;
  if (ok) passed++;
  const top = rankEntries(entries, item.q, { line: item.line || '' }).sort((a, b) => b.score - a.score).slice(0, 4).map((s) => s.e.id);
  console.log(`${ok ? 'ok  ' : 'MISS'} ${item.q.slice(0, 84)}`);
  if (!ok) console.log(`       not found: ${missing.join(' | ')}`);
  if (!ok || verbose) console.log(`       top: ${top.join(', ')}  (${chosen.length} entries sent)`);
}
console.log(`\n${passed} of ${questions.length} questions had what they need in front of the model`);
process.exit(passed === questions.length ? 0 : 2);
