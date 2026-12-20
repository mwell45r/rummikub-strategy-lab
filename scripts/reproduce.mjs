#!/usr/bin/env node
// Re-run a lineup with the exact engine embedded in index.html. No dependencies.
//
//   node scripts/reproduce.mjs H,D,A,B 1000                         # mixed table
//   node scripts/reproduce.mjs H,H,H,H 1000 results/hoarders-scores.json
//   node scripts/reproduce.mjs AH,AH,AH,AH 1000 results/adaptive-hoarders-scores.json
//
// Strategy codes: H Hoarder, D Dumper, A Hybrid A, B Hybrid B, AH Adaptive Hoarder.
// Optional flags: --seed=rummikub --first=1 --no-jokers
// If a results file is given, the script checks that every total matches it.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const source = html.match(/<script id="engine-source">([\s\S]*?)<\/script>/)?.[1];
if (!source) throw new Error('Could not find the engine in index.html');
const context = { performance, console };
vm.runInNewContext(source + '\nthis.createRummikubEngine = createRummikubEngine;', context);
const E = context.createRummikubEngine();

const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => {
  const [k, v] = a.slice(2).split('='); return [k, v ?? true];
}));
const [lineupArg = 'H,D,A,B', countArg = '100', expectedFile] = args.filter(a => !a.startsWith('--'));
const strategies = lineupArg.split(',');
const count = Number(countArg), first = Number(flags.first ?? 1);
const config = { seed: String(flags.seed ?? 'rummikub'), players: strategies.length, hybrid: 'A',
  jokers: !flags['no-jokers'], strategies };

const total = E.newStats(config);
const add = (to, from) => { for (const k in from) if (typeof from[k] === 'number') to[k] += from[k]; };
const started = Date.now();
for (let i = first - 1; i < first - 1 + count; i++) {
  const s = E.newSession(config, i);
  while (!s.game.ended) E.turn(s);
  add(total, s.stats);
  s.stats.players.forEach((p, j) => add(total.players[j], p));
  if (process.stdout.isTTY) process.stdout.write(`\r${i - first + 2}/${count} games`);
}
if (process.stdout.isTTY) process.stdout.write('\n');

const wilson = (k, n) => {
  const z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d;
  const h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d;
  return `${(100 * Math.max(0, c - h)).toFixed(1)}–${(100 * Math.min(1, c + h)).toFixed(1)}%`;
};
console.log(`\n${count} games · seed "${config.seed}" · games ${first}–${first + count - 1} · ${((Date.now() - started) / 1000).toFixed(1)}s`);
console.table(total.players.map((p, i) => ({
  seat: `P${i + 1}`, strategy: E.names[p.kind], wins: p.wins,
  'win %': (100 * p.wins / total.games).toFixed(1), '95% range': wilson(p.wins, total.games),
  'won by going out': p.out, 'won on points': p.stalemate, ties: p.ties,
  'avg rack when not winning': p.losses ? (p.loserPoints / p.losses).toFixed(1) : '—'
})));
console.log(`Went out ${total.out} · stalemates ${total.stalemate} · tied games ${total.ties} · ` +
  `mean turns ${(total.turns / total.games).toFixed(1)} · mean loser rack ${(total.loserPoints / total.loserCount).toFixed(1)}`);

if (expectedFile) {
  const expected = JSON.parse(readFileSync(join(root, expectedFile), 'utf8')).stats;
  const same = JSON.stringify(expected) === JSON.stringify(JSON.parse(JSON.stringify(total)));
  console.log(same ? `✔ Matches ${expectedFile} exactly.` : `✘ Does not match ${expectedFile}.`);
  process.exitCode = same ? 0 : 1;
}
