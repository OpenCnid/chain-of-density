#!/usr/bin/env node
/**
 * tier-budget — the counter for a paper note's tier lengths.
 *
 * A density chain rests on one mechanism: the budget does not grow, so fusing
 * a new entity in forces something already there to be compressed. Where the
 * budget does not bind, nothing downstream of it happens — the tiers get
 * longer instead of denser, and the note keeps the name without the method.
 *
 * Before this existed, nothing counted. The house note on the source paper
 * itself drifted to tiers of 142 to 161 words against a declared 150, with the
 * densest tier also the longest — the one shape that makes a density claim
 * across the chain unreadable.
 *
 * Three clauses, and the second is the one usually left out:
 *
 *   1. Every tier sits inside its declared band.
 *   2. The band has a FLOOR as well as a ceiling. A tier under budget was
 *      never compressed, and compression is the mechanism.
 *   3. The last tier is not longer than the first. In the source study steps 1
 *      and 5 land at an identical 72 tokens; endpoints that are not
 *      length-matched make a density claim across them meaningless.
 *
 * No dependencies, no build. From another paper repo:
 *   node ../chain-of-density/tools/tier-budget.mjs ./density-chain.md
 *
 * Exit 0 clean · 1 breach · 2 could not read · 3 negative control healthy.
 */

import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_TOLERANCE = 0.05;

/**
 * Read the declared budget out of the note's YAML frontmatter.
 *
 * Deliberately a line scan rather than a YAML parse: the frontmatter carries an
 * entity ledger whose entries hold colons, quotes and em-dashes, and a paper
 * repo has no dependencies to parse that with. Only two scalar keys are read,
 * both integers or floats on their own line.
 */
function readFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!m) return {};
  const out = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^(tier_budget_words|tier_budget_tolerance|tier_count)\s*:\s*([0-9.]+)\s*$/.exec(line);
    if (kv) out[kv[1]] = Number(kv[2]);
  }
  return out;
}

/**
 * Split the note into its `# T{n}` tiers.
 *
 * The counting convention is fixed here and matches the system-mode counter in
 * the Trellis repo, so the two never disagree about one note. Three readers
 * counting one section by eye returned 799, 803 and 844 words for the same
 * bytes; a budget measured three ways is not a budget. The convention: drop the
 * heading line, then count whitespace-separated tokens in the body. Locators
 * like `[§2, Fig. 2]` count as the tokens they are — they occupy budget, and a
 * tier that fits only by excluding its own citations does not fit.
 */
function extractTiers(text) {
  const lines = text.split(/\r?\n/);
  const tiers = [];
  let cur = null;
  for (let i = 0; i < lines.length; i += 1) {
    const h = /^#\s+(T\d)\b/.exec(lines[i]);
    if (h) {
      if (cur) tiers.push(cur);
      cur = { tier: h[1], startLine: i + 1, body: [] };
      continue;
    }
    if (/^#\s+/.test(lines[i])) {           // any other top-level heading closes the chain
      if (cur) tiers.push(cur);
      cur = null;
      continue;
    }
    if (cur) cur.body.push(lines[i]);
  }
  if (cur) tiers.push(cur);
  return tiers.map((t) => ({
    tier: t.tier,
    startLine: t.startLine,
    words: t.body.join(' ').split(/\s+/).filter(Boolean).length,
  }));
}

/** The three clauses, pure so the control below can drive them without a file. */
function budgetIssues({ tiers, budget, tolerance, tierCount }) {
  const issues = [];
  if (!Number.isInteger(budget) || budget <= 0) {
    return [`tier_budget_words must be a positive integer in the frontmatter, got ${JSON.stringify(budget)}`];
  }
  if (!tiers.length) return ['no `# T{n}` tiers found — is this a density-chain note?'];
  if (Number.isInteger(tierCount) && tiers.length !== tierCount) {
    issues.push(`${tiers.length} tier(s), expected ${tierCount}`);
  }
  const lo = Math.floor(budget * (1 - tolerance));
  const hi = Math.ceil(budget * (1 + tolerance));
  for (const t of tiers) {
    if (t.words > hi) issues.push(`${t.tier}: ${t.words} words over ceiling ${hi} (line ${t.startLine})`);
    else if (t.words < lo) issues.push(`${t.tier}: ${t.words} words under floor ${lo} (line ${t.startLine})`);
  }
  const first = tiers[0];
  const last = tiers[tiers.length - 1];
  if (last !== first && last.words > first.words) {
    issues.push(`${last.tier} (${last.words}w) is longer than ${first.tier} (${first.words}w) — the densest tier must not be the longest`);
  }
  return issues;
}

