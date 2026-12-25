// Prints the results table from the saved runs: node results/table.mjs
// Every file in results/final is one live run in the Playground: the papers as sorted, every value Patram read, every check, and the decision.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), cases = JSON.parse(fs.readFileSync(path.join(here, '../cases/cases.json'), 'utf8'));
const WORD = { PAY: 'READY TO PAY', ASK: 'ASK THE FAMILY', OFFICER: 'OFFICER LOOKS', BOTH: 'OFFICER LOOKS, FAMILY SENDS' };
const rows = cases.map((c) => {
  const file = path.join(here, 'final', `${c.id}.json`), run = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  return { id: c.id, title: c.title, expected: WORD[c.expect], got: run?.decision ?? 'not run', points: run?.points ?? '', credits: run?.credits ?? '', seconds: run?.ms ? Math.round(run.ms / 1000) : '', ok: run ? (run.decision === WORD[c.expect] ? 'yes' : 'NO') : '-' };
});
const ran = rows.filter((r) => r.ok !== '-'), clean = ran.filter((r) => r.expected === WORD.PAY), bad = ran.filter((r) => r.expected !== WORD.PAY);
const head = ['Case', 'What is in the file', 'Expected', 'Decision', 'Right', 'What it said'];
const md = [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.id} | ${r.title} | ${r.expected} | ${r.got} | ${r.ok} | ${r.points} |`)].join('\n');
const sum = { cases: ran.length, right: ran.filter((r) => r.ok === 'yes').length, cleanFiles: clean.length, cleanWronglyHeld: clean.filter((r) => r.ok !== 'yes').length, problemFiles: bad.length, problemsPaid: bad.filter((r) => r.got === WORD.PAY).length, credits: ran.reduce((n, r) => n + (r.credits || 0), 0), medianSeconds: ran.map((r) => r.seconds || 0).sort((a, b) => a - b)[ran.length >> 1] ?? null };
fs.writeFileSync(path.join(here, 'results.md'), `${ran.length ? '' : 'The full test of the finished version has not been run yet. For the live runs so far, see early-runs.md.\n\n'}${md}\n`); fs.writeFileSync(path.join(here, 'summary.json'), JSON.stringify(sum, null, 2));
console.log(md); console.log(sum);