function run(path) {
  const abs = resolve(path);
  if (!existsSync(abs)) {
    process.stderr.write(`no such note: ${path}\n`);
    return 2;
  }
  const text = readFileSync(abs, 'utf8');
  const fm = readFrontmatter(text);
  const tolerance = typeof fm.tier_budget_tolerance === 'number' ? fm.tier_budget_tolerance : DEFAULT_TOLERANCE;
  const tiers = extractTiers(text);
  const issues = budgetIssues({ tiers, budget: fm.tier_budget_words, tolerance, tierCount: fm.tier_count });

  const budget = fm.tier_budget_words;
  if (Number.isInteger(budget) && budget > 0) {
    const lo = Math.floor(budget * (1 - tolerance));
    const hi = Math.ceil(budget * (1 + tolerance));
    process.stdout.write(`${path}\ntier budget ${budget} words, band ${lo}-${hi} (±${Math.round(tolerance * 100)}%)\n\n`);
    for (const t of tiers) {
      const flag = t.words > hi ? 'OVER' : t.words < lo ? 'UNDER' : 'ok';
      process.stdout.write(`  ${t.tier}  ${String(t.words).padStart(4)} words  ${flag}\n`);
    }
    process.stdout.write('\n');
  }
  if (issues.length) {
    process.stdout.write(`tier budget: FAIL (${issues.length} breach(es))\n`);
    for (const i of issues) process.stdout.write(`- ${i}\n`);
    return 1;
  }
  process.stdout.write(`tier budget: PASS (${tiers.length} tiers in band; the chain does not end longer than it starts)\n`);
  return 0;
}

/**
 * The falsifier. A check nobody has watched fail reports success on whatever it
 * is pointed at, so this plants each condition the counter must exhibit and
 * exits 3 when every one is detected — the house convention.
 *
 * The positive control fires first: if the shipped note in this repo yields no
 * tiers, every "we caught the breach" below is a check passing on an empty set.
 */
function negativeControl() {
  const planted = [];
  const here = resolve(fileURLToPath(import.meta.url), '..', '..', 'density-chain.md');
  if (existsSync(here)) {
    const shipped = extractTiers(readFileSync(here, 'utf8'));
    const fm = readFrontmatter(readFileSync(here, 'utf8'));
    if (shipped.length >= 3 && shipped.every((t) => t.words > 0)) planted.push('shipped_note_yields_counted_tiers');
    if (Number.isInteger(fm.tier_budget_words)) planted.push('shipped_note_declares_a_budget');
  }

  const cfg = { budget: 150, tolerance: 0.05 };
  const chain = (...w) => w.map((words, i) => ({ tier: `T${i + 1}`, startLine: i + 1, words }));

  if (budgetIssues({ tiers: chain(150, 150, 150), ...cfg }).length === 0) planted.push('a_held_budget_passes');
  if (budgetIssues({ tiers: chain(150, 150, 400), ...cfg }).some((s) => s.includes('over ceiling'))) {
    planted.push('an_over_ceiling_tier_is_caught');
  }
  // The clause a ceiling-only rule cannot have.
  if (budgetIssues({ tiers: chain(150, 40, 150), ...cfg }).some((s) => s.includes('under floor'))) {
    planted.push('an_under_floor_tier_is_caught');
  }
  // Both ends inside the band, yet the chain ends longer than it starts.
  if (budgetIssues({ tiers: chain(144, 150, 157), ...cfg }).some((s) => s.includes('longer than'))) {
    planted.push('a_chain_ending_longer_than_it_starts_is_caught');
  }
  if (budgetIssues({ tiers: chain(157, 150, 144), ...cfg }).length === 0) planted.push('a_shortening_chain_passes');
  if (budgetIssues({ tiers: chain(150, 150), ...cfg, tierCount: 3 }).some((s) => s.includes('expected 3'))) {
    planted.push('a_short_chain_is_caught');
  }
  if (budgetIssues({ tiers: [], ...cfg }).some((s) => s.includes('no `# T'))) planted.push('a_note_with_no_tiers_is_caught');
  if (budgetIssues({ tiers: chain(150), ...cfg, budget: undefined }).some((s) => s.includes('positive integer'))) {
    planted.push('a_missing_budget_is_caught');
  }
  if (extractTiers('---\na: 1\n---\n\n# T1 — Sparse\n\nalpha beta gamma\n\n# Key results\n\nx y z\n')[0].words === 3) {
    planted.push('a_tier_stops_at_the_next_top_level_heading');
  }
  if (readFrontmatter('---\ntier_budget_words: 150\n---\nbody').tier_budget_words === 150) {
    planted.push('the_budget_is_read_from_frontmatter');
  }

  const expected = [
    'shipped_note_yields_counted_tiers', 'shipped_note_declares_a_budget',
    'a_held_budget_passes', 'an_over_ceiling_tier_is_caught', 'an_under_floor_tier_is_caught',
    'a_chain_ending_longer_than_it_starts_is_caught', 'a_shortening_chain_passes',
    'a_short_chain_is_caught', 'a_note_with_no_tiers_is_caught', 'a_missing_budget_is_caught',
    'a_tier_stops_at_the_next_top_level_heading', 'the_budget_is_read_from_frontmatter',
  ];
  const missed = expected.filter((n) => !planted.includes(n));
  if (missed.length) {
    process.stderr.write(`negative-control BROKEN: the counter did not exhibit ${missed.join(', ')}.\n`);
    return 1;
  }
  process.stdout.write(`Negative control detected all ${expected.length} planted conditions: ${expected.join(', ')}\n`);
  return 3;
}

const argv = process.argv.slice(2);
if (argv.includes('--negative-control')) process.exitCode = negativeControl();
else process.exitCode = run(argv.find((a) => !a.startsWith('--')) ?? 'density-chain.md');

export { readFrontmatter, extractTiers, budgetIssues };
